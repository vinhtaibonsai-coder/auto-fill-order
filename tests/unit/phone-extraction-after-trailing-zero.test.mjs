import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const repoRoot = process.cwd();

function loadOrderProcessor() {
  const parserCode = fs.readFileSync(path.join(repoRoot, 'src', 'application', 'order-parser', 'parser.js'), 'utf8');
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
  return sandbox.OrderProcessor;
}

test('OrderProcessor.parse extracts phone after address ending in 0 (e.g. quận 10) without swallowing phone or leaking COD into address', () => {
  const OrderProcessor = loadOrderProcessor();

  const rawOrder = [
    '📣 Thu Nhi',
    '202kg sa tùng lan',
    'Cod 14.160k+ cước( lô quay lựa quay)',
    'khu c30 thành thái p14 quận 10',
    '0939066579'
  ].join('\n');

  const res = OrderProcessor.parse(rawOrder);
  assert.equal(res.phone, '0939066579');
  assert.equal(res.codAmount, 14160000);
  assert.equal(res.collectFee, true);
  assert.equal(res.parsedWeightGrams, 202000);
  assert.match(res.address, /khu c30 thành thái p14 quận 10/i);
  assert.doesNotMatch(res.address, /Cod\s*14\.160k/i);
});

test('OrderProcessor.parse handles single-line order with quận 10 followed by phone number and keeps quận 10 intact', () => {
  const OrderProcessor = loadOrderProcessor();

  const rawOrder = 'Thu Nhi khu c30 thành thái p14 quận 10 0939066579';
  const res = OrderProcessor.parse(rawOrder);

  assert.equal(res.phone, '0939066579');
  assert.match(res.address, /quận 10/i);
  assert.doesNotMatch(res.address, /0939066579/);
});

test('OrderProcessor.extractPhoneNumbers handles dotted, dashed, +84, 084, landline, and concatenated phones', () => {
  const OrderProcessor = loadOrderProcessor();

  assert.deepEqual(Array.from(OrderProcessor.extractPhoneNumbers('SĐT: 0939.066.579')), ['0939066579']);
  assert.deepEqual(Array.from(OrderProcessor.extractPhoneNumbers('SĐT: 0939-066-579')), ['0939066579']);
  assert.deepEqual(Array.from(OrderProcessor.extractPhoneNumbers('+84 939 066 579')), ['0939066579']);
  assert.deepEqual(Array.from(OrderProcessor.extractPhoneNumbers('(+84) 939066579')), ['0939066579']);
  assert.deepEqual(Array.from(OrderProcessor.extractPhoneNumbers('084939066579')), ['0939066579']);
  assert.deepEqual(Array.from(OrderProcessor.extractPhoneNumbers('Máy bàn: 02838251234')), ['02838251234']);
  assert.deepEqual(Array.from(OrderProcessor.extractPhoneNumbers('09390665790912345678')), ['0939066579', '0912345678']);
});
