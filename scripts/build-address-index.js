/**
 * Build Address Precomputed Index
 * Tiền xử lý dữ liệu sáp nhập xã/phường thành các bucket theo tỉnh
 * Phục vụ tra cứu O(1) siêu tốc không mất 300ms runtime build index.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { WARD_MERGER_MAP } from '../src/application/address/database/ward_merger.js';

console.log('⚡ Đang xây dựng Address Prebuilt Index từ ward_merger.js...');
const _nn = (s) => String(s || '').normalize('NFD').toLowerCase().replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const _pp = (s) => _nn(s).replace(/^(tinh|thanh pho|tp\.?|t\.?)\s+/, '').trim();

const buckets = {};
let totalEntries = 0;

for (const [oldKey, newVal] of Object.entries(WARD_MERGER_MAP)) {
  const norm = _nn(oldKey);
  const pMatch = norm.match(/\(([^)]+)\)$/);
  const pTag = pMatch ? _pp(pMatch[1]) : '__general__';
  const newValProv = newVal && newVal.province ? _pp(newVal.province) : '';
  const primaryTag = newValProv || pTag;

  if (!buckets[primaryTag]) buckets[primaryTag] = [];
  buckets[primaryTag].push([oldKey, newVal, norm]);
  totalEntries++;

  if (pTag && pTag !== primaryTag) {
    if (!buckets[pTag]) buckets[pTag] = [];
    buckets[pTag].push([oldKey, newVal, norm]);
  }
}

const outputPath = resolve('src/application/address/database/ward_buckets.json');
writeFileSync(outputPath, JSON.stringify(buckets), 'utf8');

console.log(`✅ Hoàn thành Address Prebuilt Index:`);
console.log(`- Tổng số bản ghi tra cứu: ${totalEntries}`);
console.log(`- Số lượng tỉnh/vùng (buckets): ${Object.keys(buckets).length}`);
console.log(`- Xuất file: ${outputPath}`);
