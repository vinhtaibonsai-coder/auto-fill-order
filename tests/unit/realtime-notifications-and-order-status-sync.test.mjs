import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {
  normalizeNotificationRow,
  mergeNotificationList,
  mergeIncomingNotification,
  applyNotificationRealtimeEvent,
  getUnreadNotificationCount,
  getLevelMeta
} from '../../src/domain/notification/notification-stream.js';

console.log('--- Test Suite: Uu tien 5 - Thong bao real-time & dong bo trang thai don ---');

await import('../../src/domain/order/order-status.js');
const OS = globalThis.OrderStatus;

test('order-status: chuan hoa trang thai va alias', () => {
  assert.equal(OS.normalizeOrderStatus('delivered'), 'delivered');
  assert.equal(OS.normalizeOrderStatus('COMPLETED'), 'delivered');
  assert.equal(OS.normalizeOrderStatus('in_transit'), 'delivering');
  assert.equal(OS.normalizeOrderStatus('canceled'), 'cancelled');
  assert.equal(OS.normalizeOrderStatus('returned_to_sender'), 'returned');
  assert.equal(OS.normalizeOrderStatus(''), 'submitted');
  assert.equal(OS.getOrderStatusMeta('delivered').label, 'Giao thành công');
  assert.equal(OS.getOrderStatusMeta('returned').level, 'WARNING');
});

test('order-status: map ma VNPost sang trang thai he thong', () => {
  assert.equal(OS.mapCarrierStatus('vnpost', '50'), 'processing');
  assert.equal(OS.mapCarrierStatus('VNPOST', '70'), 'delivering');
  assert.equal(OS.mapCarrierStatus('vnpost', '80'), 'delivering');
  assert.equal(OS.mapCarrierStatus('vnpost', '90'), 'delivered');
  assert.equal(OS.mapCarrierStatus('vnpost', '100'), 'returned');
  assert.equal(OS.mapCarrierStatus('vnpost', 'Phát thành công'), 'delivered');
  assert.equal(OS.mapCarrierStatus('ghtk', 'Đang giao hàng'), 'delivering');
});

test('order-status: phat hien thay doi va tao payload thong bao', () => {
  assert.equal(OS.isStatusChanged('delivering', 'delivered'), true);
  assert.equal(OS.isStatusChanged('delivered', 'delivered'), false);
  const notif = OS.buildOrderStatusNotification({
    orderCode: 'OD123',
    trackingCode: 'TRK999',
    oldStatus: 'delivering',
    newStatus: 'delivered',
    carrier: 'vnpost',
    statusName: 'Phát thành công'
  });
  assert.equal(notif.type, 'ORDER_STATUS');
  assert.equal(notif.level, 'SUCCESS');
  assert.match(notif.title, /OD123/);
  assert.match(notif.message, /Giao thành công/);
  assert.equal(notif.metadata.newStatus, 'delivered');
  assert.equal(notif.message, notif.content);
});

test('notification-stream: chuan hoa row tu content/message', () => {
  const row = normalizeNotificationRow({ id: 'n1', title: 'T', content: 'Noi dung', level: 'success', created_at: '2026-12-20T00:00:00Z' });
  assert.equal(row.message, 'Noi dung');
  assert.equal(row.content, 'Noi dung');
  assert.equal(row.level, 'SUCCESS');
  assert.equal(row.is_read, false);
  assert.equal(normalizeNotificationRow(null), null);
});

test('notification-stream: merge INSERT/UPDATE/DELETE realtime', () => {
  let list = mergeNotificationList([], [
    normalizeNotificationRow({ id: 'a', title: 'Cu', content: 'old', is_read: false, created_at: '2026-12-20T00:00:00Z' })
  ]);
  assert.equal(list.length, 1);

  list = mergeIncomingNotification(list, { id: 'a', title: 'Cu', content: 'old', is_read: false, created_at: '2026-12-20T00:00:00Z' });
  assert.equal(list.length, 1);

  list = applyNotificationRealtimeEvent(list, {
    eventType: 'INSERT',
    table: 'notifications',
    new: { id: 'b', title: 'Moi', content: 'new', level: 'WARNING', is_read: false, created_at: '2026-12-24T00:00:00Z' }
  });
  assert.equal(list.length, 2);
  assert.equal(list[0].id, 'b');
  assert.equal(getUnreadNotificationCount(list), 2);

  list = applyNotificationRealtimeEvent(list, {
    eventType: 'UPDATE',
    table: 'notifications',
    old: { id: 'b' },
    new: { id: 'b', title: 'Moi', content: 'new', level: 'WARNING', is_read: true, created_at: '2026-12-24T00:00:00Z' }
  });
  assert.equal(getUnreadNotificationCount(list), 1);

  list = applyNotificationRealtimeEvent(list, { eventType: 'DELETE', table: 'notifications', old: { id: 'b' } });
  assert.equal(list.length, 1);
  assert.equal(list[0].id, 'a');
  assert.equal(getLevelMeta('ERROR').label, 'LỖI');
});

test('hop dong Options App: dang ky realtime cho notifications va phat su kien order-status-updated', () => {
  const app = fs.readFileSync('src/ui/options/App.jsx', 'utf8');
  assert.match(app, /table: 'notifications'/);
  assert.match(app, /notifications-updated/);
  assert.match(app, /order-status-updated/);
  assert.match(app, /oldStatus/);
  assert.match(app, /newStatus/);
});

test('hop dong TopHeader & Notifications: co tai thong bao that, lang nghe realtime, danh dau da doc', () => {
  const header = fs.readFileSync('src/ui/options/components/TopHeader.jsx', 'utf8');
  assert.match(header, /system_get_notifications/);
  assert.match(header, /notifications-updated/);
  assert.match(header, /unreadLiveCount/);
  assert.match(header, /mark_notification_read/);
  assert.match(header, /onNavigate\('notifications'\)/);

  const page = fs.readFileSync('src/ui/options/pages/Notifications/Notifications.jsx', 'utf8');
  assert.match(page, /notifications-updated/);
  assert.match(page, /applyNotificationRealtimeEvent/);
  assert.match(page, /mark_all_notifications_read/);
  assert.match(page, /playNotificationChime/);
});

test('hop dong webhook + migration: tao thong bao khi doi trang thai va bat realtime', () => {
  const webhook = fs.readFileSync('supabase/functions/vnpost-webhook/index.ts', 'utf8');
  assert.match(webhook, /from\('notifications'\)\s*\.insert/);
  assert.match(webhook, /type: 'ORDER_STATUS'/);
  assert.match(webhook, /event_type: statusChanged \? 'STATUS_CHANGED'/);
  assert.match(webhook, /before_patch/);

  const sql = fs.readFileSync('database/migrations/v133_realtime_notifications_and_order_status.sql', 'utf8');
  assert.match(sql, /REPLICA IDENTITY FULL/);
  assert.match(sql, /supabase_realtime/);
  assert.match(sql, /ADD TABLE public\.notifications/);
  assert.match(sql, /mark_all_notifications_read/);
  assert.match(sql, /CREATE POLICY "Members can mark shop notifications read"/);
});
