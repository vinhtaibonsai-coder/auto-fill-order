/**
 * notification-stream.js
 * Chuẩn hóa dữ liệu thông báo & xử lý sự kiện Supabase Realtime cho bảng notifications.
 * Logic thuần, không phụ thuộc React để dễ kiểm thử.
 */

export const NOTIFICATIONS_TABLE = 'notifications';
export const NOTIFICATIONS_WINDOW_EVENT = 'notifications-updated';

function toIsoString(value) {
  if (!value) return new Date().toISOString();
  if (typeof value === 'string') return value;
  try {
    return new Date(value).toISOString();
  } catch (_) {
    return new Date().toISOString();
  }
}

export function normalizeNotificationRow(row) {
  if (!row || typeof row !== 'object') return null;
  const id = row.id ? String(row.id) : `notif_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const message = String(row.message || row.content || '').trim();
  const content = String(row.content || row.message || '').trim();
  const level = String(row.level || 'INFO').toUpperCase();
  return {
    id,
    title: String(row.title || 'Thông báo'),
    message,
    content: content || message,
    type: String(row.type || 'general'),
    level: ['INFO', 'SUCCESS', 'WARNING', 'ERROR', 'CRITICAL', 'WARN'].includes(level) ? level : 'INFO',
    is_read: row.is_read === true,
    shop_id: row.shop_id || null,
    user_id: row.user_id || null,
    created_at: toIsoString(row.created_at),
    source: row.source || 'cloud'
  };
}

export function sortNotificationsDesc(list) {
  return [...(Array.isArray(list) ? list : [])].sort((a, b) => {
    const ta = new Date(a?.created_at || 0).getTime() || 0;
    const tb = new Date(b?.created_at || 0).getTime() || 0;
    return tb - ta;
  });
}

export function mergeNotificationList(currentList, incomingList) {
  const map = new Map();
  [...(Array.isArray(currentList) ? currentList : []), ...(Array.isArray(incomingList) ? incomingList : [])]
    .map(normalizeNotificationRow)
    .filter(Boolean)
    .forEach(item => {
      const existing = map.get(item.id);
      if (!existing) {
        map.set(item.id, item);
        return;
      }
      // Giữ trạng thái đã đọc nếu một trong hai nguồn đã đánh dấu đọc
      map.set(item.id, {
        ...existing,
        ...item,
        is_read: Boolean(existing.is_read || item.is_read),
        created_at: existing.created_at || item.created_at
      });
    });
  return sortNotificationsDesc(Array.from(map.values())).slice(0, 100);
}

export function mergeIncomingNotification(currentList, incomingRow) {
  const normalized = normalizeNotificationRow(incomingRow);
  if (!normalized) return Array.isArray(currentList) ? currentList : [];
  const list = Array.isArray(currentList) ? currentList : [];
  const index = list.findIndex(item => String(item?.id) === normalized.id);
  if (index >= 0) {
    const next = [...list];
    next[index] = {
      ...list[index],
      ...normalized,
      is_read: Boolean(list[index].is_read || normalized.is_read)
    };
    return sortNotificationsDesc(next);
  }
  return sortNotificationsDesc([normalized, ...list]).slice(0, 100);
}

/**
 * Áp dụng payload postgres_changes (INSERT/UPDATE/DELETE) vào danh sách hiện tại.
 */
export function applyNotificationRealtimeEvent(currentList, payload) {
  const list = Array.isArray(currentList) ? currentList : [];
  const eventType = String(payload?.eventType || '').toUpperCase();
  const table = payload?.table;
  if (table && table !== NOTIFICATIONS_TABLE) return list;

  if (eventType === 'DELETE') {
    const deletedId = payload?.old?.id ? String(payload.old.id) : null;
    if (!deletedId) return list;
    return list.filter(item => String(item?.id) !== deletedId);
  }

  const row = payload?.new || payload?.record || payload;
  if (!row || typeof row !== 'object' || !row.id) return list;

  if (eventType === 'UPDATE') {
    const oldRow = payload?.old || {};
    const normalized = normalizeNotificationRow({ ...oldRow, ...row });
    return mergeNotificationList(list, [normalized]);
  }

  return mergeIncomingNotification(list, row);
}

export function getUnreadNotificationCount(list) {
  return (Array.isArray(list) ? list : []).filter(item => item && !item.is_read).length;
}

export function getLevelMeta(level) {
  const l = String(level || '').toUpperCase();
  if (l === 'ERROR' || l === 'CRITICAL') return { label: 'LỖI', color: '#dc2626', bg: '#fee2e2' };
  if (l === 'WARNING' || l === 'WARN') return { label: 'CẢNH BÁO', color: '#b45309', bg: '#fef3c7' };
  if (l === 'SUCCESS') return { label: 'THÀNH CÔNG', color: '#15803d', bg: '#dcfce7' };
  return { label: 'THÔNG TIN', color: '#1d4ed8', bg: '#dbeafe' };
}

export function formatNotificationRelativeTime(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  const time = date.getTime();
  if (!Number.isFinite(time)) return '';
  const diffMinutes = Math.floor((Date.now() - time) / 60000);
  if (diffMinutes < 1) return 'Vừa xong';
  if (diffMinutes < 60) return `${diffMinutes} phút trước`;
  if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)} giờ trước`;
  return date.toLocaleString('vi-VN');
}

/**
 * Tạo kênh Supabase Realtime cho bảng notifications (dùng khi không có kênh chung).
 * Trả về hàm cleanup.
 */
export function subscribeNotificationsChannel({ client, shopId, onPayload, onStatus } = {}) {
  if (!client || typeof client.channel !== 'function') return () => {};
  const channelName = `notifications-stream-${shopId || 'global'}`;
  try {
    const filter = shopId ? `shop_id=eq.${shopId}` : undefined;
    const changesConfig = {
      event: '*',
      schema: 'public',
      table: NOTIFICATIONS_TABLE
    };
    if (filter) changesConfig.filter = filter;

    const channel = client
      .channel(channelName)
      .on('postgres_changes', changesConfig, payload => {
        if (typeof onPayload === 'function') onPayload(payload);
      })
      .subscribe(status => {
        if (typeof onStatus === 'function') onStatus(status);
      });

    return () => {
      try {
        if (typeof client.removeChannel === 'function') client.removeChannel(channel);
        else channel?.unsubscribe?.();
      } catch (_) {}
    };
  } catch (_) {
    return () => {};
  }
}
