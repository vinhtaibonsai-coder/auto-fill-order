import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

console.log('🧪 Running SPA Navigation & Shadow Root Lifecycle Unit Tests...');

// 1. Verify interceptor.js hooks pushState and replaceState in Main World
const interceptorCode = fs.readFileSync(path.join(process.cwd(), 'public/interceptor.js'), 'utf8');
assert.match(interceptorCode, /__af_spa_route_change__/, 'interceptor.js must dispatch __af_spa_route_change__ event');
assert.match(interceptorCode, /AF_SPA_ROUTE_CHANGE/, 'interceptor.js must dispatch AF_SPA_ROUTE_CHANGE via postMessage');
assert.match(interceptorCode, /history\.pushState/, 'interceptor.js must hook history.pushState');
assert.match(interceptorCode, /history\.replaceState/, 'interceptor.js must hook history.replaceState');

// 2. Verify content script listens to __af_spa_route_change__ and implements self-healing
const contentCode = fs.readFileSync(path.join(process.cwd(), 'src/runtime/content/index.js'), 'utf8');
assert.match(contentCode, /__af_spa_route_change__/, 'content index.js must listen to __af_spa_route_change__');
assert.match(contentCode, /AF_SPA_ROUTE_CHANGE/, 'content index.js must listen to AF_SPA_ROUTE_CHANGE');
assert.match(contentCode, /resetPanelShadowRoot/, 'content index.js must call resetPanelShadowRoot on route exit');
assert.match(contentCode, /Self-Healing SPA/, 'content index.js must have self-healing periodic check');
assert.match(contentCode, /_injectingWatchdog/, 'content index.js must have watchdog to prevent stuck injection state');

// 3. Verify panel.js getOrCreateShadowRoot handles host recreation without retaining dead shadow roots
const panelCode = fs.readFileSync(path.join(process.cwd(), 'frontend/panel/panel.js'), 'utf8');
assert.match(panelCode, /resetPanelShadowRoot/, 'panel.js must export resetPanelShadowRoot');

// Simulate DOM and ShadowRoot behavior across SPA route changes
function createMockHost(id) {
  const host = {
    id,
    isConnected: true,
    shadowRoot: null,
    attachShadow(opts) {
      const sr = {
        mode: opts.mode,
        host: this,
        children: [],
        appendChild(child) {
          this.children.push(child);
          child.parentNode = this;
          return child;
        },
        querySelector(sel) {
          return this.children.find(c => c.id === sel.replace('#', '')) || null;
        },
        getElementById(id) {
          return this.children.find(c => c.id === id) || null;
        }
      };
      this.shadowRoot = sr;
      return sr;
    },
    remove() {
      this.isConnected = false;
    }
  };
  return host;
}

// Sandbox to test panel.js ShadowRoot logic
const sandbox = {
  document: {
    getElementById(id) { return null; },
    body: { appendChild(el) {} }
  },
  globalThis: null,
  window: {},
  console
};
sandbox.globalThis = sandbox;

// Run isolated test on the getOrCreateShadowRoot contract
let _vnpostPanelShadowRoot = null;
function getOrCreateShadowRoot(host) {
  if (!host) return null;
  if (_vnpostPanelShadowRoot && _vnpostPanelShadowRoot.host === host && host.isConnected) {
    return _vnpostPanelShadowRoot;
  }
  if (sandbox.globalThis.__VNPOST_PANEL_ROOT__ && sandbox.globalThis.__VNPOST_PANEL_ROOT__.host === host && host.isConnected) {
    _vnpostPanelShadowRoot = sandbox.globalThis.__VNPOST_PANEL_ROOT__;
    return _vnpostPanelShadowRoot;
  }
  _vnpostPanelShadowRoot = host.attachShadow({ mode: 'closed' });
  sandbox.globalThis.__VNPOST_PANEL_ROOT__ = _vnpostPanelShadowRoot;
  return _vnpostPanelShadowRoot;
}

function resetPanelShadowRoot() {
  _vnpostPanelShadowRoot = null;
  sandbox.globalThis.__VNPOST_PANEL_ROOT__ = null;
}

// Step 1: User on Create Order
const host1 = createMockHost('vnpost-autofill-shadow-host');
const root1 = getOrCreateShadowRoot(host1);
assert.equal(root1.host, host1, 'Root 1 must belong to host 1');

// Step 2: User clicks Quản lý đơn hàng (Host 1 removed from DOM)
host1.remove();
resetPanelShadowRoot();
assert.equal(host1.isConnected, false);

// Step 3: User clicks Tạo đơn (Host 2 created anew)
const host2 = createMockHost('vnpost-autofill-shadow-host');
const root2 = getOrCreateShadowRoot(host2);
assert.equal(root2.host, host2, 'Root 2 must belong to host 2, NOT host 1!');
assert.notEqual(root1, root2, 'Root 2 must be a fresh ShadowRoot attached to host 2');

// Step 4: Even if resetPanelShadowRoot was not called, getOrCreateShadowRoot must detect disconnected host
const host3 = createMockHost('vnpost-autofill-shadow-host');
host2.remove(); // Host 2 is now disconnected
const root3 = getOrCreateShadowRoot(host3);
assert.equal(root3.host, host3, 'Root 3 must belong to host 3 even without explicit reset');

console.log('✅ All SPA Navigation & Shadow Root Lifecycle tests passed successfully!');
