import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Mock browser globals for parser and address engine
if (typeof globalThis.window === 'undefined') {
  globalThis.window = globalThis;
}

const rawNewAdm = JSON.parse(readFileSync(resolve('src/application/address/database/data-new.json'), 'utf8'));

function buildNewAdmDb(data) {
  const provincesMap = {};
  const wardsMap = {};
  for (const entry of data) {
    const cleanShort = (entry.province_short_name || entry.province_name || '').trim();
    if (!cleanShort) continue;
    const placeType = cleanShort.startsWith('Thành phố') ? 'Thành phố Trung Ương' : 'Tỉnh';
    const fullName = placeType === 'Tỉnh' ? 'Tỉnh ' + cleanShort : cleanShort;
    if (!provincesMap[fullName]) {
      provincesMap[fullName] = {
        name: fullName,
        short_name: cleanShort,
        place_type: placeType
      };
    }
    if (!wardsMap[fullName]) wardsMap[fullName] = [];
    wardsMap[fullName].push({
      name: (entry.ward_name || '').trim(),
      code: entry.ward_code || '',
      old_units: entry.old_units || []
    });
  }
  return {
    provinces: Object.values(provincesMap),
    wards: wardsMap
  };
}

globalThis.NEW_ADM_DB = buildNewAdmDb(rawNewAdm);

await import('../../src/application/address/database/data.js');
await import('../../src/application/address/aliases.js');
await import('../../src/application/address/fuzzy.js');
await import('../../src/application/address/normalizer.js');
await import('../../src/application/address/database/ward_merger.js');
await import('../../src/application/address/rules.js');
await import('../../src/application/address/sanitizer.js');
await import('../../src/application/address/parser.js');
await import('../../src/application/address/validator.js');
await import('../../src/application/address/learning.js');
await import('../../src/application/address/engine.js');
await import('../../src/application/order-parser/parser.js');

test('Địa chỉ Tân Mai - Biên Hòa - Đồng Nai: Không bị sáp nhập sai thành Tam Hiệp, street không bị dính "Phường"', async () => {
  const rawAddr = '66/4 Kp.6 Phường Tân Mai, Biên Hòa, Đồng Nai';
  const parsed = await globalThis.AddressEngine.process(rawAddr);

  assert.equal(parsed.province, 'Tỉnh Đồng Nai', 'Tỉnh/TP phải là Tỉnh Đồng Nai');
  assert.equal(parsed.district, 'Thành phố Biên Hòa', 'Quận/Huyện phải là Thành phố Biên Hòa');
  assert.equal(parsed.ward, 'Tân Mai', 'Phường phải là Tân Mai, tuyệt đối không bị đổi sang Tam Hiệp');
  assert.equal(parsed.street, '66/4 Kp.6', 'Số nhà/đường phải là "66/4 Kp.6", không được dính chữ "Phường"');
  assert.ok(!parsed.fullAddress.includes('Phường, Tân Mai'), 'Không được có dấu phẩy giữa Phường và Tân Mai');
  assert.equal(parsed.warning, '', 'Không có cảnh báo sáp nhập sai');
});

test('AddressSanitizer.deduplicate: Khử triệt để chuỗi địa chỉ lồng ghép cấp hành chính sau Tỉnh/TP', () => {
  const corrupt = '66/4 Kp.6 Phường, Tân Mai, Thành Phố Biên Hòa, Tỉnh Đồng Nai, Thành Phố Đồng Nai, Phường Tam Hiệp';
  const cleaned = globalThis.AddressSanitizer.deduplicate(corrupt);

  assert.ok(!cleaned.includes('Thành Phố Đồng Nai'), 'Phải xóa bỏ "Thành Phố Đồng Nai" giả mạo/trùng lặp');
  assert.ok(!cleaned.includes('Phường Tam Hiệp'), 'Phải xóa bỏ "Phường Tam Hiệp" bị nối đuôi sau tỉnh');
  assert.equal(cleaned, '66/4 Kp.6 Phường, Tân Mai, Thành Phố Biên Hòa, Tỉnh Đồng Nai');
});

test('AddressSanitizer.cleanObject: Tách chữ Phường ra khỏi street và ghép fullAddress chuẩn', () => {
  const dirtyObj = {
    street: '66/4 Kp.6 Phường',
    ward: 'Tân Mai',
    district: 'Thành phố Biên Hòa',
    province: 'Tỉnh Đồng Nai',
    fullAddress: '66/4 Kp.6 Phường, Tân Mai, Thành phố Biên Hòa, Tỉnh Đồng Nai'
  };
  const cleanedObj = globalThis.AddressSanitizer.cleanObject(dirtyObj);

  assert.equal(cleanedObj.street, '66/4 Kp.6', 'Cắt bỏ chữ "Phường" treo lơ lửng ở cuối street');
  assert.equal(cleanedObj.fullAddress, '66/4 Kp.6, Tân Mai, Thành phố Biên Hòa, Tỉnh Đồng Nai');
});
