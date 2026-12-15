import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function loadModule(filePath, context = {}) {
  const code = fs.readFileSync(filePath, 'utf8');
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    ...context
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);
  return sandbox;
}

test('OrderParser correctly parses various COD syntax including "cod tổng 1tr"', () => {
  const sandbox = loadModule('src/application/order-parser/parser.js');
  const { OrderProcessor } = sandbox;

  // 1. "cod tổng 1tr"
  const res1 = OrderProcessor.extractCODFromLine('cod tổng 1tr');
  assert.equal(res1.found, true);
  assert.equal(res1.amount, 1000000);
  assert.equal(res1.explicitZero, false);

  // 2. "tổng cod 500k"
  const res2 = OrderProcessor.extractCODFromLine('tổng cod 500k');
  assert.equal(res2.found, true);
  assert.equal(res2.amount, 500000);

  // 3. "thu hộ tổng 1tr2"
  const res3 = OrderProcessor.extractCODFromLine('thu hộ tổng 1tr2');
  assert.equal(res3.found, true);
  assert.equal(res3.amount, 1200000);

  // 4. "tổng tiền 350k"
  const res4 = OrderProcessor.extractCODFromLine('tổng tiền 350k');
  assert.equal(res4.found, true);
  assert.equal(res4.amount, 350000);

  // 5. "cod 0d"
  const res5 = OrderProcessor.extractCODFromLine('cod 0d');
  assert.equal(res5.found, true);
  assert.equal(res5.amount, 0);
  assert.equal(res5.explicitZero, true);

  // 6. "cod tổng 0đ"
  const res6 = OrderProcessor.extractCODFromLine('cod tổng 0đ');
  assert.equal(res6.found, true);
  assert.equal(res6.amount, 0);
  assert.equal(res6.explicitZero, true);

  // 7. Full order parsing with "cod tổng 1tr" (User image 5)
  const rawTextUserImage5 = `Trần Long
08888.66.993
Cty Thảo Long
Đường N2 Cụm CN, An Xá, Lộc An, Tp. Nam Định
kim phong ( acc nhựt lũa )
e135.143
cod tổng 1tr`;

  const order5 = OrderProcessor.parse(rawTextUserImage5);
  assert.equal(order5.codAmount, 1000000);
  assert.equal(order5.codFound, true);
  assert.equal(order5.codExplicitZero, false);
  assert.equal(order5.confidence.warnings.some(w => w.includes('Chưa có tiền COD')), false);

  // 8. Full order parsing with "cod 0d" (User image 4)
  const rawTextUserImage4 = `0971925130, Lê Quốc Công
Số 135, đường Lê Duẫn, khóm Mỹ Tây, phường Mỹ Phú, tp. Cao Lãnh, Đồng Tháp
lê quốc công ( acc diem huong )
e60.281
cod 0d`;

  const order4 = OrderProcessor.parse(rawTextUserImage4);
  assert.equal(order4.codAmount, 0);
  assert.equal(order4.codFound, true);
  assert.equal(order4.codExplicitZero, true);
});

test('JTAdapter overwrites COD input to "0" when order COD is 0', async () => {
  let setInputValueCalls = [];
  const fakeInput = { value: '400,000' };

  const fakeDocument = {
    querySelectorAll: (selector) => {
      if (selector === '.el-form-item') {
        return [{
          innerText: 'Tiền thu hộ COD',
          querySelector: (sub) => (sub === 'input' ? fakeInput : null)
        }];
      }
      return [];
    },
    querySelector: () => null
  };

  const sandbox = {
    document: fakeDocument,
    findFieldInput: () => null,
    JT_SELECTORS: { phoneLabels: [], phoneFallbacks: [], nameLabels: [], nameFallbacks: [] },
    setInputValue: (el, val) => {
      setInputValueCalls.push({ el, val });
      el.value = val;
    },
    setJTGoodsType: async () => true,
    setJTPaymentMethod: () => true,
    resolveJTDefaultWeight: () => 200,
    parsedDataStore: { codFound: true, codExplicitZero: true }
  };

  const env = loadModule('src/domain/carrier/jt/autofill.js', sandbox);
  const JTAdapter = env.JTAdapter || sandbox.JTAdapter;

  // Run fill with COD = 0 (Đơn mới miễn thu tiền sau khi đơn cũ là 400,000đ)
  await JTAdapter.fill('Lê Quốc Công', '0971925130', 'Cao Lãnh, Đồng Tháp', 'e60.281', 0, false);

  const codCall = setInputValueCalls.find(c => c.el === fakeInput);
  assert.ok(codCall, 'Phải gọi setInputValue trên ô nhập COD khi codAmount === 0');
  assert.equal(codCall.val, '0', 'Giá trị set vào ô COD bưu điện phải là "0" để đè 400k cũ');
});

test('VNPostAdapter unchecks COD checkbox and sets "0" when order COD is 0', async () => {
  let clicked = false;
  let inputSetVal = null;
  const fakeCheckbox = {
    checked: true,
    dispatchEvent: () => {},
    closest: () => fakeCheckbox
  };
  const fakeInput = {
    value: '400000',
    dispatchEvent: () => {},
    focus: () => {},
    blur: () => {}
  };

  const fakeDocument = {
    querySelectorAll: (selector) => {
      if (selector.includes('tr')) {
        return [{
          innerText: 'Thu tiền COD (phát hàng thu tiền)',
          querySelector: (sub) => {
            if (sub.includes('checkbox')) return fakeCheckbox;
            return fakeInput;
          }
        }];
      }
      return [];
    },
    querySelector: (selector) => {
      if (selector.includes('PROP0018_CHECK')) return fakeCheckbox;
      if (selector.includes('PROP0018')) return fakeInput;
      return null;
    }
  };

  const sandbox = {
    document: fakeDocument,
    findFieldInput: () => null,
    VNPOST_SELECTORS: { phoneLabels: [], phoneFallbacks: [], nameLabels: [], nameFallbacks: [] },
    isSampleOrderSelected: () => true,
    simulateFullClick: (el) => {
      clicked = true;
      el.checked = false;
    },
    setInputValue: (el, val) => {
      inputSetVal = val;
      el.value = val;
    },
    waitFor: async (fn) => fn(),
    parsedDataStore: { codFound: true, codExplicitZero: true }
  };

  const env = loadModule('src/domain/carrier/vnpost/autofill.js', sandbox);
  const VNPostAdapter = env.VNPostAdapter || sandbox.VNPostAdapter;

  // Điền COD = 0
  await VNPostAdapter.fill('Lê Quốc Công', '0971925130', 'Cao Lãnh, Đồng Tháp', 'e60.281', 0, false);

  assert.equal(clicked, true, 'Phải click bỏ tick checkbox COD khi codAmount === 0');
  assert.equal(fakeCheckbox.checked, false, 'Checkbox COD phải ở trạng thái unchecked');
  assert.equal(inputSetVal, '0', 'Input COD phải được đặt về 0');
});
