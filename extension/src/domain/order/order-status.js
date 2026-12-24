// =========================================================================
// ORDER-STATUS.JS — CHUẨN HÓA TRẠNG THÁI ĐƠN & TẠO THÔNG BÁO ĐỒNG BỘ
// Dùng chung cho panel (content-script), options webapp và unit test.
// =========================================================================

(function (global) {
  'use strict';

  const STATUS_META = {
    submitted: { key: 'submitted', label: 'Đã gửi', level: 'INFO', color: '#475569', bg: '#f1f5f9', border: '#cbd5e1', step: 1 },
    pending: { key: 'pending', label: 'Chờ xử lý', level: 'INFO', color: '#475569', bg: '#f1f5f9', border: '#cbd5e1', step: 1 },
    processing: { key: 'processing', label: 'Đang xử lý', level: 'INFO', color: '#1d4ed8', bg: '#dbeafe', border: '#93c5fd', step: 2 },
    delivering: { key: 'delivering', label: 'Đang giao hàng', level: 'INFO', color: '#b45309', bg: '#fef3c7', border: '#fcd34d', step: 3 },
    delivered: { key: 'delivered', label: 'Giao thành công', level: 'SUCCESS', color: '#15803d', bg: '#dcfce7', border: '#86efac', step: 4 },
    returned: { key: 'returned', label: 'Chuyển hoàn', level: 'WARNING', color: '#b91c1c', bg: '#fee2e2', border: '#fca5a5', step: 0 },
    cancelled: { key: 'cancelled', label: 'Đã hủy', level: 'WARNING', color: '#b91c1c', bg: '#fee2e2', border: '#fca5a5', step: 0 },
    failed: { key: 'failed', label: 'Giao thất bại', level: 'WARNING', color: '#b91c1c', bg: '#fee2e2', border: '#fca5a5', step: 0 }
  };

  const STATUS_ALIASES = {
    submitted: 'submitted',
    'submitted_carrier': 'submitted',
    pending: 'pending',
    new: 'pending',
    created: 'pending',
    waiting: 'pending',
    draft: 'pending',
    processing: 'processing',
    picked: 'processing',
    picked_up: 'processing',
    received: 'processing',
    accepted: 'processing',
    in_processing: 'processing',
    delivering: 'delivering',
    shipping: 'delivering',
    in_transit: 'delivering',
    in_transit_delivery: 'delivering',
    delivery: 'delivering',
    out_for_delivery: 'delivering',
    delivered: 'delivered',
    success: 'delivered',
    completed: 'delivered',
    complete: 'delivered',
    done: 'delivered',
    delivery_success: 'delivered',
    returned: 'returned',
    return: 'returned',
    returning: 'returned',
    returned_to_sender: 'returned',
    cancelled: 'cancelled',
    cancel: 'cancelled',
    canceled: 'cancelled',
    failed: 'failed',
    fail: 'failed',
    delivery_failed: 'failed'
  };

  const VNPOST_CODE_MAP = {
    '50': 'processing',
    '60': 'processing',
    '65': 'processing',
    '70': 'delivering',
    '80': 'delivering',
    '90': 'delivered',
    '100': 'returned'
  };

  function normalizeOrderStatus(status) {
    if (status && typeof status === 'object') {
      status = status.status || status.key || '';
    }
    const raw = String(status || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (!raw) return 'submitted';
    if (STATUS_META[raw] && !STATUS_ALIASES[raw]) {
      const key = raw;
      return key === 'pending' ? 'pending' : key;
    }
    return STATUS_ALIASES[raw] || (STATUS_META[raw] ? raw : 'submitted');
  }

  function getOrderStatusMeta(status) {
    const key = normalizeOrderStatus(status);
    return Object.assign({}, STATUS_META[key] || STATUS_META.submitted);
  }

  function normalizeStatusText(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .trim();
  }

  /**
   * Ánh xạ mã / tên trạng thái hãng vận chuyển sang trạng thái hệ thống.
   * Hỗ trợ VNPost (mã 50/70/80/90/100) và fallback theo tên trạng thái.
   */
  function mapCarrierStatus(carrier, codeOrName) {
    const carrierKey = normalizeStatusText(carrier).replace(/\s+/g, '');
    const code = String(codeOrName === undefined || codeOrName === null ? '' : codeOrName).trim();

    if (carrierKey.includes('vnpost') || carrierKey === '') {
      if (code && VNPOST_CODE_MAP[code]) return VNPOST_CODE_MAP[code];
    }

    const text = normalizeStatusText(code);
    if (!text) return 'submitted';
    if (/da giao|giao thanh cong|phat thanh cong|delivered|delivery success/.test(text)) return 'delivered';
    if (/chuyen hoan|tra lai|hoan hang|returned|return to sender/.test(text)) return 'returned';
    if (/giao that bai|khong phat duoc|failed|that bai/.test(text)) return 'failed';
    if (/da huy|huy don|cancel/.test(text)) return 'cancelled';
    if (/dang giao|out for delivery|delivering|in transit/.test(text)) return 'delivering';
    if (/dang xu ly|tiep nhan|da lay hang|da gom|processing|picked/.test(text)) return 'processing';
    if (/cho xu ly|cho lay hang|pending|new/.test(text)) return 'pending';

    return normalizeOrderStatus(code);
  }

  function isStatusChanged(oldStatus, newStatus) {
    const before = normalizeOrderStatus(oldStatus);
    const after = normalizeOrderStatus(newStatus);
    if (['pending', 'submitted'].includes(before) && ['pending', 'submitted'].includes(after)) {
      return String(oldStatus || '').trim().toLowerCase() !== String(newStatus || '').trim().toLowerCase() && Boolean(String(newStatus || '').trim());
    }
    return before !== after;
  }

  /**
   * Tạo payload thông báo (tương thích bảng notifications) khi trạng thái đơn đổi.
   */
  function buildOrderStatusNotification(input = {}) {
    const oldKey = normalizeOrderStatus(input.oldStatus || input.beforeStatus);
    const newKey = normalizeOrderStatus(input.newStatus || input.afterStatus);
    const oldMeta = getOrderStatusMeta(oldKey);
    const newMeta = getOrderStatusMeta(newKey);
    const ref = String(input.orderCode || input.order_code || input.trackingCode || input.tracking_code || 'đơn hàng').trim();
    const customer = String(input.customerName || input.customer_name || '').trim();
    const carrier = String(input.carrier || input.platform || '').trim();

    const title = `Cập nhật đơn ${ref}: ${newMeta.label}`;
    const parts = [ref];
    if (customer) parts.push(customer);
    let message = `${parts.join(' · ')}: ${oldMeta.label} → ${newMeta.label}`;
    if (input.statusName && normalizeStatusText(input.statusName) !== normalizeStatusText(newMeta.label)) {
      message += ` (${String(input.statusName).trim()})`;
    }
    if (carrier) message += ` · ${carrier.toUpperCase()}`;

    const level = newMeta.level === 'INFO' && oldKey === newKey ? 'INFO' : newMeta.level;

    return {
      title,
      message,
      content: message,
      type: 'ORDER_STATUS',
      level,
      target: 'all',
      metadata: {
        orderCode: String(input.orderCode || input.order_code || '').trim(),
        trackingCode: String(input.trackingCode || input.tracking_code || '').trim(),
        oldStatus: oldKey,
        newStatus: newKey,
        carrier,
        statusName: String(input.statusName || '').trim()
      }
    };
  }

  const OrderStatus = {
    STATUS_META,
    VNPOST_CODE_MAP,
    normalizeOrderStatus,
    getOrderStatusMeta,
    mapCarrierStatus,
    isStatusChanged,
    buildOrderStatusNotification
  };

  global.OrderStatus = OrderStatus;
  if (typeof globalThis !== 'undefined') globalThis.OrderStatus = OrderStatus;
  if (typeof window !== 'undefined' && window !== global) window.OrderStatus = OrderStatus;
})(typeof globalThis !== 'undefined' ? globalThis : this);
