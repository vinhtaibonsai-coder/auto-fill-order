(() => {
  // =========================================================================
  // J&T AUTOFILL ADAPTER — chỉ điền text, không cần dropdown khu vực
  // =========================================================================

  // ─── CHỌN CHẾ ĐỘ ĐỊA CHỈ MỚI ───
  function selectAddressMode(preferNew = true) {
    try {
      const labels = Array.from(document.querySelectorAll('label.el-radio, label'));
      for (const lbl of labels) {
        const text = (lbl.innerText || lbl.textContent || '').trim();
        const isMatch = preferNew ? /địa chỉ mới/i.test(text) : /địa chỉ cũ/i.test(text);
        if (isMatch) {
          const radioInput = lbl.querySelector('input[type="radio"]');
          if (lbl.classList.contains('is-checked') || (radioInput && radioInput.checked)) {
            return true;
          }
          lbl.click();
          return true;
        }
      }
      return false;
    } catch (e) { console.warn('selectAddressMode error:', e); return false; }
  }

  // ─── PHƯƠNG THỨC THANH TOÁN ───
  function setJTPaymentMethod(collectFee) {
    try {
      const radioLabels = Array.from(document.querySelectorAll('label.el-radio'));
      if (!collectFee) {
        const ppPmLabel = radioLabels.find(label => label.innerText?.includes('Thanh toán cuối tháng'));
        if (ppPmLabel) {
          const radio = ppPmLabel.querySelector('input[type="radio"]');
          if (ppPmLabel.classList.contains('is-checked') || (radio && radio.checked)) return true;
          ppPmLabel.click();
          return true;
        }
      } else {
        const receiverPayLabel = radioLabels.find(label => label.innerText?.includes('Người nhận thanh toán'));
        if (receiverPayLabel) {
          const radio = receiverPayLabel.querySelector('input[type="radio"]');
          if (receiverPayLabel.classList.contains('is-checked') || (radio && radio.checked)) return true;
          receiverPayLabel.click();
          return true;
        }
      }
      return false;
    } catch (e) { console.warn('setJTPaymentMethod error', e); return false; }
  }

  // ─── CHỌN LOẠI HÀNG HÓA (HÀNG HÓA / FRESH / THƯ TỪ) ───
  async function setJTGoodsType(desiredType = 'Hàng hóa') {
    try {
      const targetType = (desiredType || 'Hàng hóa').trim();

      // 1. Giao diện Dropdown Element-UI (shop.jtexpress.vn)
      let selectTrigger = null;
      const propEl = document.querySelector('[prop="goodsTypeName"]');
      if (propEl) {
        selectTrigger = propEl.querySelector('.el-select input') || propEl.querySelector('input') || propEl.querySelector('.el-select');
      }

      if (!selectTrigger) {
        selectTrigger = document.querySelector('input[placeholder="Chọn loại hàng"]') ||
                        document.querySelector('input[placeholder*="loại hàng" i]') ||
                        (typeof findFieldInput === 'function' ? findFieldInput(globalThis.JT_SELECTORS?.goodsTypeLabels || [/Loại hàng/i], globalThis.JT_SELECTORS?.goodsTypeFallbacks || []) : null);
      }

      if (!selectTrigger) {
        const formItems = Array.from(document.querySelectorAll('.el-form-item'));
        for (const item of formItems) {
          const lbl = (item.querySelector('.el-form-item__label')?.innerText || item.innerText || '').trim();
          if (/Loại hàng|loại hàng|物品种类/i.test(lbl)) {
            selectTrigger = item.querySelector('.el-select input') || item.querySelector('input') || item.querySelector('.el-select');
            if (selectTrigger) break;
          }
        }
      }

      if (selectTrigger) {
        const currentVal = (selectTrigger.value || selectTrigger.getAttribute('value') || '').trim();
        if (currentVal && currentVal.toLowerCase().includes(targetType.toLowerCase())) {
          return true;
        }

        // 1.1 Kiểm tra nếu có instance Vue của Element-UI
        const elSelect = selectTrigger.closest('.el-select');
        const vueSelect = elSelect?.__vue__ || selectTrigger.__vue__;
        if (vueSelect && Array.isArray(vueSelect.options) && vueSelect.options.length > 0) {
          const matchOpt = vueSelect.options.find(opt => {
            const lbl = (opt.label || opt.currentLabel || opt.value || '').trim();
            return lbl.toLowerCase().includes(targetType.toLowerCase());
          });
          if (matchOpt && typeof vueSelect.handleOptionSelect === 'function') {
            vueSelect.handleOptionSelect(matchOpt, true);
            return true;
          }
        }

        // 1.2 Mở dropdown bằng click mô phỏng
        const clickTarget = selectTrigger.querySelector('input') || selectTrigger;
        if (typeof simulateFullClick === 'function') {
          simulateFullClick(clickTarget);
        } else {
          clickTarget.click();
        }

        await new Promise(r => setTimeout(r, 60));

        const matchAndClickOption = () => {
          const items = Array.from(document.querySelectorAll('.el-select-dropdown__item, li.el-select-dropdown__item, .el-select-dropdown li, .el-popper li'));
          for (const item of items) {
            if (item.classList?.contains('is-disabled')) continue;
            const txt = (item.innerText || item.textContent || '').trim();
            if (txt.toLowerCase().includes(targetType.toLowerCase()) || (targetType === 'Hàng hóa' && /^hàng\s*hóa$/i.test(txt))) {
              if (typeof simulateFullClick === 'function') {
                simulateFullClick(item);
              } else {
                item.click();
              }
              return true;
            }
          }
          return false;
        };

        if (matchAndClickOption()) return true;

        // Nếu dropdown cần animation để hiển thị
        await new Promise(r => setTimeout(r, 120));
        if (matchAndClickOption()) return true;
      }

      // 2. Giao diện Radio Buttons (phiên bản cũ / portal khác)
      const commodityRadios = Array.from(document.querySelectorAll('.el-radio, label.el-radio, input[type="radio"]'));
      for (const node of commodityRadios) {
        const txt = (node.innerText || node.textContent || '').trim();
        if (txt.toLowerCase().includes(targetType.toLowerCase())) {
          if (typeof simulateFullClick === 'function') {
            simulateFullClick(node);
          } else {
            node.click();
          }
          const radioInput = node.querySelector('input[type="radio"]') || (node.tagName === 'INPUT' ? node : null);
          if (radioInput && !radioInput.checked) {
            radioInput.checked = true;
            radioInput.dispatchEvent(new Event('change', { bubbles: true }));
          }
          return true;
        }
      }

      return false;
    } catch (e) {
      console.warn('setJTGoodsType error:', e);
      return false;
    }
  }

  async function resolveJTDefaultWeight(store = {}) {
    const explicitGrams = Number(store.explicitWeightGrams);
    if (Number.isFinite(explicitGrams) && explicitGrams > 0) {
      return Number((explicitGrams / 1000).toFixed(3));
    }

    // 1. Dữ liệu trong bộ nhớ (store từ panel/đơn hàng đang xử lý)
    let inMemoryFallback = null;
    const rawInMem = store.defaultWeightJt ?? store.defaultWeightKg ?? (store.weight && Number(store.weight) > 0 ? store.weight : undefined);
    if (rawInMem !== undefined) {
      const inMemoryWeight = Number(rawInMem);
      if (Number.isFinite(inMemoryWeight) && inMemoryWeight > 0) {
        const normalized = inMemoryWeight >= 50 ? (inMemoryWeight / 1000) : inMemoryWeight;
        if (store.hasExplicitWeight || (normalized !== 0.2 && normalized !== 0.5)) return normalized;
        inMemoryFallback = normalized;
      }
    }
    if (store.weightGrams && Number(store.weightGrams) > 0) {
      const numGrams = Number(store.weightGrams);
      const normalized = numGrams >= 50 ? (numGrams / 1000) : numGrams;
      if (store.hasExplicitWeight || (normalized !== 0.2 && normalized !== 0.5)) return normalized;
      if (!inMemoryFallback) inMemoryFallback = normalized;
    }

    // Helper chuẩn hóa khối lượng: >= 10 là gram -> đổi sang kg; < 10 là kg
    const toKg = (val) => {
      if (val === undefined || val === null || val === '') return null;
      const num = Number(val);
      if (!Number.isFinite(num) || num <= 0) return null;
      return num >= 10 ? (num / 1000) : num;
    };

    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      const stored = await new Promise(resolve => {
        chrome.storage.local.get([
          'order_default_settings', 
          'default_weight_jt', 
          'default_package_weight', 
          'default_weight_vnpost', 
          'activeShop'
        ], result => {
          if (chrome.runtime?.lastError) return resolve(undefined);

          const ordKg = toKg(result?.order_default_settings?.defaultWeightKg);
          const ordGram = toKg(result?.order_default_settings?.defaultWeight);
          const storedJt = toKg(result?.default_weight_jt);
          const rawPkg = result?.default_package_weight || (typeof result?.activeShop === 'object' ? result.activeShop?.default_package_weight : null);
          const pkgKg = rawPkg ? (Number(rawPkg) >= 10 ? (Number(rawPkg) / 1000) : Number(rawPkg)) : null;

          // Cấp 1: Kiểm tra các giá trị do người dùng chủ động cấu hình (khác mặc định hệ thống 0.2kg hoặc 0.5kg/500g)
          if (ordKg && ordKg !== 0.2 && ordKg !== 0.5) return resolve(ordKg);
          if (pkgKg && pkgKg !== 0.2 && pkgKg !== 0.5) return resolve(pkgKg);
          if (storedJt && storedJt !== 0.2 && storedJt !== 0.5) return resolve(storedJt);
          if (ordGram && ordGram !== 0.2 && ordGram !== 0.5) return resolve(ordGram);

          // Cấp 2: Nếu không có giá trị custom khác biệt, ưu tiên theo thứ tự cấu hình
          if (ordKg && ordKg > 0) return resolve(ordKg);
          if (storedJt && storedJt > 0) return resolve(storedJt);
          if (pkgKg && pkgKg > 0) return resolve(pkgKg);
          if (ordGram && ordGram > 0) return resolve(ordGram);

          resolve(undefined);
        });
      });
      const storedWeight = Number(stored);
      if (Number.isFinite(storedWeight) && storedWeight > 0) return storedWeight;
    }

    try {
      if (typeof OrderStorage !== 'undefined' && typeof OrderStorage.getActiveShop === 'function') {
        const activeShop = await OrderStorage.getActiveShop().catch(() => null);
        if (activeShop?.default_package_weight && Number(activeShop.default_package_weight) > 0) {
          const pkgWeight = Number(activeShop.default_package_weight);
          const shopKg = pkgWeight >= 10 ? (pkgWeight / 1000) : pkgWeight;
          if (shopKg !== 0.5 && shopKg !== 0.2) return shopKg;
        }
      }
    } catch (_) {}

    try {
      const rawPkg = localStorage.getItem('default_package_weight');
      const rawPkgKg = toKg(rawPkg);
      if (rawPkgKg && rawPkgKg !== 0.5 && rawPkgKg !== 0.2) return rawPkgKg;

      const rawOrd = localStorage.getItem('order_default_settings');
      if (rawOrd) {
        const obj = JSON.parse(rawOrd);
        const lOrdKg = toKg(obj.defaultWeightKg);
        if (lOrdKg && lOrdKg !== 0.2 && lOrdKg !== 0.5) return lOrdKg;
        const lOrdGram = toKg(obj.defaultWeight);
        if (lOrdGram && lOrdGram !== 0.2 && lOrdGram !== 0.5) return lOrdGram;
      }

      const rawLeg = localStorage.getItem('default_weight_jt');
      const legKg = toKg(rawLeg);
      if (legKg && legKg !== 0.5 && legKg !== 0.2) return legKg;

      if (rawPkgKg && rawPkgKg > 0) return rawPkgKg;
      if (legKg && legKg > 0) return legKg;
    } catch (_) {}

    return inMemoryFallback || 0.2;
  }

  const JTAdapter = {
    async prepare() {
      return true;
    },

    async fill(name, phone, address, orderCode, codAmount, collectFee) {
      const results = {};
      const store = globalThis.parsedDataStore || {};

      // 1. Chọn chế độ địa chỉ mới
      results.addressMode = selectAddressMode(true);
      await new Promise(r => setTimeout(r, 300));

      // 2. Số điện thoại
      const phoneEl = findFieldInput(globalThis.JT_SELECTORS.phoneLabels, globalThis.JT_SELECTORS.phoneFallbacks);
      results.phoneField = !!phoneEl;
      if (phoneEl) setInputValue(phoneEl, phone);

      // 3. Tên người nhận
      const nameEl = findFieldInput(globalThis.JT_SELECTORS.nameLabels, globalThis.JT_SELECTORS.nameFallbacks);
      results.nameField = !!nameEl;
      if (nameEl) setInputValue(nameEl, name);

      // 4. Địa chỉ (Vui lòng nhập địa chỉ cũ - 3 cấp)
      const addrEl = findFieldInput(globalThis.JT_SELECTORS.addressLabels, globalThis.JT_SELECTORS.addressFallbacks);
      results.addressField = !!addrEl;
      if (address && address !== 'không tìm thấy' && addrEl) setInputValue(addrEl, address);

      // 5. Mã đơn hàng của Shop
      const codeEl = findFieldInput(globalThis.JT_SELECTORS.codeLabels, globalThis.JT_SELECTORS.codeFallbacks);
      results.codeField = !!codeEl;
      const effectiveOrderCode = (orderCode && String(orderCode).trim() && String(orderCode).trim() !== '—' && String(orderCode).trim() !== '-')
        ? String(orderCode).trim()
        : 'LuaThuySinh';
      if (codeEl) setInputValue(codeEl, effectiveOrderCode);

      // 6. Tên sản phẩm / Nội dung
      let goodsInp =
        document.querySelector('textarea[placeholder="Nhập tên sản phẩm"]') ||
        document.querySelector('input[placeholder="Nhập tên sản phẩm"]') ||
        document.querySelector('input[placeholder*="tên sản phẩm"]');
      if (!goodsInp) {
        document.querySelectorAll('.el-form-item').forEach(item => {
          if (item.innerText && item.innerText.includes('Tên sản phẩm')) {
            const el = item.querySelector('textarea') || item.querySelector('input');
            if (el) goodsInp = el;
          }
        });
      }
      results.goodsNameField = !!goodsInp;
      const defaultGoodsName = store.defaultGoodsName || 'Hàng hóa';
      const isDefaultCode = effectiveOrderCode.toLowerCase() === 'luathuysinh';
      const primaryGoods = (store.productItem && store.productItem.trim() && store.productItem.trim() !== effectiveOrderCode)
        ? store.productItem.trim() + (!isDefaultCode ? (" | " + effectiveOrderCode) : "")
        : (!isDefaultCode ? effectiveOrderCode : (store.productItem?.trim() || defaultGoodsName));
      let goodsText = primaryGoods;
      const notesParts = [];
      if (store.extraNote)           notesParts.push(store.extraNote);
      if (store.extraPhones?.length) notesParts.push('SDT phụ: ' + store.extraPhones.join(', '));
      if (notesParts.length > 0) goodsText += ' | ' + notesParts.join(' | ');
      if (goodsInp) {
        setInputValue(goodsInp, goodsText);
      }

      // 7. Trọng lượng (kg)
      let weightInp =
        document.querySelector('[prop="packageTotalWeight"] input') ||
        document.querySelector('input[placeholder="Nhập trọng lượng"]') ||
        document.querySelector('input[placeholder*="trọng lượng" i]') ||
        document.querySelector('input[placeholder*="khối lượng" i]') ||
        (typeof findFieldInput === 'function' ? findFieldInput(globalThis.JT_SELECTORS?.weightLabels || [/Trọng lượng/i, /Khối lượng/i], globalThis.JT_SELECTORS?.weightFallbacks || []) : null);
      if (!weightInp) {
        document.querySelectorAll('.el-form-item').forEach(item => {
          if (item.innerText && (item.innerText.includes('Trọng lượng') || item.innerText.includes('KG'))) {
            const el = item.querySelector('input');
            if (el) weightInp = el;
          }
        });
      }
      results.weightField = !!weightInp;
      if (weightInp) {
        const defaultWeightJt = await resolveJTDefaultWeight(store);
        setInputValue(weightInp, String(defaultWeightJt));
      }

      // 8. Ghi chú / Nội dung
      let noteEl = null;
      document.querySelectorAll('.el-form-item').forEach(item => {
        const label = item.querySelector('.el-form-item__label');
        const labelText = (label ? label.innerText : item.innerText || '').trim();
        if (/Nội dung|Ghi chú/i.test(labelText)) {
          const el = item.querySelector('textarea') || item.querySelector('input');
          if (el) noteEl = el;
        }
      });
      if (!noteEl) {
        noteEl =
          document.querySelector('textarea[placeholder*="Nội dung"]') ||
          document.querySelector('input[placeholder*="Ghi chú"]');
      }
      results.noteField = !!noteEl;
      if (noteEl) {
        let noteText = orderCode ? ("Đơn hàng: " + orderCode) : defaultGoodsName;
        if (store.productItem && store.productItem.trim() && store.productItem.trim() !== orderCode) {
          noteText = store.productItem.trim() + (orderCode ? (" | Đơn hàng: " + orderCode) : "");
        }
        if (store.extraNote) noteText += (noteText ? " | " : "") + store.extraNote;
        if (store.extraPhones?.length) noteText += (noteText ? " | " : "") + "SDT phụ: " + store.extraPhones.join(', ');
        setInputValue(noteEl, noteText);
      }

      // 9. Tiền thu hộ COD:
      // - Nếu > 0: Điền số tiền COD.
      // - Nếu = 0 và đã xác nhận 0đ (codExplicitZero/codZeroConfirmed/codFound): Ghi đè '0' tránh lưu tiền đơn cũ.
      // - Nếu chưa tìm thấy COD (!codFound): Không tự tiện ghi '0' để tránh rủi ro gửi đơn mà không thu tiền COD.
      let codInp = null;
      document.querySelectorAll('.el-form-item').forEach(item => {
        const label = item.querySelector('.el-form-item__label');
        const labelText = (label ? label.innerText : item.innerText || '').trim();
        if (labelText.includes('Tiền thu hộ') && !labelText.includes('Phí')) {
          const el = item.querySelector('input');
          if (el) codInp = el;
        }
      });
      if (!codInp) {
        codInp =
          document.querySelector('input[placeholder="Nhập số tiền..."]') ||
          document.querySelector('input[placeholder="Nhập số tiền"]') ||
          document.querySelector('#money');
      }
      results.codField = !!codInp;
      if (codInp) {
        const hasExplicitCod = (codAmount !== undefined && codAmount !== null && Number(codAmount) > 0);
        const isExplicitZero = Boolean(store.codExplicitZero === true || store.codZeroConfirmed === true || (store.codFound && Number(codAmount) === 0));

        if (hasExplicitCod) {
          setInputValue(codInp, String(codAmount));
        } else if (isExplicitZero) {
          setInputValue(codInp, '0');
        }
      }

      // 10. Loại hàng & phương thức thanh toán
      const defaultGoodsType = store.defaultGoodsType || 'Hàng hóa';
      results.goodsTypeField = await setJTGoodsType(defaultGoodsType);
      results.paymentMethodField = setJTPaymentMethod(collectFee);

      // Log kết quả nội bộ (chỉ console.log, không gọi Logger.error gây báo lỗi cho người dùng)
      if (typeof Logger !== 'undefined' && typeof Logger.log === 'function') {
        Logger.log('Báo cáo điền đơn J&T (Fill Report)', JSON.stringify(results));
      }
    },

    setPaymentMethod: setJTPaymentMethod,
    setGoodsType: setJTGoodsType,
    resolveDefaultWeight: resolveJTDefaultWeight
  };

  globalThis.resolveJTDefaultWeight = resolveJTDefaultWeight;
  globalThis.setJTPaymentMethod = setJTPaymentMethod;
  globalThis.setJTGoodsType = setJTGoodsType;
  globalThis.JTAdapter = JTAdapter;
  globalThis.JtAdapter = JTAdapter;
})();
