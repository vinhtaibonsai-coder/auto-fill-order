// =========================================================================
// CUSTOMER-SUGGESTIONS.JS — GỢI Ý ĐƠN LẶP LẠI & MẪU ĐỊA CHỈ KHÁCH HÀNG
// Logic thuần, không phụ thuộc DOM/React/Storage để dùng chung cho panel
// content-script và unit test.
// Bất biến: SĐT/tên chỉ dùng để GỢI Ý, tuyệt đối không dùng làm khóa đơn.
// =========================================================================

(function (global) {
  'use strict';

  const SAVED_ADDRESS_TEMPLATES_KEY = 'af_saved_address_templates_v1';
  const MAX_TEMPLATES = 30;

  function normalizePhone(phone) {
    let digits = String(phone || '').replace(/\D/g, '');
    if (/^84\d{9}$/.test(digits)) digits = '0' + digits.slice(2);
    return digits;
  }

  function normalizeText(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeAddressKey(address) {
    return normalizeText(address)
      .replace(/[.,;|/\\-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function toTimestamp(value) {
    if (!value) return 0;
    const t = new Date(value).getTime();
    return Number.isFinite(t) ? t : 0;
  }

  function isBlankValue(value) {
    if (value === undefined || value === null) return true;
    if (typeof value === 'number') return !Number.isFinite(value) || value <= 0;
    const text = String(value).trim().toLowerCase();
    return !text || text === 'không tìm thấy' || text === 'khong tim thay' || text === '---' || text === '—' || text === '-';
  }

  function pickText(...values) {
    for (const value of values) {
      if (!isBlankValue(value)) return String(value).trim();
    }
    return '';
  }

  function pickCod(...values) {
    for (const value of values) {
      const num = Number(value);
      if (Number.isFinite(num) && num > 0) return num;
    }
    return 0;
  }

  function normalizeOrder(order, fallback = {}) {
    if (!order || typeof order !== 'object') return null;
    const address = pickText(order.address, order.raw_address, order.normalized_address);
    const submittedAt = order.submittedAt || order.submitted_at || order.ordered_at || order.createdAt || order.created_at || null;
    return {
      id: String(order.id || ''),
      orderCode: pickText(order.orderCode, order.order_code, order.source_order_id),
      trackingCode: pickText(order.trackingCode, order.tracking_code),
      name: pickText(order.name, order.customer_name, fallback.name),
      phone: normalizePhone(pickText(order.phone, order.customer_phone, fallback.phone)),
      address,
      codAmount: pickCod(order.codAmount, order.cod_amount, order.cod, order.total_cod),
      status: pickText(order.status) || 'submitted',
      carrier: pickText(order.carrier, order.platform),
      goods: pickText(order.goods, order.productItem, order.product, order.items),
      note: pickText(order.note, order.extraNote, order.notes),
      submittedAt
    };
  }

  function dedupeOrders(orders) {
    const seen = new Set();
    const list = [];
    (Array.isArray(orders) ? orders : []).forEach((raw, index) => {
      const order = normalizeOrder(raw);
      if (!order) return;
      const key = (order.trackingCode && 'trk:' + order.trackingCode.toLowerCase())
        || (order.orderCode && 'code:' + order.orderCode.replace(/[\s._-]+/g, '').toLowerCase())
        || (order.id && 'id:' + order.id)
        || 'idx:' + index;
      if (seen.has(key)) return;
      seen.add(key);
      list.push(order);
    });
    list.sort((a, b) => toTimestamp(b.submittedAt) - toTimestamp(a.submittedAt));
    return list;
  }

  function matchesCustomerQuery(order, queryPhone, queryName) {
    if (queryPhone.length >= 7) {
      const phone = normalizePhone(order.phone);
      if (!phone) return false;
      return phone === queryPhone || phone.endsWith(queryPhone) || queryPhone.endsWith(phone);
    }
    if (queryName.length >= 2) {
      const name = normalizeText(order.name);
      return Boolean(name) && (name.includes(queryName) || queryName.includes(name));
    }
    return false;
  }

  function rankByField(orders, field) {
    const groups = new Map();
    orders.forEach(order => {
      const value = String(order[field] || '').trim();
      if (!value) return;
      const key = field === 'address' ? normalizeAddressKey(value) : normalizeText(value);
      if (!key) return;
      const timestamp = toTimestamp(order.submittedAt);
      const existing = groups.get(key);
      if (!existing) {
        groups.set(key, { value, count: 1, lastTimestamp: timestamp, lastUsedAt: order.submittedAt || null });
      } else {
        existing.count += 1;
        if (timestamp >= existing.lastTimestamp) {
          existing.lastTimestamp = timestamp;
          existing.value = value;
          existing.lastUsedAt = order.submittedAt || existing.lastUsedAt;
        }
      }
    });
    return Array.from(groups.values()).sort((a, b) =>
      b.count - a.count || b.lastTimestamp - a.lastTimestamp
    );
  }

  function buildRepeatOrderSuggestions(rawOrders, query, options = {}) {
    const limitAddresses = Number(options.maxAddresses) > 0 ? Number(options.maxAddresses) : 5;
    const limitGoods = Number(options.maxGoods) > 0 ? Number(options.maxGoods) : 5;
    const nowMs = Number(options.now) > 0 ? Number(options.now) : Date.now();

    const isObjectQuery = query && typeof query === 'object';
    const queryPhone = normalizePhone(isObjectQuery ? (query.phone || query.rawQuery || '') : query);
    const queryName = normalizeText(isObjectQuery ? (query.name || query.rawQuery || '') : query);

    const allOrders = dedupeOrders(rawOrders);
    const matchingOrders = (queryPhone.length >= 7 || queryName.length >= 2)
      ? allOrders.filter(order => matchesCustomerQuery(order, queryPhone, queryName))
      : [];

    const emptyResult = {
      hasHistory: false,
      totalOrders: 0,
      totalCod: 0,
      tier: 'new',
      tierLabel: 'Khách mới',
      latestOrder: null,
      lastOrderAt: null,
      daysSinceLastOrder: null,
      customerName: '',
      customerPhone: queryPhone,
      reorderFields: null,
      fieldConfidence: {},
      addressInsights: [],
      goodsInsights: [],
      codInsights: [],
      mostFrequentCod: 0,
      suggestions: [],
      addressTemplates: []
    };

    if (matchingOrders.length === 0) return emptyResult;

    const latestOrder = matchingOrders[0];
    const totalOrders = matchingOrders.length;
    const totalCod = matchingOrders.reduce((sum, order) => sum + (Number(order.codAmount) || 0), 0);
    const lastTimestamp = toTimestamp(latestOrder.submittedAt);
    const daysSinceLastOrder = lastTimestamp > 0
      ? Math.max(0, Math.floor((nowMs - lastTimestamp) / 86400000))
      : null;

    const tier = totalOrders >= 5 ? 'loyal' : (totalOrders >= 2 ? 'repeat' : 'new');
    const tierLabel = tier === 'loyal' ? 'Khách thân thiết' : (tier === 'repeat' ? 'Khách quen' : 'Khách mới');

    const addressInsights = rankByField(matchingOrders, 'address').slice(0, limitAddresses).map(item => ({
      address: item.value,
      count: item.count,
      lastUsedAt: item.lastUsedAt
    }));
    const goodsInsights = rankByField(matchingOrders, 'goods').slice(0, limitGoods).map(item => ({
      goods: item.value,
      count: item.count,
      lastUsedAt: item.lastUsedAt
    }));

    const codGroups = new Map();
    matchingOrders.forEach(order => {
      const cod = Number(order.codAmount) || 0;
      if (cod <= 0) return;
      const timestamp = toTimestamp(order.submittedAt);
      const existing = codGroups.get(cod);
      if (!existing) {
        codGroups.set(cod, { codAmount: cod, count: 1, lastTimestamp: timestamp, lastUsedAt: order.submittedAt || null });
      } else {
        existing.count += 1;
        if (timestamp >= existing.lastTimestamp) {
          existing.lastTimestamp = timestamp;
          existing.lastUsedAt = order.submittedAt || existing.lastUsedAt;
        }
      }
    });
    const codInsights = Array.from(codGroups.values())
      .sort((a, b) => b.count - a.count || b.lastTimestamp - a.lastTimestamp)
      .map(item => ({ codAmount: item.codAmount, count: item.count, lastUsedAt: item.lastUsedAt }));
    const mostFrequentCod = codInsights.length > 0 ? codInsights[0].codAmount : 0;

    const latestName = pickText(...matchingOrders.map(o => o.name));
    const latestPhone = normalizePhone(pickText(...matchingOrders.map(o => o.phone)));
    const reorderFields = {
      name: latestName,
      phone: latestPhone,
      address: addressInsights.length > 0 ? addressInsights[0].address : latestOrder.address,
      codAmount: mostFrequentCod || latestOrder.codAmount || 0,
      productItem: goodsInsights.length > 0 ? goodsInsights[0].goods : latestOrder.goods,
      extraNote: pickText(...matchingOrders.map(o => o.note))
    };

    const fieldConfidence = {
      address: addressInsights.length > 0 ? Math.round((addressInsights[0].count / totalOrders) * 100) : 0,
      goods: goodsInsights.length > 0 ? Math.round((goodsInsights[0].count / totalOrders) * 100) : 0,
      codAmount: mostFrequentCod > 0
        ? Math.round(((codInsights[0]?.count || 0) / totalOrders) * 100)
        : 0
    };

    const suggestions = [
      {
        id: 'reuse-latest',
        type: 'order',
        label: 'Điền lại đơn gần nhất',
        description: latestOrder.orderCode || latestOrder.trackingCode
          ? `Theo đơn ${latestOrder.orderCode || latestOrder.trackingCode}`
          : `${totalOrders} đơn trước đó`,
        fields: reorderFields,
        orderCode: latestOrder.orderCode,
        trackingCode: latestOrder.trackingCode,
        submittedAt: latestOrder.submittedAt
      },
      ...addressInsights.map((item, index) => ({
        id: 'address-' + index,
        type: 'address',
        label: item.address,
        description: `Đã giao ${item.count} lần`,
        fields: { address: item.address },
        count: item.count,
        lastUsedAt: item.lastUsedAt
      })),
      ...goodsInsights.map((item, index) => ({
        id: 'goods-' + index,
        type: 'goods',
        label: item.goods,
        description: `Mua ${item.count} lần`,
        fields: { productItem: item.goods },
        count: item.count,
        lastUsedAt: item.lastUsedAt
      }))
    ];

    const addressTemplates = addressInsights.map((item, index) => ({
      id: 'history-address-' + index,
      label: item.address,
      address: item.address,
      useCount: item.count,
      lastUsedAt: item.lastUsedAt,
      source: 'history'
    }));

    return {
      hasHistory: true,
      totalOrders,
      totalCod,
      tier,
      tierLabel,
      latestOrder,
      lastOrderAt: latestOrder.submittedAt || null,
      daysSinceLastOrder,
      customerName: latestName,
      customerPhone: latestPhone,
      reorderFields,
      fieldConfidence,
      addressInsights,
      goodsInsights,
      codInsights,
      mostFrequentCod,
      suggestions,
      addressTemplates
    };
  }

  /**
   * Điền gợi ý vào đơn hiện tại.
   * Mặc định chỉ điền vào trường còn trống để không ghi đè dữ liệu người dùng đã nhập.
   * Không bao giờ đụng tới orderCode (đơn lặp lại phải là đơn mới).
   */
  function applyRepeatSuggestion(currentOrder, suggestionOrFields, options = {}) {
    const overwrite = Boolean(options.overwrite);
    const fields = suggestionOrFields && suggestionOrFields.fields
      ? suggestionOrFields.fields
      : (suggestionOrFields || {});
    const next = Object.assign({}, currentOrder || {});
    const appliedFields = [];

    const tryApply = (sourceKey, targetKeys, value) => {
      if (isBlankValue(value)) return;
      const hasBlankTarget = targetKeys.some(key => isBlankValue(next[key]));
      if (!overwrite && !hasBlankTarget) return;
      targetKeys.forEach(key => { next[key] = value; });
      appliedFields.push(sourceKey);
    };

    tryApply('name', ['name'], fields.name);
    tryApply('phone', ['phone'], fields.phone);
    tryApply('address', ['address'], fields.address);
    tryApply('codAmount', ['codAmount'], fields.codAmount);
    tryApply('productItem', ['productItem'], fields.productItem !== undefined ? fields.productItem : fields.goods);
    tryApply('extraNote', ['extraNote'], fields.extraNote !== undefined ? fields.extraNote : fields.note);

    return { order: next, appliedFields };
  }

  // ─── MẪU ĐỊA CHỈ ĐÃ LƯU ────────────────────────────────────────────────

  function createAddressTemplate(input = {}) {
    const address = String(input.address || '').trim();
    if (!address) return null;
    const label = String(input.label || '').trim() || address.slice(0, 32);
    const nowIso = input.createdAt || new Date().toISOString();
    return {
      id: input.id || ('addr_tpl_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7)),
      label,
      address,
      name: String(input.name || '').trim(),
      phone: normalizePhone(input.phone),
      note: String(input.note || '').trim(),
      createdAt: nowIso,
      updatedAt: input.updatedAt || nowIso,
      lastUsedAt: input.lastUsedAt || null,
      useCount: Math.max(0, Number(input.useCount) || 0),
      source: input.source === 'history' ? 'history' : 'manual'
    };
  }

  function normalizeTemplateList(list) {
    if (!Array.isArray(list)) return [];
    const result = [];
    const seen = new Set();
    list.forEach(item => {
      const template = createAddressTemplate(item);
      if (!template) return;
      const key = normalizeAddressKey(template.address);
      if (seen.has(key)) return;
      seen.add(key);
      result.push(template);
    });
    return result;
  }

  function sortAddressTemplates(list) {
    return normalizeTemplateList(list).sort((a, b) =>
      (Number(b.useCount) || 0) - (Number(a.useCount) || 0)
      || toTimestamp(b.lastUsedAt) - toTimestamp(a.lastUsedAt)
      || toTimestamp(b.updatedAt) - toTimestamp(a.updatedAt)
    );
  }

  function upsertAddressTemplate(list, input) {
    const template = createAddressTemplate(input);
    if (!template) return normalizeTemplateList(list);
    const key = normalizeAddressKey(template.address);
    const current = normalizeTemplateList(list);
    const index = current.findIndex(item => normalizeAddressKey(item.address) === key);
    if (index >= 0) {
      const existing = current[index];
      current[index] = Object.assign({}, existing, {
        label: template.label,
        address: template.address,
        name: template.name || existing.name,
        phone: template.phone || existing.phone,
        note: template.note || existing.note,
        updatedAt: new Date().toISOString()
      });
    } else {
      current.unshift(template);
    }
    return sortAddressTemplates(current).slice(0, MAX_TEMPLATES);
  }

  function removeAddressTemplate(list, id) {
    if (!id) return normalizeTemplateList(list);
    return normalizeTemplateList(list).filter(item => item.id !== id);
  }

  function recordAddressTemplateUsage(list, id) {
    const nowIso = new Date().toISOString();
    return normalizeTemplateList(list).map(item => {
      if (item.id !== id) return item;
      return Object.assign({}, item, {
        useCount: (Number(item.useCount) || 0) + 1,
        lastUsedAt: nowIso
      });
    });
  }

  function findAddressTemplate(list, idOrAddress) {
    if (!idOrAddress) return null;
    const listNorm = normalizeTemplateList(list);
    const byId = listNorm.find(item => item.id === idOrAddress);
    if (byId) return byId;
    const key = normalizeAddressKey(idOrAddress);
    return listNorm.find(item => normalizeAddressKey(item.address) === key) || null;
  }

  // ─── NHÃN TRẠNG THÁI ĐƠN (DÙNG CHUNG CHO LỊCH SỬ KHÁCH HÀNG) ─────────────

  const ORDER_STATUS_LABELS = {
    submitted: 'Đã gửi',
    pending: 'Chờ xử lý',
    processing: 'Đang xử lý',
    delivering: 'Đang giao hàng',
    delivered: 'Giao thành công',
    returned: 'Chuyển hoàn',
    cancelled: 'Đã hủy',
    failed: 'Giao thất bại'
  };

  function normalizeOrderStatus(status) {
    const key = String(status || '').trim().toLowerCase();
    if (!key) return 'submitted';
    if (ORDER_STATUS_LABELS[key]) return key;
    if (['success', 'completed', 'complete', 'done', 'delivery_success'].includes(key)) return 'delivered';
    if (['shipping', 'in_transit', 'in_transit_delivery', 'delivery', 'out_for_delivery'].includes(key)) return 'delivering';
    if (['return', 'returning', 'returned_to_sender', 'returned'].includes(key)) return 'returned';
    if (['cancel', 'canceled', 'cancelled'].includes(key)) return 'cancelled';
    if (['fail', 'failed', 'delivery_failed'].includes(key)) return 'failed';
    if (['new', 'created', 'waiting', 'draft'].includes(key)) return 'pending';
    if (['picked', 'picked_up', 'received', 'accepted', 'in_processing'].includes(key)) return 'processing';
    return 'submitted';
  }

  function getOrderStatusLabel(status) {
    return ORDER_STATUS_LABELS[normalizeOrderStatus(status)] || 'Đã gửi';
  }

  const CustomerSuggestions = {
    SAVED_ADDRESS_TEMPLATES_KEY,
    MAX_TEMPLATES,
    normalizePhone,
    normalizeText,
    normalizeAddressKey,
    isBlankValue,
    normalizeOrder,
    dedupeOrders,
    buildRepeatOrderSuggestions,
    applyRepeatSuggestion,
    createAddressTemplate,
    normalizeTemplateList,
    sortAddressTemplates,
    upsertAddressTemplate,
    removeAddressTemplate,
    recordAddressTemplateUsage,
    findAddressTemplate,
    ORDER_STATUS_LABELS,
    normalizeOrderStatus,
    getOrderStatusLabel
  };

  global.CustomerSuggestions = CustomerSuggestions;
  if (typeof globalThis !== 'undefined') globalThis.CustomerSuggestions = CustomerSuggestions;
  if (typeof window !== 'undefined' && window !== global) window.CustomerSuggestions = CustomerSuggestions;
})(typeof globalThis !== 'undefined' ? globalThis : this);
