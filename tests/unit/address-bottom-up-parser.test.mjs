import test from 'node:test';
import assert from 'node:assert/strict';

await import('../../src/application/address/database/data.js');
await import('../../src/application/address/aliases.js');
await import('../../src/application/address/fuzzy.js');
await import('../../src/application/address/normalizer.js');
await import('../../src/application/address/database/ward_merger.js');
await import('../../src/application/address/rules.js');
await import('../../src/application/address/sanitizer.js');
await import('../../src/application/address/parser.js');

test('AddressAliases: Nhận diện chính xác viết tắt tỉnh và quận huyện thông dụng', () => {
  const aliases = globalThis.AddressAliases;
  assert.ok(aliases, 'AddressAliases must be loaded');

  // Province abbreviations
  assert.equal(aliases.getStandardProvince('hn'), 'Thành phố Hà Nội');
  assert.equal(aliases.getStandardProvince('hcm'), 'Thành phố Hồ Chí Minh');
  assert.equal(aliases.getStandardProvince('sg'), 'Thành phố Hồ Chí Minh');
  assert.equal(aliases.getStandardProvince('bd'), 'Tỉnh Bình Dương');
  assert.equal(aliases.getStandardProvince('dn'), 'Tỉnh Đồng Nai');
  assert.equal(aliases.getStandardProvince('vt'), 'Tỉnh Bà Rịa - Vũng Tàu');
  assert.equal(aliases.getStandardProvince('đn'), 'Thành phố Đà Nẵng');

  // District abbreviations
  assert.equal(aliases.getStandardDistrict('Thành phố Hồ Chí Minh', 'q1'), 'Quận 1');
  assert.equal(aliases.getStandardDistrict('Thành phố Hồ Chí Minh', 'gv'), 'Quận Gò Vấp');
  assert.equal(aliases.getStandardDistrict('Thành phố Hồ Chí Minh', 'tb'), 'Quận Tân Bình');
  assert.equal(aliases.getStandardDistrict('Thành phố Hà Nội', 'cg'), 'Quận Cầu Giấy');
});

test('AddressParser: Bóc tách Bottom-Up và sửa lỗi dấu phẩy sau tiền tố (Phường, Tân Mai)', () => {
  const parser = globalThis.AddressParser;
  const rawAddr = '66/4 Kp.6 Phường, Tân Mai, Biên Hòa, Đồng Nai';
  const parsed = parser.parse(rawAddr);

  assert.equal(parsed.province, 'Tỉnh Đồng Nai');
  assert.equal(parsed.district, 'Thành phố Biên Hòa');
  assert.match(parsed.ward, /Tân Mai/);
  assert.equal(parsed.street, '66/4 Kp.6', 'Số nhà/đường phải được làm sạch, không dính chữ Phường');
});

test('AddressParser: Nhận diện địa chỉ với từ viết tắt tỉnh (HCM, BD, HN)', () => {
  const parser = globalThis.AddressParser;

  // Viết tắt HCM
  const parsedHCM = parser.parse('123 Lê Lợi, Phường Bến Nghé, Quận 1, HCM');
  assert.equal(parsedHCM.province, 'Thành phố Hồ Chí Minh');
  assert.equal(parsedHCM.district, 'Quận 1');
  assert.equal(parsedHCM.ward, 'Phường Bến Nghé');
  assert.equal(parsedHCM.street, '123 Lê Lợi');

  // Viết tắt BD
  const parsedBD = parser.parse('Số 45 Đại lộ Bình Dương, Phường Phú Hòa, Thủ Dầu Một, BD');
  assert.equal(parsedBD.province, 'Tỉnh Bình Dương');
  assert.match(parsedBD.ward, /Phú Hòa/);
  assert.equal(parsedBD.street, 'Số 45 Đại Lộ Bình Dương');
});
