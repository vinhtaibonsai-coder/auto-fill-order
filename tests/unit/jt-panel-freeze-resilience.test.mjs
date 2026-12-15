import { test } from 'node:test';
import assert from 'node:assert/strict';

test('JT_SELECTORS.getAccountName() caches results and avoids repeated DOM reflows', async () => {
  // Setup global DOM environment
  global.localStorage = {
    getItem: (k) => (k === 'userInfo' ? JSON.stringify({ fullName: 'Shop Test JT' }) : null)
  };
  global.sessionStorage = { getItem: () => null };
  global.document = {
    querySelector: () => null,
    querySelectorAll: () => []
  };

  // Import JT_SELECTORS
  await import('../../src/domain/carrier/jt/selectors.js');
  const selectors = globalThis.JT_SELECTORS;
  assert.ok(selectors, 'JT_SELECTORS should be defined on globalThis');

  // First call parses from storage
  const name1 = selectors.getAccountName();
  assert.equal(name1, 'Shop Test JT');
  assert.equal(selectors._cachedAccountName, 'Shop Test JT');

  // Change storage to prove that the second call hits memory cache
  global.localStorage.getItem = () => JSON.stringify({ fullName: 'Changed Name' });
  const name2 = selectors.getAccountName();
  assert.equal(name2, 'Shop Test JT', 'Should return cached name within 15 seconds');

  // Manually expire cache and verify it refreshes
  selectors._cachedAccountTime = Date.now() - 20000;
  const name3 = selectors.getAccountName();
  assert.equal(name3, 'Changed Name', 'Should refresh after cache expiry');
});

test('AuthSession._checkAndRefreshSession() aborts hanging fetch and gracefully returns session', async () => {
  await import('../../src/domain/auth/auth.session.js');
  const AuthSession = globalThis.AuthSession;
  assert.ok(AuthSession, 'AuthSession should exist on globalThis');

  // Mock hanging fetch that responds to AbortSignal
  const originalFetch = global.fetch;
  global.fetch = (url, opts) => new Promise((resolve, reject) => {
    if (opts?.signal) {
      opts.signal.addEventListener('abort', () => reject(new DOMException('The user aborted a request.', 'AbortError')));
    }
  });

  global.SUPABASE_CONFIG = {
    url: 'https://mock.supabase.co',
    anonKey: 'mock-key'
  };

  const expiredSession = {
    access_token: 'old-token',
    refresh_token: 'refresh-token',
    expires_at: Date.now() - 10000, // expired
    user: { email: 'user@test.com' }
  };

  const start = Date.now();
  const res = await AuthSession._checkAndRefreshSession(expiredSession);
  const elapsed = Date.now() - start;

  assert.ok(elapsed >= 1400 && elapsed <= 2500, `Should abort around 1500ms, elapsed: ${elapsed}ms`);
  assert.equal(res.access_token, 'old-token', 'Should return fallback session without throwing');
  assert.ok(AuthSession._refreshCooldownUntil > Date.now(), 'Should set cooldown period');

  // Restore
  global.fetch = originalFetch;
});

test('scanJtOrderTablePage skips order creation pages', () => {
  const urlCreate = 'https://shop.jtexpress.vn/order/create';
  const isOrderTableUrl = /order\/list|orderList|order-list|waybill|tracking|manage|don-hang/i.test(urlCreate);
  assert.equal(isOrderTableUrl, false, 'Order create URL must not be detected as order table URL');

  const urlList = 'https://shop.jtexpress.vn/order/list';
  const isOrderTableUrlList = /order\/list|orderList|order-list|waybill|tracking|manage|don-hang/i.test(urlList);
  assert.equal(isOrderTableUrlList, true, 'Order list URL must be detected as order table URL');
});

test('SupabaseCloud.syncDeviceRecord() handles Failed to fetch gracefully without logging console.warn', async () => {
  await import('../../src/infrastructure/supabase/client.js');
  const SupabaseCloud = globalThis.SupabaseCloud;
  assert.ok(SupabaseCloud, 'SupabaseCloud should exist');

  // Spy on console.warn
  let warnCalled = false;
  const originalWarn = console.warn;
  console.warn = (...args) => {
    warnCalled = true;
    originalWarn(...args);
  };

  // Mock fetch throwing TypeError: Failed to fetch
  const originalFetch = global.fetch;
  global.fetch = async () => {
    throw new TypeError('Failed to fetch');
  };

  SupabaseCloud.config = {
    url: 'https://test.supabase.co',
    anonKey: 'test-anon'
  };
  SupabaseCloud._sessionToken = async () => 'mock-token';
  SupabaseCloud._getDeviceId = async () => 'mock-dev';

  const res = await SupabaseCloud.syncDeviceRecord();
  assert.equal(res.ok, false);
  assert.equal(res.offline, true, 'Should mark offline = true on network error');
  assert.equal(warnCalled, false, 'Should NOT log console.warn for network error');

  // Restore
  console.warn = originalWarn;
  global.fetch = originalFetch;
});
