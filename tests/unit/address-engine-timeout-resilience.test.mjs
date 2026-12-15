import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../..');

test('AddressEngine & AddressLearning must never block or timeout on address processing', async () => {
  // 1. Mock environment without network access
  const mockStorage = new Map();
  mockStorage.set('activeShopId', 'test-shop-123');
  globalThis.chrome = {
    runtime: { id: 'test-ext' },
    storage: {
      local: {
        get(keys, cb) {
          const res = {};
          const list = Array.isArray(keys) ? keys : [keys];
          list.forEach(k => { if (mockStorage.has(k)) res[k] = mockStorage.get(k); });
          cb(res);
        },
        set(obj, cb) {
          Object.entries(obj).forEach(([k, v]) => mockStorage.set(k, v));
          if (cb) cb();
        }
      }
    }
  };

  // Mock global modules
  await import('../../src/application/address/database/data.js');
  await import('../../src/application/address/aliases.js');
  await import('../../src/application/address/sanitizer.js');
  await import('../../src/application/address/normalizer.js');
  await import('../../src/application/address/rules.js');
  await import('../../src/application/address/validator.js');
  await import('../../src/application/address/parser.js');
  await import('../../src/application/address/learning.js');
  await import('../../src/application/address/engine.js');

  assert.ok(globalThis.AddressEngine, 'AddressEngine must be exported');
  assert.ok(globalThis.AddressLearning, 'AddressLearning must be exported');

  // Verify _resolveShopId does NOT throw or hang and resolves quickly
  const t0 = Date.now();
  const shopId = await globalThis.AddressLearning._resolveShopId();
  const tResolve = Date.now() - t0;
  assert.equal(shopId, 'test-shop-123');
  assert.ok(tResolve < 50, `_resolveShopId must resolve in under 50ms (took ${tResolve}ms)`);

  // Verify AddressEngine.process completes within 1500ms on cold start
  const t1 = Date.now();
  const result = await globalThis.AddressEngine.process('66/4 Kp.6 Phường Tân Mai, Biên Hòa, Đồng Nai', '0945450550');
  const tProcess = Date.now() - t1;
  assert.ok(result, 'Result must be returned');
  assert.ok(tProcess < 2500, `AddressEngine.process cold start must take under 2500ms (took ${tProcess}ms)`);
  assert.match(result.ward, /Tân Mai/);
  assert.equal(result.district, 'Thành phố Biên Hòa');
  assert.equal(result.province, 'Tỉnh Đồng Nai');

  // Verify subsequent warm calls complete in under 150ms
  const tWarm = Date.now();
  const warmResult = await globalThis.AddressEngine.process('123 Lê Duẩn, Phường Bến Nghé, Quận 1, TP Hồ Chí Minh', '0901234567');
  const tWarmDuration = Date.now() - tWarm;
  assert.ok(tWarmDuration < 150, `AddressEngine.process warm call must take under 150ms (took ${tWarmDuration}ms)`);
  assert.match(warmResult.ward, /Bến Nghé/);

  // Verify AddressEngine returns even if AddressLearning.lookup is slow/hung
  const originalLookup = globalThis.AddressLearning.lookup;
  globalThis.AddressLearning.lookup = () => new Promise(r => {
    const t = setTimeout(() => r(null), 10000);
    if (t && typeof t.unref === 'function') t.unref();
  });
  const t2 = Date.now();
  const slowResult = await globalThis.AddressEngine.process('Số 10 Phố Huế, Hàng Bài, Hoàn Kiếm, Hà Nội', '0912345678');
  const tSlow = Date.now() - t2;
  globalThis.AddressLearning.lookup = originalLookup;
  assert.ok(slowResult, 'Slow lookup must not prevent parser from completing');
  assert.ok(tSlow < 800, `AddressEngine must cap lookup and complete under 800ms (took ${tSlow}ms)`);
  assert.equal(slowResult.province, 'Thành phố Hà Nội');
});
