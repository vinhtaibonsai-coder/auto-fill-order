import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const parserSource = fs.readFileSync(path.join(process.cwd(), 'src/application/order-parser/parser.js'), 'utf8');

function createParser() {
  const sandbox = { globalThis: null, console };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(parserSource, sandbox);
  return sandbox.OrderProcessor;
}

test('Order Parser: Filters chat greeting "Vẫn địa chỉ này a hì" and extracts recipient "Tuyên" from phone line', () => {
  const OrderProcessor = createParser();
  const raw = `Vẫn địa chỉ này a hì
0969977889( Tuyên)
Địa chỉ : 20B Bùi Thị Xuân - P lê Thanh Nghị - Tp Hải Dương`;

  const result = OrderProcessor.parse(raw);
  assert.equal(result.name, 'Tuyên', 'Recipient name must be Tuyên, not chatter phrase');
  assert.equal(result.phone, '0969977889', 'Phone number must match');
  assert.equal(result.address, '20B Bùi Thị Xuân - P lê Thanh Nghị - Tp Hải Dương', 'Address must not include chatter phrase');
  assert.equal(result.extraNote, '', 'extraNote must not be clogged with recipient name');
});

test('Order Parser: Handles similar Vietnamese chatter phrases without misidentifying customer name', () => {
  const OrderProcessor = createParser();

  const cases = [
    {
      raw: `Vẫn địa chỉ cũ nha
0912345678 (Chị Lan)
Số 10 Tràng Thi, Hoàn Kiếm, Hà Nội`,
      expectedName: 'Chị Lan',
      expectedPhone: '0912345678'
    },
    {
      raw: `Giao địa chỉ cũ giúp em
0987654321 - Nam
123 Lê Lợi, Quận 1, HCM`,
      expectedName: 'Nam',
      expectedPhone: '0987654321'
    }
  ];

  for (const c of cases) {
    const res = OrderProcessor.parse(c.raw);
    assert.equal(res.name, c.expectedName);
    assert.equal(res.phone, c.expectedPhone);
    assert.doesNotMatch(res.address, /vẫn địa chỉ|giao địa chỉ cũ/i);
  }
});

test('Panel UI: Ensures expandSourceCard unlocks raw textarea and validation error contains 0đ confirmation action', () => {
  const panelSource = fs.readFileSync(path.join(process.cwd(), 'frontend/panel/panel.js'), 'utf8');
  assert.match(panelSource, /panel-confirm-zero-cod/, 'panel-validation-error must include 0d confirmation button');
  assert.match(panelSource, /panel-open-source-edit/, 'panel-validation-error must include edit raw order button');
  assert.match(panelSource, /txtArea\.disabled\s*=\s*false/, 'expandSourceCard must ensure txtArea is not disabled');
  assert.match(panelSource, /txtArea\.readOnly\s*=\s*false/, 'expandSourceCard must ensure txtArea is not readOnly');
  assert.match(panelSource, /path\.includes\(panel\)/, 'pointerdown outside check must include panel to prevent unwanted auto-collapse');
});
