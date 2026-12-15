(() => {
  /**
   * Thiết lập giá trị cho ô nhập liệu, vượt qua hệ thống value tracking của React, Vue, Angular
   * Kỹ thuật kế thừa từ Automa browser automation engine
   */
  function setNativeValue(element, value) {
    if (!element) return;
    try {
      const valueSetter = Object.getOwnPropertyDescriptor(element, 'value')?.set;
      const prototype = Object.getPrototypeOf(element);
      const prototypeValueSetter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;

      if (prototypeValueSetter && valueSetter !== prototypeValueSetter) {
        prototypeValueSetter.call(element, value);
      } else if (valueSetter) {
        valueSetter.call(element, value);
      } else {
        element.value = value;
      }
    } catch (_) {
      element.value = value;
    }
  }

  function setInputValue(el, val) {
    if (!el) return;
    try {
      el.focus();
      
      const lastValue = el.value;
      
      // 1. Reset React _valueTracker nếu có
      const tracker = el._valueTracker;
      if (tracker) {
        tracker.setValue(lastValue);
      }
      
      // 2. Set native value bằng prototype descriptor
      setNativeValue(el, val);
      
      // 3. Dispatch chuỗi sự kiện tiêu chuẩn W3C (bubbles: true, composed: true cho Shadow DOM)
      try {
        if (typeof InputEvent !== 'undefined') {
          el.dispatchEvent(new InputEvent('beforeinput', { bubbles: true, composed: true, data: String(val), inputType: 'insertReplacementText' }));
        }
      } catch (_) {}
      
      el.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      el.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
      
      // 4. Hỗ trợ Vue (Element UI / Vue 2 & Vue 3) cập nhật v-model trực tiếp
      let currentParent = el;
      let vueComponent = null;
      while (currentParent) {
        if (currentParent.__vue__) {
          const compName = currentParent.__vue__.$options?.name || '';
          if (compName.includes('Input') || compName.includes('Textarea') || compName.includes('Select') || compName.includes('Autocomplete')) {
            vueComponent = currentParent.__vue__;
            break;
          }
        }
        // Vue 3 component instance
        if (currentParent.__vueParentComponent) {
          vueComponent = currentParent.__vueParentComponent;
          break;
        }
        currentParent = currentParent.parentElement;
      }
      if (!vueComponent) {
        vueComponent = el.__vue__ || (typeof el.closest === 'function' ? el.closest('.el-input, .el-textarea, .el-select, .el-input-number')?.__vue__ : null);
      }

      if (vueComponent) {
        try {
          if ('currentValue' in vueComponent) {
            vueComponent.currentValue = val;
          }
          if ('value' in vueComponent) {
            vueComponent.value = val;
          }
          if (typeof vueComponent.$emit === 'function') {
            vueComponent.$emit('input', val);
            vueComponent.$emit('change', val);
            vueComponent.$emit('update:modelValue', val);
          }
          if (typeof vueComponent.handleInput === 'function') {
            vueComponent.handleInput({ target: { value: val } });
          }
        } catch (vueErr) {
          console.warn("Vue state update error:", vueErr);
        }
      }

      // 5. Hỗ trợ Angular reactive form
      if (el.classList && el.classList.contains('ng-untouched')) {
        el.classList.remove('ng-untouched');
        el.classList.add('ng-touched', 'ng-dirty');
      }
      
      el.blur();
    } catch (e) { console.error("Lỗi điền form: ", e); }
  }

  /**
   * Mô phỏng gõ phím chân thực (Keyboard simulation) cho các ô input có mask lọc số hoặc format tiền
   */
  async function simulateTyping(el, text, delayMs = 10) {
    if (!el || text == null) return;
    try {
      el.focus();
      el.value = '';
      setNativeValue(el, '');
      el.dispatchEvent(new Event('input', { bubbles: true, composed: true }));

      const str = String(text);
      for (let i = 0; i < str.length; i++) {
        const char = str[i];
        const keyOpts = { key: char, char: char, bubbles: true, composed: true, cancelable: true };

        try { el.dispatchEvent(new KeyboardEvent('keydown', keyOpts)); } catch (_) {}
        try { el.dispatchEvent(new KeyboardEvent('keypress', keyOpts)); } catch (_) {}

        setNativeValue(el, el.value + char);
        try {
          if (typeof InputEvent !== 'undefined') {
            el.dispatchEvent(new InputEvent('input', { data: char, bubbles: true, composed: true, inputType: 'insertText' }));
          } else {
            el.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
          }
        } catch (_) {
          el.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
        }

        try { el.dispatchEvent(new KeyboardEvent('keyup', keyOpts)); } catch (_) {}

        if (delayMs > 0 && i < str.length - 1) {
          await new Promise(r => setTimeout(r, delayMs));
        }
      }
      el.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
      el.blur();
    } catch (e) {
      // Fallback về setInputValue thông thường nếu môi trường không hỗ trợ KeyboardEvent
      setInputValue(el, text);
    }
  }

  function findFieldInput(labelPatterns, fallbacks, isTextarea = false) {
    if (typeof document === 'undefined') return null;
    
    // 1. Tìm nhanh qua danh sách bộ chọn fallback (id, placeholder, name) — O(1) querySelector
    if (Array.isArray(fallbacks)) {
      for (const sel of fallbacks) {
        const el = document.querySelector(sel);
        if (el) return el;
      }
    }

    // 2. Tìm thông qua nhãn biểu mẫu chứa từ khóa (chỉ quét label và form-item label, tránh quét toàn bộ thẻ span)
    const labels = document.querySelectorAll('label, .el-form-item__label, .ant-form-item-label, .form-label');
    for (const lbl of labels) {
      const text = (lbl.innerText || lbl.textContent || '').trim();
      if (text && labelPatterns.some(p => p.test(text))) {
        const container = lbl.closest('.ant-form-item, .el-form-item, .form-group') || lbl.parentElement?.parentElement;
        if (container) {
          const el = container.querySelector(isTextarea ? 'textarea' : 'input') ||
                     (isTextarea ? container.querySelector('input') : container.querySelector('textarea'));
          if (el) return el;
        }
      }
    }

    return null;
  }

  function simulateFullClick(el) {
    if (!el) return;
    const opts = { bubbles: true, cancelable: true, view: typeof window !== 'undefined' ? window : null, button: 0, buttons: 1, detail: 1 };
    try {
      if (globalThis.PointerEvent) {
        el.dispatchEvent(new PointerEvent('pointerdown', Object.assign({}, opts, { pointerId: 1, isPrimary: true, pointerType: 'mouse' })));
      }
    } catch (e) {}
    el.dispatchEvent(new MouseEvent('mousedown', opts));
    try {
      if (globalThis.PointerEvent) {
        el.dispatchEvent(new PointerEvent('pointerup', Object.assign({}, opts, { pointerId: 1, isPrimary: true, pointerType: 'mouse' })));
      }
    } catch (e) {}
    el.dispatchEvent(new MouseEvent('mouseup', opts));
    el.dispatchEvent(new MouseEvent('click', opts));
  }

  function invokeReactHandler(dom, handlerNames) {
    if (!dom) return false;
    try {
      const propsKey = Object.keys(dom).find(k => k.startsWith('__reactProps$') || k.startsWith('__reactEventHandlers$'));
      let props = propsKey ? dom[propsKey] : null;
      if (!props) {
        const fiberKey = Object.keys(dom).find(k => k.startsWith('__reactFiber$'));
        if (fiberKey) {
          const fiberNode = dom[fiberKey];
          props = fiberNode && (fiberNode.memoizedProps || fiberNode.pendingProps);
        }
      }
      if (!props) return false;
      const fakeEvent = {
        preventDefault: () => {}, stopPropagation: () => {}, persist: () => {},
        target: dom, currentTarget: dom, button: 0, buttons: 1,
        nativeEvent: new MouseEvent('click', { bubbles: true })
      };
      let called = false;
      handlerNames.forEach((name) => {
        if (typeof props[name] === 'function') {
          try { props[name](fakeEvent); called = true; }
          catch (e) { console.warn('Lỗi khi gọi handler React trực tiếp (' + name + '):', e); }
        }
      });
      return called;
    } catch (e) {
      console.warn('Không đọc được props React của phần tử:', e);
      return false;
    }
  }

  function waitFor(checkFn, timeout, interval) {
    timeout = timeout || 3000;
    interval = interval || 25;
    return new Promise(function(resolve) {
      const start = Date.now();
      // Fast check immediately in current tick
      try {
        const immediate = checkFn();
        if (immediate) { resolve(immediate); return; }
      } catch (_) {}

      function tick() {
        let result;
        try { result = checkFn(); } catch (e) { result = null; }
        if (result) { resolve(result); return; }
        if (Date.now() - start >= timeout) { resolve(null); return; }
        setTimeout(tick, interval);
      }
      setTimeout(tick, Math.min(interval, 15));
    });
  }

  /**
   * Bắt phần tử DOM xuất hiện tức thời bằng MutationObserver (học hỏi từ Automa)
   * Giúp mở dropdowns / selects ảo phản hồi trong 0ms thay vì đợi poll timer
   */
  function waitForSelectorWithObserver(selector, timeoutMs = 3000, rootNode = null) {
    const root = rootNode || (typeof document !== 'undefined' ? document : null);
    if (!root) return Promise.resolve(null);

    const existing = root.querySelector(selector);
    if (existing) return Promise.resolve(existing);

    if (typeof MutationObserver === 'undefined') {
      return waitFor(() => root.querySelector(selector), timeoutMs, 25);
    }

    return new Promise((resolve) => {
      let isDone = false;
      let timer = null;

      const observer = new MutationObserver(() => {
        const el = root.querySelector(selector);
        if (el && !isDone) {
          isDone = true;
          observer.disconnect();
          if (timer) clearTimeout(timer);
          resolve(el);
        }
      });

      timer = setTimeout(() => {
        if (!isDone) {
          isDone = true;
          observer.disconnect();
          resolve(root.querySelector(selector));
        }
      }, timeoutMs);

      try {
        observer.observe(root === document ? (document.body || document.documentElement) : root, {
          childList: true,
          subtree: true
        });
      } catch (_) {
        clearTimeout(timer);
        resolve(root.querySelector(selector));
      }
    });
  }

  /**
   * Tự động chọn item trong các Custom Select / Portal Dropdown (Element UI, AntD, Select2)
   */
  async function selectOptionFromPortal(portalContainerSelector, optionItemSelector, targetText, timeoutMs = 2500) {
    if (typeof document === 'undefined') return false;
    const normTarget = String(targetText || '').trim().toLowerCase();
    if (!normTarget) return false;

    // Chờ portal dropdown container xuất hiện trên document.body
    const container = await waitForSelectorWithObserver(portalContainerSelector, timeoutMs, document.body);
    if (!container) return false;

    // Tìm option con phù hợp
    const options = container.querySelectorAll(optionItemSelector);
    for (const opt of options) {
      const optText = (opt.innerText || opt.textContent || '').trim().toLowerCase();
      if (optText === normTarget || optText.includes(normTarget)) {
        simulateFullClick(opt);
        return true;
      }
    }
    return false;
  }

  globalThis.setNativeValue = setNativeValue;
  globalThis.setInputValue = setInputValue;
  globalThis.simulateTyping = simulateTyping;
  globalThis.findFieldInput = findFieldInput;
  globalThis.simulateFullClick = simulateFullClick;
  globalThis.invokeReactHandler = invokeReactHandler;
  globalThis.waitFor = waitFor;
  globalThis.waitForSelectorWithObserver = waitForSelectorWithObserver;
  globalThis.selectOptionFromPortal = selectOptionFromPortal;
})();
