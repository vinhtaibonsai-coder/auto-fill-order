import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Mock browser globals for parser and address engine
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

import '../../src/application/address/database/data.js';
import '../../src/application/address/aliases.js';
import '../../src/application/address/fuzzy.js';
import '../../src/application/address/normalizer.js';
import '../../src/application/address/database/ward_merger.js';
import '../../src/application/address/rules.js';
import '../../src/application/address/parser.js';
import '../../src/application/address/validator.js';
import '../../src/application/address/learning.js';
import '../../src/application/address/engine.js';
import '../../src/application/order-parser/parser.js';

test('Địa chỉ 2 cấp mới 2025: Phường Tân Mỹ, HCM được bảo vệ tuyệt đối và không bị sáp nhập sai', async () => {
  const rawAddr = 'Block D27 16.03, Chung cư Belleza, Phường Tân Mỹ, HCM';
  const parsed = await globalThis.AddressEngine.process(rawAddr);

  assert.equal(parsed.province, 'Thành phố Hồ Chí Minh', 'Tỉnh/TP phải là Thành phố Hồ Chí Minh');
  assert.equal(parsed.ward, 'Phường Tân Mỹ', 'Phường phải giữ nguyên Phường Tân Mỹ, không bị đổi sang Tân Uyên hay Thường Tân');
  assert.equal(parsed.district, '', 'Địa chỉ 2 cấp mới không có quận/huyện');
});

test('Bóc tách đơn hàng hỗn hợp: SĐT dính tên, mã đơn dính COD', () => {
  const rawOrder = `Block D27 16.03, Chung cư Belleza, Phường Tân Mỹ, HCM\n0348043027võ trần ( acc nhựt lũa ) e60.205cod 200k`;
  const res = globalThis.OrderProcessor.parse(rawOrder);

  assert.equal(res.phone, '0348043027', 'SĐT phải được bóc tách chính xác');
  assert.match(res.name.toLowerCase(), /võ trần/, 'Tên khách hàng không được dính SĐT');
  assert.ok(!res.name.includes('0348043027'), 'Tên khách hàng không được chứa số điện thoại');
  assert.equal(res.orderCode, 'e60.205', 'Mã đơn e60.205 phải được nhận diện chính xác');
  assert.equal(res.codAmount, 200000, 'COD phải là 200000');
  assert.match(res.address, /Belleza/, 'Địa chỉ giữ nguyên đường/chung cư');
});

test('ward_merger.js đã dọn sạch mapping rác Tân Mỹ -> Tân Uyên / Thường Tân tại HCM', () => {
  const wmFile = readFileSync(resolve('src/application/address/database/ward_merger.js'), 'utf8');
  assert.ok(!wmFile.includes('"Xã Tân Mỹ (Thành phố Hồ Chí Minh)"'), 'Đã xóa mapping rác Xã Tân Mỹ (Thành phố Hồ Chí Minh)');
  assert.ok(!wmFile.includes('"xa tan my (ho chi minh)"'), 'Đã xóa mapping rác xa tan my (ho chi minh)');
});

test('Địa chỉ Quy Nhơn - Bình Định: Phường Đống Đa không bị đổi sang Gia Lai hay Phường Quy Nhơn', async () => {
  const rawOrder = `Hưng Võ
Hưng 61 đường 1 tháng 5 , phường Đống Đa thành phố Quy Nhơn tỉnh Bình Định
0369099179
E80.361
Cod 380k`;

  const parsedOrder = globalThis.OrderProcessor.parse(rawOrder);
  assert.equal(parsedOrder.name, 'Hưng Võ');
  assert.equal(parsedOrder.phone, '0369099179');
  assert.equal(parsedOrder.orderCode, 'E80.361');
  assert.equal(parsedOrder.codAmount, 380000);

  const addrResult = await globalThis.AddressEngine.process(parsedOrder.address);
  assert.equal(addrResult.province, 'Tỉnh Bình Định', 'Tỉnh phải là Tỉnh Bình Định, tuyệt đối không bị đổi sang Gia Lai');
  assert.equal(addrResult.district, 'Thành phố Quy Nhơn', 'Quận/Huyện phải là Thành phố Quy Nhơn');
  assert.equal(addrResult.ward, 'Đống Đa', 'Phường phải là Đống Đa, không bị sáp nhập mù thành Phường Quy Nhơn');
  assert.match(addrResult.street, /61 Đường 1 Tháng 5/i);
  assert.equal(addrResult.warning, '', 'Không có cảnh báo sáp nhập sai');
  assert.ok(!addrResult.fullAddress.includes('Gia Lai'), 'Địa chỉ đầy đủ không được chứa chữ Gia Lai');
});

test('ward_merger.js và data-new.json đã dọn sạch mapping rác Quy Nhơn -> Gia Lai', () => {
  const wmFile = readFileSync(resolve('src/application/address/database/ward_merger.js'), 'utf8');
  assert.ok(!wmFile.includes('"Phường Đống Đa (thành phố Quy Nhơn)": { ward: "Phường Quy Nhơn", province: "Gia Lai" }'), 'Đã xóa mapping rác Đống Đa Quy Nhơn -> Gia Lai');
  assert.ok(!wmFile.includes('"Phường Đống Đa (Tỉnh Gia Lai)": { ward: "Phường Quy Nhơn", province: "Tỉnh Gia Lai" }'), 'Đã xóa mapping rác Đống Đa Gia Lai -> Quy Nhơn');

  const dataNew = JSON.parse(readFileSync(resolve('src/application/address/database/data-new.json'), 'utf8'));
  // Sau sáp nhập 2025, mã tỉnh 52 thuộc Tỉnh Gia Lai (Bình Định được ghi nhận trong province_merged_with).
  const bdBits = dataNew.filter(e => e.province_code === '52');
  assert.ok(bdBits.length > 0, 'Phải có các đơn vị cho tỉnh 52 (Gia Lai)');
  assert.ok(bdBits.every(e => e.province_name === 'Tỉnh Gia Lai'), 'Tất cả các đơn vị mã 52 phải có province_name là Tỉnh Gia Lai');
  assert.ok(bdBits.some(e => (e.province_merged_with || []).includes('Bình Định')), 'Gia Lai phải ghi nhận đã nhận Bình Định');
  assert.ok(!dataNew.some(e => e.province_name === 'Tỉnh Bình Định'), 'Không còn tỉnh Bình Định ma (ghost) trong data-new.json');
});

test('P705 là số phòng, không được nhận thành Phường 705 hoặc đổi Bồ Đề sang Việt Hưng', async () => {
  const rawOrder = `Tai Nguyen
P705, nhà HH2B, đơn nguyên B, chung cư Gia Thuỵ, tổ 16 Phường Bồ Đề, Hà Nội
0986888383
Cod 0đ`;

  const parsedOrder = globalThis.OrderProcessor.parse(rawOrder);
  assert.equal(parsedOrder.name, 'Tai Nguyen');
  assert.equal(parsedOrder.phone, '0986888383');
  assert.equal(parsedOrder.codAmount, 0);
  assert.equal(parsedOrder.codExplicitZero, true);
  assert.match(parsedOrder.address, /^P705,/i, 'P705 phải được giữ trong địa chỉ chi tiết');

  const locallyParsedAddress = globalThis.AddressParser.parse(globalThis.AddressNormalizer.normalize(parsedOrder.address));
  assert.equal(locallyParsedAddress.ward, 'Phường Bồ Đề', 'parser phải ưu tiên cụm hành chính được ghi rõ Phường Bồ Đề');

  const address = await globalThis.AddressEngine.process(parsedOrder.address);
  assert.equal(address.province, 'Thành phố Hà Nội');
  assert.equal(address.ward, 'Phường Bồ Đề');
  assert.doesNotMatch(address.ward, /705|Việt Hưng/i);
  assert.match(address.street, /P705/i, 'số phòng P705 phải nằm trong phần đường/địa chỉ chi tiết');
});

test('Bác sĩ Tuấn Hùng - Định Công Thượng: Phường Định Công không bị nuốt bởi Định Công Thượng', async () => {
  const rawOrder = `Bác sĩ Tuấn Hùng
Số 2b ngõ 18 ngách 61 định công thượng - phường định công - TP Hà Nội
0378003727
E80.370
Cod 550k`;

  const parsedOrder = globalThis.OrderProcessor.parse(rawOrder);
  assert.equal(parsedOrder.name, 'Bác sĩ Tuấn Hùng');
  assert.equal(parsedOrder.phone, '0378003727');
  assert.equal(parsedOrder.orderCode, 'E80.370');
  assert.equal(parsedOrder.codAmount, 550000);

  const addrResult = await globalThis.AddressEngine.process(parsedOrder.address);
  assert.equal(addrResult.province, 'Thành phố Hà Nội');
  assert.equal(addrResult.ward, 'Phường Định Công', 'Phường phải là Phường Định Công, không bị mất do Định Công Thượng');
  assert.ok(addrResult.fullAddress.includes('Phường Định Công'), 'fullAddress phải chứa Phường Định Công');
  assert.match(addrResult.street, /Định Công Thượng/i);
});

test('Gà tươi mạnh hoạch - Vĩnh Khúc - Văn Giang - Hưng Yên: Không bị cắt thành Gà Tư và không gộp mù sang Cần Thơ', async () => {
  const rawOrder = `Gà tươi mạnh hoạch - cầu mới - vĩnh khúc - văn giang - hưng yên 0966889638
david nguyễn ( acc diem huong ) 
e120.448
cod 430k`;

  const parsedOrder = globalThis.OrderProcessor.parse(rawOrder);
  assert.equal(parsedOrder.name, 'david nguyễn');
  assert.equal(parsedOrder.phone, '0966889638');
  assert.equal(parsedOrder.orderCode, 'e120.448');
  assert.equal(parsedOrder.codAmount, 430000);
  assert.match(parsedOrder.address, /vĩnh khúc/i, 'Địa chỉ thô phải chứa Vĩnh Khúc');
  assert.doesNotMatch(parsedOrder.address, /^Gà Tư$/i, 'Địa chỉ không bị cắt cụt thành Gà Tư');

  const addrResult = await globalThis.AddressEngine.process(parsedOrder.address);
  assert.equal(addrResult.province, 'Tỉnh Hưng Yên', 'Tỉnh phải là Tỉnh Hưng Yên, không được thành Cần Thơ');
  assert.equal(addrResult.district, 'Huyện Văn Giang', 'Huyện phải là Huyện Văn Giang');
  assert.equal(addrResult.ward, 'Vĩnh Khúc', 'Xã/Phường phải là Vĩnh Khúc');
  assert.match(addrResult.street, /Gà Tươi/i, 'Phần đường phải giữ nguyên Gà Tươi');

  // Kiểm tra resolveTwoLevel không bị gộp mù về Cần Thơ khi tỉnh rỗng
  const emptyProvRes = await globalThis.AddressRules.resolveTwoLevel('Gà Tư', '', '');
  assert.notEqual(emptyProvRes.province, 'Thành phố Cần Thơ', 'Tỉnh rỗng tuyệt đối không được gộp mù về Cần Thơ');
  assert.equal(emptyProvRes.province, '', 'Tỉnh rỗng phải giữ nguyên rỗng');
});

test('Số nhà kiệt/hẻm có dấu gạch chéo như k18/h30/02 không bị biến thành Huyện 30/02', async () => {
  const rawOrder = `0903520727
k18/h30/02 phan kế bính,hải châu ,tp đà nẵng
khoa nguyễn ( acc nhựt lũa )
e160.01+1 cành
cod 1tr5`;

  const parsedOrder = globalThis.OrderProcessor.parse(rawOrder);
  assert.equal(parsedOrder.phone, '0903520727');
  assert.equal(parsedOrder.name, 'khoa nguyễn');
  assert.equal(parsedOrder.orderCode, 'e160.01');
  assert.equal(parsedOrder.codAmount, 1500000);

  const norm = globalThis.AddressNormalizer.normalize('k18/h30/02 phan kế bính,hải châu ,tp đà nẵng');
  assert.match(norm, /^k18\/h30\/02\b/i);
  assert.doesNotMatch(norm, /huyện/i);

  const address = await globalThis.AddressEngine.process(parsedOrder.address);
  assert.equal(address.province, 'Thành phố Đà Nẵng');
  assert.equal(address.ward, 'Phường Hải Châu');
  assert.equal(address.street, 'K18/H30/02 Phan Kế Bính');
  assert.equal(address.fullAddress, 'K18/H30/02 Phan Kế Bính, Phường Hải Châu, Thành phố Đà Nẵng');

  assert.match(globalThis.AddressNormalizer.normalize('17h, 12a/3b Lê Lợi'), /17h.*12a\/3b/i);
  assert.match(globalThis.AddressNormalizer.normalize('10 x 20 cm, Xã Vĩnh Khúc'), /10 x 20 cm/i);
  assert.equal(globalThis.AddressNormalizer.normalize('p12/q10/hcm'), 'phường 12, quận 10, hcm');
  assert.equal(globalThis.AddressNormalizer.normalize('xóm vực/vân từ/ chuyên mỹ/ hà nội'), 'xóm vực, vân từ, chuyên mỹ, hà nội');
  assert.equal(globalThis.AddressNormalizer.normalize('h. đông anh, x. vân từ, q.1, tp.hcm'), 'huyện đông anh, xã vân từ, quận 1, thành phố hcm');
});
