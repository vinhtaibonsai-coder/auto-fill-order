import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = process.cwd();
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), 'utf8');

test('content/index.js syncs order_defaults from Cloud RPC/shops and wires defaultCod/autoNormalizeAddress/requireReview', () => {
  const contentJs = read('src/runtime/content/index.js');

  assert.match(contentJs, /async function syncOrderDefaultsFromCloud/, 'Must define syncOrderDefaultsFromCloud');
  assert.match(contentJs, /globalThis\.syncOrderDefaultsFromCloud\s*=\s*syncOrderDefaultsFromCloud/, 'Must expose syncOrderDefaultsFromCloud on globalThis');
  assert.match(contentJs, /owner_get_shop_order_defaults/, 'Must query owner_get_shop_order_defaults RPC');
  assert.match(contentJs, /default_package_weight,\s*default_package_note|default_package_weight/, 'Must fallback to shops query with default_package_weight');
  assert.match(contentJs, /visibilitychange/, 'Must re-sync defaults when carrier tab becomes visible');
  assert.match(contentJs, /window\.addEventListener\('focus'/, 'Must re-sync defaults when carrier tab gains focus');
  assert.match(contentJs, /autofill:order-defaults-updated/, 'Must broadcast live order defaults update event');

  // Wire OrderSettings automation flags and defaultCod in handleHybridParsing
  assert.match(contentJs, /localResult\.codFromDefault\s*=\s*true/, 'handleHybridParsing must apply defaultCod when COD is absent');
  assert.match(contentJs, /ordAutoNormalizeAddress\s*!==\s*false\s*&&\s*preferredAddress/, 'handleHybridParsing must respect autoNormalizeAddress toggle');
  assert.match(contentJs, /localResult\.requireReviewOnLowConfidence\s*=\s*ordRequireReviewOnLowConfidence/, 'handleHybridParsing must propagate requireReviewOnLowConfidence');
});

test('service-worker.js pulls order_defaults during _autoSyncConfig', () => {
  const swJs = read('src/runtime/service-worker/service-worker.js');
  assert.match(swJs, /owner_get_shop_order_defaults/, 'Service worker _autoSyncConfig must fetch owner_get_shop_order_defaults');
  assert.match(swJs, /order_default_settings:/, 'Service worker must persist order_default_settings to chrome.storage.local');
  assert.match(swJs, /setTimeout\(_autoSyncConfig,\s*3500\)/, 'Service worker must run initial config sync after boot');
});

test('frontend/panel/panel.js displays synced defaults indicator, manual sync button, and honors autoParse setting', () => {
  const panelJs = read('frontend/panel/panel.js');
  const stylesJs = read('frontend/panel/styling/styles.js');

  assert.match(panelJs, /id="panel-order-defaults-strip"/, 'Panel must render #panel-order-defaults-strip');
  assert.match(panelJs, /id="panel-defaults-summary"/, 'Panel must render #panel-defaults-summary');
  assert.match(panelJs, /id="panel-btn-sync-defaults"/, 'Panel must render manual sync button #panel-btn-sync-defaults');
  assert.match(panelJs, /globalThis\.syncOrderDefaultsFromCloud\(true\)/, 'Manual sync button must trigger forced cloud sync');
  assert.match(panelJs, /autofill:order-defaults-updated/, 'Panel must update indicator live on order defaults update');
  assert.match(panelJs, /autoParse\s*!==\s*false/, 'Panel paste handler must honor order_default_settings.autoParse');
  assert.match(stylesJs, /\.panel-defaults-strip/, 'Panel styles must style .panel-defaults-strip');
});

test('OrderSettings.jsx supports all four carriers (vnpost, jt, viettel, ghtk)', () => {
  const settingsJsx = read('src/ui/options/pages/General/OrderSettings.jsx');
  assert.match(settingsJsx, /value="viettel"/, 'OrderSettings must allow selecting Viettel Post');
  assert.match(settingsJsx, /value="ghtk"/, 'OrderSettings must allow selecting GHTK');
});
