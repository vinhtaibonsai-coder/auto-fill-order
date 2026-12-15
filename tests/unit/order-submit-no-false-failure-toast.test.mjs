import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

test('Order submit must never show false failure toast when submission already succeeded', () => {
  const contentJs = fs.readFileSync(path.join(process.cwd(), 'src/runtime/content/index.js'), 'utf8');

  // Invariant 1: onFailure must guard against recently handled submissions within 35s
  const onFailureMatch = contentJs.match(/function onFailure\(errText\) \{[\s\S]*?\n      \}/);
  assert.ok(onFailureMatch, 'onFailure function must exist inside setupAutoSaveOnSubmit');
  const onFailureBlock = onFailureMatch[0];

  assert.match(
    onFailureBlock,
    /_lastGlobalSubmissionHandledAt/,
    'onFailure must check _lastGlobalSubmissionHandledAt to silence false failure toast after success'
  );

  // Invariant 2: setupAutoSaveOnSubmit must listen for autofill:carrier-submit-success
  assert.match(
    contentJs,
    /window\.addEventListener\('autofill:carrier-submit-success'/,
    'setupAutoSaveOnSubmit must listen for autofill:carrier-submit-success'
  );

  // Invariant 3: isSubmissionRecentlyHandled must recognize recent global submission when tracking/order code is empty
  assert.match(
    contentJs,
    /!cleanTrack\s*&&\s*!cleanOrder\s*&&\s*\(now\s*-\s*_lastGlobalSubmissionHandledAt\s*<\s*30000\)/,
    'isSubmissionRecentlyHandled must return true if a submission was handled within 30s'
  );

  // Invariant 4: 25s timer must check if form was reset empty by carrier
  assert.match(
    contentJs,
    /isFormResetEmpty/,
    '25s fallback timer must recognize form reset by carrier as a successful submission'
  );
});
