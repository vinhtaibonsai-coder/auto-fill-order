import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../..');
const readSource = (relativePath) => fs.readFileSync(path.join(rootDir, relativePath), 'utf8');

const overview = readSource('src/ui/options/pages/Overview/Overview.jsx');
const submitted = readSource('src/ui/options/pages/Orders/SubmittedOrders.jsx');
const supabase = readSource('src/infrastructure/supabase/client.js');
const storage = readSource('src/application/storage.js');
const pkg = JSON.parse(readSource('package.json'));

for (const [name, source] of [['Overview', overview], ['SubmittedOrders', submitted]]) {
  assert.match(source, /normalizeCarrierValue/, `${name} must normalize carrier values before rendering`);
  assert.match(source, /JSON\.parse\(raw\)/, `${name} must parse legacy carrier JSON strings`);
  assert.match(source, /value\.ID/, `${name} must support legacy carrier objects with ID`);
  assert.match(source, /J&T Express/, `${name} must render J&T with a readable label`);
}

assert.match(supabase, /_normalizeCarrierCode/, 'Supabase client must normalize carrier codes');
assert.match(supabase, /platform:\s*this\._normalizeCarrierCode\(o\.platform \|\| o\.carrier \|\| o\.carrier_id\)/, 'Bulk upsert must store normalized carrier codes');
assert.match(supabase, /platform:\s*this\._normalizeCarrierCode\(order\.platform \|\| order\.carrier \|\| order\.carrier_id\)/, 'Single upsert must store normalized carrier codes');
assert.match(supabase, /platform:\s*SupabaseCloud\._normalizeCarrierCode\(o\.platform \|\| o\.carrier \|\| o\.carrier_id\)/, 'Cloud fetch must normalize old carrier rows');

assert.match(storage, /function normalizeCarrierCode/, 'Local storage must normalize carrier codes');
assert.match(storage, /order\.platform = normalizeCarrierCode\(order\.platform \|\| order\.carrier \|\| order\.carrier_id\)/, 'Local saves must normalize carrier codes');
assert.match(storage, /key\.includes\('viettel'\).*return 'viettel'/, 'Local storage must canonicalize viettel');
assert.match(storage, /key\.includes\('ghtk'\).*return 'ghtk'/, 'Local storage must canonicalize ghtk');
assert.match(supabase, /key\.includes\('viettel'\).*return 'viettel'/, 'Supabase client must canonicalize viettel');
assert.match(supabase, /key\.includes\('ghtk'\).*return 'ghtk'/, 'Supabase client must canonicalize ghtk');

const indexApp = readSource('src/ui/index/App.jsx');
const indexStyles = readSource('src/ui/index/index-styles.css');
const journeyDrawer = readSource('src/ui/options/components/CarrierJourneyDrawer.jsx');
assert.match(indexApp, /normalizeWorkspaceCarrier/, 'Mobile workspace must normalize all carriers (VNPOST, J&T, Viettel Post, GHTK)');
assert.match(indexApp, /return 'VIETTEL POST'/, 'Mobile workspace must classify viettel as VIETTEL POST');
assert.match(indexApp, /return 'GHTK'/, 'Mobile workspace must classify ghtk as GHTK');
assert.match(indexApp, /key: 'viettel', label: 'Viettel Post'/, 'Mobile workspace must provide Viettel Post filter');
assert.match(indexStyles, /\.carrier-viettel/, 'Mobile workspace CSS must style .carrier-viettel');
assert.match(journeyDrawer, /isViettel\s*=[\s\S]*isVnpost\s*=[\s\S]*!isViettel/, 'CarrierJourneyDrawer must not treat Viettel Post orders as VNPost');

assert.match(pkg.scripts.test, /carrier-platform-normalization\.test\.mjs/, 'Main test script must include carrier normalization coverage');

console.log('Carrier platform normalization tests passed.');
