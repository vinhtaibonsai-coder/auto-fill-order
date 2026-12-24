import test from 'node:test';
import assert from 'node:assert/strict';

if (typeof globalThis.window === 'undefined') {
  globalThis.window = globalThis;
}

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
await import('../../src/application/address/engine.js');
await import('../../src/application/order-parser/parser.js');

if (globalThis.loadNewAdmDb) {
  await globalThis.loadNewAdmDb();
}

const RAW_ORDER = `Số 36 đồng nội 1-đông mỹ -nam phù- hà nội.  0962538218
hà dibai ( acc diem huong ) 
e60.282
cod 200k`;

test('Số 36 Đồng Nội 1 - Đông Mỹ - Nam Phù - Hà Nội: không bị tách nhầm sang Huyện Thanh Trì', async () => {
  const parsedOrder = globalThis.OrderProcessor.parse(RAW_ORDER);
  assert.equal(parsedOrder.phone, '0962538218');
  assert.equal(parsedOrder.name, 'hà dibai');
  assert.equal(parsedOrder.orderCode, 'e60.282');
  assert.equal(parsedOrder.codAmount, 200000, 'COD phải là 200.000đ, không bị bắt nhầm "36 đồng" trong địa chỉ');
  assert.equal(parsedOrder.address, 'Số 36 đồng nội 1-đông mỹ -nam phù- hà nội');

  const addr = await globalThis.AddressEngine.process(parsedOrder.address, parsedOrder.phone);
  assert.equal(addr.province, 'Thành phố Hà Nội');
  assert.equal(addr.ward, 'Xã Nam Phù', 'Phải nhận diện đơn vị 2 cấp mới Xã Nam Phù');
  assert.equal(addr.district, '', 'Địa chỉ 2 cấp mới không được tự chèn Huyện Thanh Trì');
  assert.match(addr.street, /Số 36 Đồng Nội 1/i);
  assert.match(addr.street, /Đông Mỹ/i);
  assert.equal(addr.isTwoLevel, true);
  assert.equal(addr.fullAddress, 'Số 36 Đồng Nội 1, Đông Mỹ, Xã Nam Phù, Thành phố Hà Nội');
});

test('AddressEngine chờ NEW_ADM_DB tải xong thay vì fallback sang dữ liệu 3 cấp cũ', async () => {
  const savedDb = globalThis.NEW_ADM_DB;
  const savedLoader = globalThis.loadNewAdmDb;
  assert.ok(savedDb, 'NEW_ADM_DB phải được tải trước khi test');
  try {
    delete globalThis.NEW_ADM_DB;
    globalThis.loadNewAdmDb = async () => {
      await new Promise(r => setTimeout(r, 80));
      globalThis.NEW_ADM_DB = savedDb;
      return savedDb;
    };
    const addr = await globalThis.AddressEngine.process('Số 36 đồng nội 1-đông mỹ -nam phù- hà nội', '0962538218');
    assert.equal(addr.ward, 'Xã Nam Phù');
    assert.equal(addr.district, '');
    assert.equal(addr.province, 'Thành phố Hà Nội');
  } finally {
    globalThis.NEW_ADM_DB = savedDb;
    globalThis.loadNewAdmDb = savedLoader;
  }
});
