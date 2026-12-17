(() => {
  'use strict';

  // =========================================================================
  // GHTK AUTOFILL ADAPTER
  // =========================================================================

  function setInputValue(el, value) {
    if (!el) return;
    el.focus();
    el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true }));
  }

  function findElement(fallbacks) {
    if (!Array.isArray(fallbacks) || typeof document === 'undefined') return null;
    for (const sel of fallbacks) {
      const el = document.querySelector(sel);
      if (el) return el;
    }
    return null;
  }

  function toGHTKWeightKg(val) {
    if (val === undefined || val === null || val === '') return null;
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) return null;
    return num >= 10 ? Number((num / 1000).toFixed(3)) : num;
  }

  async function resolveGHTKWeightKg(store = {}) {
    const explicit = Number(store.explicitWeightGrams);
    if (Number.isFinite(explicit) && explicit > 0) return Number((explicit / 1000).toFixed(3));

    const inMem = toGHTKWeightKg(store.weightKg ?? store.defaultWeightJt ?? store.weightGrams ?? store.defaultWeightVnpost ?? store.weight);
    if (inMem && (store.hasExplicitWeight || (inMem !== 0.2 && inMem !== 0.5))) return inMem;

    let ordKg = null;
    let ordGram = null;
    let pkgKg = null;
    let legJt = null;
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      const res = await new Promise(resolve => {
        chrome.storage.local.get(['order_default_settings', 'default_weight_jt', 'default_package_weight', 'default_weight_vnpost', 'activeShop'], r => {
          if (chrome.runtime?.lastError) return resolve({});
          resolve(r || {});
        });
      });
      ordKg = toGHTKWeightKg(res?.order_default_settings?.defaultWeightKg);
      ordGram = toGHTKWeightKg(res?.order_default_settings?.defaultWeight);
      legJt = toGHTKWeightKg(res?.default_weight_jt);
      const rawPkg = res?.default_package_weight || (typeof res?.activeShop === 'object' ? res.activeShop?.default_package_weight : null);
      pkgKg = toGHTKWeightKg(rawPkg);
      for (const cand of [ordKg, pkgKg, legJt, ordGram]) {
        if (cand && cand !== 0.2 && cand !== 0.5) return cand;
      }
    }

    try {
      if (typeof OrderStorage !== 'undefined' && typeof OrderStorage.getActiveShop === 'function') {
        const activeShop = await OrderStorage.getActiveShop().catch(() => null);
        const shopKg = toGHTKWeightKg(activeShop?.default_package_weight);
        if (shopKg && shopKg !== 0.2 && shopKg !== 0.5) return shopKg;
      }
    } catch (_) {}

    if (inMem && inMem !== 0.2) return inMem;
    for (const cand of [ordKg, pkgKg, legJt, ordGram]) {
      if (cand && cand > 0 && cand !== 0.2) return cand;
    }

    try {
      if (typeof localStorage !== 'undefined') {
        const lPkg = toGHTKWeightKg(localStorage.getItem('default_package_weight'));
        if (lPkg && lPkg !== 0.2 && lPkg !== 0.5) return lPkg;
        const rawOrd = localStorage.getItem('order_default_settings');
        if (rawOrd) {
          const obj = JSON.parse(rawOrd);
          const lKg = toGHTKWeightKg(obj.defaultWeightKg);
          if (lKg && lKg !== 0.2 && lKg !== 0.5) return lKg;
          const lG = toGHTKWeightKg(obj.defaultWeight);
          if (lG && lG !== 0.2 && lG !== 0.5) return lG;
        }
        const lLeg = toGHTKWeightKg(localStorage.getItem('default_weight_jt'));
        if (lLeg && lLeg > 0) return lLeg;
        if (lPkg && lPkg > 0) return lPkg;
      }
    } catch (_) {}

    return inMem || ordKg || pkgKg || legJt || 0.2;
  }

  const GHTKAdapter = {
    async prepare() {
      return true;
    },

    async fill(name, phone, address, orderCode, codAmount, collectFee) {
      const store = globalThis.parsedDataStore || {};
      const orderData = {
        name: name || '',
        phone: phone || '',
        address: address || '',
        orderCode: orderCode || '',
        codAmount: Number(codAmount) || 0,
        collectFee: Boolean(collectFee),
        productItem: store.productItem || '',
        defaultGoodsName: store.defaultGoodsName || '',
        explicitWeightGrams: store.explicitWeightGrams || 0,
        hasExplicitWeight: Boolean(store.hasExplicitWeight),
        weightGrams: store.weightGrams || store.defaultWeightVnpost || store.weight || 0,
        defaultWeightJt: store.defaultWeightJt || 0,
        notes: store.extraNote || 'Cho xem hàng, không thử'
      };
      return this.fillForm(orderData);
    },

    async fillForm(orderData) {
      if (!orderData || typeof document === 'undefined') return;
      const selectors = globalThis.GHTK_SELECTORS || {};

      const phone = orderData.phone || '';
      const name = orderData.name || '';
      const address = orderData.address || '';
      const codAmount = orderData.codAmount || orderData.cod || 0;
      const goodsName = orderData.goodsName || orderData.productItem || orderData.defaultGoodsName || (orderData.orderCode ? ('Đơn hàng: ' + orderData.orderCode) : 'Hàng hóa');
      const weightKg = await resolveGHTKWeightKg(orderData);
      const noteText = orderData.notes || 'Cho xem hàng, không thử';

      // 1. SĐT
      const phoneEl = findElement(selectors.phoneFallbacks);
      if (phoneEl) setInputValue(phoneEl, phone);

      // 2. Họ tên
      const nameEl = findElement(selectors.nameFallbacks);
      if (nameEl) setInputValue(nameEl, name);

      // 3. Địa chỉ
      const addrEl = findElement(selectors.addressFallbacks);
      if (addrEl) setInputValue(addrEl, address);

      // 4. Tiền COD
      if (codAmount && codAmount > 0) {
        const codEl = findElement(selectors.codInputFallbacks);
        if (codEl) setInputValue(codEl, String(codAmount));
      }

      // 5. Tên hàng
      const goodsEl = findElement(selectors.goodsNameFallbacks);
      if (goodsEl) setInputValue(goodsEl, goodsName);

      // 6. Cân nặng (kg)
      const weightEl = findElement(selectors.weightFallbacks);
      if (weightEl) setInputValue(weightEl, String(weightKg));

      // 7. Ghi chú
      const noteEl = findElement(selectors.noteFallbacks);
      if (noteEl) setInputValue(noteEl, noteText);
    }
  };

  globalThis.GHTKAdapter = GHTKAdapter;
})();
