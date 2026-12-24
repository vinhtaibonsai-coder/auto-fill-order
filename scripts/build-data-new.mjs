/**
 * Sinh lại dữ liệu hành chính 2 cấp cho Address Engine từ nguồn công khai:
 *  1. thanglequoc/vietnamese-provinces-database (34 tỉnh, 3.321 xã/phường, đã gồm thay đổi 2026)
 *  2. AnDpTri/vietnamese-address-normalization: bảng đối chiếu xã cũ -> xã mới (10.571 dòng)
 *  3. AnDpTri/vietnamese-address-normalization: bảng tra xã bị chia theo tên đường (197 dòng / 66 xã cũ)
 *
 * Chạy: node scripts/build-data-new.mjs
 * Kết quả ghi vào:
 *  - src/application/address/database/data-new.json
 *  - src/application/address/database/ward-split-streets.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '..', 'src/application/address/database');

const SOURCES = {
  provinces: 'https://raw.githubusercontent.com/thanglequoc/vietnamese-provinces-database/8b78ba5118715e1fa81769286724db79346abf52/json/vn_only_simplified_json_generated_data_vn_units_minified.json',
  conversion: 'https://raw.githubusercontent.com/AnDpTri/vietnamese-address-normalization/1f1adc540fc6a3fe1ade89d9104c70bd951b8847/data/clean/doi_chieu_xa_cu_moi.csv',
  splitStreets: 'https://raw.githubusercontent.com/AnDpTri/vietnamese-address-normalization/1f1adc540fc6a3fe1ade89d9104c70bd951b8847/data/xa_chia_theo_duong/bang_xa_chia_theo_duong.csv',
};

// Cho phép dùng bản tải sẵn khi phát triển offline: ADDRESS_SOURCE_DIR=...
const CACHE_DIR = process.env.ADDRESS_SOURCE_DIR || '';

async function readSource(name, url) {
  if (CACHE_DIR) {
    const local = path.join(CACHE_DIR, name);
    if (fs.existsSync(local)) return fs.readFileSync(local, 'utf8');
  }
  const res = await fetch(url, { headers: { 'User-Agent': 'auto-fill-order-data-builder' } });
  if (!res.ok) throw new Error(`Không tải được ${url}: HTTP ${res.status}`);
  return await res.text();
}

function parseCsv(text) {
  const t = String(text || '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (quoted) {
      if (ch === '"') {
        if (t[i + 1] === '"') { cur += '"'; i++; } else quoted = false;
      } else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cur); cur = ''; }
    else if (ch === '\n') {
      row.push(cur); cur = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else if (ch !== '\r') cur += ch;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  const header = rows.shift() || [];
  return rows.map(r => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
}

// Chuẩn hóa vị trí dấu thanh kiểu mới (Hòa/Thúy) thống nhất với dữ liệu/app.
// Chỉ đổi ở cuối âm tiết; bảo toàn Hoàng, Khoái, Quỳnh, Huỳnh, Quý... (q + uy không đổi).
function newToneStyle(input) {
  const s = String(input || '').normalize('NFC');
  const map = {
    'oà': 'òa', 'oá': 'óa', 'oả': 'ỏa', 'oã': 'õa', 'oạ': 'ọa',
    'oè': 'òe', 'oé': 'óe', 'oẻ': 'ỏe', 'oẽ': 'õe', 'oẹ': 'ọe',
  };
  let out = s;
  for (const [from, to] of Object.entries(map)) {
    const fromU = 'O' + from.slice(1);
    const toU = 'Ò' + to.slice(1);
    out = out
      .replace(new RegExp(from + '(?!\\p{L})', 'gu'), to)
      .replace(new RegExp(fromU + '(?!\\p{L})', 'gu'), toU);
  }
  const uMap = {
    'uỳ': 'ùy', 'uý': 'úy', 'uỷ': 'ủy', 'uỹ': 'ũy', 'uỵ': 'ụy',
    'Uỳ': 'Ùy', 'Uý': 'Úy', 'Uỷ': 'Ủy', 'Uỹ': 'Ũy', 'Uỵ': 'Ụy',
  };
  for (const [from, to] of Object.entries(uMap)) {
    out = out.replace(new RegExp('(?<![qQ])' + from + '(?!\\p{L})', 'gu'), to);
  }
  return out;
}

const stripProvincePrefix = (s) => newToneStyle(String(s || '').trim()).replace(/^(Tỉnh|Thành phố)\s+/i, '').trim();
const normText = (s) => String(s || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();

async function main() {
  const [provinceRaw, conversionRaw, splitRaw] = await Promise.all([
    readSource('latest-provinces.json', SOURCES.provinces),
    readSource('ref-doichieu.csv', SOURCES.conversion),
    readSource('ref-xachia.csv', SOURCES.splitStreets),
  ]);

  const latest = JSON.parse(provinceRaw);
  const conv = parseCsv(conversionRaw);
  const splitRows = parseCsv(splitRaw);
  const oldLocalPath = path.join(OUT_DIR, 'data-new.json');
  const oldLocal = fs.existsSync(oldLocalPath) ? JSON.parse(fs.readFileSync(oldLocalPath, 'utf8')) : [];

  // Metadata cũ (mã tỉnh viết tắt, trung tâm hành chính) theo tên tỉnh để giữ tương thích UI.
  const oldMetaByName = new Map();
  for (const x of oldLocal) {
    const name = stripProvincePrefix(x.province_name).toLowerCase();
    if (name && !oldMetaByName.has(name)) {
      oldMetaByName.set(name, {
        codeShort: x.province_code_short || '',
        center: x.administrative_center || '',
      });
    }
  }

  // 1. Tỉnh/thành phố
  const provByCore = new Map();
  const provinces = [];
  for (const p of latest) {
    const full = newToneStyle(String(p.FullName || '').trim());
    const isCity = /^Thành phố\s+/i.test(full);
    const shortName = isCity ? full : full.replace(/^Tỉnh\s+/i, '').trim();
    const shortCore = stripProvincePrefix(shortName);
    const meta = oldMetaByName.get(shortCore.toLowerCase()) || {};
    const prov = {
      code: p.Code,
      name: full,
      shortName,
      shortCore,
      placeType: isCity ? 'Thành phố Trung Ương' : 'Tỉnh',
      codeShort: meta.codeShort || p.Code,
      center: meta.center || '',
    };
    provinces.push(prov);
    provByCore.set(shortCore.toLowerCase(), prov);
  }
  if (provinces.length !== 34) throw new Error(`Số tỉnh/thành phố bất thường: ${provinces.length}`);

  // 2. Tỉnh cũ -> tỉnh mới (province_merged_with)
  const mergedByCore = new Map();
  for (const r of conv) {
    const oldCore = stripProvincePrefix(r.ten_tinh_cu);
    const newCore = stripProvincePrefix(r.ten_tinh_moi);
    if (!mergedByCore.has(newCore)) mergedByCore.set(newCore, new Set());
    mergedByCore.get(newCore).add(oldCore);
  }
  const mergedByProvCode = new Map();
  for (const p of provinces) {
    const merged = [...(mergedByCore.get(p.shortCore) || new Set())]
      .filter(o => o.toLowerCase() !== p.shortCore.toLowerCase())
      .sort((a, b) => a.localeCompare(b, 'vi'));
    mergedByProvCode.set(p.code, merged);
  }

  // 3. Xã/phường mới
  const wardByCode = new Map();
  const wardsByProvCode = new Map();
  for (const p of latest) {
    const prov = provinces.find(x => x.code === p.Code);
    const list = [];
    for (const w of p.Wards) {
      const entry = {
        ward_name: newToneStyle(String(w.FullName || '').trim()),
        ward_code: w.Code,
        province_code: p.Code,
        province_name: prov.name,
        province_short_name: prov.shortName,
        province_code_short: prov.codeShort,
        place_type: prov.placeType,
        has_merger: false,
        old_units: [],
        old_units_count: 0,
        merger_details: '',
        province_is_merged: false,
        province_merged_with: [],
        administrative_center: prov.center,
      };
      if (wardByCode.has(w.Code)) throw new Error(`Trùng mã xã/phường: ${w.Code}`);
      wardByCode.set(w.Code, entry);
      list.push(entry);
    }
    wardsByProvCode.set(p.Code, list);
  }
  if (wardByCode.size !== 3321) throw new Error(`Số xã/phường bất thường: ${wardByCode.size}`);

  for (const r of conv) {
    if (!wardByCode.has(r.ma_xa_moi)) throw new Error(`Mã xã mới không có trong dữ liệu tỉnh: ${r.ma_xa_moi}`);
  }

  // 4. old_units từ bảng đối chiếu chính thức
  const rowsByOldCode = new Map();
  for (const r of conv) {
    if (!rowsByOldCode.has(r.ma_xa_cu)) rowsByOldCode.set(r.ma_xa_cu, { oldName: r.ten_xa_cu.trim(), rows: [] });
    rowsByOldCode.get(r.ma_xa_cu).rows.push(r);
  }

  const pushOld = (newCode, text) => {
    const e = wardByCode.get(newCode);
    if (!e.old_units.includes(text)) e.old_units.push(text);
  };

  // Trùng tên xã cũ trong cùng tỉnh (vd "Phường 10" ở nhiều quận) -> chú thích (quận/huyện cũ)
  // để parser không đoán bừa; khi trùng đúng 1 đích thì giữ tên trơn.
  const plainContribs = [];
  const contrib = (oldCode, oldDistrict, newCode, text) => {
    plainContribs.push({ oldCode, oldDistrict, newCode, text });
  };

  let splitPrimary = 0;
  let splitAmbiguous = 0;
  for (const [oldCode, info] of rowsByOldCode) {
    const targets = new Map();
    for (const r of info.rows) {
      if (!targets.has(r.ma_xa_moi)) targets.set(r.ma_xa_moi, []);
      targets.get(r.ma_xa_moi).push(r);
    }
    const oldName = newToneStyle(info.oldName);
    const oldDistrict = newToneStyle(String(info.rows[0].ten_huyen_cu || '').trim());
    if (targets.size === 1) {
      contrib(oldCode, oldDistrict, [...targets.keys()][0], oldName);
      continue;
    }
    // Xã cũ bị chia: ưu tiên đích giữ nguyên mã xã cũ hoặc nhận toàn bộ dân số.
    const primaryCodes = [];
    for (const [newCode, trows] of targets) {
      if (newCode === oldCode || trows.some(r => /toàn bộ dân số/i.test(r.ghi_chu))) primaryCodes.push(newCode);
    }
    if (primaryCodes.length === 1) {
      splitPrimary++;
      const primary = primaryCodes[0];
      contrib(oldCode, oldDistrict, primary, oldName);
      const primaryName = wardByCode.get(primary).ward_name;
      for (const newCode of targets.keys()) {
        if (newCode === primary) continue;
        pushOld(newCode, `${oldName} (phần còn lại sau khi sáp nhập vào ${primaryName})`);
      }
    } else {
      splitAmbiguous++;
      // Không xác định được đích chính -> để tên trơn ở mọi đích để parser coi là mơ hồ.
      for (const newCode of targets.keys()) contrib(oldCode, oldDistrict, newCode, oldName);
    }
  }

  const byProvName = new Map();
  for (const c of plainContribs) {
    const provCode = wardByCode.get(c.newCode).province_code;
    const key = provCode + '|' + normText(c.text);
    if (!byProvName.has(key)) byProvName.set(key, { targets: new Set(), items: [] });
    byProvName.get(key).targets.add(c.newCode);
    byProvName.get(key).items.push(c);
  }
  let annotatedCollisions = 0;
  for (const g of byProvName.values()) {
    if (g.targets.size <= 1) {
      for (const c of g.items) pushOld(c.newCode, c.text);
    } else {
      for (const c of g.items) {
        annotatedCollisions++;
        pushOld(c.newCode, c.text + (c.oldDistrict ? ` (${c.oldDistrict})` : ''));
      }
    }
  }

  // 5. Hoàn thiện entries
  const data = [];
  for (const p of latest) {
    const merged = mergedByProvCode.get(p.Code) || [];
    for (const e of wardsByProvCode.get(p.Code)) {
      e.province_merged_with = merged;
      e.province_is_merged = merged.length > 0;
      e.has_merger = e.old_units.length > 0;
      e.old_units_count = e.old_units.length;
      e.merger_details = e.old_units.join(', ');
      data.push(e);
    }
  }

  // 6. Bảng tra xã bị chia theo tên đường
  const oldInfoByCode = new Map();
  for (const [code, info] of rowsByOldCode) {
    const r = info.rows[0];
    oldInfoByCode.set(code, {
      oldName: newToneStyle(info.oldName),
      oldDistrict: newToneStyle(String(r.ten_huyen_cu || '').trim()),
      oldProvince: newToneStyle(String(r.ten_tinh_cu || '').trim()),
    });
  }
  const splitByOld = new Map();
  for (const r of splitRows) {
    const code = String(r.ma_xa_cu || '').trim();
    const streetKey = String(r.khoa_duong || '').trim().toLowerCase();
    const targetCode = String(r.ma_xa_moi || '').trim();
    if (!code || !streetKey || !targetCode) continue;
    if (!oldInfoByCode.has(code)) throw new Error(`Xã chia theo đường không có trong bảng đối chiếu: ${code}`);
    const target = wardByCode.get(targetCode);
    if (!target) throw new Error(`Đích chia theo đường không tồn tại: ${targetCode}`);
    if (!splitByOld.has(code)) splitByOld.set(code, new Map());
    splitByOld.get(code).set(streetKey, targetCode);
  }
  const splitOldWards = [];
  for (const [code, streets] of splitByOld) {
    const info = oldInfoByCode.get(code);
    const targetCodes = [...new Set(streets.values())];
    const targetProvs = new Set(targetCodes.map(c => wardByCode.get(c).province_code));
    if (targetProvs.size !== 1) throw new Error(`Xã chia theo đường ánh xạ nhiều tỉnh: ${code}`);
    const provCode = [...targetProvs][0];
    const prov = provinces.find(p => p.code === provCode);
    splitOldWards.push({
      old_code: code,
      old_name: info.oldName,
      old_district: info.oldDistrict,
      province: prov.name,
      streets: Object.fromEntries([...streets.entries()].sort((a, b) => a[0].localeCompare(b[0]))),
    });
  }
  splitOldWards.sort((a, b) => a.old_code.localeCompare(b.old_code));

  // 7. Kiểm tra dữ liệu trước khi ghi
  const json = JSON.stringify(data);
  if (json.includes('\uFFFD')) throw new Error('Dữ liệu còn ký tự lỗi U+FFFD');
  if (data.some(x => x.ward_name !== x.ward_name.normalize('NFC') || x.province_name !== x.province_name.normalize('NFC'))) {
    throw new Error('Dữ liệu còn tên dạng NFD');
  }
  const residualOldTone = data.flatMap(x => [x.ward_name, x.province_name])
    .filter(s => /(?:[oO][àáảãạèéẻẽẹ]|(?<![qQ])[uU][ỳýỷỹỵ])(?!\p{L})/u.test(s));
  if (residualOldTone.length) throw new Error('Còn tên kiểu dấu thanh cũ: ' + residualOldTone.slice(0, 5).join(', '));

  const splitJson = JSON.stringify(splitOldWards);
  if (splitJson.includes('\uFFFD')) throw new Error('Bảng chia đường còn ký tự lỗi U+FFFD');

  fs.writeFileSync(path.join(OUT_DIR, 'data-new.json'), JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'ward-split-streets.json'), JSON.stringify({
    version: 1,
    source: 'AnDpTri/vietnamese-address-normalization (bang_xa_chia_theo_duong.csv @1f1adc5)',
    old_wards: splitOldWards,
  }, null, 2) + '\n', 'utf8');

  const sample = (name) => data.find(x => x.ward_name === name);
  const namPhu = sample('Xã Nam Phù');
  const hongVan = sample('Xã Hồng Vân');
  if (!namPhu || !namPhu.old_units.includes('Xã Đông Mỹ')) throw new Error('Thiếu old_unit Xã Đông Mỹ -> Xã Nam Phù');
  if (!hongVan || !hongVan.old_units.some(o => /^Xã Đông Mỹ \(phần còn lại/.test(o))) throw new Error('Thiếu chú thích phần còn lại của Xã Đông Mỹ ở Xã Hồng Vân');

  console.log(JSON.stringify({
    provinces: provinces.length,
    wards: data.length,
    old_ward_rows: rowsByOldCode.size,
    split_primary: splitPrimary,
    split_ambiguous: splitAmbiguous,
    annotated_collisions: annotatedCollisions,
    split_street_old_wards: splitOldWards.length,
    split_street_rows: splitRows.length,
  }, null, 2));
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
