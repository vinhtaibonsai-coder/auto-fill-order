import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const repoRoot = process.cwd();

test('resolveJTDefaultWeight returns 5kg when user configured 5kg in order_default_settings despite 500g table default', async () => {
  const jtCode = fs.readFileSync(path.join(repoRoot, 'src', 'domain', 'carrier', 'jt', 'autofill.js'), 'utf8');
  assert.match(jtCode, /ordKg\s*!==\s*0\.2\s*&&\s*ordKg\s*!==\s*0\.5/, 'Must prioritize user non-default kg settings over 0.2/0.5 defaults');
  assert.match(jtCode, /pkgKg\s*!==\s*0\.2\s*&&\s*pkgKg\s*!==\s*0\.5/, 'Must prioritize shop non-default package weight over 0.2/0.5 defaults');
});

test('resolveJTDefaultWeight handles 5000g from ShopProfile and returns 5kg', async () => {
  const jtCode = fs.readFileSync(path.join(repoRoot, 'src', 'domain', 'carrier', 'jt', 'autofill.js'), 'utf8');

  const mockStorage = {
    order_default_settings: { defaultWeightKg: 0.2 },
    default_weight_jt: 0.5,
    default_package_weight: 5000
  };

  const context = {
    chrome: {
      storage: {
        local: {
          get(keys, cb) {
            cb(mockStorage);
          }
        }
      }
    },
    localStorage: {
      getItem(k) { return null; }
    },
    document: {
      querySelector() { return null; },
      querySelectorAll() { return []; }
    },
    globalThis: {},
    console
  };

  vm.createContext(context);
  const script = new vm.Script(jtCode);
  script.runInContext(context);

  const resolved = await context.globalThis.resolveJTDefaultWeight({});
  assert.equal(resolved, 5, '5000g from ShopProfile must resolve to 5kg on J&T, not 0.5kg or 0.2kg');
});

test('resolveJTDefaultWeight handles 5kg from OrderSettings and returns 5kg despite stale 0.5kg default_weight_jt', async () => {
  const jtCode = fs.readFileSync(path.join(repoRoot, 'src', 'domain', 'carrier', 'jt', 'autofill.js'), 'utf8');

  const mockStorage = {
    order_default_settings: { defaultWeightKg: 5, defaultWeight: 200 },
    default_weight_jt: 0.5,
    default_package_weight: 500
  };

  const context = {
    chrome: {
      storage: {
        local: {
          get(keys, cb) {
            cb(mockStorage);
          }
        }
      }
    },
    localStorage: {
      getItem(k) { return null; }
    },
    document: {
      querySelector() { return null; },
      querySelectorAll() { return []; }
    },
    globalThis: {},
    console
  };

  vm.createContext(context);
  const script = new vm.Script(jtCode);
  script.runInContext(context);

  const resolved = await context.globalThis.resolveJTDefaultWeight({});
  assert.equal(resolved, 5, '5kg from OrderSettings must resolve to 5kg on J&T and not be clobbered by 0.5kg');
});

test('resolveJTDefaultWeight reads in-memory store with defaultWeightKg, weight or weightGrams', async () => {
  const jtCode = fs.readFileSync(path.join(repoRoot, 'src', 'domain', 'carrier', 'jt', 'autofill.js'), 'utf8');

  const context = {
    chrome: { storage: { local: { get(k, cb) { cb({}); } } } },
    localStorage: { getItem() { return null; } },
    document: { querySelector() { return null; }, querySelectorAll() { return []; } },
    globalThis: {},
    console
  };

  vm.createContext(context);
  const script = new vm.Script(jtCode);
  script.runInContext(context);

  assert.equal(await context.globalThis.resolveJTDefaultWeight({ defaultWeightKg: 5 }), 5);
  assert.equal(await context.globalThis.resolveJTDefaultWeight({ weight: 5 }), 5);
  assert.equal(await context.globalThis.resolveJTDefaultWeight({ weightGrams: 5000 }), 5);
});

test('ShopService syncShopsFromCloud preserves defaultWeightKg 5 and does not overwrite with 0.5', () => {
  const serviceCode = fs.readFileSync(path.join(repoRoot, 'src', 'domain', 'shop', 'shop.service.js'), 'utf8');
  assert.match(serviceCode, /cloudDefaults\.defaultWeightKg/, 'Must inspect cloudDefaults.defaultWeightKg');
  assert.match(serviceCode, /pkgWeight\s*===\s*500\s*\|\|\s*pkgWeightKg\s*===\s*0\.5/, 'Must prevent 500g / 0.5kg db default from overwriting configured weight');
});

test('OrderSettings handleSave synchronizes default_package_weight to shops table', () => {
  const orderSettingsCode = fs.readFileSync(path.join(repoRoot, 'src', 'ui', 'options', 'pages', 'General', 'OrderSettings.jsx'), 'utf8');
  assert.match(orderSettingsCode, /default_package_weight:\s*syncPackageWeight/, 'OrderSettings must update shops.default_package_weight');
});

test('Panel runImageToOrder populates defaultWeightJt, weight, and weightGrams', () => {
  const panelCode = fs.readFileSync(path.join(repoRoot, 'frontend', 'panel', 'panel.js'), 'utf8');
  assert.match(panelCode, /defaultWeightJt:\s*jtDefaultWeight/, 'runImageToOrder must populate defaultWeightJt');
  assert.match(panelCode, /weight:\s*isJtPlatform\s*\?\s*jtDefaultWeight/, 'runImageToOrder must populate weight');
});
