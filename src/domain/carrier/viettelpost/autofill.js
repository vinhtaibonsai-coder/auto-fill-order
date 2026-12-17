(() => {
  'use strict';

  // =========================================================================
  // VIETTELPOST AUTOFILL ADAPTER
  // =========================================================================

  function setInputValue(el, value) {
    if (!el) return;
    if (typeof globalThis.setInputValue === 'function' && globalThis.setInputValue !== setInputValue) {
      globalThis.setInputValue(el, String(value ?? ''));
      return;
    }
    const strVal = String(value ?? '');
    el.focus();
    const proto = el.tagName === 'TEXTAREA'
      ? (globalThis.HTMLTextAreaElement ? globalThis.HTMLTextAreaElement.prototype : null)
      : (globalThis.HTMLInputElement ? globalThis.HTMLInputElement.prototype : null);
    const nativeSetter = proto ? Object.getOwnPropertyDescriptor(proto, 'value')?.set : null;
    if (nativeSetter) {
      nativeSetter.call(el, strVal);
    } else {
      el.value = strVal;
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true }));
  }

  function isValidTargetInput(el) {
    if (!el || el.disabled || el.readOnly || el.type === 'hidden') return false;
    if (el.closest && el.closest('#vnpost-autofill-shadow-host')) return false;
    return true;
  }

  function isConvertedWeightInput(el) {
    if (!el) return false;
    const hints = [
      el.getAttribute ? el.getAttribute('placeholder') : el.placeholder,
      el.getAttribute ? el.getAttribute('name') : el.name,
      el.getAttribute ? el.getAttribute('id') : el.id,
      el.getAttribute ? el.getAttribute('aria-label') : ''
    ].filter(Boolean).join(' ').toLowerCase();
    return /quy\s*đổi|exchange|converted|dimension/i.test(hints);
  }

  function findElement(fallbacks, labels = null) {
    if (typeof document === 'undefined') return null;
    if (Array.isArray(fallbacks)) {
      for (const sel of fallbacks) {
        const el = document.querySelector(sel);
        if (isValidTargetInput(el)) return el;
      }
    }
    if (Array.isArray(labels) && typeof globalThis.findFieldInput === 'function') {
      const el = globalThis.findFieldInput(labels, fallbacks || []);
      if (isValidTargetInput(el)) return el;
    }
    return null;
  }

  function findWeightElement(selectors = {}) {
    if (typeof document === 'undefined') return null;
    const fallbacks = Array.isArray(selectors.weightFallbacks) ? selectors.weightFallbacks : [];
    for (const sel of fallbacks) {
      const matches = typeof document.querySelectorAll === 'function'
        ? Array.from(document.querySelectorAll(sel))
        : [];
      for (const el of matches) {
        if (isValidTargetInput(el) && !isConvertedWeightInput(el)) return el;
      }
      const single = document.querySelector(sel);
      if (isValidTargetInput(single) && !isConvertedWeightInput(single)) return single;
    }
    if (Array.isArray(selectors.weightLabels) && typeof globalThis.findFieldInput === 'function') {
      const el = globalThis.findFieldInput(selectors.weightLabels, fallbacks);
      if (isValidTargetInput(el) && !isConvertedWeightInput(el)) return el;
    }
    return null;
  }

  function toViettelWeightGrams(val) {
    if (val === undefined || val === null || val === '') return null;
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) return null;
    return num >= 10 ? Math.round(num) : Math.round(num * 1000);
  }

  async function resolveViettelDefaultWeight(store = {}) {
    const explicit = Number(store.explicitWeightGrams);
    if (Number.isFinite(explicit) && explicit > 0) return Math.round(explicit);

    const rawInMem = store.weightGrams ?? store.defaultWeightVnpost ?? store.weight ?? store.defaultWeightJt ?? store.defaultWeightKg;
    const inMemoryGrams = toViettelWeightGrams(rawInMem);
    if (inMemoryGrams && (store.hasExplicitWeight || (inMemoryGrams !== 200 && inMemoryGrams !== 500))) {
      return inMemoryGrams;
    }

    let ordWeight = null;
    let ordKgGrams = null;
    let legVnp = null;
    let legJtGrams = null;
    let pkgWeight = null;

    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      const res = await new Promise(resolve => {
        chrome.storage.local.get([
          'order_default_settings',
          'default_weight_vnpost',
          'default_weight_jt',
          'default_package_weight',
          'activeShop'
        ], result => {
          if (chrome.runtime?.lastError) return resolve({});
          resolve(result || {});
        });
      });
      ordWeight = toViettelWeightGrams(res?.order_default_settings?.defaultWeight ?? res?.order_default_settings?.default_weight_vnpost);
      ordKgGrams = toViettelWeightGrams(res?.order_default_settings?.defaultWeightKg);
      legVnp = toViettelWeightGrams(res?.default_weight_vnpost);
      legJtGrams = toViettelWeightGrams(res?.default_weight_jt);
      const rawPkg = res?.default_package_weight || (typeof res?.activeShop === 'object' ? res.activeShop?.default_package_weight : null);
      pkgWeight = toViettelWeightGrams(rawPkg);

      for (const cand of [ordWeight, pkgWeight, ordKgGrams, legVnp, legJtGrams]) {
        if (cand && cand !== 200 && cand !== 500) return cand;
      }
    }

    let shopPkg = null;
    try {
      if (typeof OrderStorage !== 'undefined' && typeof OrderStorage.getActiveShop === 'function') {
        const activeShop = await OrderStorage.getActiveShop().catch(() => null);
        shopPkg = toViettelWeightGrams(activeShop?.default_package_weight);
        if (shopPkg && shopPkg !== 200 && shopPkg !== 500) return shopPkg;
      }
    } catch (_) {}

    if (inMemoryGrams && inMemoryGrams !== 200) return inMemoryGrams;
    for (const cand of [ordWeight, pkgWeight, legVnp, ordKgGrams, legJtGrams, shopPkg]) {
      if (cand && cand > 0 && cand !== 200) return cand;
    }

    try {
      if (typeof localStorage !== 'undefined') {
        const lPkg = toViettelWeightGrams(localStorage.getItem('default_package_weight'));
        let lOrd = null;
        let lOrdKg = null;
        const rawOrd = localStorage.getItem('order_default_settings');
        if (rawOrd) {
          const obj = JSON.parse(rawOrd);
          lOrd = toViettelWeightGrams(obj.defaultWeight ?? obj.default_weight_vnpost);
          lOrdKg = toViettelWeightGrams(obj.defaultWeightKg);
        }
        const lLegVnp = toViettelWeightGrams(localStorage.getItem('default_weight_vnpost'));
        const lLegJt = toViettelWeightGrams(localStorage.getItem('default_weight_jt'));

        for (const cand of [lOrd, lPkg, lOrdKg, lLegVnp, lLegJt]) {
          if (cand && cand !== 200 && cand !== 500) return cand;
        }
        for (const cand of [lOrd, lPkg, lLegVnp, lOrdKg, lLegJt]) {
          if (cand && cand > 0 && cand !== 200) return cand;
        }
      }
    } catch (_) {}

    return inMemoryGrams || ordWeight || pkgWeight || legVnp || 200;
  }

  function findViettelPayerContainer() {
    if (typeof document === 'undefined') return null;
    const headings = Array.from(document.querySelectorAll('label, h1, h2, h3, h4, h5, h6, strong, b, p, div, span'));
    for (const el of headings) {
      if (el.closest && el.closest('#vnpost-autofill-shadow-host')) continue;
      const txt = (el.innerText || el.textContent || '').trim().toLowerCase();
      if (!txt || txt.length > 40) continue;
      if (!/^người\s*trả\s*cước\b/i.test(txt)) continue;
      let node = el.parentElement;
      for (let depth = 0; depth < 4 && node; depth++) {
        const radios = node.querySelectorAll ? node.querySelectorAll('input[type="radio"]') : [];
        if (radios.length >= 2) return node;
        node = node.parentElement;
      }
    }
    return null;
  }

  function resolveRadioForLabel(el) {
    if (!el || typeof document === 'undefined') return null;
    if (el.tagName === 'INPUT' && el.type === 'radio') return el;
    const childRadio = el.querySelector ? el.querySelector('input[type="radio"]') : null;
    if (childRadio) return childRadio;
    if (el.htmlFor) {
      const byFor = document.getElementById(el.htmlFor);
      if (byFor && byFor.type === 'radio') return byFor;
    }
    const wrapper = el.closest ? el.closest('.custom-control, .custom-radio, .form-check, .radio, mat-radio-button, .mat-radio-button, .ant-radio-wrapper') : null;
    const wrapperRadio = wrapper && wrapper.querySelector ? wrapper.querySelector('input[type="radio"]') : null;
    if (wrapperRadio) return wrapperRadio;
    const parentRadio = el.parentElement && el.parentElement.querySelector ? el.parentElement.querySelector('input[type="radio"]') : null;
    return parentRadio || null;
  }

  function setViettelPaymentMethod(collectFee) {
    try {
      if (typeof document === 'undefined') return false;
      const payerContainer = findViettelPayerContainer();
      const scope = payerContainer || document;
      const candidates = Array.from(scope.querySelectorAll('label, .custom-control-label, .form-check-label, .mat-radio-label, .ant-radio-wrapper, .radio, span'));
      for (const el of candidates) {
        if (el.closest && el.closest('#vnpost-autofill-shadow-host')) continue;
        const txt = (el.innerText || el.textContent || '').trim().toLowerCase();
        if (!txt || txt.length > 60) continue;
        const matchTarget = collectFee
          ? (/^người\s*nhận(?:\s*trả|\s*thanh\s*toán)?$|^khách\s*trả$/i.test(txt) || (Boolean(payerContainer) && txt.includes('người nhận') && !txt.includes('người gửi')))
          : (/^người\s*gửi(?:\s*trả|\s*thanh\s*toán)?$|^shop\s*trả$/i.test(txt) || (Boolean(payerContainer) && txt.includes('người gửi') && !txt.includes('người nhận')));
        if (!matchTarget) continue;

        const radio = resolveRadioForLabel(el);
        if (!radio || radio.disabled) continue;
        if (radio.checked) return true;

        const clickTarget = (el.tagName === 'LABEL' || (el.classList && (el.classList.contains('custom-control-label') || el.classList.contains('form-check-label') || el.classList.contains('ant-radio-wrapper'))))
          ? el
          : radio;
        if (typeof globalThis.simulateFullClick === 'function') {
          globalThis.simulateFullClick(clickTarget);
        } else {
          clickTarget.click();
        }
        if (!radio.checked) {
          radio.checked = true;
          radio.dispatchEvent(new Event('input', { bubbles: true }));
          radio.dispatchEvent(new Event('change', { bubbles: true }));
        }
        return true;
      }
      return false;
    } catch (_) {
      return false;
    }
  }

  const ViettelPostAdapter = {
    async prepare() {
      return true;
    },

    async fill(name, phone, address, orderCode, codAmount, collectFee) {
      const store = globalThis.parsedDataStore || {};
      const extraNoteParts = [];
      if (store.extraNote) extraNoteParts.push(store.extraNote);
      if (Array.isArray(store.extraPhones) && store.extraPhones.length > 0) {
        extraNoteParts.push('SDT phụ: ' + store.extraPhones.join(', '));
      }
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
        defaultWeightVnpost: store.defaultWeightVnpost || 0,
        defaultWeightJt: store.defaultWeightJt || 0,
        notes: extraNoteParts.length > 0 ? extraNoteParts.join(' | ') : 'Cho xem hàng, không thử'
      };
      return this.fillForm(orderData);
    },

    async fillForm(orderData) {
      if (!orderData || typeof document === 'undefined') return;
      const selectors = globalThis.VIETTELPOST_SELECTORS || {};

      const phone = orderData.phone || '';
      const name = orderData.name || '';
      const address = orderData.address || '';
      const codAmount = Number(orderData.codAmount || orderData.cod || 0);
      const goodsName = orderData.goodsName || orderData.productItem || orderData.defaultGoodsName || (orderData.orderCode ? ('Đơn hàng: ' + orderData.orderCode) : 'Hàng hóa');
      const weight = await resolveViettelDefaultWeight(orderData);
      const noteText = orderData.notes || 'Cho xem hàng, không thử';

      // 1. SĐT
      const phoneEl = findElement(selectors.phoneFallbacks, selectors.phoneLabels);
      if (phoneEl) setInputValue(phoneEl, phone);

      // 2. Họ tên
      const nameEl = findElement(selectors.nameFallbacks, selectors.nameLabels);
      if (nameEl) setInputValue(nameEl, name);

      // 3. Địa chỉ
      const addrEl = findElement(selectors.addressFallbacks, selectors.addressLabels);
      if (addrEl) setInputValue(addrEl, address);

      // 4. Tiền thu hộ COD
      const codEl = findElement(selectors.codInputFallbacks, selectors.codLabels);
      if (codEl) {
        setInputValue(codEl, codAmount > 0 ? String(codAmount) : '0');
      }

      // 5. Tên hàng hóa
      const goodsEl = findElement(selectors.goodsNameFallbacks);
      if (goodsEl) setInputValue(goodsEl, goodsName);

      // 6. Trọng lượng (gram)
      const weightEl = findWeightElement(selectors);
      if (weightEl) setInputValue(weightEl, String(weight));

      // 7. Ghi chú
      const noteEl = findElement(selectors.noteFallbacks);
      if (noteEl) setInputValue(noteEl, noteText);

      // Lưu ý: Không đụng tới "Thời gian hẹn giao" và "Chọn dịch vụ" theo yêu cầu người dùng.

      // 8. Mã đơn hàng tự tạo (nếu có)
      if (orderData.orderCode) {
        const orderNoEl = findElement(selectors.orderNoFallbacks, selectors.orderNoLabels);
        if (orderNoEl) setInputValue(orderNoEl, String(orderData.orderCode));
      }

      // 9. Người trả cước (chạy ngay + kiểm tra lại sau 350ms phòng Angular tính lại khi blur COD/SĐT)
      if (orderData.collectFee !== undefined) {
        const wantReceiverPay = Boolean(orderData.collectFee);
        setViettelPaymentMethod(wantReceiverPay);
        if (typeof setTimeout === 'function') {
          setTimeout(() => {
            setViettelPaymentMethod(wantReceiverPay);
            const curWEl = findWeightElement(selectors);
            if (curWEl && (!String(curWEl.value || '').trim() || String(curWEl.value).trim() === '0')) {
              setInputValue(curWEl, String(weight));
            }
          }, 350);
        }
      }
    },

    resolveDefaultWeight: resolveViettelDefaultWeight
  };

  globalThis.resolveViettelDefaultWeight = resolveViettelDefaultWeight;
  globalThis.setViettelPaymentMethod = setViettelPaymentMethod;
  globalThis.ViettelPostAdapter = ViettelPostAdapter;
})();
