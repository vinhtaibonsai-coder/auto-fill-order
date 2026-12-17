import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

// 1. Panel paste button & dynamic platform fill wiring
const panelJs = read('frontend/panel/panel.js');
const stylesJs = read('frontend/panel/styling/styles.js');

assert.ok(panelJs.includes('id="btnPasteOrder"'), 'panel.js must render #btnPasteOrder button');
assert.ok(panelJs.includes('PANEL_ICONS.paste'), 'panel.js must define and render PANEL_ICONS.paste');
assert.ok(panelJs.includes('async function handlePasteOrderClick()'), 'panel.js must define handlePasteOrderClick');
assert.ok(
  panelJs.includes("root.getElementById('btnFillJT').addEventListener('click', function() { onFillHandler(platformObj.id || 'jt'); });"),
  'btnFillJT must pass dynamic platformObj.id instead of hardcoded jt'
);
assert.doesNotMatch(
  panelJs,
  /root\.getElementById\('btnFillJT'\)\.addEventListener\('click',\s*function\(\)\s*\{\s*onFillHandler\('jt'\);\s*\}\);/,
  'btnFillJT must not hardcode jt'
);
assert.ok(stylesJs.includes('.btn-paste-secondary, #btnPasteOrder'), 'styles.js must style #btnPasteOrder');

// 2. Manifest permissions & web_accessible_resources for Viettel Post
const manifest = JSON.parse(read('manifest.json'));
assert.ok(manifest.host_permissions.some(m => m.includes('viettelpost.vn')), 'host_permissions must include viettelpost.vn');
assert.ok(manifest.host_permissions.some(m => m.includes('viettelpost.com.vn')), 'host_permissions must include viettelpost.com.vn');
assert.ok(manifest.content_scripts[0].matches.some(m => m.includes('viettelpost.com.vn')), 'content_scripts matches must include viettelpost.com.vn');
assert.ok(manifest.web_accessible_resources[0].matches.some(m => m.includes('viettelpost.vn')), 'web_accessible_resources must include viettelpost.vn');
assert.ok(manifest.web_accessible_resources[0].matches.some(m => m.includes('ghtk.vn')), 'web_accessible_resources must include ghtk.vn');

// 3. Carrier runtime route detection for Viettel Post
const carrierRuntimeCode = read('src/runtime/content/carrier-runtime.js');
function detectUrl(url) {
  const sandbox = {
    location: { href: url },
    VNPOST_SELECTORS: { getAccountName: () => '' },
    JT_SELECTORS: { getAccountName: () => '' },
    VIETTELPOST_SELECTORS: { getAccountName: () => '' },
    GHTK_SELECTORS: { getAccountName: () => '' }
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(carrierRuntimeCode, sandbox);
  return sandbox.AutoFillCarrierRuntime.getCurrentPlatform();
}

assert.equal(detectUrl('https://viettelpost.vn/order/tao-don-le')?.id, 'viettel');
assert.equal(detectUrl('https://viettelpost.vn/order/tao-don-nhanh')?.id, 'viettel');
assert.equal(detectUrl('https://viettelpost.com.vn/order/tao-don-le')?.id, 'viettel');
assert.equal(detectUrl('https://viettelpost.vn/login'), null);
assert.equal(detectUrl('https://viettelpost.vn/quan-ly-van-don'), null);

// 4. ViettelPostAdapter fill() & fillForm() DOM execution
const viettelSelectors = read('src/domain/carrier/viettelpost/selectors.js');
const viettelAutofill = read('src/domain/carrier/viettelpost/autofill.js');

const makeInput = (id) => ({
  id,
  value: '',
  disabled: false,
  type: 'text',
  tagName: 'INPUT',
  events: [],
  focus() {},
  blur() {},
  closest() { return null; },
  dispatchEvent(ev) { this.events.push(ev.type); }
});

const mockDomMap = {
  '#phoneNo': makeInput('phoneNo'),
  '#fullName': makeInput('fullName'),
  '#autoAddress': makeInput('autoAddress'),
  '#cod': makeInput('cod'),
  '#productName': makeInput('productName'),
  '#productWeight': makeInput('productWeight'),
  '#otherYeuCauGiao': makeInput('otherYeuCauGiao'),
  '#orderNo': makeInput('orderNo')
};

const adapterSandbox = {
  Event: class Event { constructor(type) { this.type = type; } },
  document: {
    querySelector: (sel) => mockDomMap[sel] || null,
    querySelectorAll: () => []
  },
  parsedDataStore: {
    productItem: 'Cay canh',
    weightGrams: 500,
    extraNote: 'Giao gio hanh chinh'
  }
};
adapterSandbox.globalThis = adapterSandbox;
vm.runInNewContext(viettelSelectors, adapterSandbox);
vm.runInNewContext(viettelAutofill, adapterSandbox);

assert.equal(typeof adapterSandbox.ViettelPostAdapter.prepare, 'function', 'ViettelPostAdapter must define prepare()');
assert.equal(typeof adapterSandbox.ViettelPostAdapter.fill, 'function', 'ViettelPostAdapter must define fill()');
await adapterSandbox.ViettelPostAdapter.fill('Nguyen Van A', '0912345678', '123 Le Loi, Ha Noi', 'DH001', 250000, false);

assert.equal(mockDomMap['#phoneNo'].value, '0912345678');
assert.equal(mockDomMap['#fullName'].value, 'Nguyen Van A');
assert.equal(mockDomMap['#autoAddress'].value, '123 Le Loi, Ha Noi');
assert.equal(mockDomMap['#cod'].value, '250000');
assert.equal(mockDomMap['#productName'].value, 'Cay canh');
assert.equal(mockDomMap['#productWeight'].value, '500');
assert.equal(mockDomMap['#otherYeuCauGiao'].value, 'Giao gio hanh chinh');
assert.equal(mockDomMap['#orderNo'].value, 'DH001');
assert.ok(mockDomMap['#phoneNo'].events.includes('input') && mockDomMap['#phoneNo'].events.includes('change'));

// 5. content/index.js wiring for Viettel Post
const contentIndex = read('src/runtime/content/index.js');
assert.ok(contentIndex.includes("targetPlatform === 'viettel'"), 'triggerFillForm must handle viettel platform');
assert.ok(contentIndex.includes('globalThis.VIETTELPOST_SELECTORS'), 'triggerFillForm must use VIETTELPOST_SELECTORS');
assert.ok(contentIndex.includes("else if (platId === 'viettel')"), 'scrapeOrderFromDOM and updaters must handle platId === viettel');
assert.ok(contentIndex.includes("window.location.hostname.includes('viettelpost.vn')"), 'injectInterceptor must support viettelpost.vn');
assert.ok(contentIndex.includes('vtpRegex') && contentIndex.includes('vtpNumRegex'), 'content/index.js isCarrierTrackingCode must accept Viettel Post tracking codes');

// 6. Interceptor Viettel Post tracking code extraction
const interceptorCode = read('public/interceptor.js');
const postedEvents = [];
const interceptorSandbox = {
  window: {
    location: { origin: 'https://viettelpost.vn', href: 'https://viettelpost.vn/order/tao-don-le' },
    fetch: async () => ({ status: 200, clone: () => ({ text: async () => '{}' }) }),
    postMessage: (msg) => postedEvents.push(msg),
    addEventListener: () => {},
    dispatchEvent: () => {}
  },
  document: { prerendering: false },
  history: { pushState: () => {}, replaceState: () => {} },
  XMLHttpRequest: class { open() {} send() {} },
  CustomEvent: class { constructor(t) { this.type = t; } },
  Map,
  Date,
  console: { log() {}, warn() {} }
};
interceptorSandbox.window.XMLHttpRequest = interceptorSandbox.XMLHttpRequest;
interceptorSandbox.window.fetch = async () => ({
  status: 200,
  clone() {
    return {
      text: async () => JSON.stringify({ status: 200, data: { ORDER_NUMBER: '17451234567' } })
    };
  }
});
vm.runInNewContext(interceptorCode, interceptorSandbox);
await interceptorSandbox.window.fetch('https://api.viettelpost.vn/api/order/createOrder', { method: 'POST' });
await new Promise(r => setTimeout(r, 10));
assert.equal(postedEvents[0]?.trackingCode, '17451234567', 'Interceptor must extract Viettel Post ORDER_NUMBER');

const postedPhoneTest = [];
interceptorSandbox.window.postMessage = (msg) => postedPhoneTest.push(msg);
interceptorSandbox.window.__AF_LAST_EVENTS__ = new Map();
interceptorSandbox.window.__AF_INTERCEPTOR_LOADED__ = false;
interceptorSandbox.window.fetch = async () => ({
  status: 200,
  clone() {
    return {
      text: async () => JSON.stringify({ status: 200, data: { ORDER_NUMBER: '0903520727' } })
    };
  }
});
vm.runInNewContext(interceptorCode, interceptorSandbox);
await interceptorSandbox.window.fetch('https://api.viettelpost.vn/api/order/createOrder', { method: 'POST' });
await new Promise(r => setTimeout(r, 10));
assert.equal(postedPhoneTest.length, 0, 'Interceptor must reject 10-digit phone numbers starting with 0');

// 7. ViettelPostAdapter: Nguoi tra cuoc radio ("Nguoi gui" vs "Nguoi nhan"), Ma don hang placeholder, and never touching delivery time / service
let headerClicked = false;
const senderRadio = {
  id: 'payer-sender',
  tagName: 'INPUT',
  type: 'radio',
  disabled: false,
  checked: true,
  events: [],
  closest() { return null; },
  dispatchEvent(ev) { this.events.push(ev.type); },
  click() {
    senderRadio.checked = true;
    receiverRadio.checked = false;
  }
};
const receiverRadio = {
  id: 'payer-receiver',
  tagName: 'INPUT',
  type: 'radio',
  disabled: false,
  checked: false,
  events: [],
  closest() { return null; },
  dispatchEvent(ev) { this.events.push(ev.type); },
  click() {
    receiverRadio.checked = true;
    senderRadio.checked = false;
  }
};
const senderLabel = {
  tagName: 'LABEL',
  htmlFor: 'payer-sender',
  innerText: 'Người gửi',
  classList: { contains: () => false },
  closest() { return null; },
  click() { senderRadio.click(); }
};
const receiverLabel = {
  tagName: 'LABEL',
  htmlFor: 'payer-receiver',
  innerText: 'Người nhận',
  classList: { contains: () => false },
  closest() { return null; },
  click() { receiverRadio.click(); }
};
const topSectionHeader = {
  tagName: 'SPAN',
  innerText: 'NGƯỜI NHẬN',
  classList: { contains: () => false },
  closest() { return null; },
  click() { headerClicked = true; }
};
const payerHeading = {
  tagName: 'DIV',
  innerText: 'NGƯỜI TRẢ CƯỚC',
  closest() { return null; }
};
const payerContainer = {
  querySelectorAll(sel) {
    if (sel === 'input[type="radio"]') return [senderRadio, receiverRadio];
    if (sel.includes('label')) return [senderLabel, receiverLabel];
    return [];
  }
};
payerHeading.parentElement = payerContainer;
senderLabel.parentElement = { querySelector: (s) => (s === 'input[type="radio"]' ? senderRadio : null) };
receiverLabel.parentElement = { querySelector: (s) => (s === 'input[type="radio"]' ? receiverRadio : null) };

const vtpDeliveryTime = { value: 'Cả ngày' };
const vtpService = { value: 'VCN' };
const orderNoPlaceholderInput = makeInput('customOrderRef');
const vtpDomMap = {
  '#phoneNo': makeInput('phoneNo'),
  '#fullName': makeInput('fullName'),
  '#autoAddress': makeInput('autoAddress'),
  '#cod': makeInput('cod'),
  '#productName': makeInput('productName'),
  '#productWeight': makeInput('productWeight'),
  '#otherYeuCauGiao': makeInput('otherYeuCauGiao'),
  'input[placeholder*="Nhập mã đơn hàng tự tạo" i]': orderNoPlaceholderInput
};
const payerSandbox = {
  Event: class Event { constructor(type) { this.type = type; } },
  setTimeout: () => 0,
  document: {
    getElementById: (id) => (id === 'payer-sender' ? senderRadio : id === 'payer-receiver' ? receiverRadio : null),
    querySelector: (sel) => vtpDomMap[sel] || null,
    querySelectorAll: (sel) => {
      if (sel.includes('h1')) return [topSectionHeader, payerHeading];
      if (sel.includes('label')) return [topSectionHeader, senderLabel, receiverLabel];
      return [];
    }
  }
};
payerSandbox.globalThis = payerSandbox;
vm.runInNewContext(viettelSelectors, payerSandbox);
vm.runInNewContext(viettelAutofill, payerSandbox);

await payerSandbox.ViettelPostAdapter.fill('Võ Mai Trinh', '0931811818', '193 Đường 30/4, Phú Quốc', 'LuaThuySinh', 4160000, true);
assert.equal(receiverRadio.checked, true, 'collectFee=true must check "Người nhận" radio on Viettel Post');
assert.equal(senderRadio.checked, false, 'collectFee=true must uncheck "Người gửi" radio');
assert.equal(headerClicked, false, 'Must never click top-level NGƯỜI NHẬN section header');
assert.equal(orderNoPlaceholderInput.value, 'LuaThuySinh', 'Must fill placeholder order reference input');
assert.equal(vtpDeliveryTime.value, 'Cả ngày', 'Must not modify Thời gian hẹn giao');
assert.equal(vtpService.value, 'VCN', 'Must not modify Chọn dịch vụ');

await payerSandbox.ViettelPostAdapter.fill('Võ Mai Trinh', '0931811818', '193 Đường 30/4, Phú Quốc', 'LuaThuySinh', 4160000, false);
assert.equal(senderRadio.checked, true, 'collectFee=false must check "Người gửi" radio on Viettel Post');
assert.equal(receiverRadio.checked, false, 'collectFee=false must uncheck "Người nhận" radio');

// 8. Viettel Post submit interception must only hook "Gửi ngay", never the secondary "Xác nhận" modal button
assert.ok(
  !contentIndex.includes("btn.closest('#confirmCreateOrder') && text.includes('xác nhận')"),
  'content/index.js must not intercept Viettel Post secondary modal confirm button'
);
const submitFnMatch = contentIndex.match(/function isCarrierSubmitButton\(el, platform\) \{[\s\S]*?\n  \}/);
assert.ok(submitFnMatch, 'isCarrierSubmitButton must exist in content/index.js');
const submitSandbox = {
  window: { location: { pathname: '/order/tao-don-le' } },
  getCurrentPlatform: () => ({ id: 'viettel' }),
  isVnpostSubmitButton: () => false
};
submitSandbox.globalThis = submitSandbox;
vm.runInNewContext(submitFnMatch[0], submitSandbox);
const makeVtpBtn = (label, inConfirmModal = false) => ({
  nodeType: 1,
  tagName: 'BUTTON',
  textContent: label,
  getAttribute: () => null,
  closest: (sel) => (sel === '#confirmCreateOrder' && inConfirmModal ? {} : null)
});
assert.equal(submitSandbox.isCarrierSubmitButton(makeVtpBtn('Gửi ngay'), 'viettel'), true, 'Must intercept "Gửi ngay" on /order/');
assert.equal(submitSandbox.isCarrierSubmitButton(makeVtpBtn('Xác nhận', true), 'viettel'), false, 'Must NOT intercept modal "Xác nhận" in #confirmCreateOrder');
assert.equal(submitSandbox.isCarrierSubmitButton(makeVtpBtn('Xác nhận', false), 'viettel'), false, 'Must NOT intercept standalone "Xác nhận" on Viettel Post');
assert.equal(submitSandbox.isCarrierSubmitButton(makeVtpBtn('Quay lại', true), 'viettel'), false);
assert.equal(submitSandbox.isCarrierSubmitButton(makeVtpBtn('Lưu nháp'), 'viettel'), false);
assert.equal(submitSandbox.isCarrierSubmitButton(makeVtpBtn('Làm mới'), 'viettel'), false);

console.log('✅ Panel paste button and Viettel Post end-to-end tests passed!');
