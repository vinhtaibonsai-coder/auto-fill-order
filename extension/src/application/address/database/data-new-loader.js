(function () {
  function _sanitise(s) {
    if (typeof s !== 'string') return '';
    // Chuẩn hóa NFC để tên xã/phường/tỉnh không bị dạng tổ hợp (NFD) gây lệch khi so khớp dropdown bưu điện
    return s.normalize('NFC').replace(/\uFFFD/g, '').replace(/\s+/g, ' ').trim();
  }

  function _cleanPlaceType(raw, shortName) {
    const s = _sanitise(raw);
    if (s.includes('Tỉnh') || s.includes('Tinh') || s.includes('Tnh')) return 'Tỉnh';
    if (s.includes('Thành phố') || s.includes('Thanh pho') || s.includes('Thnh ph')) return 'Thành phố Trung Ương';
    return shortName && shortName.startsWith('Thành phố') ? 'Thành phố Trung Ương' : 'Tỉnh';
  }

  function _fullProvinceName(shortName, placeType) {
    if (placeType === 'Tỉnh') return 'Tỉnh ' + shortName;
    return shortName;
  }

  function build(data, splitStreets) {
    const provincesMap = {};
    const wardsMap = {};

    for (const entry of data) {
      const shortName = entry.province_short_name || entry.province_name;
      const cleanShort = _sanitise(shortName);
      if (!cleanShort) continue;

      const placeType = _cleanPlaceType(entry.place_type, cleanShort);
      const fullName = _fullProvinceName(cleanShort, placeType);

      const mergedWith = (Array.isArray(entry.province_merged_with) ? entry.province_merged_with : [])
        .map(m => _sanitise(String(m || ''))).filter(Boolean);

      if (!provincesMap[fullName]) {
        provincesMap[fullName] = {
          name: fullName,
          short_name: cleanShort,
          place_type: placeType,
          is_merged: !!entry.province_is_merged,
          merged_with: mergedWith,
        };
      }

      if (!wardsMap[fullName]) wardsMap[fullName] = [];
      wardsMap[fullName].push({
        name: _sanitise(entry.ward_name || ''),
        code: entry.ward_code || '',
        old_units: (Array.isArray(entry.old_units) ? entry.old_units : [])
          .map(u => _sanitise(String(u || ''))).filter(Boolean),
        province_merged_with: mergedWith,
        administrative_center: _sanitise(entry.administrative_center || ''),
      });
    }

    const db = {
      provinces: Object.values(provincesMap).sort((a, b) => a.name.localeCompare(b.name)),
      wards: wardsMap,
      split_streets: splitStreets && Array.isArray(splitStreets.old_wards) ? splitStreets : null,
    };
    if (typeof window !== 'undefined') {
      window.NEW_ADM_DB = db;
      window._NEW_ADM_READY = true;
    }
    if (typeof globalThis !== 'undefined') {
      globalThis.NEW_ADM_DB = db;
      globalThis._NEW_ADM_READY = true;
    }
  }

  // Non-blocking async fetch for data-new.json + bảng tra xã bị chia theo tên đường
  const baseUrl = (typeof chrome !== 'undefined' && chrome.runtime && typeof chrome.runtime.getURL === 'function')
    ? chrome.runtime.getURL('src/application/address/database/')
    : './src/application/address/database/';
  const url = baseUrl + 'data-new.json';
  const splitUrl = baseUrl + 'ward-split-streets.json';

  let _loadPromise = null;
  async function loadNewAdmDb() {
    if (typeof globalThis !== 'undefined' && globalThis.NEW_ADM_DB) return globalThis.NEW_ADM_DB;
    if (typeof window !== 'undefined' && window.NEW_ADM_DB) return window.NEW_ADM_DB;
    if (_loadPromise) return _loadPromise;

    const pendingLoad = (async () => {
      try {
        if (typeof process !== 'undefined' && process.versions?.node) {
          try {
            const fsMod = 'node:' + 'fs';
            const pathMod = 'node:' + 'path';
            const { readFileSync, existsSync } = await import(/* @vite-ignore */ fsMod);
            const { resolve } = await import(/* @vite-ignore */ pathMod);
            const p = resolve('src/application/address/database/data-new.json');
            if (existsSync(p)) {
              const json = JSON.parse(readFileSync(p, 'utf8'));
              let split = null;
              try {
                const sp = resolve('src/application/address/database/ward-split-streets.json');
                if (existsSync(sp)) split = JSON.parse(readFileSync(sp, 'utf8'));
              } catch (_) {}
              build(json, split);
              return (typeof globalThis !== 'undefined' && globalThis.NEW_ADM_DB) || (typeof window !== 'undefined' && window.NEW_ADM_DB);
            }
          } catch (_) {}
        }
        const [res, splitRes] = await Promise.all([
          fetch(url),
          fetch(splitUrl).catch(() => null),
        ]);
        if (res.ok) {
          const json = await res.json();
          let split = null;
          if (splitRes && splitRes.ok) {
            try { split = await splitRes.json(); } catch (_) {}
          }
          build(json, split);
          return (typeof globalThis !== 'undefined' && globalThis.NEW_ADM_DB) || (typeof window !== 'undefined' && window.NEW_ADM_DB);
        }
      } catch (err) {
        // Silent graceful fallback
      }
      return null;
    })();
    _loadPromise = pendingLoad.then(db => {
      // Nếu tải thất bại (mất mạng/CSP tạm thời), xóa cache để lần gọi sau thử lại
      if (!db) _loadPromise = null;
      return db;
    });
    return _loadPromise;
  }

  // Auto trigger non-blocking load
  loadNewAdmDb();

  if (typeof globalThis !== 'undefined') globalThis.loadNewAdmDb = loadNewAdmDb;
  if (typeof window !== 'undefined') window.loadNewAdmDb = loadNewAdmDb;
})();
