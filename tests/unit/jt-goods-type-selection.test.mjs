import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

console.log('🧪 Running J&T Goods Type Selection Unit Tests...');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../..');
const selectorsCode = fs.readFileSync(path.join(rootDir, 'src/domain/carrier/jt/selectors.js'), 'utf8');
const autofillCode = fs.readFileSync(path.join(rootDir, 'src/domain/carrier/jt/autofill.js'), 'utf8');

// 1. Kiểm tra selectors contract
assert.ok(selectorsCode.includes('goodsTypeLabels'), 'JT_SELECTORS must define goodsTypeLabels');
assert.ok(selectorsCode.includes('goodsTypeFallbacks'), 'JT_SELECTORS must define goodsTypeFallbacks');
assert.ok(selectorsCode.includes('goodsTypeName'), 'JT_SELECTORS must include prop="goodsTypeName"');
console.log('✅ J&T Goods Type selectors contract verified.');

// 2. Kiểm tra thực thi trong môi trường DOM giả lập (Element-UI Dropdown el-select)
function createMockElement(tagName, props = {}) {
  const listeners = {};
  const el = {
    tagName: tagName.toUpperCase(),
    value: props.value || '',
    innerText: props.text || '',
    textContent: props.text || '',
    classList: {
      contains: (cls) => (props.classes || []).includes(cls)
    },
    attributes: props.attributes || {},
    getAttribute(name) { return this.attributes[name] || null; },
    setAttribute(name, val) { this.attributes[name] = val; },
    parentElement: null,
    closest(selector) {
      if (selector.includes('el-select') && props.isInsideSelect) return props.selectEl || null;
      return null;
    },
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener(evt, fn) {
      listeners[evt] = listeners[evt] || [];
      listeners[evt].push(fn);
    },
    dispatchEvent(evt) {
      if (listeners[evt.type]) listeners[evt.type].forEach(fn => fn(evt));
      return true;
    },
    click() {
      props.clicked = true;
      if (listeners['click']) listeners['click'].forEach(fn => fn({ type: 'click' }));
    }
  };
  return el;
}

const mockInput = createMockElement('input', {
  value: '',
  attributes: { placeholder: 'Chọn loại hàng' },
  isInsideSelect: true
});

const mockDropdownItem1 = createMockElement('li', {
  text: 'Hàng hóa',
  classes: ['el-select-dropdown__item']
});
const mockDropdownItem2 = createMockElement('li', {
  text: 'Fresh',
  classes: ['el-select-dropdown__item']
});
const mockDropdownItem3 = createMockElement('li', {
  text: 'Thư từ',
  classes: ['el-select-dropdown__item']
});

let selectDropdownOpened = false;

mockInput.addEventListener('click', () => {
  selectDropdownOpened = true;
});

let selectedValue = '';
mockDropdownItem1.addEventListener('click', () => {
  selectedValue = 'Hàng hóa';
  mockInput.value = 'Hàng hóa';
});

const mockDoc = {
  querySelector(sel) {
    if (sel.includes('goodsTypeName') || sel.includes('Chọn loại hàng')) {
      return mockInput;
    }
    return null;
  },
  querySelectorAll(sel) {
    if (sel.includes('el-select-dropdown__item') || sel.includes('el-popper li')) {
      return selectDropdownOpened ? [mockDropdownItem1, mockDropdownItem2, mockDropdownItem3] : [];
    }
    if (sel.includes('el-radio')) {
      return [];
    }
    return [];
  }
};

const sandbox = {
  document: mockDoc,
  window: {
    getComputedStyle: () => ({ display: 'block', visibility: 'visible' })
  },
  setTimeout: (fn, ms) => setTimeout(fn, 1),
  Event: class { constructor(type) { this.type = type; } },
  MouseEvent: class { constructor(type) { this.type = type; } },
  simulateFullClick: (el) => { if (el && typeof el.click === 'function') el.click(); },
  findFieldInput: () => null,
  setInputValue: () => {},
  console
};
sandbox.globalThis = sandbox;

vm.createContext(sandbox);
vm.runInContext(selectorsCode, sandbox);
vm.runInContext(autofillCode, sandbox);

assert.equal(typeof sandbox.globalThis.setJTGoodsType, 'function', 'setJTGoodsType must be exported');
assert.equal(typeof sandbox.globalThis.JTAdapter.setGoodsType, 'function', 'JTAdapter.setGoodsType must be exported');

// Chạy test chọn loại hàng
const result = await sandbox.globalThis.setJTGoodsType('Hàng hóa');
assert.equal(result, true, 'setJTGoodsType must succeed');
assert.equal(selectedValue, 'Hàng hóa', 'Hàng hóa must be clicked');
assert.equal(mockInput.value, 'Hàng hóa', 'mockInput value must be updated to Hàng hóa');

console.log('✅ All J&T Goods Type selection unit tests passed 100%!');
