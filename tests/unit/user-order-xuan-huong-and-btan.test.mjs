import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const context = { console, setTimeout, clearTimeout, setInterval, clearInterval, Promise, Array, Object, String, Number, Boolean, RegExp, Map, Set, JSON, Math, Date, process };
context.window = context;
context.globalThis = context;
context.global = context;

const files = [
  'src/application/config.js',
  'src/application/address/database/data.js',
  'src/application/address/database/data-new-loader.js',
  'src/application/address/database/province-merger.js',
  'src/application/address/sanitizer.js',
  'src/application/address/normalizer.js',
  'src/application/address/aliases.js',
  'src/application/address/rules.js',
  'src/application/address/fuzzy.js',
  'src/application/address/parser.js',
  'src/application/address/validator.js',
  'src/application/address/learning.js',
  'src/application/address/engine.js',
  'src/application/order-parser/parser.js'
];

for (const file of files) {
  const code = fs.readFileSync(file, 'utf8');
  vm.runInNewContext(code, context, { filename: file });
}

// Case 1: Phường Xuân Hương, Đà Lạt (Image 4 / Request #10)
console.log('--- Testing Case 1: Phường Xuân Hương, Đà Lạt ---');
const raw1 = 'Phòng 6, 129 Huyền Trân Công Chúa, Phường Xuân Hương, Đà Lạt, Lâm Đồng';
const p1 = context.AddressParser.parse(raw1);
console.log('Case 1 result:', p1);
assert.equal(p1.ward, 'Phường Xuân Hương', 'Ward must be Phường Xuân Hương');
assert.equal(p1.district, 'Thành phố Đà Lạt', 'District must be Thành phố Đà Lạt');
assert.equal(p1.province, 'Tỉnh Lâm Đồng', 'Province must be Tỉnh Lâm Đồng');

// Case 2: Nhà trọ An Nông,D/c số 2 đường 38 TÂN TẠO BTAN HCM (Image 2)
console.log('\n--- Testing Case 2: Address with D/c and unseparated BTAN HCM ---');
const raw2 = 'Nhà trọ An Nông,D/c số 2 đường 38 TÂN TẠO BTAN HCM';
const p2 = context.AddressParser.parse(raw2);
console.log('Case 2 result:', p2);
assert.equal(p2.ward, 'Phường Tân Tạo', 'Ward must be Phường Tân Tạo');
assert.equal(p2.district, 'Quận Bình Tân', 'District must be Quận Bình Tân');
assert.equal(p2.province, 'Thành phố Hồ Chí Minh', 'Province must be Thành phố Hồ Chí Minh');
assert.match(p2.street, /Nhà Trọ An Nông/i, 'Street must contain Nhà Trọ An Nông');
assert.match(p2.street, /Số 2 Đường 38/i, 'Street must contain Số 2 Đường 38');

// Case 3: Full order from Image 2 with carrierAccount = 'Tài'
console.log('\n--- Testing Case 3: OrderProcessor.parse full order ---');
const rawOrder = [
  'Thành Tài',
  'Nhà trọ An Nông,D/c số 2 đường 38 TÂN TẠO BTAN HCM',
  '0345670539',
  'E80.382',
  'Cod 350k'
].join('\n');

const parsedOrder = context.OrderProcessor.parse(rawOrder, { carrierAccount: 'Tài', activeShopName: 'Shop Lũa Thủy Sinh' });
console.log('Case 3 OrderProcessor result:', parsedOrder);
assert.equal(parsedOrder.name, 'Thành Tài', 'Recipient name must be Thành Tài');
assert.equal(parsedOrder.phone, '0345670539');
assert.equal(parsedOrder.orderCode, 'E80.382');
assert.equal(parsedOrder.codAmount, 350000);
assert.ok(parsedOrder.confidence.score >= 85, 'Confidence score must be >= 85');

console.log('\n🎉 ALL USER CASES PASSED PERFECTLY!');
