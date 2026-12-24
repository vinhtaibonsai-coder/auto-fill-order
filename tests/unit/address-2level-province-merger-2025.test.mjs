import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Mock browser globals
if (typeof globalThis.window === 'undefined') {
  globalThis.window = globalThis;
}

const rawNewAdm = JSON.parse(readFileSync(resolve('src/application/address/database/data-new.json'), 'utf8'));

// Build NEW_ADM_DB structure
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
        place_type: placeType,
        is_merged: !!entry.province_is_merged,
        merged_with: entry.province_merged_with || []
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

// Import application modules
import '../../src/application/address/database/data.js';
import '../../src/application/address/database/province-merger.js';
import '../../src/application/address/aliases.js';
import '../../src/application/address/fuzzy.js';
import '../../src/application/address/normalizer.js';
import '../../src/application/address/database/ward_merger.js';
import '../../src/application/address/rules.js';
import '../../src/application/address/parser.js';
import '../../src/application/address/validator.js';
import '../../src/application/address/sanitizer.js';
import '../../src/application/address/learning.js';
import '../../src/application/address/engine.js';

test('Địa chỉ 2 cấp mới 2025: Bình Chuẩn, Thuận An, Bình Dương gộp chuẩn về TP. Hồ Chí Minh', async (t) => {
  const raw = '254/kdc Tổ 1 Khu Phố Bình Phú Bình Chuẩn Thuận An Bình Dương';
  
  // 1. Phân tích 3 cấp ban đầu (giữ nguyên để bưu điện nhận diện quận/huyện)
  const parsed = AddressParser.parse(raw);
  assert.equal(parsed.province, 'Tỉnh Bình Dương', '3 cấp vẫn bảo lưu Tỉnh Bình Dương cho carrier');
  assert.equal(parsed.ward, 'Bình Chuẩn', 'Nhận diện đúng Phường Bình Chuẩn');
  assert.match(parsed.district, /Thuận An/i, 'Nhận diện đúng Thuận An');

  // 2. Quy đổi 2 cấp mới (resolveTwoLevel)
  const res2Level = await AddressRules.resolveTwoLevel(parsed.ward, parsed.district, parsed.province);
  assert.equal(res2Level.province, 'Thành phố Hồ Chí Minh', '2 cấp mới phải gộp Bình Dương về Thành phố Hồ Chí Minh');
  assert.equal(res2Level.district, '', '2 cấp mới phải bỏ quận/huyện');
  assert.equal(res2Level.ward, 'Phường Thuận Giao', 'Theo bảng đối chiếu chính thức, Phường Bình Chuẩn bị chia; mã 25969 giữ nguyên thành Phường Thuận Giao');
});

test('Province Merger Map: Quy hoạch gộp 29 tỉnh thành 2025 hoạt động chính xác', (t) => {
  const { getMergedProvince } = globalThis;
  assert.equal(getMergedProvince('Tỉnh Bình Dương'), 'Thành phố Hồ Chí Minh');
  assert.equal(getMergedProvince('Bình Dương'), 'Thành phố Hồ Chí Minh');
  assert.equal(getMergedProvince('Bà Rịa - Vũng Tàu'), 'Thành phố Hồ Chí Minh');
  assert.equal(getMergedProvince('Vũng Tàu'), 'Thành phố Hồ Chí Minh');
  assert.equal(getMergedProvince('Tỉnh Bắc Giang'), 'Tỉnh Bắc Ninh');
  assert.equal(getMergedProvince('Tỉnh Kiên Giang'), 'Tỉnh An Giang');
  assert.equal(getMergedProvince('Tỉnh Sóc Trăng'), 'Thành phố Cần Thơ');
  assert.equal(getMergedProvince('Tỉnh Hậu Giang'), 'Thành phố Cần Thơ');
  assert.equal(getMergedProvince('Tỉnh Hải Dương'), 'Thành phố Hải Phòng');
  assert.equal(getMergedProvince('Tỉnh Tiền Giang'), 'Tỉnh Đồng Tháp');
  assert.equal(getMergedProvince('Tỉnh Long An'), 'Tỉnh Tây Ninh');
  
  // Các tỉnh không sáp nhập phải giữ nguyên
  assert.equal(getMergedProvince('Thành phố Hà Nội'), 'Thành phố Hà Nội');
  assert.equal(getMergedProvince('Tỉnh Bình Định'), 'Tỉnh Bình Định', 'Bình Định không bị gộp sang Gia Lai');
  assert.equal(getMergedProvince('Tỉnh Gia Lai'), 'Tỉnh Gia Lai');
});

test('Chống sáp nhập mù: Phường số không bị ép đổi tên nếu không có thông tin 1-1', async (t) => {
  // Phường 6 tại HCM mà không rõ quận cũ -> không đổi tên bừa
  const res = await AddressRules.resolveTwoLevel('Phường 6', '', 'Thành phố Hồ Chí Minh');
  assert.equal(res.ward, 'Phường 6', 'Phường số không bị đổi tên bừa');
  assert.equal(res.province, 'Thành phố Hồ Chí Minh');
});
