import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

console.log('🧪 Running Sender Disambiguation & Recipient Name Protection Unit Tests...');

const source = fs.readFileSync(path.join(process.cwd(), 'src/application/order-parser/parser.js'), 'utf8');
const sandbox = { globalThis: null, console };
sandbox.globalThis = sandbox;
vm.runInNewContext(source, sandbox);
const OrderProcessor = sandbox.OrderProcessor;

// Test 1: User's reported bug case - Recipient "Thành Tài" with carrierAccount "Tài"
const raw1 = [
  'Thành Tài',
  'Nhà trọ An Nông,D/c số 2 đường 38 TÂN TẠO BTAN HCM',
  '0345670539',
  'E80.382',
  'Cod 350k'
].join('\n');

const res1 = OrderProcessor.parse(raw1, {
  carrierAccount: 'Tài',
  activeShopName: 'Lũa Thủy Sinh'
});

assert.equal(res1.name, 'Thành Tài', 'Must preserve customer name "Thành Tài" when carrier account is "Tài"');
assert.equal(res1.phone, '0345670539');
assert.equal(res1.orderCode, 'E80.382');
assert.equal(res1.codAmount, 350000);
assert.ok(res1.confidence.score >= 85, 'Confidence score should be high');
assert.ok(!res1.confidence.warnings.some(w => w.includes('trùng với tài khoản bưu điện')), 'Must not trigger false duplicate sender warning');

// Test 2: Substring carrier names must not filter out other recipient names
const raw2 = [
  'Phương Nam',
  '0912345678',
  'Số 12 phố Huế, Hoàn Kiếm, Hà Nội',
  'Cod 200k'
].join('\n');

const res2 = OrderProcessor.parse(raw2, { carrierAccount: 'Nam' });
assert.equal(res2.name, 'Phương Nam', 'Must preserve "Phương Nam" when carrier account is "Nam"');

// Test 3: Address containing carrier name substring must not be stripped
const raw3 = [
  'Nguyễn Văn A',
  '123 Đường An Dương Vương, Phường 3, Quận 5, HCM',
  '0908123456',
  'Cod 150k'
].join('\n');

const res3 = OrderProcessor.parse(raw3, { carrierAccount: 'An' });
assert.equal(res3.name, 'Nguyễn Văn A');
assert.match(res3.address, /An Dương Vương/i);

// Test 4: Sole customer name on line 0 matching carrierAccount exactly must still be preserved as recipient
const raw4 = [
  'Tài',
  'Số 10 Lý Thường Kiệt, TP Đà Nẵng',
  '0935123456',
  'Cod 100k'
].join('\n');

const res4 = OrderProcessor.parse(raw4, { carrierAccount: 'Tài' });
assert.equal(res4.name, 'Tài', 'Sole customer name on line 0 should remain as recipient');

// Test 5: Real explicit sender signature at the end of the order should still be recognized
const raw5 = [
  'Lê Thị Hương',
  '0988776655',
  'Thôn 3 Xã Ea Tu, TP Buôn Ma Thuột',
  'Cod 500k',
  'Shop Lũa Thủy Sinh'
].join('\n');

const res5 = OrderProcessor.parse(raw5, {
  activeShopName: 'Shop Lũa Thủy Sinh',
  carrierAccount: 'Tài'
});
assert.equal(res5.name, 'Lê Thị Hương');
assert.equal(res5.phone, '0988776655');

console.log('✅ All Sender Disambiguation & Recipient Name tests passed successfully!');
