import test from 'node:test';
import assert from 'node:assert/strict';

if (typeof globalThis.window === 'undefined') {
  globalThis.window = globalThis;
}
// Bộ nhớ localStorage giả lập để test AKB cache (AddressLearning)
const lsStore = new Map();
globalThis.localStorage = {
  getItem: key => (lsStore.has(key) ? lsStore.get(key) : null),
  setItem: (key, val) => { lsStore.set(key, String(val)); },
  removeItem: key => { lsStore.delete(key); }
};
globalThis.__ACTIVE_SHOP_ID__ = 'shop-address-audit';

await import('../../src/application/address/database/data.js');
await import('../../src/application/address/database/data-new-loader.js');
await import('../../src/application/address/database/province-merger.js');
await import('../../src/application/address/sanitizer.js');
await import('../../src/application/address/normalizer.js');
await import('../../src/application/address/aliases.js');
await import('../../src/application/address/rules.js');
await import('../../src/application/address/fuzzy.js');
await import('../../src/application/address/parser.js');
await import('../../src/application/address/validator.js');
await import('../../src/application/address/learning.js');
await import('../../src/application/address/ai.js');
await import('../../src/application/address/engine.js');
await import('../../src/application/order-parser/parser.js');

if (globalThis.loadNewAdmDb) await globalThis.loadNewAdmDb();

test('Xã cũ không kèm quận/huyện (Đông Mỹ, Hà Nội) quy đổi sang Xã Nam Phù 2 cấp', async () => {
  for (const raw of [
    'Số 36 Đồng Nội 1, Đông Mỹ, Hà Nội',
    'Số 36 Đồng Nội 1 Đông Mỹ Hà Nội',
    'xã đông mỹ, hà nội'
  ]) {
    const res = await globalThis.AddressEngine.process(raw, '');
    assert.equal(res.ward, 'Xã Nam Phù', `${raw} -> Xã Nam Phù`);
    assert.equal(res.district, '', `${raw} -> không tự chèn Huyện Thanh Trì`);
    assert.equal(res.province, 'Thành phố Hà Nội');
    assert.equal(res.isTwoLevel, true);
    assert.doesNotMatch(res.fullAddress, /Thanh Trì/i);
  }
});

test('Bảo toàn dấu thanh tên đường/phường (không biến Hoàng->Hòang, Khoái->Khóai, Quỳnh->Qùynh)', async () => {
  assert.equal(globalThis.AddressNormalizer.normalize('Ngõ Quỳnh').trim(), 'ngõ quỳnh');
  assert.equal(globalThis.AddressNormalizer.normalize('Nguyễn Khoái').trim(), 'nguyễn khoái');
  assert.equal(globalThis.AddressNormalizer.normalize('Hoàng Quốc Việt').trim(), 'hoàng quốc việt');
  assert.equal(globalThis.AddressNormalizer.normalize('Huỳnh Tịnh Của').trim(), 'huỳnh tịnh của');
  // Vẫn chuẩn hóa kiểu gõ cũ ở cuối âm tiết
  assert.equal(globalThis.AddressNormalizer.normalize('hoà bình').trim(), 'hòa bình');

  const res = await globalThis.AddressEngine.process('63b Nguyễn Khoái, Thanh Nhàn, Hai Bà Trưng, Hà Nội', '');
  assert.match(res.street, /Nguyễn Khoái/);
  assert.doesNotMatch(res.street, /Khóai/);
  const res2 = await globalThis.AddressEngine.process('339 ngõ quỳnh phường bạch mai hà nội', '');
  assert.equal(res2.street, '339 Ngõ Quỳnh');
});

test('Không nhận nhầm số nhà bắt đầu bằng số của phường (27/7A ... không bị nuốt thành Phường 2)', async () => {
  const res = await globalThis.AddressEngine.process('27/7A Huỳnh Tịnh Của, Quận 3, TP HCM', '');
  assert.equal(res.street, '27/7A Huỳnh Tịnh Của');
  assert.equal(res.district, 'Quận 3');
  assert.notEqual(res.ward, 'Phường 2');

  const res2 = await globalThis.AddressEngine.process('123 Lê Lợi, Quận 1, TP HCM', '');
  assert.equal(res2.street, '123 Lê Lợi');
  assert.equal(res2.district, 'Quận 1');
});

test('Tên đơn vị mới trong NEW_ADM_DB được chuẩn hóa NFC (không lệch chuỗi dropdown)', async () => {
  const res = await globalThis.AddressEngine.process('123 đường 3/2, phường 10, quận 10, tp hồ chí minh', '');
  assert.equal(res.ward, res.ward.normalize('NFC'));
  assert.equal(res.ward, 'Phường Vườn Lài');
});

test('Cache local_pipeline phiên bản cũ bị bỏ qua; human_confirmed vẫn được ưu tiên', async () => {
  const raw = 'Số 36 Đồng Nội 1-đông mỹ -nam phù- hà nội';
  const stale = {
    street: 'Số 36 Đồng Nội 1', ward: 'Đông Mỹ', district: 'Huyện Thanh Trì',
    province: 'Thành phố Hà Nội', confidence: 85
  };
  await globalThis.AddressLearning.learn(raw, stale, '0962538218', {
    sourceType: 'local_pipeline', verified: false, engineVersion: 1
  });
  const fresh = await globalThis.AddressEngine.process(raw, '0962538218');
  assert.equal(fresh.ward, 'Xã Nam Phù');
  assert.equal(fresh.district, '');
  assert.equal(fresh.isTwoLevel, true);

  await new Promise(r => setTimeout(r, 30));
  const cached = await globalThis.AddressLearning.lookup(raw, '0962538218');
  assert.equal(cached.engineVersion, globalThis.ADDRESS_PARSER_VERSION);
  assert.equal(cached.match.ward, 'Xã Nam Phù');

  const human = {
    street: 'Số 36 Đồng Nội 1 (xác nhận)', ward: 'Xã Nam Phù', district: '',
    province: 'Thành phố Hà Nội', confidence: 100
  };
  await globalThis.AddressLearning.learn(raw, human, '0962538218', {
    sourceType: 'human_confirmed', verified: true
  });
  const kept = await globalThis.AddressEngine.process(raw, '0962538218');
  assert.equal(kept.street, 'Số 36 Đồng Nội 1 (xác nhận)');
  assert.equal(kept.ward, 'Xã Nam Phù');
});
