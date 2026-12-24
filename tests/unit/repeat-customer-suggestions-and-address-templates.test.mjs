import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

console.log('--- Test Suite: Uu tien 4 - Goi y don lap lai & mau dia chi khach hang ---');

await import('../../src/domain/customer/customer-suggestions.js');
const CS = globalThis.CustomerSuggestions;

const makeOrder = (overrides = {}) => ({
  orderCode: 'OD001',
  trackingCode: 'TRK001',
  name: 'Nguyen Van A',
  phone: '0912345678',
  address: '123 Le Loi, Quan 1, TP.HCM',
  codAmount: 150000,
  goods: 'Ao thun',
  note: 'Giao gio hanh chinh',
  submittedAt: '2026-12-01T08:00:00.000Z',
  ...overrides
});

test('normalizePhone chuan hoa so 84 ve 0 va bo ky tu khong phai so', () => {
  assert.equal(CS.normalizePhone('+84 912 345 678'), '0912345678');
  assert.equal(CS.normalizePhone('84912345678'), '0912345678');
  assert.equal(CS.normalizePhone('(091) 234-5678'), '0912345678');
  assert.equal(CS.normalizePhone(''), '');
});

test('buildRepeatOrderSuggestions: khong co lich su -> hasHistory=false', () => {
  const res = CS.buildRepeatOrderSuggestions([], '0912345678');
  assert.equal(res.hasHistory, false);
  assert.equal(res.totalOrders, 0);
  assert.equal(res.latestOrder, null);
  assert.equal(CS.applyRepeatSuggestion({ name: 'X' }, { fields: { name: 'Y' } }).appliedFields.length, 0);
});

test('buildRepeatOrderSuggestions: khach quay lai duoc xep hang, tinh tong COD va goi y dia chi/hang hay dung', () => {
  const now = new Date('2026-12-24T08:00:00.000Z').getTime();
  const orders = [
    makeOrder({ orderCode: 'OD001', submittedAt: '2026-12-01T08:00:00.000Z', codAmount: 150000, address: '123 Le Loi, Quan 1' }),
    makeOrder({ orderCode: 'OD002', trackingCode: 'TRK002', submittedAt: '2026-12-10T08:00:00.000Z', codAmount: 150000, address: '123 Le Loi, Quan 1' }),
    makeOrder({ orderCode: 'OD003', trackingCode: 'TRK003', submittedAt: '2026-12-20T08:00:00.000Z', codAmount: 200000, address: '45 Hai Ba Trung, Quan 3', goods: 'Quan jean' })
  ];
  const res = CS.buildRepeatOrderSuggestions(orders, '0912345678', { now });
  assert.equal(res.hasHistory, true);
  assert.equal(res.totalOrders, 3);
  assert.equal(res.tier, 'repeat');
  assert.equal(res.totalCod, 500000);
  assert.equal(res.mostFrequentCod, 150000);
  assert.equal(res.latestOrder.orderCode, 'OD003');
  assert.equal(res.addressInsights[0].address, '123 Le Loi, Quan 1');
  assert.equal(res.addressInsights[0].count, 2);
  assert.equal(res.daysSinceLastOrder, 4);
  assert.ok(res.addressTemplates.length >= 2);
  assert.ok(res.suggestions.some(item => item.type === 'order' && item.id === 'reuse-latest'));
});

test('buildRepeatOrderSuggestions: khop theo ten khi khong phai so dien thoai, khong tron khach khac', () => {
  const orders = [
    makeOrder({ orderCode: 'A1', trackingCode: 'T1', name: 'Tran Thi B', phone: '0987654321' }),
    makeOrder({ orderCode: 'A2', trackingCode: 'T2', name: 'Nguyen Van A', phone: '0912345678', submittedAt: '2026-12-05T08:00:00.000Z' })
  ];
  const byPhone = CS.buildRepeatOrderSuggestions(orders, '0912345678');
  assert.equal(byPhone.totalOrders, 1);
  assert.equal(byPhone.customerName, 'Nguyen Van A');
  const byName = CS.buildRepeatOrderSuggestions(orders, 'Tran Thi B');
  assert.equal(byName.totalOrders, 1);
  assert.equal(byName.latestOrder.orderCode, 'A1');
});

test('applyRepeatSuggestion mac dinh chi dien o trong, khong ghi de du lieu nguoi dung da nhap', () => {
  const current = { name: 'Khach Tu Nhap', phone: '', address: '', codAmount: 0, productItem: '' };
  const suggestion = { fields: { name: 'Nguyen Van A', phone: '0912345678', address: '123 Le Loi', codAmount: 150000, productItem: 'Ao thun' } };
  const result = CS.applyRepeatSuggestion(current, suggestion);
  assert.equal(result.order.name, 'Khach Tu Nhap');
  assert.equal(result.order.phone, '0912345678');
  assert.equal(result.order.address, '123 Le Loi');
  assert.equal(result.order.codAmount, 150000);
  assert.deepEqual(result.appliedFields.sort(), ['address', 'codAmount', 'phone', 'productItem'].sort());

  const forced = CS.applyRepeatSuggestion(current, suggestion, { overwrite: true });
  assert.equal(forced.order.name, 'Nguyen Van A');
});

test('applyRepeatSuggestion khong bao gio thay doi orderCode cua don moi', () => {
  const current = { orderCode: '', name: '', phone: '' };
  const result = CS.applyRepeatSuggestion(current, { fields: { orderCode: 'OD001', name: 'Nguyen Van A' } });
  assert.equal(result.order.orderCode, '');
  assert.equal(result.order.name, 'Nguyen Van A');
});

test('mau dia chi: tao, upsert theo dia chi chuan hoa, tang useCount, xoa', () => {
  let list = [];
  list = CS.upsertAddressTemplate(list, { label: 'Nha', address: '123 Le Loi, Quan 1', name: 'A', phone: '84912345678' });
  list = CS.upsertAddressTemplate(list, { label: 'Nha', address: '123   le loi, quan 1', name: 'A', phone: '0912345678' });
  assert.equal(list.length, 1);
  assert.equal(list[0].phone, '0912345678');
  const id = list[0].id;
  list = CS.recordAddressTemplateUsage(list, id);
  assert.equal(list[0].useCount, 1);
  assert.ok(list[0].lastUsedAt);
  assert.equal(CS.findAddressTemplate(list, '123 Le Loi Quan 1').id, id);
  list = CS.removeAddressTemplate(list, id);
  assert.equal(list.length, 0);
  assert.equal(CS.createAddressTemplate({ address: '   ' }), null);
});

test('hop dong panel/manifest: co module goi y, co the luu mau dia chi va gan vao panel', () => {
  const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf8'));
  const scripts = manifest.content_scripts[0].js;
  const idxSuggest = scripts.indexOf('src/domain/customer/customer-suggestions.js');
  const idxPanel = scripts.indexOf('frontend/panel/panel.js');
  assert.ok(idxSuggest >= 0, 'customer-suggestions.js phai co trong manifest');
  assert.ok(idxPanel > idxSuggest, 'customer-suggestions.js phai nap truoc panel.js');
  const panel = fs.readFileSync('frontend/panel/panel.js', 'utf8');
  assert.match(panel, /buildRepeatOrderSuggestions/);
  assert.match(panel, /renderRepeatSuggestionCard/);
  assert.match(panel, /saveAddressAsTemplate/);
  assert.match(panel, /renderSavedAddressTemplates/);
  assert.match(panel, /Global|globalThis/);
  const styles = fs.readFileSync('frontend/panel/styling/styles.js', 'utf8');
  assert.match(styles, /\.customer-repeat-suggestions/);
  assert.match(styles, /\.saved-address-templates-card/);
});

test('van ban nguon khong chua mojibake', () => {
  const bad = /(Ã[\u00a1-\u00bf]|Ä‘|Äƒ|Æ°|Æ¡|áº|á»)/;
  for (const file of ['src/domain/customer/customer-suggestions.js', 'frontend/panel/styling/styles.js']) {
    const src = fs.readFileSync(file, 'utf8');
    assert.equal(bad.test(src), false, `${file} khong duoc chua mojibake`);
  }
});
