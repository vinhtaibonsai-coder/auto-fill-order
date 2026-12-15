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
    if (!el || el.disabled || el.type === 'hidden') return false;
    if (el.closest && el.closest('#vnpost-autofill-shadow-host')) return false;
    return true;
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

  function setViettelPaymentMethod(collectFee) {
    try {
      if (typeof document === 'undefined') return false;
      const candidates = Array.from(document.querySelectorAll('label, .custom-control-label, .mat-radio-label, .ant-radio-wrapper, .radio, span'));
      for (const el of candidates) {
        if (el.closest && el.closest('#vnpost-autofill-shadow-host')) continue;
        const txt = (el.innerText || el.textContent || '').trim().toLowerCase();
        if (!txt || txt.length > 60) continue;
        const matchTarget = collectFee
          ? (/người\s*nhận\s*trả|người\s*nhận\s*thanh\s*toán/i.test(txt))
          : (/người\s*gửi\s*trả|người\s*gửi\s*thanh\s*toán/i.test(txt));
        if (!matchTarget) continue;
        const radio = el.querySelector?.('input[type="radio"]') || (el.htmlFor ? document.getElementById(el.htmlFor) : null);
        if (radio && radio.checked) return true;
        if (typeof globalThis.simulateFullClick === 'function') {
          globalThis.simulateFullClick(radio || el);
        } else {
          (radio || el).click();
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
        weightGrams: store.weightGrams || store.defaultWeightVnpost || store.weight || 200,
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
      const weight = orderData.weightGrams || orderData.weight || 200;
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
      const weightEl = findElement(selectors.weightFallbacks);
      if (weightEl) setInputValue(weightEl, String(weight));

      // 7. Ghi chú
      const noteEl = findElement(selectors.noteFallbacks);
      if (noteEl) setInputValue(noteEl, noteText);

      // 8. Mã đơn hàng tự tạo (nếu có)
      if (orderData.orderCode) {
        const orderNoEl = findElement(selectors.orderNoFallbacks);
        if (orderNoEl) setInputValue(orderNoEl, String(orderData.orderCode));
      }

      // 9. Người trả cước
      if (orderData.collectFee !== undefined) {
        setViettelPaymentMethod(Boolean(orderData.collectFee));
      }
    }
  };

  globalThis.setViettelPaymentMethod = setViettelPaymentMethod;
  globalThis.ViettelPostAdapter = ViettelPostAdapter;
})();
