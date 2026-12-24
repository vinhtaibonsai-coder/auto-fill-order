import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

if (typeof globalThis.window === 'undefined') {
  globalThis.window = globalThis;
}

const rawData = JSON.parse(readFileSync(resolve('src/application/address/database/data-new.json'), 'utf8'));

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
await import('../../src/application/address/engine.js');

if (globalThis.loadNewAdmDb) await globalThis.loadNewAdmDb();

test('data-new.json sạch, đủ 34 tỉnh / 3.321 xã phường và không còn dữ liệu lỗi', () => {
  assert.equal(new Set(rawData.map(x => x.province_name)).size, 34);
  assert.equal(new Set(rawData.map(x => x.ward_code)).size, 3321);
  assert.equal(rawData.length, 3321);
  assert.ok(!JSON.stringify(rawData).includes('\uFFFD'), 'Không còn ký tự lỗi U+FFFD');
  assert.ok(rawData.every(x => x.ward_name === x.ward_name.normalize('NFC')), 'Tên xã/phường phải là NFC');
  assert.ok(!rawData.some(x => x.province_name === 'Tỉnh Bình Định'), 'Không còn tỉnh Bình Định ma');
  const giaLai = rawData.filter(x => x.province_code === '52');
  assert.ok(giaLai.length > 0);
  assert.ok(giaLai.every(x => x.province_name === 'Tỉnh Gia Lai'));
  assert.ok(giaLai.every(x => (x.province_merged_with || []).includes('Bình Định')));
});

test('Cập nhật 2026: Bắc Ninh, Quảng Ninh, Đồng Nai là Thành phố và các xã đã lên phường', () => {
  const byName = new Map(rawData.map(x => [x.ward_name, x]));
  for (const name of ['Phường Bố Hạ', 'Phường Lạng Giang', 'Phường Lộc Ninh', 'Phường Trảng Bom', 'Phường Long Thành', 'Phường Nhơn Trạch']) {
    const entry = byName.get(name);
    assert.ok(entry, `Phải có ${name}`);
    assert.match(entry.province_name, /^Thành phố (Bắc Ninh|Đồng Nai)$/);
    assert.match(entry.province_short_name, /^Thành phố /, 'province_short_name phải giữ tiền tố Thành phố');
  }
  assert.equal(byName.get('Phường Bố Hạ').province_name, 'Thành phố Bắc Ninh');
  assert.equal(byName.get('Phường Long Thành').province_name, 'Thành phố Đồng Nai');
  assert.ok(byName.has('Phường Quảng Ninh') === false, 'Không có phường trùng tên tỉnh');
  assert.equal(new Set(rawData.filter(x => x.province_name === 'Thành phố Quảng Ninh').map(x => x.province_short_name)).size, 1);
});

test('Địa chỉ 2 cấp mới 2026 nhận đúng tên phường sau khi lên thành phố', async () => {
  const boHa = await globalThis.AddressEngine.process('Phường Bố Hạ, Bắc Ninh');
  assert.equal(boHa.ward, 'Phường Bố Hạ');
  assert.equal(boHa.province, 'Thành phố Bắc Ninh');
  assert.equal(boHa.district, '');
  assert.equal(boHa.isTwoLevel, true);

  const boHaCu = await globalThis.AddressEngine.process('Xã Bố Hạ, Bắc Ninh');
  assert.equal(boHaCu.ward, 'Phường Bố Hạ');
  assert.equal(boHaCu.province, 'Thành phố Bắc Ninh');

  const longThanh = await globalThis.AddressEngine.process('Phường Long Thành, Đồng Nai');
  assert.equal(longThanh.ward, 'Phường Long Thành');
  assert.equal(longThanh.province, 'Thành phố Đồng Nai');
});

test('Xã bị chia: tên đường quyết định đúng đơn vị mới, không đoán bừa khi thiếu đường', async () => {
  assert.ok(globalThis.NEW_ADM_DB.split_streets, 'Phải tải được bảng chia xã theo tên đường');
  assert.equal(globalThis.NEW_ADM_DB.split_streets.old_wards.length, 66);

  const tuLien = await globalThis.AddressEngine.process('Số 12 Ngõ 84 phố Tứ Liên, Phường Tứ Liên, Hà Nội');
  assert.equal(tuLien.ward, 'Phường Hồng Hà');
  assert.equal(tuLien.district, '');

  const congViDaoTan = await globalThis.AddressEngine.process('123 Đường Đào Tấn, Phường Cống Vị, Hà Nội');
  assert.equal(congViDaoTan.ward, 'Phường Giảng Võ');

  const congViLieuGiai = await globalThis.AddressEngine.process('123 Đường Liễu Giai, Phường Cống Vị, Hà Nội');
  assert.equal(congViLieuGiai.ward, 'Phường Ngọc Hà');

  const pasteur = await globalThis.AddressEngine.process('123 Đường Pasteur, Phường Nguyễn Thái Bình, TP.HCM');
  assert.equal(pasteur.ward, 'Phường Sài Gòn');
  assert.equal(pasteur.province, 'Thành phố Hồ Chí Minh');

  const ambiguous = await globalThis.AddressEngine.process('Phường Cống Vị, Hà Nội');
  assert.equal(ambiguous.ward, 'Phường Cống Vị', 'Không có tên đường thì giữ đơn vị cũ, không đoán sang Giảng Võ/Ngọc Hà');
  assert.notEqual(ambiguous.ward, 'Phường Giảng Võ');
  assert.notEqual(ambiguous.ward, 'Phường Ngọc Hà');
});

test('Tên có dấu nháy/không dấu nháy và lỗi gõ "H" không bị đổi thành Huyện', async () => {
  assert.match(globalThis.AddressNormalizer.normalize('Thôn 3, Ea H Leo, Đắk Lắk'), /ea h leo/i);
  assert.doesNotMatch(globalThis.AddressNormalizer.normalize('Thôn 3, Ea H Leo, Đắk Lắk'), /huyện leo/i);
  assert.equal(
    globalThis.AddressNormalizer.normalize('h. đông anh, x. vân từ, q.1, tp.hcm'),
    'huyện đông anh, xã vân từ, quận 1, thành phố hcm'
  );

  const eaHLeo = await globalThis.AddressEngine.process("Thôn 3, xã Ea H Leo, Đắk Lắk");
  assert.equal(eaHLeo.ward, "Xã Ea H'Leo");
  assert.ok(eaHLeo.confidence >= 85);

  const phuQuy = await globalThis.AddressEngine.process('Tổ 5, Đặc khu Phú Quý, Lâm Đồng');
  assert.equal(phuQuy.ward, 'Đặc khu Phú Quý');
  assert.equal(phuQuy.province, 'Tỉnh Lâm Đồng');
});
