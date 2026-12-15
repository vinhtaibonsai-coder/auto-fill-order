import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

test('1. Service Worker has <= 22s gateway timeout and 24s watchdog to prevent MV3 message channel close', () => {
  const swCode = read('src/runtime/service-worker/service-worker.js');

  // Verify fetch abort timer is <= 25000ms (Chrome kills SW at 30s)
  assert.match(swCode, /setTimeout\(\(\)\s*=>\s*controller\.abort\(\),\s*22000\)/, 'Service worker abort timer must be 22s');

  // Verify watchdog timer in runVisionOcr
  assert.match(swCode, /if\s*\(message\.action\s*===\s*'runVisionOcr'\)[\s\S]*?watchdogTimer\s*=\s*setTimeout\(/, 'runVisionOcr must have a watchdog timer');

  // Verify watchdog timer in runGeminiVision
  assert.match(swCode, /if\s*\(message\.action\s*===\s*'runGeminiVision'\)[\s\S]*?watchdogTimer\s*=\s*setTimeout\(/, 'runGeminiVision must have a watchdog timer');
  assert.match(swCode, /clearTimeout\(watchdogTimer\)/, 'Watchdog timer must be cleared upon resolution or rejection');
});

test('2. AI Gateway edge function uses valid Gemini models without bogus 404 retries', () => {
  const gatewayCode = read('supabase/functions/ai-gateway/index.ts');

  // Verify no bogus 3.6 flash models
  assert.doesNotMatch(gatewayCode, /gemini-3\.6-flash/, 'Must not contain non-existent gemini-3.6-flash model');
  assert.doesNotMatch(gatewayCode, /gemini-3\.8-flash/, 'Must not contain non-existent gemini-3.8-flash model');
  assert.doesNotMatch(gatewayCode, /gemini-3\.7-flash/, 'Must not contain non-existent gemini-3.7-flash model');
  assert.doesNotMatch(gatewayCode, /gemini-3\.5-flash-lite/, 'Must not contain non-existent gemini-3.5-flash-lite model');

  // Verify real models are prioritized
  assert.ok(gatewayCode.includes("'gemini-2.0-flash'"), 'Must prioritize gemini-2.0-flash');
  assert.ok(gatewayCode.includes("'gemini-1.5-flash'"), 'Must include gemini-1.5-flash');
});

test('3. Panel.js has Google Vision OCR fallback and sanitizes message channel errors', () => {
  const panelCode = read('frontend/panel/panel.js');

  // Verify fallback to runVisionOcr
  assert.ok(panelCode.includes("action: 'runVisionOcr'"), 'panel.js must have fallback to runVisionOcr');

  // Verify error sanitization
  assert.ok(panelCode.includes('message channel closed'), 'panel.js must intercept message channel closed errors');
  assert.ok(panelCode.includes('listener indicated'), 'panel.js must intercept listener indicated errors');
  assert.doesNotMatch(panelCode, /imgOcrStatusText\.textContent\s*=\s*'⚠️ '\s*\+\s*\(err\.message\s*\|\|\s*'Lỗi bóc tách ảnh'\);/, 'panel.js must not leak raw err.message without sanitization');
});
