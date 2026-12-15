import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Mock browser globals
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
import '../../src/application/order-parser/parser.js';

test('Không cắt xén địa chỉ chứa từ vựng tiếng Việt có tận cùng ơi, ạ, dạ, nha (Gà tươi, hoa tươi, bưởi, cưới, v.v.)', async () => {
  const rawInput = `Gà tươi mạnh hoạch - cầu mới - vĩnh khúc - văn giang - hưng yên 0966889638
david nguyễn ( acc diem huong ) 
e120.448
cod 430k`;

  const order = OrderProcessor.parse(rawInput);
  assert.equal(order.name, 'david nguyễn');
  assert.equal(order.phone, '0966889638');
  assert.equal(order.orderCode, 'e120.448');
  assert.equal(order.codAmount, 430000);
  assert.match(order.address, /Gà tươi mạnh hoạch/i, 'Địa chỉ không bị cắt xén thành "Gà Tư"');
  assert.match(order.address, /văn giang/i, 'Địa chỉ giữ nguyên huyện Văn Giang');
  assert.match(order.address, /hưng yên/i, 'Địa chỉ giữ nguyên tỉnh Hưng Yên');

  const addrResult = await AddressEngine.process(order.address, order.phone);
  assert.equal(addrResult.province, 'Tỉnh Hưng Yên');
  assert.match(addrResult.ward, /Vĩnh Khúc/i);
  assert.match(addrResult.district, /Văn Giang/i);
  assert.match(addrResult.street, /Gà Tươi/i);

  // Kiểm tra quy đổi 2 cấp mới (resolveTwoLevel)
  const res2Level = await AddressRules.resolveTwoLevel(addrResult.ward, addrResult.district, addrResult.province);
  assert.equal(res2Level.province, 'Tỉnh Hưng Yên');
  assert.notEqual(res2Level.province, 'Thành phố Cần Thơ', 'Không được hallucinate sang Cần Thơ');
  // Xã Vĩnh Khúc sau sáp nhập 2025 sáp nhập vào Xã Nghĩa Trụ
  assert.equal(res2Level.ward, 'Xã Nghĩa Trụ');
});

test('Các địa chỉ đặc thù khác chứa từ nhạy cảm không bị mất nội dung', async () => {
  const cases = [
    {
      text: `Hoa tươi 83 Đinh Tiên Hoàng, Đa Kao, Quận 1, HCM 0901234567\nNguyễn Văn A\nCOD 150k`,
      expectStreet: 'Hoa tươi 83 Đinh Tiên Hoàng'
    },
    {
      text: `Vựa trái cây tưới tiêu Làng bưởi Tân Triều, Xã Tân Bình, Vĩnh Cửu, Đồng Nai 0912345678\nTrần B\nCOD 0`,
      expectStreet: 'Vựa trái cây tưới tiêu Làng bưởi Tân Triều'
    },
    {
      text: `Tiệm áo cưới Dạ Hội, 120 Trần Phú, Nha Trang, Khánh Hòa 0987654321\nLê C`,
      expectStreet: 'Tiệm áo cưới Dạ Hội, 120 Trần Phú'
    }
  ];

  for (const c of cases) {
    const parsed = OrderProcessor.parse(c.text);
    assert.match(parsed.address, new RegExp(c.expectStreet.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `Địa chỉ phải chứa ${c.expectStreet}`);
  }
});

test('Không bị nhầm giờ 17h thành huyện hoặc 10 x 20 thành xã', () => {
  const norm1 = AddressNormalizer.normalize('Giao sau 17h, 123 Lê Lợi, Phường Bến Nghé, Quận 1, TP.HCM');
  assert.match(norm1, /17h/i);
  assert.doesNotMatch(norm1, /17huyện/i);

  const norm2 = AddressNormalizer.normalize('Hàng 10 x 20 cm, Xã Vĩnh Khúc, Huyện Văn Giang, Tỉnh Hưng Yên');
  assert.match(norm2, /10 x 20/i);
  assert.doesNotMatch(norm2, /10 xã 20/i);
});

test('Quận 2 và Quận 9 tại TP.HCM được chuẩn hóa về Thành phố Thủ Đức', () => {
  const parsedQ2 = AddressParser.parse('Lô A, Quận 2, TP.HCM');
  assert.match(parsedQ2.district, /Thành phố Thủ Đức/i);
  assert.match(parsedQ2.province, /Thành phố Hồ Chí Minh/i);
  assert.notEqual(parsedQ2.district, 'Quận Bình Thạnh');

  const parsedQ9 = AddressParser.parse('123 Đỗ Xuân Hợp, Q9, TP.HCM');
  assert.match(parsedQ9.district, /Thành phố Thủ Đức/i);
  assert.match(parsedQ9.province, /Thành phố Hồ Chí Minh/i);
});
