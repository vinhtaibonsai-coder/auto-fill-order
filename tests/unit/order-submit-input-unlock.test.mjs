import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

test('Order submit and clear must guarantee input field unlock', () => {
  const contentJs = fs.readFileSync(path.join(process.cwd(), 'src/runtime/content/index.js'), 'utf8');
  const panelJs = fs.readFileSync(path.join(process.cwd(), 'frontend/panel/panel.js'), 'utf8');

  // 1. Invariant: handleClearOrder MUST re-enable rawOrderText.disabled = false
  const handleClearOrderMatch = contentJs.match(/function handleClearOrder[\s\S]*?\n  \}/);
  assert.ok(handleClearOrderMatch, 'handleClearOrder must exist in src/runtime/content/index.js');
  const handleClearOrderBlock = handleClearOrderMatch[0];

  assert.match(
    handleClearOrderBlock,
    /rawOrderText\.disabled\s*=\s*false/,
    'handleClearOrder must set rawOrderText.disabled = false'
  );
  assert.match(
    handleClearOrderBlock,
    /btnParse\.disabled\s*=\s*false/,
    'handleClearOrder must set btnParse.disabled = false'
  );

  // 2. Invariant: cleanup() in setupAutoSaveOnSubmit MUST call unlockInputElements
  const setupAutoSaveMatch = contentJs.match(/function setupAutoSaveOnSubmit[\s\S]*?\n  \}/);
  assert.ok(setupAutoSaveMatch, 'setupAutoSaveOnSubmit must exist');
  const setupAutoSaveBlock = setupAutoSaveMatch[0];

  assert.match(
    setupAutoSaveBlock,
    /function unlockInputElements/,
    'setupAutoSaveOnSubmit must define unlockInputElements'
  );
  assert.match(
    setupAutoSaveBlock,
    /function cleanup\(\)\s*\{[\s\S]*?unlockInputElements\(\)/,
    'cleanup() must call unlockInputElements() to ensure UI is never stuck locked'
  );

  // 3. Invariant: resetSourceOrderCard in frontend/panel/panel.js MUST unlock txtArea
  assert.match(
    panelJs,
    /txtArea\.disabled\s*=\s*false/,
    'frontend/panel/panel.js must re-enable txtArea.disabled = false'
  );
  assert.match(
    panelJs,
    /window\.addEventListener\('autofill:carrier-submit-end'/,
    'frontend/panel/panel.js must listen for autofill:carrier-submit-end'
  );
  assert.match(
    panelJs,
    /window\.addEventListener\('order-saved-db'/,
    'frontend/panel/panel.js must listen for order-saved-db to unlock inputs'
  );
});

test('Panel must have dedicated quick paste button', () => {
  const panelJs = fs.readFileSync(path.join(process.cwd(), 'frontend/panel/panel.js'), 'utf8');
  const stylesJs = fs.readFileSync(path.join(process.cwd(), 'frontend/panel/styling/styles.js'), 'utf8');

  // 1. Invariant: panel HTML contains #btnPasteOrder
  assert.match(
    panelJs,
    /id="btnPasteOrder"/,
    'frontend/panel/panel.js must contain btnPasteOrder button'
  );
  assert.match(
    panelJs,
    /handlePasteOrderClick/,
    'frontend/panel/panel.js must define handlePasteOrderClick'
  );

  // 2. Invariant: styles for btnPasteOrder exist
  assert.match(
    stylesJs,
    /#btnPasteOrder/,
    'frontend/panel/styling/styles.js must define styles for #btnPasteOrder'
  );
});
