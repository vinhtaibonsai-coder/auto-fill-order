import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Import parser
import '../../src/application/address/database/data.js';
import '../../src/application/address/aliases.js';
import '../../src/application/address/fuzzy.js';
import '../../src/application/address/normalizer.js';
import '../../src/application/address/parser.js';
import '../../src/application/order-parser/parser.js';

test('1. parseCollectFee: Robust Negative & Positive Recognition', () => {
  const parseCollectFee = globalThis.OrderProcessor.parseCollectFee;
  assert.ok(typeof parseCollectFee === 'function', 'parseCollectFee must exist');

  // Negative cases (Shop / Người gửi trả cước, Miễn phí) -> MUST BE FALSE
  assert.equal(parseCollectFee('Shop trả cước'), false);
  assert.equal(parseCollectFee('shop tra cuoc'), false);
  assert.equal(parseCollectFee('shop trả ship'), false);
  assert.equal(parseCollectFee('shop chịu cước'), false);
  assert.equal(parseCollectFee('người gửi trả cước'), false);
  assert.equal(parseCollectFee('nguoi gui tra cuoc'), false);
  assert.equal(parseCollectFee('bên gửi trả cước'), false);
  assert.equal(parseCollectFee('thu cước: không'), false);
  assert.equal(parseCollectFee('thu cước: k'), false);
  assert.equal(parseCollectFee('thu cước: ko'), false);
  assert.equal(parseCollectFee('thu cước: shop trả'), false);
  assert.equal(parseCollectFee('thu ship: shop trả'), false);
  assert.equal(parseCollectFee('thu ship: người gửi'), false);
  assert.equal(parseCollectFee('không thu cước'), false);
  assert.equal(parseCollectFee('ko thu cước'), false);
  assert.equal(parseCollectFee('k thu cước'), false);
  assert.equal(parseCollectFee('không thu ship'), false);
  assert.equal(parseCollectFee('freeship'), false);
  assert.equal(parseCollectFee('free ship'), false);
  assert.equal(parseCollectFee('bao ship'), false);
  assert.equal(parseCollectFee('bao cước'), false);
  assert.equal(parseCollectFee('miễn phí vận chuyển'), false);
  assert.equal(parseCollectFee('miễn cước'), false);
  assert.equal(parseCollectFee('đã ck ship'), false);
  assert.equal(parseCollectFee('0k ship'), false);
  assert.equal(parseCollectFee('0đ cước'), false);
  assert.equal(parseCollectFee('10kg đỗ quyên tay cành nhỏ xã thuần mỹ cũ 800k'), false);

  // Positive cases (Khách / Người nhận trả cước, Thu cước) -> MUST BE TRUE
  assert.equal(parseCollectFee('800k + cước'), true);
  assert.equal(parseCollectFee('800k + ship'), true);
  assert.equal(parseCollectFee('800k +cuoc'), true);
  assert.equal(parseCollectFee('thu cước: có'), true);
  assert.equal(parseCollectFee('thu ship: có'), true);
  assert.equal(parseCollectFee('khách trả ship'), true);
  assert.equal(parseCollectFee('khách trả cước'), true);
  assert.equal(parseCollectFee('người nhận trả cước'), true);
  assert.equal(parseCollectFee('nguoi nhan tra cuoc'), true);
  assert.equal(parseCollectFee('cước người nhận'), true);
  assert.equal(parseCollectFee('thu cước'), true);
  assert.equal(parseCollectFee('thu ship'), true);
  assert.equal(parseCollectFee('thu phí ship'), true);
  assert.equal(parseCollectFee('thu cước ship'), true);
});

test('2. DOM Scraper & Sync: VNPost & J&T Fee Detection in content and autofill scripts', () => {
  const contentJs = fs.readFileSync(path.resolve('src/runtime/content/index.js'), 'utf8');
  const vnpostAutofillJs = fs.readFileSync(path.resolve('src/domain/carrier/vnpost/autofill.js'), 'utf8');
  const jtAutofillJs = fs.readFileSync(path.resolve('src/domain/carrier/jt/autofill.js'), 'utf8');
  const panelJs = fs.readFileSync(path.resolve('frontend/panel/panel.js'), 'utf8');

  // Verify scrapeOrderFromDOM has robust radio & checkbox detection on VNPost
  assert.match(contentJs, /ant-radio-wrapper.*collectFee/s, 'scrapeOrderFromDOM must inspect VNPost radio wrappers for fee payer');
  assert.match(contentJs, /shipFeeKeywords.*collectFee/s, 'scrapeOrderFromDOM must inspect VNPost shipFeeKeywords rows');

  // Verify scrapeOrderFromDOM has robust radio detection on J&T
  assert.match(contentJs, /el-radio.*người nhận thanh toán/s, 'scrapeOrderFromDOM must inspect J&T payment method radios');

  // Verify updateSingleCarrierFieldInDOM handles collectFee
  assert.match(contentJs, /field === 'collectFee'/, 'updateSingleCarrierFieldInDOM must handle field === collectFee');
  assert.match(contentJs, /setVNPostShipFee/, 'updateSingleCarrierFieldInDOM must invoke setVNPostShipFee');
  assert.match(contentJs, /setJTPaymentMethod/, 'updateSingleCarrierFieldInDOM must invoke setJTPaymentMethod');

  // Verify setVNPostShipFee and setJTPaymentMethod are exported
  assert.match(vnpostAutofillJs, /globalThis\.setVNPostShipFee\s*=\s*setVNPostShipFee/, 'setVNPostShipFee must be attached to globalThis');
  assert.match(jtAutofillJs, /globalThis\.setJTPaymentMethod\s*=\s*setJTPaymentMethod/, 'setJTPaymentMethod must be attached to globalThis');

  // Verify Approval Modal quick sync button
  assert.match(panelJs, /modal-sync-fee-btn/, 'Approval modal must render quick sync button when fee payer differs');
  assert.match(panelJs, /onUpdateCollectFee/, 'Approval modal must accept and wire onUpdateCollectFee callback');

  // Verify panel rev-fee is clickable to toggle
  assert.match(panelJs, /rev-fee.*__af_fee_bound/s, 'Panel must bind click listener on rev-fee to toggle collectFee');
});
