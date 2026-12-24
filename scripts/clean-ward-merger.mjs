import { writeFileSync } from 'node:fs';
import { WARD_MERGER_MAP } from '../src/application/address/database/ward_merger.js';

const cleaned = {};
let removedCount = 0;
for (const [k, v] of Object.entries(WARD_MERGER_MAP)) {
  const kTrim = k.trim();
  const kLower = kTrim.toLowerCase();
  if (
    !kTrim ||
    kTrim.startsWith('- (') ||
    kLower.includes('phần còn lại') ||
    kTrim === '-' ||
    kLower === 'phuong binh chuan' ||
    kLower === 'phuong binh chuan (ho chi minh)' ||
    kLower === 'phường bình chuẩn (thành phố thuận an)' ||
    kLower === 'phường bình chuẩn (thành phố hồ chí minh)'
  ) {
    removedCount++;
    continue;
  }
  cleaned[kTrim] = v;
}

const content = `// Bảng tra cứu sáp nhập xã/phường sau Nghị quyết 2025 (chuẩn hoá)
// Auto-generated & cleaned for Vietnamese Order Parsing
export const WARD_MERGER_MAP = ${JSON.stringify(cleaned, null, 2)};

export default WARD_MERGER_MAP;

if (typeof globalThis !== 'undefined') {
  globalThis.WARD_MERGER_MAP = WARD_MERGER_MAP;
}
`;

writeFileSync('./src/application/address/database/ward_merger.js', content, 'utf8');
console.log(`Cleaned ward_merger.js: removed ${removedCount} entries, preserved ${Object.keys(cleaned).length} valid entries.`);
