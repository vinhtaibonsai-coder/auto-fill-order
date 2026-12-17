(() => {
  // =========================================================================
  // VNPOST AUTOFILL ADAPTER
  // =========================================================================

  function findSampleOrderSelectEl() {
    if (typeof document === 'undefined') return null;
    const label = Array.from(document.querySelectorAll('b, label, span')).find(el => el.innerText?.trim() === 'Đơn hàng mẫu');
    if (!label) return null;
    return (
      label.closest('.ant-space')?.querySelector('.ant-select') ||
      label.parentElement?.querySelector('.ant-select') ||
      label.nextElementSibling?.querySelector('.ant-select') ||
      label.parentElement?.parentElement?.querySelector('.ant-select') ||
      null
    );
  }

  function isSampleOrderSelected() {
    try {
      const selectEl = findSampleOrderSelectEl();
      if (!selectEl) return true; 
      if (selectEl.querySelector('.ant-select-selection-item')) return true;
      const inp = selectEl.querySelector('input.ant-select-selection-search-input');
      if (inp && inp.value && inp.value.trim() !== '') return true;
      const selectedItem = selectEl.querySelector('.ant-select-selection-item-content');
      if (selectedItem && selectedItem.innerText.trim() !== '') return true;
      return false;
    } catch (e) {
      console.warn('isSampleOrderSelected error', e);
      return true;
    }
  }

  async function selectFirstSampleOrder() {
    try {
      const selectEl = findSampleOrderSelectEl();
      if (!selectEl) return false;

      if (isSampleOrderSelected()) return true;

      const searchInput = selectEl.querySelector('input[role="combobox"], input.ant-select-selection-search-input');
      const clickTarget = selectEl.querySelector('.ant-select-selector') || selectEl;

      if (!selectEl.classList.contains('ant-select-open')) {
        simulateFullClick(clickTarget);
        let opened = await waitFor(() => selectEl.classList.contains('ant-select-open') ? true : null, 250, 25);
        if (!opened) {
          simulateFullClick(searchInput || clickTarget);
          opened = await waitFor(() => selectEl.classList.contains('ant-select-open') ? true : null, 200, 25);
        }
      }

      if (searchInput) {
        searchInput.focus();
        const kbOpts = { bubbles: true, cancelable: true };
        searchInput.dispatchEvent(new KeyboardEvent('keydown', Object.assign({ key: 'Enter', code: 'Enter', keyCode: 13, which: 13 }, kbOpts)));
        searchInput.dispatchEvent(new KeyboardEvent('keyup', Object.assign({ key: 'Enter', code: 'Enter', keyCode: 13, which: 13 }, kbOpts)));
        const confirmedByKeyboard = await waitFor(() => isSampleOrderSelected() ? true : null, 250, 25);
        if (confirmedByKeyboard) return true;
      }

      const dropdown = await waitFor(() => document.querySelector('.ant-select-dropdown:not(.ant-select-dropdown-hidden)') || document.querySelector('.ant-select-dropdown'), 300, 25);
      let candidates = dropdown
        ? Array.from(dropdown.querySelectorAll('[role="option"], .ant-select-item-option, .rc-select-item-option, .ant-select-item'))
        : [];

      if (candidates.length === 0 && searchInput && searchInput.id) {
        for (let i = 0; i < 4; i++) {
          const el = document.getElementById(searchInput.id + '_list_' + i);
          if (el) candidates.push(el);
        }
      }

      if (candidates.length === 0) {
        return false;
      }

      for (const candidate of candidates.slice(0, 3)) {
        const inner = candidate.querySelector('.ant-select-item-option-content') || candidate;
        simulateFullClick(inner);
        let confirmed = await waitFor(() => isSampleOrderSelected() ? true : null, 150, 25);
        if (confirmed) return true;

        simulateFullClick(candidate);
        confirmed = await waitFor(() => isSampleOrderSelected() ? true : null, 150, 25);
        if (confirmed) return true;
      }

      return false;
    } catch (e) {
      return false;
    }
  }

  function setVNPostShipFee(enable) {
    try {
      // 1. Kiểm tra Ant Design radio group nếu VNPost hiển thị dạng chọn Radio (Người gửi trả vs Người nhận trả)
      const radioWrappers = Array.from(document.querySelectorAll('.ant-radio-wrapper, label.ant-radio-wrapper, .ant-radio'));
      for (const rw of radioWrappers) {
        const txt = (rw.innerText || rw.textContent || '').trim().toLowerCase();
        const isTarget = enable 
          ? (/người\s*nhận|khách\s*trả|người\s*nhận\s*thanh\s*toán/i.test(txt))
          : (/người\s*gửi|shop\s*trả|người\s*gửi\s*thanh\s*toán/i.test(txt));
        if (isTarget) {
          const isChecked = rw.classList.contains('ant-radio-wrapper-checked') ||
                            rw.classList.contains('ant-radio-checked') ||
                            !!rw.querySelector('input[type="radio"]:checked');
          if (!isChecked) {
            const clickEl = rw.querySelector('input[type="radio"]') || rw;
            if (typeof simulateFullClick === 'function') simulateFullClick(clickEl);
            else clickEl.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: typeof window !== 'undefined' ? window : null }));
          }
          return true;
        }
      }

      // 2. Kiểm tra checkbox trong bảng dịch vụ cộng thêm (Dịch vụ thu cước ship)
      const rows = Array.from(document.querySelectorAll('tr.g-tr, tr, [role="row"], .ant-table-row'));
      let shipFeeRow = rows.find(row => {
        const text = row.innerText?.toLowerCase();
        if (!text) return false;
        // Bỏ qua row liên quan hủy đơn, khai giá, bảo hiểm
        if (/hủy|khai giá|bảo hiểm|hoàn/i.test(text)) return false;
        return VNPOST_SELECTORS.shipFeeKeywords.some(kw => text.includes(kw));
      });

      let checkbox = null;
      if (shipFeeRow) {
        checkbox = shipFeeRow.querySelector('input.ant-checkbox-input') || shipFeeRow.querySelector('input[type="checkbox"]');
        if (!checkbox) {
          const wrapper = shipFeeRow.querySelector('.ant-checkbox-wrapper');
          if (wrapper) checkbox = wrapper.querySelector('input');
        }
      } else {
        const label = Array.from(document.querySelectorAll('label, span')).find(el => {
          const text = el.innerText?.toLowerCase() || '';
          // Bỏ qua nhãn liên quan hủy đơn, khai giá, bảo hiểm
          if (/hủy|khai giá|bảo hiểm|hoàn/i.test(text)) return false;
          return VNPOST_SELECTORS.shipFeeKeywords.some(kw => text.includes(kw));
        });
        if (label) {
          const container = label.closest('.ant-form-item') || label.parentElement;
          checkbox = container ? (container.querySelector('input[type="checkbox"]') || container.querySelector('input.ant-checkbox-input')) : null;
        }
      }

      if (checkbox) {
        if (enable && !checkbox.checked) {
          if (typeof simulateFullClick === 'function') simulateFullClick(checkbox);
          else checkbox.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: typeof window !== 'undefined' ? window : null }));
          return true;
        }
        if (!enable && checkbox.checked) {
          if (typeof simulateFullClick === 'function') simulateFullClick(checkbox);
          else checkbox.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: typeof window !== 'undefined' ? window : null }));
          return true;
        }
        return true;
      }
      return false;
    } catch (e) { console.warn('setVNPostShipFee error', e); return false; }
  }

  async function autoCOD(codValue) {
    try {
      function findElements() {
        let codRow = null;
        const rows = [...document.querySelectorAll("tr.g-tr, tr, [role='row'], .ant-table-row")];
        codRow = rows.find(row => {
          const t = (row.innerText || row.textContent || '').toLowerCase();
          return (t.includes("phát hàng thu tiền") || t.includes("thu tiền cod") || t.includes("tiền thu hộ") || t.includes("thu hộ (cod)")) && !t.includes("hủy");
        }) || null;

        let checkbox = null;
        let input = null;

        if (codRow) {
          checkbox = codRow.querySelector('input.ant-checkbox-input, input[type="checkbox"]');
          input = codRow.querySelector('input.ant-input-number-input, input[name="PROP0018"], input[role="spinbutton"]');
        } else {
          const label = Array.from(document.querySelectorAll('label, span, b, div')).find(el => {
            const txt = (el.innerText || el.textContent || '').toLowerCase();
            return (txt.includes('phát hàng thu tiền') || txt.includes('thu tiền cod') || txt.includes('tiền thu hộ')) && !txt.includes('hủy');
          });
          if (label) {
            const container = label.closest('.ant-form-item, tr, .ant-row') || label.parentElement;
            if (container) {
              checkbox = container.querySelector('input.ant-checkbox-input, input[type="checkbox"]');
              input = container.querySelector('input.ant-input-number-input, input[name="PROP0018"], input[role="spinbutton"]');
            }
          }
        }

        if (!checkbox) {
          checkbox = document.querySelector('input[name="PROP0018_CHECK"], tr:has(input[name="PROP0018"]) input[type="checkbox"]');
        }
        if (!input) {
          input = document.querySelector('input[name="PROP0018"]') ||
                  (codRow ? codRow.querySelector('input:not([type="checkbox"])') : null);
        }
        return { codRow, checkbox, input };
      }

      if (!codValue || Number(codValue) <= 0) {
        // Đơn 0đ / Không thu tiền: Bỏ chọn checkbox COD nếu đang được bật để không bị giữ số tiền đơn cũ
        const { checkbox, input } = findElements();
        if (checkbox && checkbox.checked) {
          const checkTarget = checkbox.closest('.ant-checkbox, label') || checkbox;
          simulateFullClick(checkTarget);
          if (checkbox.checked) {
            checkbox.checked = false;
            checkbox.dispatchEvent(new Event('input', { bubbles: true }));
            checkbox.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }
        if (input) {
          try {
            setInputValue(input, '0');
          } catch (_) {}
        }
        return true;
      }

      const targetStr = String(codValue).replace(/\D/g, '');
      if (!targetStr) return false;

      let { codRow, checkbox, input } = await waitFor(() => {
        const found = findElements();
        return (found.codRow || found.checkbox || found.input) ? found : null;
      }, 1000, 30) || findElements();

      // Đảm bảo checkbox luôn được BẬT
      if (checkbox && !checkbox.checked) {
        const checkTarget = checkbox.closest('.ant-checkbox, label') || checkbox;
        simulateFullClick(checkTarget);
        if (!checkbox.checked) {
          checkbox.checked = true;
          checkbox.dispatchEvent(new Event('input', { bubbles: true }));
          checkbox.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }

      // Đợi input enabled sau khi tick checkbox
      input = await waitFor(() => {
        const found = findElements();
        const inp = found.input || document.querySelector('input[name="PROP0018"]');
        if (inp && !inp.disabled && !inp.readOnly) return inp;
        return null;
      }, 1000, 30);

      if (!input) {
        const found = findElements();
        input = found.input;
      }
      if (!input) return false;

      // Hàm điền và đồng bộ giá trị với React / Ant Design Form State
      function applyInputValue(inp, valStr) {
        try {
          inp.focus();
          inp.select?.();

          // Native property descriptor setter
          const nativeSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
          if (nativeSetter) {
            nativeSetter.call(inp, valStr);
          } else {
            inp.value = valStr;
          }

          // Value tracker cho React
          if (inp._valueTracker) {
            inp._valueTracker.setValue('');
          }

          // Chuỗi sự kiện bàn phím & input đầy đủ
          inp.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key: '0' }));
          inp.dispatchEvent(new InputEvent("input", { bubbles: true, cancelable: true, inputType: "insertText", data: valStr }));
          inp.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, cancelable: true, key: '0' }));
          inp.dispatchEvent(new Event("change", { bubbles: true }));
          
          if (typeof setInputValue === 'function') {
            setInputValue(inp, valStr);
          }

          // Trigger Enter & blur để Ant Design / rc-input-number commit format
          inp.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key: 'Enter', keyCode: 13, which: 13 }));
          inp.dispatchEvent(new FocusEvent('blur', { bubbles: true }));
        } catch (e) {
          console.warn('applyInputValue error:', e);
        }
      }

      applyInputValue(input, targetStr);

      // Kiểm tra và retry nếu giá trị chưa được nhận
      const isCommitted = await waitFor(() => {
        const curDigits = String(input.value || '').replace(/\D/g, '');
        if (curDigits === targetStr) return true;
        // Nếu bị reset về rỗng hoặc 0, re-apply
        if (!curDigits || curDigits === '0') {
          applyInputValue(input, targetStr);
        }
        return null;
      }, 500, 50);

      return !!isCommitted;
    } catch (err) {
      console.log("❌ autoCOD ERROR:", err);
      return false;
    }
  }

  function normalizeWeightToGrams(val) {
    if (val === undefined || val === null || val === '') return null;
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) return null;
    return num >= 10 ? Math.round(num) : Math.round(num * 1000);
  }

  async function resolveVNPostDefaultWeight(store = {}) {
    const explicitWeight = Number(store.explicitWeightGrams);
    if (Number.isFinite(explicitWeight) && explicitWeight > 0) return Math.round(explicitWeight);

    const rawInMem = store.defaultWeightVnpost ?? store.weightGrams ?? (store.weight && Number(store.weight) > 0 ? store.weight : undefined);
    const inMemoryWeight = normalizeWeightToGrams(rawInMem);
    if (inMemoryWeight && (store.hasExplicitWeight || (inMemoryWeight !== 200 && inMemoryWeight !== 500))) {
      return inMemoryWeight;
    }

    let ordWeight = null;
    let ordKgGrams = null;
    let legWeight = null;
    let pkgStored = null;

    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      const ordRes = await new Promise(resolve => {
        chrome.storage.local.get(['order_default_settings', 'default_weight_vnpost'], result => {
          if (chrome.runtime?.lastError) return resolve({});
          resolve(result || {});
        });
      });

      const rawOrdWeight = ordRes?.order_default_settings?.defaultWeight !== undefined
        ? ordRes.order_default_settings.defaultWeight
        : (ordRes?.order_default_settings?.default_weight_vnpost !== undefined
            ? ordRes.order_default_settings.default_weight_vnpost
            : undefined);
      ordWeight = normalizeWeightToGrams(rawOrdWeight);
      ordKgGrams = normalizeWeightToGrams(ordRes?.order_default_settings?.defaultWeightKg);
      legWeight = normalizeWeightToGrams(ordRes?.default_weight_vnpost);

      if (ordWeight && ordWeight !== 200 && ordWeight !== 500) return ordWeight;

      const pkgRes = await new Promise(resolve => {
        chrome.storage.local.get(['default_package_weight', 'activeShop'], res => {
          if (chrome.runtime?.lastError) return resolve(undefined);
          if (res?.default_package_weight && Number(res.default_package_weight) > 0) {
            return resolve(normalizeWeightToGrams(res.default_package_weight));
          }
          if (res?.activeShop?.default_package_weight && Number(res.activeShop.default_package_weight) > 0) {
            return resolve(normalizeWeightToGrams(res.activeShop.default_package_weight));
          }
          resolve(undefined);
        });
      });
      pkgStored = normalizeWeightToGrams(pkgRes);

      if (pkgStored && pkgStored !== 200 && pkgStored !== 500) return pkgStored;
      if (ordKgGrams && ordKgGrams !== 200 && ordKgGrams !== 500) return ordKgGrams;
      if (legWeight && legWeight !== 200 && legWeight !== 500) return legWeight;
    }

    let shopPkgWeight = null;
    try {
      if (typeof OrderStorage !== 'undefined' && typeof OrderStorage.getActiveShop === 'function') {
        const activeShop = await OrderStorage.getActiveShop().catch(() => null);
        if (activeShop?.default_package_weight && Number(activeShop.default_package_weight) > 0) {
          shopPkgWeight = normalizeWeightToGrams(activeShop.default_package_weight);
          if (shopPkgWeight && shopPkgWeight !== 200 && shopPkgWeight !== 500) return shopPkgWeight;
        }
      }
    } catch (_) {}

    if (ordWeight) return ordWeight;
    if (legWeight) return legWeight;
    if (pkgStored) return pkgStored;
    if (ordKgGrams) return ordKgGrams;
    if (shopPkgWeight) return shopPkgWeight;

    try {
      const rawPkg = localStorage.getItem('default_package_weight');
      const localPkg = normalizeWeightToGrams(rawPkg);
      if (localPkg && localPkg !== 200 && localPkg !== 500) return localPkg;

      const raw = localStorage.getItem('order_default_settings');
      let localOrd = null;
      let localOrdKg = null;
      if (raw) {
        const obj = JSON.parse(raw);
        localOrd = normalizeWeightToGrams(obj.defaultWeight || obj.default_weight_vnpost);
        if (localOrd && localOrd !== 200 && localOrd !== 500) return localOrd;
        localOrdKg = normalizeWeightToGrams(obj.defaultWeightKg);
        if (localOrdKg && localOrdKg !== 200 && localOrdKg !== 500) return localOrdKg;
      }

      const rawLeg = localStorage.getItem('default_weight_vnpost');
      const localLeg = normalizeWeightToGrams(rawLeg);
      if (localLeg && localLeg !== 200 && localLeg !== 500) return localLeg;

      if (localOrd) return localOrd;
      if (localLeg) return localLeg;
      if (localPkg) return localPkg;
      if (localOrdKg) return localOrdKg;
    } catch (_) {}

    if (inMemoryWeight) return inMemoryWeight;
    return 200;
  }

  async function resolveVNPostDefaultGoodsName(store = {}) {
    if (store.defaultGoodsName && typeof store.defaultGoodsName === 'string' && store.defaultGoodsName.trim()) {
      return store.defaultGoodsName.trim();
    }

    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      const stored = await new Promise(resolve => {
        chrome.storage.local.get(['order_default_settings', 'default_goods_name'], result => {
          if (chrome.runtime?.lastError) return resolve(undefined);
          const val = result?.order_default_settings?.defaultItemName ||
                      result?.order_default_settings?.defaultGoodsName ||
                      result?.default_goods_name;
          resolve(val);
        });
      });
      if (stored && typeof stored === 'string' && stored.trim()) return stored.trim();
    }

    try {
      const raw = localStorage.getItem('order_default_settings');
      if (raw) {
        const obj = JSON.parse(raw);
        const val = obj.defaultItemName || obj.defaultGoodsName;
        if (val && typeof val === 'string' && val.trim()) return val.trim();
      }
      const rawLeg = localStorage.getItem('default_goods_name');
      if (rawLeg && typeof rawLeg === 'string' && rawLeg.trim()) return rawLeg.trim();
    } catch (_) {}

    return 'Hàng hóa';
  }

  let _vnpostAutofillTimers = [];
  function clearVnpostAutofillTimers() {
    _vnpostAutofillTimers.forEach(t => clearTimeout(t));
    _vnpostAutofillTimers = [];
  }

  const VNPostAdapter = {
    async prepare() {
      if (!isSampleOrderSelected()) {
        await Promise.race([
          selectFirstSampleOrder(),
          new Promise(resolve => setTimeout(resolve, 350))
        ]);
      }
      return true;
    },

    async fill(name, phone, address, orderCode, codAmount, collectFee) {
      clearVnpostAutofillTimers();
      const store = globalThis.parsedDataStore || {};
      // 1. Chọn chế độ "Địa chỉ mới" và đợi DOM render
      try {
        const allRadioWrappers = Array.from(document.querySelectorAll('.ant-radio-wrapper, label, span, input[type="radio"]'));
        for (const el of allRadioWrappers) {
          const txt = (el.innerText || el.textContent || '').trim();
          if (/^địa chỉ mới$/i.test(txt) || txt.includes('Địa chỉ mới')) {
            const radioInput = el.querySelector('input[type="radio"]') || (el.tagName === 'INPUT' ? el : null);
            const clickTarget = radioInput || el.closest('label') || el;
            simulateFullClick(clickTarget);
            if (radioInput && !radioInput.checked) {
              radioInput.checked = true;
              radioInput.dispatchEvent(new Event('change', { bubbles: true }));
            }
            break;
          }
        }
      } catch (e) {
        console.warn('Lỗi chọn Địa chỉ mới:', e);
      }

      // Đợi ngắn để React render các trường nhập liệu của "Địa chỉ mới"
      await new Promise(resolve => setTimeout(resolve, 60));

      let phoneEl = document.querySelector('#form-create-order_receiverPhone') ||
                    document.querySelector('input#receiverPhone') ||
                    findFieldInput(VNPOST_SELECTORS.phoneLabels, VNPOST_SELECTORS.phoneFallbacks);
      let nameEl  = document.querySelector('#form-create-order_receiverName') ||
                    document.querySelector('input#receiverName') ||
                    findFieldInput(VNPOST_SELECTORS.nameLabels,  VNPOST_SELECTORS.nameFallbacks);
      
      // Tìm chính xác ô nhập địa chỉ mới (#form-create-order_receiverAddress / Địa chỉ chi tiết / Số nhà, đường...)
      let addrEl = document.querySelector('#form-create-order_receiverAddress') ||
                   document.querySelector('input#form-create-order_receiverAddress') ||
                   document.querySelector('input[placeholder="Địa chỉ chi tiết"]') ||
                   document.querySelector('input[placeholder*="Địa chỉ chi tiết" i]');
      
      if (!addrEl) {
        const addrCandidates = Array.from(document.querySelectorAll('textarea, input')).filter(el => {
          if (el.type === 'hidden' || el.type === 'radio' || el.type === 'checkbox' || el.disabled) return false;
          const ph = (el.placeholder || '').toLowerCase();
          const nm = (el.name || '').toLowerCase();
          const id = (el.id || '').toLowerCase();
          const lbl = (el.closest('.ant-form-item')?.querySelector('label')?.innerText || '').toLowerCase();
          if (id.includes('sender') || nm.includes('sender') || ph.includes('người gửi') || lbl.includes('người gửi')) return false;
          return (
            id.includes('receiveraddress') || nm.includes('receiveraddress') ||
            ph.includes('địa chỉ chi tiết') || ph.includes('số nhà') || ph.includes('địa chỉ') ||
            lbl.includes('địa chỉ chi tiết') || lbl.includes('địa chỉ mới')
          );
        });

        if (addrCandidates.length > 0) {
          addrEl = addrCandidates.find(el => {
            const card = el.closest('.ant-card, form');
            const head = (card?.querySelector('.ant-card-head, h3, h4')?.innerText || card?.innerText.slice(0, 100) || '').toLowerCase();
            return !head.includes('người gửi') || head.includes('người nhận');
          }) || addrCandidates[0];
        }
      }

      if (!addrEl) {
        addrEl = findFieldInput(VNPOST_SELECTORS.addressLabels, VNPOST_SELECTORS.addressFallbacks, true);
      }
      let noteEl  = document.querySelector('#form-create-order_receiverNote') ||
                    document.querySelector('#form-create-order_note') ||
                    findFieldInput(VNPOST_SELECTORS.noteLabels,  VNPOST_SELECTORS.noteFallbacks, true);

      if (phone) {
        const cleanPhone = phone.replace(/[^0-9]/g, '');
        if (phoneEl) setInputValue(phoneEl, cleanPhone);
      }

      if (name && nameEl) setInputValue(nameEl, name);
      if (address && address !== "không tìm thấy" && addrEl) setInputValue(addrEl, address);

      function isSearchOrFilterInput(el) {
        if (!el) return true;
        if (el.type === 'search' || el.getAttribute('type') === 'search') return true;
        const ph = (el.placeholder || '').toLowerCase();
        if (ph.includes('tìm kiếm') || ph.includes('tra cứu') || ph.includes('search') || ph.includes('lọc')) return true;
        const cls = (el.className || '').toLowerCase();
        if (cls.includes('search') || cls.includes('filter')) return true;
        const id = (el.id || '').toLowerCase();
        if (id.includes('search') || id.includes('filter')) return true;
        const name = (el.name || '').toLowerCase();
        if (name.includes('search') || name.includes('filter')) return true;
        const ariaLabel = (el.getAttribute('aria-label') || '').toLowerCase();
        if (ariaLabel.includes('tìm kiếm') || ariaLabel.includes('search')) return true;
        if (el.closest('.ant-input-search, [role="search"], header, nav, .ant-layout-header, .ant-pro-top-nav-header, .ant-table-filter-dropdown')) return true;
        return false;
      }

      function findVNPostOrderCodeEl() {
        const directSelectors = [
          '#form-create-order_customerOrderCode',
          '#form-create-order_clientOrderCode',
          '#form-create-order_shopOrderCode',
          '#form-create-order_orderCode',
          'input#customerOrderCode',
          'input#clientOrderCode',
          'input#shopOrderCode',
          'input#orderCode',
          'input[name="customerOrderCode"]',
          'input[name="clientOrderCode"]'
        ];
        for (const sel of directSelectors) {
          const el = document.querySelector(sel);
          if (el && !isSearchOrFilterInput(el)) return el;
        }

        // Tìm strictly trong vùng form tạo đơn hàng
        const orderForm = document.querySelector('#form-create-order') || 
                          document.querySelector('form.ant-form:not(.ant-advanced-search-form)') || 
                          document.querySelector('.ant-card-body');
        if (orderForm) {
          const formItems = orderForm.querySelectorAll('.ant-form-item, .form-item, .ant-row');
          for (const item of formItems) {
            const labelEl = item.querySelector('label, .ant-form-item-label');
            const labelText = (labelEl ? labelEl.innerText : '').trim().toLowerCase();
            if ((labelText.includes('mã đơn khách') || labelText.includes('mã khách hàng') || labelText.includes('mã đơn của shop') || labelText.includes('mã tham chiếu') || (labelText.includes('mã đơn') && !labelText.includes('vận đơn'))) &&
                !labelText.includes('tìm kiếm') && !labelText.includes('tra cứu')) {
              const inp = item.querySelector('input:not([type="hidden"]):not([type="search"])');
              if (inp && !isSearchOrFilterInput(inp)) return inp;
            }
          }

          const inputs = orderForm.querySelectorAll('input:not([type="hidden"]):not([type="search"])');
          for (const inp of inputs) {
            if (isSearchOrFilterInput(inp)) continue;
            const ph = (inp.placeholder || '').toLowerCase();
            if ((ph.includes('mã đơn khách') || ph.includes('mã tham chiếu') || ph.includes('mã đơn của shop')) && !ph.includes('tìm kiếm') && !ph.includes('tra cứu')) {
              return inp;
            }
          }
        }
        return null;
      }

      // Chuẩn hóa mã đơn hàng theo quy chuẩn VNPost: không dấu tiếng Việt, không khoảng cách
      function formatVNPostOrderCode(code) {
        if (!code) return '';
        return String(code)
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/đ/g, 'd')
          .replace(/Đ/g, 'D')
          .replace(/\s+/g, '')
          .trim();
      }

      // Điền mã đơn hàng của shop vào form VNPost (chỉ điền vào trường form đơn hàng, tuyệt đối không nhập vào ô tìm kiếm)
      let orderCodeEl = findVNPostOrderCodeEl();
      const rawCode = (orderCode && String(orderCode).trim() && String(orderCode).trim() !== '—' && String(orderCode).trim() !== '-')
        ? String(orderCode).trim()
        : 'LuaThuySinh';
      const cleanVNPostCode = formatVNPostOrderCode(rawCode);
      if (cleanVNPostCode && orderCodeEl) {
        setInputValue(orderCodeEl, cleanVNPostCode);
      }

      // Điền Tên hàng hóa / Nội dung vào form VNPost
      const defaultGoodsName = (store.defaultGoodsName && typeof store.defaultGoodsName === 'string' && store.defaultGoodsName.trim())
        ? store.defaultGoodsName.trim()
        : await resolveVNPostDefaultGoodsName(store);
      let noteText = orderCode ? ("Đơn hàng: " + orderCode) : defaultGoodsName;
      if (store.productItem && store.productItem.trim() && store.productItem.trim() !== orderCode) {
        noteText = store.productItem.trim() + (orderCode ? (" | Đơn hàng: " + orderCode) : "");
      }
      if (store.extraNote) {
        noteText += (noteText ? " | " : "") + store.extraNote;
      }
      if (store.extraPhones?.length) {
        noteText += (noteText ? " | " : "") + "SDT phụ: " + store.extraPhones.join(', ');
      }

      function findVNPostContentEl() {
        let el = document.querySelector('#form-create-order_receiverNote') ||
                 document.querySelector('#form-create-order_note') ||
                 document.querySelector('#form-create-order_goodsName') ||
                 document.querySelector('#form-create-order_itemName') ||
                 document.querySelector('#form-create-order_productName') ||
                 document.querySelector('textarea#receiverNote') ||
                 document.querySelector('textarea#note') ||
                 document.querySelector('textarea[name*="note" i]') ||
                 document.querySelector('textarea[placeholder*="nội dung" i]') ||
                 document.querySelector('textarea[placeholder*="Nội dung" i]') ||
                 document.querySelector('textarea[placeholder*="ghi chú" i]') ||
                 document.querySelector('input[placeholder*="tên hàng" i]') ||
                 document.querySelector('input[placeholder*="nội dung hàng" i]');
        if (el && !isSearchOrFilterInput(el)) return el;

        const orderForm = document.querySelector('#form-create-order') || 
                          document.querySelector('form.ant-form:not(.ant-advanced-search-form)') || 
                          document;
        const formItems = orderForm.querySelectorAll('.ant-form-item, .form-item, .ant-row');
        for (const item of formItems) {
          const labelEl = item.querySelector('label, .ant-form-item-label');
          const labelText = (labelEl ? labelEl.innerText : '').trim().toLowerCase();
          if (labelText.includes('nội dung') || labelText.includes('ghi chú') || labelText.includes('tên hàng') || labelText.includes('mô tả hàng')) {
            const ta = item.querySelector('textarea, input[type="text"], input');
            if (ta && ta.type !== 'hidden' && !isSearchOrFilterInput(ta)) return ta;
          }
        }
        return null;
      }

      const contentEl = findVNPostContentEl();
      if (contentEl) {
        setInputValue(contentEl, noteText);
      }

      // Nếu có ô Tên hàng hóa riêng biệt với ô Ghi chú/Nội dung, điền cả hai để VNPost in bill đầy đủ
      const separateGoodsEl = document.querySelector('#form-create-order_goodsName') ||
                              document.querySelector('#form-create-order_productName') ||
                              document.querySelector('input[placeholder*="tên hàng" i]');
      if (separateGoodsEl && separateGoodsEl !== contentEl && !isSearchOrFilterInput(separateGoodsEl)) {
        setInputValue(separateGoodsEl, store.productItem?.trim() || defaultGoodsName);
      }

      // ─── ĐIỀN KHỐI LƯỢNG MẶC ĐỊNH VNPOST (GRAM) ───
      function findVNPostWeightEl() {
        let el = document.querySelector('#form-create-order_weight') ||
                 document.querySelector('#form-create-order_totalWeight') ||
                 document.querySelector('input#weight') ||
                 document.querySelector('input#totalWeight') ||
                 document.querySelector('input[name="weight"]') ||
                 document.querySelector('input[name="totalWeight"]') ||
                 document.querySelector('input[placeholder*="khối lượng" i]') || 
                 document.querySelector('input[placeholder*="Khối lượng" i]') ||
                 document.querySelector('input[placeholder*="trọng lượng" i]') ||
                 document.querySelector('input[placeholder*="Trọng lượng" i]');
        if (el) return el;

        // Tìm theo nhãn label / form-item chứa chữ "Tổng khối lượng" hoặc "Khối lượng"
        const labels = Array.from(document.querySelectorAll('label, .ant-form-item-label, .form-label, span, b, div'));
        for (const lbl of labels) {
          const txt = (lbl.innerText || lbl.textContent || '').trim().toLowerCase();
          if ((txt === 'tổng khối lượng' || txt === 'tổng khối lượng *' || txt.includes('tổng khối lượng') || txt.includes('khối lượng')) && 
              !txt.includes('tính cước') && !txt.includes('quy đổi') && !txt.includes('kích thước') && !txt.includes('chi tiết')) {
            const container = lbl.closest('.ant-form-item, .ant-row, .form-item, .form-group') || lbl.parentElement?.parentElement;
            if (container) {
              const inp = container.querySelector('input.ant-input-number-input, input[role="spinbutton"], input[type="text"], input[type="number"], input');
              if (inp && inp.type !== 'hidden') {
                return inp;
              }
            }
          }
        }

        // Tìm ô input-number có suffix 'gram' trong phần thông tin hàng hóa
        const numberInputs = document.querySelectorAll('.ant-input-number, .ant-input-number-affix-wrapper');
        for (const wrap of numberInputs) {
          const parentText = (wrap.parentElement?.innerText || wrap.closest('.ant-form-item')?.innerText || '').toLowerCase();
          if (parentText.includes('khối lượng') || parentText.includes('trọng lượng') || (parentText.includes('gram') && !parentText.includes('quy đổi') && !parentText.includes('kích thước'))) {
            const inp = wrap.querySelector('input');
            if (inp) return inp;
          }
        }

        return null;
      }

      function fillVNPostWeight(val) {
        const wEl = findVNPostWeightEl();
        if (!wEl) return false;
        const strVal = String(val || 200);
        setInputValue(wEl, strVal);
        try {
          wEl.dispatchEvent(new Event('input', { bubbles: true }));
          wEl.dispatchEvent(new Event('change', { bubbles: true }));
          wEl.dispatchEvent(new FocusEvent('blur', { bubbles: true }));
        } catch (_) {}
        return true;
      }

      const defaultWeightVnpost = (store.explicitWeightGrams && Number(store.explicitWeightGrams) > 0)
        ? Number(store.explicitWeightGrams)
        : await resolveVNPostDefaultWeight(store);

      // 1. Điền tức thì
      fillVNPostWeight(defaultWeightVnpost);

      // 2. Tự động áp dụng lại sau 500ms, 1200ms và 2000ms để chống VNPost template async ghi đè về 0 / Hàng hóa
      setTimeout(() => {
        fillVNPostWeight(defaultWeightVnpost);
        const cEl = findVNPostContentEl();
        if (cEl && (!cEl.value || cEl.value === 'Hàng hóa' || cEl.value === '0')) {
          setInputValue(cEl, noteText);
        }
      }, 500);

      setTimeout(() => {
        fillVNPostWeight(defaultWeightVnpost);
        const cEl = findVNPostContentEl();
        if (cEl && (!cEl.value || cEl.value === 'Hàng hóa' || cEl.value === '0')) {
          setInputValue(cEl, noteText);
        }
      }, 1200);

      setTimeout(() => {
        fillVNPostWeight(defaultWeightVnpost);
      }, 2000);

      // Đồng bộ COD:
      // - Nếu > 0: Bật checkbox và nhập tiền.
      // - Nếu = 0 và đã xác nhận 0đ (codExplicitZero/codZeroConfirmed/codFound): Bỏ checkbox và xóa số tiền cũ.
      // - Nếu chưa tìm thấy COD (!codFound): Không tự tiện uncheck/ghi '0'
      const isExplicitZero = Boolean(store.codExplicitZero === true || store.codZeroConfirmed === true || (store.codFound && Number(codAmount) === 0));
      if (codAmount && Number(codAmount) > 0) {
        await autoCOD(codAmount);
        // Bảo vệ COD chống lại VNPost template / tính cước async ghi đè về 0
        _vnpostAutofillTimers.push(setTimeout(() => autoCOD(codAmount), 600));
        _vnpostAutofillTimers.push(setTimeout(() => autoCOD(codAmount), 1400));
        _vnpostAutofillTimers.push(setTimeout(() => autoCOD(codAmount), 2200));
      } else if (isExplicitZero) {
        await autoCOD(0);
        _vnpostAutofillTimers.push(setTimeout(() => autoCOD(0), 600));
        _vnpostAutofillTimers.push(setTimeout(() => autoCOD(0), 1400));
      }

      // Đồng bộ Người trả cước: thực hiện SAU khi form đã load dịch vụ
      _vnpostAutofillTimers.push(setTimeout(() => {
        const ok = setVNPostShipFee(Boolean(collectFee));
        if (!ok) {
          _vnpostAutofillTimers.push(setTimeout(() => setVNPostShipFee(Boolean(collectFee)), 1000));
        }
      }, 500));
    },

    setShipFee: setVNPostShipFee

  };

  globalThis.resolveVNPostDefaultWeight = resolveVNPostDefaultWeight;
  globalThis.setVNPostShipFee = setVNPostShipFee;
  globalThis.VNPostAdapter = VNPostAdapter;
})();
