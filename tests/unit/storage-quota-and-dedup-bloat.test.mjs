import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = process.cwd();
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), 'utf8');

test('DatabaseManager.jsx removes hardcoded 5242880 quota, recognizes unlimitedStorage, and provides non-destructive optimization', () => {
  const dbJsx = read('src/ui/options/pages/Database/DatabaseManager.jsx');
  assert.doesNotMatch(dbJsx, /5242880/, 'DatabaseManager must not hardcode 5MB (5242880 bytes)');
  assert.match(dbJsx, /unlimitedStorage/, 'DatabaseManager must detect unlimitedStorage permission');
  assert.match(dbJsx, /UNLIMITED_SOFT_SCALE_BYTES\s*=\s*100\s*\*\s*1024\s*\*\s*1024/, 'DatabaseManager must use 100 MB scale when unlimitedStorage is enabled');
  assert.match(dbJsx, /handleOptimizeStorage/, 'DatabaseManager must expose handleOptimizeStorage button');
});

test('storage.js raises local caps to 5000 and eliminates redundant 3rd copy bloat while keeping scoped sync contracts', () => {
  const storageJs = read('src/application/storage.js');
  assert.match(storageJs, /merged\.length\s*>\s*5000/, 'Local storage cache cap must be raised to 5000');
  assert.match(storageJs, /_compactOrderForLocal/, 'storage.js must strip oversized image thumbnails from cached order arrays');
  assert.match(storageJs, /chrome\.storage\.local\.remove\(\['submittedOrders'\]/, '_saveSubmittedOrdersToLocal must clean up duplicate unscoped submittedOrders key');
  assert.doesNotMatch(storageJs, /payload\.savedOrders\s*=\s*orders/, '_saveOrdersToLocal must not duplicate scoped orders into savedOrders');
});

test('service-worker.js avoids writing unscoped duplicate order copies and parse-cache.js raises memory cap', () => {
  const swJs = read('src/runtime/service-worker/service-worker.js');
  const parseCacheJs = read('src/application/cache/parse-cache.js');

  assert.doesNotMatch(swJs, /submittedOrders:\s*mergedSub/, '_autoSyncOrders must not write duplicate global submittedOrders copy');
  assert.doesNotMatch(swJs, /savedOrders:\s*merged/, '_autoSyncOrders must not write duplicate global savedOrders copy');
  assert.match(parseCacheJs, /MAX_MEMORY_ITEMS\s*=\s*2000/, 'ParseCache memory limit must be raised to 2000');
});
