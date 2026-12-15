import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

test('PDP Registration Consent Contract (Điều 9 Luật 91/2025/QH15 & Khoản 3 Điều 6 NĐ 356/2025/NĐ-CP)', () => {
  const loginJsx = read('src/ui/options/pages/Auth/Login.jsx');

  // 1. Must define agreePrivacy state initialized to false (un-checked by default)
  assert.match(loginJsx, /const\s+\[agreePrivacy,\s*setAgreePrivacy\]\s*=\s*useState\(false\);/, 'agreePrivacy must be initialized to false (un-checked)');

  // 2. Must reject signup if agreePrivacy is false
  assert.match(loginJsx, /if\s*\(!isLogin\s*&&\s*!agreePrivacy\)/, 'Must block submission when !agreePrivacy');
  assert.match(loginJsx, /setError\(['"]Vui lòng đọc và tích chọn đồng ý với Chính sách bảo vệ dữ liệu cá nhân/, 'Must provide explicit error message');

  // 3. Must render checkbox with link to privacy.html and terms.html
  assert.match(loginJsx, /id="agreePrivacyPolicyCheckbox"/, 'Must render agreePrivacyPolicyCheckbox input');
  assert.match(loginJsx, /checked=\{agreePrivacy\}/, 'Checkbox must be controlled by agreePrivacy state');
  assert.match(loginJsx, /href="privacy\.html"/, 'Checkbox label must link to privacy.html');
  assert.match(loginJsx, /href="terms\.html"/, 'Checkbox label must link to terms.html');

  // 4. CreateShopModal in Admin Dashboard also has pdp consent confirmation
  const createShopJsx = read('src/ui/admin-dashboard/modals/CreateShopModal.jsx');
  assert.match(createShopJsx, /const\s+\[pdpAgreed,\s*setPdpAgreed\]\s*=\s*useState\(false\);/, 'pdpAgreed must be initialized to false');
  assert.match(createShopJsx, /if\s*\(!pdpAgreed\)/, 'Must block creation if !pdpAgreed');
  assert.match(createShopJsx, /id="adminConfirmPdpConsent"/, 'Must render adminConfirmPdpConsent checkbox');
  assert.match(createShopJsx, /href="privacy\.html"/, 'Admin modal must link to privacy.html');

  console.log('✅ PDP Registration Consent contracts verified 100%!');
});
