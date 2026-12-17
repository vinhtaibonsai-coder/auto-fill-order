import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const repoRoot = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(repoRoot, relPath), 'utf8');

function createParserSandbox() {
  const parserCode = read('src/application/order-parser/parser.js');
  const sandbox = {
    console,
    Date,
    Math,
    Number,
    String,
    Array,
    Object,
    RegExp,
    JSON
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(parserCode, sandbox);
  return sandbox;
}

function makeInput(id, opts = {}) {
  return {
    id,
    name: opts.name || id,
    placeholder: opts.placeholder || '',
    disabled: Boolean(opts.disabled),
    readOnly: Boolean(opts.readOnly),
    type: opts.type || 'text',
    value: opts.value || '',
    tagName: 'INPUT',
    events: [],
    focus() {},
    blur() {},
    getAttribute(attr) { return this[attr] || ''; },
    closest() { return null; },
    dispatchEvent(ev) { this.events.push(ev.type); }
  };
}

test('OrderProcessor.parse extracts explicit weight from order text and avoids false positives', () => {
  const { OrderProcessor } = createParserSandbox();

  // 1. Order text with 52kg (e.g. Viettel Post case)
  const r1 = OrderProcessor.parse([
    'Võ Mai Trinh',
    '52kg sa tùng lan (lô đã quay hôm qua)',
    'Cod 4.160k + cước',
    'Bạn gửi về 193 đường 30/4, kp1 Dương Đông, đặc khu Phú Quốc',
    '0931811818'
  ].join('\n'));
  assert.equal(r1.hasExplicitWeight, true);
  assert.equal(r1.parsedWeightGrams, 52000);
  assert.equal(r1.explicitWeightGrams, 52000);

  // 2. Decimal kg and gram/gr units
  const r2 = OrderProcessor.parse('1.5 kg phân thủy sinh\n0903520727\n12 Lê Lợi, Hải Châu, Đà Nẵng');
  assert.equal(r2.parsedWeightGrams, 1500);

  const r3 = OrderProcessor.parse('2,5kg lũa bonsai\n0903520727\n12 Lê Lợi, Hải Châu, Đà Nẵng');
  assert.equal(r3.parsedWeightGrams, 2500);

  const r4 = OrderProcessor.parse('750gr cám tép\n0903520727\n12 Lê Lợi, Hải Châu, Đà Nẵng');
  assert.equal(r4.parsedWeightGrams, 750);

  const r5 = OrderProcessor.parse('500g rêu mini\n0903520727\n12 Lê Lợi, Hải Châu, Đà Nẵng');
  assert.equal(r5.parsedWeightGrams, 500);

  // 3. No false match on COD 'k', house numbers like '5g', '12g/3', or street/alley numbers
  const rNoWeight = OrderProcessor.parse([
    '0903520727',
    'k18/h30/02 số 5g phan kế bính, hải châu, đà nẵng',
    'khoa nguyễn',
    'cod 1tr5'
  ].join('\n'));
  assert.equal(rNoWeight.hasExplicitWeight, false);
  assert.equal(rNoWeight.parsedWeightGrams, 0);
});

test('ViettelPostAdapter prioritizes explicitWeightGrams, respects configured defaults over 200, and skips readonly converted weight', async () => {
  const selectorsCode = read('src/domain/carrier/viettelpost/selectors.js');
  const autofillCode = read('src/domain/carrier/viettelpost/autofill.js');

  // Case A: explicitWeightGrams = 52000 overrides 200 in storage, skips readonly "quy đổi" input
  const convertedWeightEl = makeInput('convertedWeight', {
    name: 'weight',
    readOnly: true,
    placeholder: 'Khối lượng quy đổi từ kích thước hàng hóa'
  });
  const realWeightEl = makeInput('productWeight', { name: 'PRODUCT_WEIGHT' });
  const domMap = {
    '#phoneNo': makeInput('phoneNo'),
    '#fullName': makeInput('fullName'),
    '#autoAddress': makeInput('autoAddress'),
    '#cod': makeInput('cod'),
    '#productName': makeInput('productName'),
    '#productWeight': realWeightEl,
    '#otherYeuCauGiao': makeInput('otherYeuCauGiao'),
    '#orderNo': makeInput('orderNo')
  };

  const sandboxA = {
    Event: class Event { constructor(type) { this.type = type; } },
    setTimeout: null,
    chrome: {
      storage: {
        local: {
          get: (_keys, cb) => cb({
            order_default_settings: { defaultWeight: 200, defaultWeightKg: 0.2 },
            default_weight_vnpost: 200,
            default_package_weight: 200
          })
        }
      }
    },
    localStorage: { getItem: () => null },
    document: {
      querySelector: (sel) => (sel === 'input[name*="weight" i]' ? convertedWeightEl : domMap[sel] || null),
      querySelectorAll: (sel) => (sel === 'input[name*="weight" i]' ? [convertedWeightEl, realWeightEl] : (domMap[sel] ? [domMap[sel]] : []))
    },
    parsedDataStore: {
      productItem: '52kg Sa Tùng Lan',
      explicitWeightGrams: 52000,
      hasExplicitWeight: true,
      weightGrams: 52000,
      defaultWeightVnpost: 200,
      extraNote: ''
    }
  };
  sandboxA.globalThis = sandboxA;
  vm.runInNewContext(selectorsCode, sandboxA);
  vm.runInNewContext(autofillCode, sandboxA);

  await sandboxA.ViettelPostAdapter.fill('Võ Mai Trinh', '0931811818', '193 Đường 30/4', 'LuaThuySinh', 4160000, true);
  assert.equal(realWeightEl.value, '52000', 'ViettelPostAdapter must fill explicit 52000g instead of 200');
  assert.equal(convertedWeightEl.value, '', 'Must never write into readonly converted-weight field');

  // Case B: stale in-memory/defaultWeight 200 must NOT block configured 5000g / 5kg
  realWeightEl.value = '';
  const sandboxB = {
    Event: class Event { constructor(type) { this.type = type; } },
    setTimeout: null,
    chrome: {
      storage: {
        local: {
          get: (_keys, cb) => cb({
            order_default_settings: { defaultWeight: 200, defaultWeightKg: 5 },
            default_weight_vnpost: 200,
            default_package_weight: 5000
          })
        }
      }
    },
    localStorage: { getItem: () => null },
    document: {
      querySelector: (sel) => domMap[sel] || null,
      querySelectorAll: (sel) => (domMap[sel] ? [domMap[sel]] : [])
    },
    parsedDataStore: {
      productItem: 'Hàng hóa',
      weightGrams: 200,
      defaultWeightVnpost: 200
    }
  };
  sandboxB.globalThis = sandboxB;
  vm.runInNewContext(selectorsCode, sandboxB);
  vm.runInNewContext(autofillCode, sandboxB);

  await sandboxB.ViettelPostAdapter.fill('Khách B', '0901234567', '12 Lê Lợi', 'DH02', 0, false);
  assert.equal(realWeightEl.value, '5000', 'ViettelPostAdapter must resolve 5000g from storage instead of locking at 200');
});

test('VNPostAdapter and JTAdapter export resolvers, prioritize explicit weight, and override stale 200/0.2', async () => {
  const vnpostCode = read('src/domain/carrier/vnpost/autofill.js');
  const jtCode = read('src/domain/carrier/jt/autofill.js');

  const vnpSandbox = {
    window: {},
    document: { querySelectorAll: () => [], querySelector: () => null },
    localStorage: { getItem: () => null },
    chrome: {
      storage: {
        local: {
          get: (_keys, cb) => cb({
            order_default_settings: { defaultWeight: 200, defaultWeightKg: 5 },
            default_weight_vnpost: 200,
            default_package_weight: 5000
          })
        }
      }
    },
    globalThis: {},
    console
  };
  vm.createContext(vnpSandbox);
  vm.runInContext(vnpostCode, vnpSandbox);

  assert.equal(typeof vnpSandbox.globalThis.resolveVNPostDefaultWeight, 'function', 'resolveVNPostDefaultWeight must be exported on globalThis');
  assert.equal(await vnpSandbox.globalThis.resolveVNPostDefaultWeight({ defaultWeightVnpost: 200 }), 5000, 'Stale 200 must yield to configured 5000g');
  assert.equal(await vnpSandbox.globalThis.resolveVNPostDefaultWeight({ defaultWeightVnpost: 200, explicitWeightGrams: 52000 }), 52000, 'Explicit order weight 52000g must override shop default');

  const jtSandbox = {
    chrome: {
      storage: {
        local: {
          get: (_keys, cb) => cb({
            order_default_settings: { defaultWeightKg: 0.2, defaultWeight: 200 },
            default_weight_jt: 0.2,
            default_package_weight: 5000
          })
        }
      }
    },
    localStorage: { getItem: () => null },
    document: { querySelector: () => null, querySelectorAll: () => [] },
    globalThis: {},
    console
  };
  vm.createContext(jtSandbox);
  vm.runInContext(jtCode, jtSandbox);

  assert.equal(await jtSandbox.globalThis.resolveJTDefaultWeight({ defaultWeightJt: 0.2 }), 5, 'Stale 0.2kg must yield to configured 5000g (5kg)');
  assert.equal(await jtSandbox.globalThis.resolveJTDefaultWeight({ defaultWeightJt: 5, explicitWeightGrams: 52000 }), 52, 'Explicit order weight 52000g must resolve to 52kg');
});
