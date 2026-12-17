import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AuthSession } from '../../domain/auth/auth.session.esm.js';
import { AuthService } from '../../domain/auth/auth.service.esm.js';
import { RealtimeService } from '../../domain/realtime/realtime.service.esm.js';
import { OrderStorage } from '../../application/storage.esm.js';
import { OrderProcessor } from '../../application/order-parser/parser.esm.js';
import Login from '../options/pages/Auth/Login.jsx';
import {
  Zap, Package, RefreshCw, Search, Phone, MapPin,
  CheckCircle2, Clock, AlertTriangle, ExternalLink,
  Shield, LogOut, Settings, Copy, Check, Truck,
  FileText, User, ArrowUpRight, DollarSign, Sparkles,
  AlertCircle, Calendar
} from 'lucide-react';
import CarrierJourneyDrawer from '../options/components/CarrierJourneyDrawer.jsx';
import { copyToClipboard } from './clipboard.js';
import QuickCopyPanel from './components/QuickCopyPanel.jsx';
import {
  buildQuickCopyFields,
  formatFullOrderCopy,
  getNextCopyIndex
} from './quick-copy.js';
import {
  loadQuickCopyProgress,
  saveQuickCopyProgress,
  clearQuickCopyProgress
} from './quick-copy.persistence.js';

const normalizePhone = value => String(value || '').replace(/\D/g, '');
const normalizeCode = value => String(value || '').trim().toLowerCase();
const normalizeTracking = value => normalizeCode(value).replace(/\s+/g, '');

const money = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });
const num = new Intl.NumberFormat('vi-VN');

const normalizeCarrierKey = value => {
  if (!value) return '';
  if (typeof value === 'object') {
    return normalizeCarrierKey(
      value.id || value.ID || value.code || value.carrier_id || value.carrierId ||
      value.title || value.TITLE || value.name || value.label || ''
    );
  }
  const raw = String(value).trim();
  if (!raw) return '';
  if (raw.startsWith('{')) {
    try {
      return normalizeCarrierKey(JSON.parse(raw));
    } catch (_) {}
  }
  return raw;
};

const normalizeWorkspaceCarrier = value => {
  const key = normalizeCarrierKey(value).toLowerCase().replace(/\s+/g, '');
  if (key === 'jt' || key.includes('j&t') || key.includes('jtexpress')) return 'J&T';
  if (key.includes('viettel') || key === 'vtp') return 'VIETTEL POST';
  if (key.includes('ghtk') || key.includes('giaohangtietkiem')) return 'GHTK';
  if (!key || key.includes('vnpost') || key.includes('vietnampost') || key.includes('buudien')) return 'VNPOST';
  return normalizeCarrierKey(value).toUpperCase();
};

const getCarrierBadgeClass = carrier => {
  if (carrier === 'J&T') return 'carrier-jt';
  if (carrier === 'VIETTEL POST') return 'carrier-viettel';
  if (carrier === 'GHTK') return 'carrier-ghtk';
  return 'carrier-vnpost';
};

const CARRIERS = [
  { key: 'all', label: 'Tất cả' },
  { key: 'vnpost', label: 'VNPost' },
  { key: 'jt', label: 'J&T Express' },
  { key: 'viettel', label: 'Viettel Post' },
  { key: 'ghtk', label: 'GHTK' },
  { key: 'submitted', label: 'Đã gửi' },
  { key: 'draft', label: 'Nháp' }
];

const DATE_FILTERS = [
  { key: 'all', label: 'Tất cả' },
  { key: 'today', label: 'Hôm nay' },
  { key: 'yesterday', label: 'Hôm qua' },
  { key: '7days', label: '7 ngày qua' },
  { key: 'this_month', label: 'Tháng này' },
  { key: 'last_month', label: 'Tháng trước' },
  { key: 'custom', label: 'Tùy chỉnh 🗓️' }
];

function isSameDay(d1, d2) {
  return d1.getFullYear() === d2.getFullYear() &&
         d1.getMonth() === d2.getMonth() &&
         d1.getDate() === d2.getDate();
}

function parseSafeDate(dateStr) {
  if (!dateStr) return null;
  if (dateStr instanceof Date) return isNaN(dateStr.getTime()) ? null : dateStr;
  const s = String(dateStr).trim().replace(' ', 'T');
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

function matchDateFilter(dateStr, filterKey, customStart = '', customEnd = '') {
  if (!filterKey || filterKey === 'all') return true;
  if (!dateStr) return false;
  const d = parseSafeDate(dateStr);
  if (!d) return false;

  const now = new Date();
  if (filterKey === 'today') {
    return isSameDay(d, now);
  }
  if (filterKey === 'yesterday') {
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    return isSameDay(d, yesterday);
  }
  if (filterKey === '7days') {
    // 7 ngày gần nhất (tính từ 00:00 của 6 ngày trước đến hết hôm nay)
    const start7Days = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);
    return d >= start7Days;
  }
  if (filterKey === 'this_month') {
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }
  if (filterKey === 'last_month') {
    const lastMonthYear = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
    const lastMonthIdx = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
    return d.getFullYear() === lastMonthYear && d.getMonth() === lastMonthIdx;
  }
  if (filterKey === 'custom') {
    if (customStart) {
      const s = new Date(customStart + 'T00:00:00');
      if (!isNaN(s.getTime()) && d < s) return false;
    }
    if (customEnd) {
      const e = new Date(customEnd + 'T23:59:59.999');
      if (!isNaN(e.getTime()) && d > e) return false;
    }
    return true;
  }
  return true;
}

const submittedIdentityKey = order => {
  const tracking = normalizeTracking(order.tracking_code || order.trackingCode);
  if (tracking && tracking !== '-' && tracking !== '—') return `tracking:${tracking}`;

  const savedId = normalizeCode(order.saved_order_id || order.savedOrderId);
  if (savedId) return `saved:${savedId}`;

  const orderCode = normalizeCode(order.order_code || order.orderCode);
  const phone = normalizePhone(order.phone);
  if (orderCode && phone) return `order:${phone}:${orderCode}`;

  const id = normalizeCode(order.id);
  return id ? `id:${id}` : null;
};

const hasSubmittedCustomer = order => {
  const name = normalizeCode(order.name || order.customer_name);
  const phone = normalizePhone(order.phone);
  return (name && name !== '-' && name !== '—' && name.length >= 2) || phone.length >= 9;
};

const dedupeSubmittedRows = rows => {
  const seen = new Set();
  return (rows || []).filter(row => {
    if (!row) return false;
    if (!hasSubmittedCustomer(row)) return false;
    const key = submittedIdentityKey(row);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

function BottomNavButton({ active, onClick, icon: Icon, label, badgeCount }) {
  return (
    <button
      onClick={onClick}
      className={`nav-tab-btn ${active ? 'active' : ''}`}
    >
      <div className="nav-tab-icon-wrap">
        <Icon size={18} />
      </div>
      <span>{label} {typeof badgeCount === 'number' ? `(${badgeCount})` : ''}</span>
    </button>
  );
}

function OrderCard({ order, copiedKey, onCopy, onOpenJourney }) {
  const phone = normalizePhone(order.phone);
  const badgeClass = getCarrierBadgeClass(order.carrier);

  return (
    <div className="order-card pwa-card" style={{ padding: '14px', display: 'grid', gap: '8px' }}>
      {/* Header Row: Customer Name, Phone Actions, Status */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: '14.5px', color: 'var(--text-main)' }}>
            {order.name}
          </div>
          {phone && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
              <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '13px' }}>
                {phone}
              </span>
              <a
                href={phone ? `tel:${phone}` : undefined}
                className="phone-action-btn"
                title="Gọi điện thoại"
              >
                <Phone size={11} color="#16a34a" /> Gọi
              </a>
              <button
                onClick={() => onCopy(phone, `p_${order.id}`, 'SĐT')}
                className="phone-action-btn"
                title="Sao chép số điện thoại"
              >
                <Copy size={11} /> Chép SĐT
              </button>
            </div>
          )}
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontWeight: 800, fontSize: '15px', color: '#16a34a' }}>
            {money.format(order.value || 0)}
          </div>
          <span style={{
            fontSize: '10.5px',
            fontWeight: 800,
            padding: '2px 7px',
            borderRadius: '4px',
            display: 'inline-block',
            marginTop: '2px',
            background: order.tag === 'Đã gửi' ? '#dcfce7' : '#f1f5f9',
            color: order.tag === 'Đã gửi' ? '#15803d' : '#475569'
          }}>
            {order.tag === 'Đã gửi' ? 'Đã gửi bưu điện' : 'Đơn nháp'}
          </span>
        </div>
      </div>

      {/* Address Row */}
      {order.address && (
        <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', lineHeight: '1.45', display: 'flex', alignItems: 'flex-start', gap: '4px' }}>
          <MapPin size={13} color="var(--text-subtle)" style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{order.address}</span>
        </div>
      )}

      {/* TRACKING CODE HIGHLIGHT BOX */}
      {order.trackingCode ? (
        <div className="tracking-card tracking-highlight-box">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <span className={`carrier-badge ${badgeClass}`}>
                {order.carrier}
              </span>
              {order.carrierAccount && order.carrierAccount !== 'Mặc định' && (
                <span style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  padding: '2px 6px',
                  borderRadius: '4px',
                  background: '#f8fafc',
                  color: '#475569',
                  border: '1px solid #cbd5e1',
                  maxWidth: '180px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }} title={`Tài khoản ${order.carrier}: ${order.carrierAccount}`}>
                  TK: {order.carrierAccount}
                </span>
              )}
            </div>
            <div>
              <code className="tracking-code-text">
                {order.trackingCode}
              </code>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            {onOpenJourney && (
              <button
                type="button"
                onClick={() => onOpenJourney(order)}
                className="journey-btn-touch"
                title="Xem chi tiết hành trình đơn hàng"
              >
                <Truck size={13} />
                <span>Hành trình</span>
              </button>
            )}

            <button
              onClick={() => onCopy(order.trackingCode, `track_${order.id}`, 'mã vận đơn')}
              className="copy-btn-touch"
              style={{ background: copiedKey === `track_${order.id}` ? 'var(--success)' : 'var(--primary)' }}
            >
              {copiedKey === `track_${order.id}` ? (
                <>
                  <Check size={13} />
                  <span>Đã chép</span>
                </>
              ) : (
                <>
                  <Copy size={13} />
                  <span>Sao chép mã</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', color: 'var(--text-subtle)', fontStyle: 'italic', padding: '6px 0' }}>
          <span className={`carrier-badge ${badgeClass}`}>
            {order.carrier}
          </span>
          {order.carrierAccount && order.carrierAccount !== 'Mặc định' && (
            <span style={{
              fontSize: '11px',
              fontWeight: 600,
              padding: '2px 6px',
              borderRadius: '4px',
              background: '#f8fafc',
              color: '#475569',
              border: '1px solid #cbd5e1'
            }}>
              TK: {order.carrierAccount}
            </span>
          )}
          <span>Đơn nháp (Chưa lên mã vận đơn)</span>
        </div>
      )}

      {/* Date Time */}
      <div style={{ fontSize: '11px', color: 'var(--text-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2px' }}>
        <span>Mã đơn: {order.orderCode || '—'}</span>
        <span>{(() => {
          const d = parseSafeDate(order.date);
          return d ? d.toLocaleString('vi-VN') : (order.date || '');
        })()}</span>
      </div>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTabState] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('tab') || 'dashboard';
    } catch (_) {
      return 'dashboard';
    }
  });

  const setActiveTab = (tab) => {
    setActiveTabState(tab);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', tab);
      window.history.replaceState(null, '', url.toString());
    } catch (_) {}
  };

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  // Parser & Quick Copy state (QC-04, QC-06, QC-08)
  const [parseText, setParseText] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [parsedResult, setParsedResult] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');
  const [quickCopyCarrier, setQuickCopyCarrier] = useState('jt');
  const [copiedKeys, setCopiedKeys] = useState(new Set());

  // Tải lại tiến độ Quick Copy trong vòng 24 giờ nếu có (QC-08)
  useEffect(() => {
    try {
      const saved = loadQuickCopyProgress();
      if (saved && saved.parsedResult) {
        setParsedResult(saved.parsedResult);
        setQuickCopyCarrier(saved.carrier || 'jt');
        setCopiedKeys(saved.copiedKeys || new Set());
      }
    } catch (_) {}
  }, []);

  // Tự động lưu tiến độ vào localStorage khi có thay đổi (QC-08)
  useEffect(() => {
    if (parsedResult) {
      saveQuickCopyProgress({
        parsedResult,
        carrier: quickCopyCarrier,
        copiedKeys,
        currentIndex: 0
      });
    }
  }, [parsedResult, quickCopyCarrier, copiedKeys]);

  // Orders and stats
  const [orders, setOrders] = useState([]);
  const [orderStats, setOrderStats] = useState({
    orders_today: 0,
    cod_today: 0,
    submitted_today: 0,
    drafts: 0,
    orders_total: 0
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [carrierFilter, setCarrierFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [journeyOrder, setJourneyOrder] = useState(null);
  const [cloudError, setCloudError] = useState('');

  // Current user & active shop
  const [currentUser, setCurrentUser] = useState(null);
  const [activeShopName, setActiveShopName] = useState('Cửa hàng của tôi');
  const [toastMsg, setToastMsg] = useState({ text: '', type: '' });

  const showToast = (text, type = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg({ text: '', type: '' }), 2500);
  };

  const openAdminDashboard = () => {
    const isExtension = typeof chrome !== 'undefined' && chrome.runtime && typeof chrome.runtime.getURL === 'function';
    if (isExtension) {
      window.location.assign(chrome.runtime.getURL('admin.html'));
    } else {
      window.location.assign('/admin');
    }
  };

  const routeAdminTarget = () => {
    const isExtension = typeof chrome !== 'undefined' && chrome.runtime && typeof chrome.runtime.getURL === 'function';
    const target = isExtension ? chrome.runtime.getURL('admin.html') : '/admin.html';
    window.location.replace(target);
  };

  const openShopControl = () => {
    if (typeof chrome !== 'undefined' && chrome.runtime?.openOptionsPage) {
      chrome.runtime.openOptionsPage();
      return;
    }
    window.location.assign('/options');
  };

  const canOpenAdminDashboard = () => {
    const role = String(currentUser?.role || '').toUpperCase();
    const email = String(currentUser?.email || '').toLowerCase();
    const adminRoles = ['SYSTEM_ADMIN', 'SUPER_ADMIN', 'MASTER_ADMIN', 'ADMIN', 'SUPPORT_ADMIN', 'FINANCE_ADMIN', 'CONTENT_ADMIN'];
    return adminRoles.includes(role) || role.endsWith('_ADMIN') || role.includes('ADMIN') || email === 'admin@luathuysinh.vn' || email.startsWith('admin@');
  };

  const isMasterAdmin = canOpenAdminDashboard;

  // Load live data from Supabase
  const loadAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const sess = await AuthSession.getSession();
      let config = null;
      try { config = await globalThis.SupabaseCloud.loadConfig(); } catch (_) {}

      if (!sess?.access_token || sess.access_token.startsWith('local_dev_token_') || !config) {
        setIsAuthenticated(false);
        return;
      }

      const userObj = {
        id: sess.user?.id || 'AF-USER',
        full_name: sess.user?.full_name || sess.user?.user_metadata?.full_name || sess.full_name || 'Người dùng',
        email: sess.user?.email || sess.email || '',
        phone: sess.user?.phone || sess.phone || '',
        role: sess.role || 'SHOP_STAFF'
      };

      const isSysAdmin = await AuthService.isSystemAdmin();
      const role = String(userObj.role || '').toUpperCase();
      const email = String(userObj.email || '').toLowerCase();
      const adminRoles = ['SYSTEM_ADMIN', 'SUPER_ADMIN', 'MASTER_ADMIN', 'ADMIN', 'SUPPORT_ADMIN', 'FINANCE_ADMIN', 'CONTENT_ADMIN'];
      const isAdminRole = adminRoles.includes(role) || role.endsWith('_ADMIN') || role.includes('ADMIN') || email === 'admin@luathuysinh.vn' || email.startsWith('admin@');
      
      // Nếu user chủ động mở workspace hoặc đang ở trên thiết bị di động (màn hình hẹp/mobile UA), không cưỡng ép redirect sang Admin
      const isMobileView = typeof window !== 'undefined' && (
        window.innerWidth < 768 ||
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '')
      );
      const isExplicitWorkspace = typeof window !== 'undefined' && (
        isMobileView ||
        window.location.pathname.includes('/workspace') ||
        window.location.search.includes('workspace=true') ||
        window.location.search.includes('tab=') ||
        sessionStorage.getItem('stay_in_workspace') === 'true'
      );
      if ((isAdminRole || isSysAdmin) && !isExplicitWorkspace) {
        routeAdminTarget();
        return;
      }

      setCurrentUser(userObj);

      const headers = { 'apikey': config.anonKey, 'Authorization': `Bearer ${sess.access_token}` };

      // Shop Name (Chỉ query UUID hợp lệ để không bị 400 Bad Request từ PostgREST)
      const isValidShopUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(sess.active_shop_id || ''));
      if (sess.active_shop_id && isValidShopUuid) {
        try {
          const shopRes = await fetch(`${config.url}/rest/v1/shops?select=name&id=eq.${sess.active_shop_id}`, { headers });
          if (shopRes.ok) {
            const dbShops = await shopRes.json();
            if (dbShops?.[0]?.name) {
              setActiveShopName(dbShops[0].name);
            }
          }
        } catch (_) {}
      } else if (sess.shop_name) {
        setActiveShopName(sess.shop_name);
      }

      // Load Orders & Submitted from both local storage and cloud
      const localSubmitted = typeof OrderStorage !== 'undefined' ? await OrderStorage.getSubmittedOrders().catch(() => []) : [];
      const shopFilter = (sess.active_shop_id && isValidShopUuid) ? `shop_id=eq.${sess.active_shop_id}&` : '';
      const [ordersRes, subRes] = await Promise.all([
        fetch(`${config.url}/rest/v1/orders?${shopFilter}deleted_at=is.null&order=created_at.desc&limit=100`, { headers }).catch(e => ({ ok: false, error: e })),
        fetch(`${config.url}/rest/v1/submitted_orders?${shopFilter}order=submitted_at.desc&limit=1000&select=*`, { headers }).catch(e => ({ ok: false, error: e }))
      ]);

      if (!subRes.ok) {
        setCloudError('Không thể đồng bộ danh sách đơn từ Supabase Cloud. Đang hiển thị bản lưu tạm offline.');
      } else {
        setCloudError('');
      }

      const draftOrders = ordersRes.ok ? await ordersRes.json() : [];
      const cloudSubmitted = subRes.ok ? await subRes.json() : [];

      const submittedRows = [
        ...(Array.isArray(localSubmitted) ? localSubmitted : []),
        ...(Array.isArray(cloudSubmitted) ? cloudSubmitted : [])
      ];
      const submitted = dedupeSubmittedRows(submittedRows);

      const seenSubmittedKeys = new Set();
      (Array.isArray(submitted) ? submitted : []).forEach(s => {
        const id = String(s.id || '').trim();
        const savedId = String(s.saved_order_id || s.savedOrderId || '').trim();
        const tracking = String(s.tracking_code || s.trackingCode || '').trim().toLowerCase();
        const orderCode = String(s.order_code || s.orderCode || '').trim().toLowerCase();
        const phone = normalizePhone(s.phone);

        if (id) seenSubmittedKeys.add('id_' + id);
        if (savedId && savedId !== '—' && savedId !== '-') seenSubmittedKeys.add('id_' + savedId);
        if (tracking && tracking !== '—' && tracking !== '-' && tracking !== 'chờ cập nhật mã') {
          seenSubmittedKeys.add('tr_' + tracking);
        }
        if (phone && phone.length >= 9 && orderCode && orderCode !== '—' && orderCode !== '-') {
          seenSubmittedKeys.add('oc_' + phone + '_' + orderCode);
        }
      });

      const activeDraftOrders = (Array.isArray(draftOrders) ? draftOrders : []).filter(o => {
        if (!o) return false;
        const s = String(o.status || '').toLowerCase();
        if (s.includes('submitted')) return false;
        const id = String(o.id || '').trim();
        const phone = normalizePhone(o.phone);
        if (id && seenSubmittedKeys.has('id_' + id)) return false;
        const orderCode = String(o.order_code || o.orderCode || '').trim().toLowerCase();
        if (phone && orderCode && seenSubmittedKeys.has('oc_' + phone + '_' + orderCode)) return false;
        return true;
      });

      let totalCod = 0;
      const list = [
        ...(Array.isArray(submitted) ? submitted : []).map(s => {
          const val = Number(s.cod_amount ?? s.codAmount) || 0;
          totalCod += val;
          const carrier = normalizeWorkspaceCarrier(s.platform || s.carrier || s.carrier_id || 'VNPOST');

          return {
            id: s.id || submittedIdentityKey(s),
            name: s.name || s.customer_name || s.customerName || 'Khách hàng',
            phone: normalizePhone(s.phone),
            address: s.address || '',
            orderCode: s.order_code || s.orderCode || '',
            trackingCode: s.tracking_code || s.trackingCode || '',
            carrier: carrier,
            carrierAccount: s.carrier_account || s.carrierAccount || s.sender_account || s.senderAccount || '',
            status: s.status || 'submitted',
            value: val,
            date: s.submitted_at || s.submittedAt || s.submittedDate || s.created_at || s.createdAt,
            tag: 'Đã gửi'
          };
        }),
        ...(Array.isArray(activeDraftOrders) ? activeDraftOrders : []).map(o => {
          const carrier = normalizeWorkspaceCarrier(o.platform || o.carrier || o.carrier_id || 'VNPOST');

          return {
            id: o.id,
            name: o.name || o.customer_name || 'Đơn nháp',
            phone: normalizePhone(o.phone),
            address: o.address || '',
            orderCode: o.order_code || '',
            trackingCode: '',
            carrier: carrier,
            carrierAccount: o.carrier_account || o.carrierAccount || o.sender_account || o.senderAccount || '',
            status: 'draft',
            value: Number(o.cod_amount) || 0,
            date: o.created_at,
            tag: 'Nháp'
          };
        })
      ];

      list.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
      setOrders(list);

      setOrderStats({
        orders_today: (Array.isArray(submitted) ? submitted : []).length,
        cod_today: totalCod,
        submitted_today: (Array.isArray(submitted) ? submitted : []).length,
        drafts: activeDraftOrders.length,
        orders_total: list.length
      });

    } catch (err) {
      console.warn('Lỗi tải dữ liệu Index Workspace:', err);
      setCloudError(err.message || 'Không thể kết nối Supabase Cloud.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let unsubscribeRealtime = null;

    const initAuth = async () => {
      let isAuth = false;
      try {
        isAuth = await AuthService.isAuthenticated();
        setIsAuthenticated(isAuth);
        if (isAuth) {
          await loadAll();

          // Kết nối Supabase Realtime cho Shop
          const sess = await AuthSession.getSession?.().catch(() => null);
          const shopId = sess?.active_shop_id;
          if (shopId && RealtimeService && typeof RealtimeService.subscribeShopChannel === 'function') {
            RealtimeService.subscribeShopChannel(shopId, (table, payload) => {
              console.log(`[Workspace Realtime] Phát hiện thay đổi ${table}:`, payload?.eventType);
              loadAll();
            }).catch(e => console.warn('[Workspace Realtime] Subscribe failed:', e));
          }
        }
      } catch (err) {
        setIsAuthenticated(false);
      } finally {
        setIsAuthLoading(false);
        if (!isAuth) setIsLoading(false);
      }
    };
    initAuth();

    let debounceTimer = null;
    const triggerDebouncedLoad = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        loadAll();
      }, 300);
    };

    // 1. Lắng nghe chrome.storage thay đổi (khi content script hoặc panel lưu đơn)
    const handleStorageChange = (changes, areaName) => {
      if (areaName === 'local') {
        const hasRelevantKey = Object.keys(changes).some(k =>
          k.includes('submitted') || k.includes('order') || k === 'last_submitted_order' || k === 'last_cloud_order_sync' || k === 'activeShopId'
        );
        if (hasRelevantKey) {
          triggerDebouncedLoad();
        }
      }
    };
    if (typeof chrome !== 'undefined' && chrome?.storage?.onChanged) {
      chrome.storage.onChanged.addListener(handleStorageChange);
    }

    // 2. Lắng nghe runtime message từ Content Script / Extension Panel
    const handleRuntimeMessage = (msg) => {
      if (msg && (
        msg.type === 'cloud_sync_update' ||
        msg.type === 'order_submitted' ||
        msg.type === 'submitted_orders_updated' ||
        msg.type === 'orders-updated' ||
        msg.action === 'refresh_orders' ||
        msg.action === 'ordersUpdated'
      )) {
        triggerDebouncedLoad();
      }
    };
    if (typeof chrome !== 'undefined' && chrome?.runtime?.onMessage) {
      chrome.runtime.onMessage.addListener(handleRuntimeMessage);
    }

    // 3. Lắng nghe custom DOM events & window storage (PWA / WebApp)
    const handleCustomOrderEvent = () => triggerDebouncedLoad();
    window.addEventListener('order-saved-db', handleCustomOrderEvent);
    window.addEventListener('submitted-orders-updated', handleCustomOrderEvent);
    window.addEventListener('orders-updated', handleCustomOrderEvent);
    window.addEventListener('storage', (e) => {
      if (e.key && (e.key.includes('submitted') || e.key.includes('order'))) {
        triggerDebouncedLoad();
      }
    });

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      if (typeof unsubscribeRealtime === 'function') unsubscribeRealtime();
      if (typeof chrome !== 'undefined' && chrome?.storage?.onChanged) {
        chrome.storage.onChanged.removeListener(handleStorageChange);
      }
      if (typeof chrome !== 'undefined' && chrome?.runtime?.onMessage) {
        chrome.runtime.onMessage.removeListener(handleRuntimeMessage);
      }
      window.removeEventListener('order-saved-db', handleCustomOrderEvent);
      window.removeEventListener('submitted-orders-updated', handleCustomOrderEvent);
      window.removeEventListener('orders-updated', handleCustomOrderEvent);
    };
  }, [loadAll]);

  // Standard Order Parser
  const handleParse = (e) => {
    if (e) e.preventDefault();
    if (!parseText.trim()) return;
    setIsParsing(true);
    try {
      const result = OrderProcessor.parse(parseText);
      setParsedResult(result);
      setCopiedKeys(new Set());
      showToast('Bóc tách thông tin thành công');
    } catch (err) {
      console.error('Lỗi bóc tách:', err);
      showToast('Không thể bóc tách nội dung', 'error');
    } finally {
      setIsParsing(false);
    }
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setParseText(text);
        showToast('Đã dán nội dung từ bộ nhớ tạm');
      }
    } catch (err) {
      showToast('Không thể truy cập bộ nhớ tạm', 'error');
    }
  };

  // Save Draft
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const handleSaveDraft = async () => {
    if (!parsedResult) return;
    setIsSavingDraft(true);
    try {
      const sess = await AuthSession.getSession?.().catch(() => null);
      const activeShopId = sess?.active_shop_id || '';
      const orderData = {
        name: parsedResult.name || '',
        phone: parsedResult.phone || '',
        address: parsedResult.address || '',
        orderCode: parsedResult.orderCode || '',
        codAmount: Number(parsedResult.codAmount) || 0,
        productItem: parsedResult.productItem || '',
        extraNote: parsedResult.extraNote || '',
        collectFee: parsedResult.collectFee || false,
        platform: 'vnpost',
        status: 'draft',
        shopId: activeShopId
      };

      // 1. Lưu local qua OrderStorage (có offline-fallback & deduplication theo orderCode)
      let savedOrder = orderData;
      if (typeof OrderStorage !== 'undefined' && typeof OrderStorage.saveOrder === 'function') {
        savedOrder = await OrderStorage.saveOrder(orderData);
      }

      // 2. Đồng bộ trực tiếp lên Supabase Cloud table `orders` nếu có phiên đăng nhập Shop
      try {
        let config = null;
        try { config = await globalThis.SupabaseCloud?.loadConfig?.(); } catch (_) {}
        if (config?.url && sess?.access_token && sess?.active_shop_id) {
          const isValidShopUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(sess.active_shop_id));
          if (isValidShopUuid) {
            const cloudPayload = {
              id: savedOrder?.id || ('ord_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)),
              shop_id: sess.active_shop_id,
              name: orderData.name,
              phone: orderData.phone,
              address: orderData.address,
              order_code: orderData.orderCode,
              cod_amount: orderData.codAmount,
              platform: 'vnpost',
              status: 'draft'
            };
            await fetch(`${config.url}/rest/v1/orders`, {
              method: 'POST',
              headers: {
                'apikey': config.anonKey,
                'Authorization': `Bearer ${sess.access_token}`,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation,resolution=merge-duplicates'
              },
              body: JSON.stringify([cloudPayload])
            });
          }
        }
      } catch (cloudErr) {
        console.warn('Lỗi push đơn nháp lên Supabase Cloud:', cloudErr);
      }

      // 3. Thông báo đa kênh (Real-time Broadcast)
      try {
        if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
          chrome.runtime.sendMessage({ action: 'draftOrdersUpdated' }).catch(() => {});
        }
      } catch (_) {}
      try {
        localStorage.setItem('draft_queue_updated_at', String(Date.now()));
        window.dispatchEvent(new CustomEvent('draft-queue-updated'));
      } catch (_) {}

      showToast('Đã lưu đơn nháp và đồng bộ lên hệ thống');
      await loadAll();
      setActiveTab('orders');
    } catch (err) {
      console.error('Lỗi lưu đơn nháp:', err);
      showToast('Lỗi: ' + err.message, 'error');
    } finally {
      setIsSavingDraft(false);
    }
  };

  // Quick Copy Clipboard Adapter & Handlers (QC-03, QC-05, QC-06)
  const copyText = async (text, keyName, label = 'mã') => {
    if (!text) return false;
    const ok = await copyToClipboard(String(text).trim());
    if (ok) {
      setCopiedKey(keyName);
      setTimeout(() => setCopiedKey(''), 2000);
      setCopiedKeys(prev => {
        const next = new Set(prev);
        if (keyName) next.add(keyName);
        return next;
      });
      showToast(`Đã sao chép ${label}: ${text}`);
      return true;
    } else {
      showToast('Không thể tự động sao chép. Vui lòng chọn và chép thủ công.', 'error');
      return false;
    }
  };

  const handleCopyField = async (field) => {
    if (!field) return;
    await copyText(field.value, field.key, field.label);
  };

  const handleCopyNext = async () => {
    if (!parsedResult) return;
    const fields = buildQuickCopyFields(parsedResult, quickCopyCarrier);
    const nextIdx = getNextCopyIndex(fields, copiedKeys);
    if (nextIdx >= 0) {
      const field = fields[nextIdx];
      await copyText(field.value, field.key, field.label);
    } else if (fields.length > 0) {
      // Đã copy hết tất cả, reset lại tiến độ và copy trường đầu tiên
      setCopiedKeys(new Set());
      const firstField = fields[0];
      await copyText(firstField.value, firstField.key, firstField.label);
    }
  };

  const handleCopyAll = async () => {
    if (!parsedResult) return;
    const allText = formatFullOrderCopy(parsedResult);
    const ok = await copyToClipboard(allText);
    if (ok) {
      const fields = buildQuickCopyFields(parsedResult, quickCopyCarrier);
      setCopiedKeys(new Set(fields.map(f => f.key)));
      showToast('Đã chép toàn bộ thông tin đơn hàng');
    } else {
      showToast('Không thể sao chép toàn bộ đơn hàng', 'error');
    }
  };

  const handleResetQuickCopy = () => {
    clearQuickCopyProgress();
    setParsedResult(null);
    setParseText('');
    setCopiedKeys(new Set());
    showToast('Đã làm mới dữ liệu');
  };

  const handleCarrierChange = (newCarrier) => {
    setQuickCopyCarrier(newCarrier);
    setCopiedKeys(new Set());
  };

  const handleParsedResultChange = (updated) => {
    setParsedResult(updated);
  };

  // Filtered orders list
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      // 1. Lọc theo trạng thái / nhà vận chuyển
      if (carrierFilter === 'vnpost' && o.carrier !== 'VNPOST') return false;
      if (carrierFilter === 'jt' && o.carrier !== 'J&T') return false;
      if (carrierFilter === 'viettel' && o.carrier !== 'VIETTEL POST') return false;
      if (carrierFilter === 'ghtk' && o.carrier !== 'GHTK') return false;
      if (carrierFilter === 'submitted' && o.tag !== 'Đã gửi') return false;
      if (carrierFilter === 'draft' && o.tag !== 'Nháp') return false;

      // 2. Lọc theo khoảng ngày
      if (!matchDateFilter(o.date, dateFilter, customStart, customEnd)) return false;

      // 3. Tìm kiếm từ khóa
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (o.name || '').toLowerCase().includes(q) ||
             (o.phone || '').includes(q) ||
             (o.orderCode || '').toLowerCase().includes(q) ||
             (o.trackingCode || '').toLowerCase().includes(q);
    });
  }, [orders, carrierFilter, dateFilter, customStart, customEnd, searchQuery]);

  // Thống kê động theo bộ lọc hiện tại (tổng đơn, tổng tiền COD)
  const filteredSummary = useMemo(() => {
    let totalCod = 0;
    filteredOrders.forEach(o => {
      totalCod += Number(o.value) || 0;
    });
    return {
      count: filteredOrders.length,
      totalCod: totalCod
    };
  }, [filteredOrders]);

  const counts = useMemo(() => {
    // Đếm số lượng theo ngày hiện tại đang chọn
    const dateScopedOrders = orders.filter(o => matchDateFilter(o.date, dateFilter, customStart, customEnd));
    return {
      all: dateScopedOrders.length,
      vnpost: dateScopedOrders.filter(o => o.carrier === 'VNPOST').length,
      jt: dateScopedOrders.filter(o => o.carrier === 'J&T').length,
      viettel: dateScopedOrders.filter(o => o.carrier === 'VIETTEL POST').length,
      ghtk: dateScopedOrders.filter(o => o.carrier === 'GHTK').length,
      submitted: dateScopedOrders.filter(o => o.tag === 'Đã gửi').length,
      draft: dateScopedOrders.filter(o => o.tag === 'Nháp').length,
    };
  }, [orders, dateFilter, customStart, customEnd]);

  if (isAuthLoading || isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--bg-main)' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '32px', marginBottom: '8px' }} className="spin-anim">⏳</div>
          <div style={{ fontWeight: 700, fontSize: '15px' }}>Đang tải Mobile Workspace...</div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login onLoginSuccess={async () => {
      setIsAuthLoading(true);
      const sess = await AuthSession.getSession();
      const isMobileView = typeof window !== 'undefined' && (
        window.innerWidth < 768 ||
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '')
      );
      const isExplicitWorkspace = typeof window !== 'undefined' && (
        isMobileView ||
        window.location.pathname.includes('/workspace') ||
        window.location.search.includes('workspace=true') ||
        window.location.search.includes('tab=') ||
        sessionStorage.getItem('stay_in_workspace') === 'true'
      );
      if ((canOpenAdminDashboard() || await AuthService.isSystemAdmin()) && !isExplicitWorkspace) {
        routeAdminTarget();
        return;
      }
      setIsAuthenticated(true);
      await loadAll();
      setIsAuthLoading(false);
    }} />;
  }

  return (
    <div className="mobile-app-shell">

      {/* Floating Toast */}
      {toastMsg.text && (
        <div style={{
          position: 'fixed',
          top: 'calc(16px + env(safe-area-inset-top, 0px))',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 9999,
          background: toastMsg.type === 'error' ? '#ef4444' : '#0f172a',
          color: '#ffffff',
          padding: '10px 20px',
          borderRadius: '999px',
          boxShadow: '0 10px 25px -5px rgba(0,0,0,0.25)',
          fontSize: '13px',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          whiteSpace: 'nowrap',
          maxWidth: '90vw'
        }}>
          {toastMsg.text}
        </div>
      )}

      {/* App Bar Header */}
      <header className="app-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1, marginRight: '6px' }}>
          <div className="brand-badge">
            AF
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{
              fontWeight: 800,
              fontSize: '14px',
              color: 'var(--text-main)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{activeShopName}</span>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--success)', display: 'inline-block', flexShrink: 0 }} />
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              Auto Fill Mobile Workspace
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '5px', alignItems: 'center', flexShrink: 0 }}>
          <button
            onClick={loadAll}
            style={{
              background: 'var(--bg-main)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              padding: '6px 8px',
              fontSize: '11.5px',
              cursor: 'pointer',
              fontWeight: 700,
              color: 'var(--text-main)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
            title="Đồng bộ lại dữ liệu"
          >
            <RefreshCw size={13} className={isLoading ? 'spin-anim' : ''} />
            <span style={{ display: 'none' }}>Đồng bộ</span>
          </button>

          <button
            onClick={openShopControl}
            style={{
              background: 'var(--primary-light)',
              border: '1px solid var(--primary-border)',
              borderRadius: '8px',
              padding: '6px 10px',
              fontSize: '12px',
              cursor: 'pointer',
              fontWeight: 700,
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
            title="Mở cài đặt cửa hàng (Options)"
          >
            <Settings size={13} />
            <span style={{ fontSize: '11px', display: 'none' }}>Shop</span>
          </button>

          {canOpenAdminDashboard() && (
            <button
              onClick={openAdminDashboard}
              style={{
                background: '#eff6ff',
                border: '1px solid #bfdbfe',
                borderRadius: '8px',
                padding: '6px 10px',
                fontSize: '12px',
                cursor: 'pointer',
                fontWeight: 700,
                color: '#2563eb',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
              title="Mở Bảng điều khiển Master Admin"
            >
              <Shield size={13} />
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className={`app-content ${activeTab === 'parse' && parsedResult ? 'has-sticky-bar' : ''}`}>

        {/* ========================================================================= */}
        {/* TAB 1: DASHBOARD                                                          */}
        {/* ========================================================================= */}
        {activeTab === 'dashboard' && (
          <div style={{ display: 'grid', gap: '14px' }}>

            {/* ERROR ALERT BANNER */}
            {cloudError && (
              <div style={{
                background: '#fef2f2',
                border: '1px solid #f87171',
                borderRadius: '10px',
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#b91c1c', fontSize: '12px', fontWeight: 600 }}>
                  <AlertCircle size={16} color="#dc2626" style={{ flexShrink: 0 }} />
                  <span>{cloudError}</span>
                </div>
                <button
                  type="button"
                  onClick={loadAll}
                  style={{
                    background: '#dc2626',
                    color: '#fff',
                    border: 'none',
                    padding: '5px 10px',
                    borderRadius: '6px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    flexShrink: 0
                  }}
                >
                  <RefreshCw size={11} className={isLoading ? 'spin' : ''} /> Thử lại
                </button>
              </div>
            )}

            {/* Hero Summary Card */}
            <div style={{
              background: 'linear-gradient(135deg, #4f46e5 0%, #312e81 100%)',
              color: '#ffffff',
              padding: '20px 18px',
              borderRadius: '16px',
              boxShadow: '0 8px 20px -4px rgba(79, 70, 229, 0.35)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    ĐƠN GỬI HÔM NAY • {activeShopName}
                  </div>
                  <div style={{ fontSize: '34px', fontWeight: 800, margin: '4px 0 8px 0', letterSpacing: '-0.5px' }}>
                    {num.format(orderStats.orders_today)} <span style={{ fontSize: '16px', fontWeight: 600, opacity: 0.9 }}>đơn đã gửi</span>
                  </div>
                </div>
                <span style={{
                  background: 'rgba(16, 185, 129, 0.25)',
                  border: '1px solid rgba(16, 185, 129, 0.4)',
                  color: '#6ee7b7',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: 800
                }}>
                  Trực tiếp
                </span>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                borderTop: '1px solid rgba(255, 255, 255, 0.18)',
                paddingTop: '12px',
                marginTop: '4px'
              }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.75)' }}>Tổng Thu Hộ COD:</div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#34d399', marginTop: '2px' }}>
                    {money.format(orderStats.cod_today)}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.75)' }}>Đơn Nháp Chờ Gửi:</div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#fbbf24', marginTop: '2px' }}>
                    {orderStats.drafts} đơn nháp
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Action Tiles */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                onClick={() => setActiveTab('parse')}
                className="touch-action-btn"
                style={{
                  background: '#10b981',
                  color: '#ffffff',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)'
                }}
              >
                <Zap size={18} />
                <span>BÓC TÁCH TIN NHẮN</span>
              </button>

              <button
                onClick={() => setActiveTab('orders')}
                className="touch-action-btn"
                style={{
                  background: '#4f46e5',
                  color: '#ffffff',
                  boxShadow: '0 4px 12px rgba(79, 70, 229, 0.25)'
                }}
              >
                <Package size={18} />
                <span>TRA CỨU VẬN ĐƠN</span>
              </button>
            </div>

            {/* Recent Orders Preview */}
            <div className="pwa-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h4 style={{ margin: 0, fontSize: '14.5px', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Truck size={16} color="var(--primary)" />
                  Đơn Hàng Gần Nhất
                </h4>
                <button
                  onClick={() => setActiveTab('orders')}
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Xem tất cả ({orders.length}) →
                </button>
              </div>

              <div style={{ display: 'grid', gap: '10px' }}>
                {orders.slice(0, 5).map(o => (
                  <OrderCard
                    key={o.id}
                    order={o}
                    copiedKey={copiedKey}
                    onCopy={copyText}
                    onOpenJourney={setJourneyOrder}
                  />
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: PARSE (BÓC TÁCH TIN NHẮN)                                          */}
        {/* ========================================================================= */}
        {activeTab === 'parse' && (
          <div style={{ display: 'grid', gap: '14px' }}>

            <div className="pwa-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Zap size={18} color="var(--success)" />
                  Bóc Tách Tin Nhắn Đặt Hàng
                </h3>
                <button
                  onClick={handlePasteClipboard}
                  style={{
                    background: 'var(--bg-main)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    padding: '5px 10px',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: 'var(--text-main)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <Copy size={12} />
                  <span>Dán tin nhắn</span>
                </button>
              </div>

              <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', margin: '0 0 12px 0' }}>
                Dán nội dung chat từ Zalo, Facebook Messenger hoặc SMS để bóc tách tự động:
              </p>

              <form onSubmit={handleParse} style={{ display: 'grid', gap: '10px' }}>
                <textarea
                  rows={5}
                  value={parseText}
                  onChange={e => setParseText(e.target.value)}
                  placeholder="Dán tin nhắn vào đây...&#10;VD: Anh Tuấn 0912345678, số 123 đường Lê Lợi, Phường Bến Thành, Quận 1, HCM. Thu hộ 350k nhé."
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '10px',
                    border: '1.5px solid var(--border)',
                    fontSize: '13.5px',
                    fontFamily: 'inherit',
                    outline: 'none',
                    background: 'var(--bg-card)',
                    color: 'var(--text-main)'
                  }}
                />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => { setParseText(''); setParsedResult(null); }}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '12.5px', cursor: 'pointer' }}
                  >
                    Xóa nội dung
                  </button>

                  <button
                    type="submit"
                    disabled={isParsing || !parseText.trim()}
                    className="touch-action-btn"
                    style={{
                      padding: '0 20px',
                      background: 'var(--success)',
                      color: '#ffffff',
                      cursor: isParsing || !parseText.trim() ? 'not-allowed' : 'pointer',
                      boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)'
                    }}
                  >
                    <Zap size={15} />
                    <span>{isParsing ? 'Đang bóc tách...' : 'Bóc Tách Ngay'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Parsed Result & Quick Copy Panel (QC-04, QC-05, QC-06) */}
            {parsedResult && (
              <QuickCopyPanel
                value={parsedResult}
                carrier={quickCopyCarrier}
                copiedKeys={copiedKeys}
                onCarrierChange={handleCarrierChange}
                onChange={handleParsedResultChange}
                onCopyField={handleCopyField}
                onCopyNext={handleCopyNext}
                onCopyAll={handleCopyAll}
                onReset={handleResetQuickCopy}
                onSaveDraft={handleSaveDraft}
                isSavingDraft={isSavingDraft}
              />
            )}

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: ORDERS (DANH SÁCH & TRA CỨU VẬN ĐƠN)                              */}
        {/* ========================================================================= */}
        {activeTab === 'orders' && (
          <div style={{ display: 'grid', gap: '12px' }}>

            {/* Search Bar */}
            <div style={{ position: 'relative' }}>
              <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Tìm theo Mã vận đơn, Tên khách, SĐT..."
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 36px',
                  borderRadius: '10px',
                  border: '1.5px solid var(--border)',
                  fontSize: '16px',
                  outline: 'none',
                  background: 'var(--bg-card)',
                  color: 'var(--text-main)',
                  touchAction: 'manipulation'
                }}
              />
            </div>

            {/* ERROR ALERT BANNER */}
            {cloudError && (
              <div style={{
                background: '#fef2f2',
                border: '1px solid #f87171',
                borderRadius: '10px',
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#b91c1c', fontSize: '12px', fontWeight: 600 }}>
                  <AlertCircle size={16} color="#dc2626" style={{ flexShrink: 0 }} />
                  <span>{cloudError}</span>
                </div>
                <button
                  type="button"
                  onClick={loadAll}
                  style={{
                    background: '#dc2626',
                    color: '#fff',
                    border: 'none',
                    padding: '5px 10px',
                    borderRadius: '6px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    flexShrink: 0
                  }}
                >
                  <RefreshCw size={11} className={isLoading ? 'spin' : ''} /> Thử lại
                </button>
              </div>
            )}

            {/* Carrier & Status Filter Pills */}
            <div className="filter-pills-row">
              {CARRIERS.map(c => (
                <button
                  key={c.key}
                  onClick={() => setCarrierFilter(c.key)}
                  className={`filter-pill-btn ${carrierFilter === c.key ? 'active' : ''}`}
                >
                  {c.label} ({typeof counts[c.key] === 'number' ? counts[c.key] : counts.all})
                </button>
              ))}
            </div>

            {/* Date Range Filter Pills (Hôm nay, Hôm qua, 7 ngày qua, Tháng này, Tháng trước, Tùy chỉnh) */}
            <div className="filter-pills-row" style={{ paddingTop: '2px' }}>
              {DATE_FILTERS.map(df => (
                <button
                  key={df.key}
                  onClick={() => setDateFilter(df.key)}
                  className={`filter-pill-btn date-filter-pill ${dateFilter === df.key ? 'active' : ''}`}
                >
                  <Calendar size={12} style={{ opacity: dateFilter === df.key ? 1 : 0.6 }} />
                  {df.label}
                </button>
              ))}
            </div>

            {/* Custom Date Range Picker when dateFilter === 'custom' */}
            {dateFilter === 'custom' && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: '10px',
                padding: '8px 12px',
                fontSize: '13px',
                flexWrap: 'wrap'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1, minWidth: '100px', maxWidth: '100%' }}>
                  <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 600, flexShrink: 0 }}>Từ:</span>
                  <input
                    type="date"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      width: '100%',
                      padding: '6px 8px',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      background: 'var(--bg-main)',
                      color: 'var(--text-main)',
                      fontSize: '13px',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1, minWidth: '100px', maxWidth: '100%' }}>
                  <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 600, flexShrink: 0 }}>Đến:</span>
                  <input
                    type="date"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      width: '100%',
                      padding: '6px 8px',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      background: 'var(--bg-main)',
                      color: 'var(--text-main)',
                      fontSize: '13px',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
                {(customStart || customEnd) && (
                  <button
                    type="button"
                    onClick={() => { setCustomStart(''); setCustomEnd(''); }}
                    style={{
                      background: '#f1f5f9',
                      border: '1px solid #cbd5e1',
                      borderRadius: '6px',
                      padding: '6px 10px',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      color: '#475569',
                      cursor: 'pointer'
                    }}
                  >
                    Xóa ngày
                  </button>
                )}
              </div>
            )}

            {/* Filter Summary Stats Bar (Tổng đơn & Tiền thu hộ COD) */}
            <div style={{
              background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
              color: '#ffffff',
              borderRadius: '12px',
              padding: '10px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 4px 12px rgba(49, 46, 129, 0.15)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: 'rgba(255, 255, 255, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Package size={17} color="#a5b4fc" />
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.75)', fontWeight: 600 }}>Tổng số đơn</div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#ffffff' }}>
                    {num.format(filteredSummary.count)} <span style={{ fontSize: '11px', fontWeight: 500, opacity: 0.85 }}>đơn</span>
                  </div>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.75)', fontWeight: 600 }}>Tiền thu hộ (COD)</div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#34d399' }}>
                  {money.format(filteredSummary.totalCod)}
                </div>
              </div>
            </div>

            {/* Orders List */}
            <div style={{ display: 'grid', gap: '10px' }}>
              {filteredOrders.length === 0 ? (
                <div className="pwa-card" style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
                  <Package size={32} color="var(--border)" style={{ margin: '0 auto 8px' }} />
                  <div>Không tìm thấy đơn hàng nào phù hợp.</div>
                </div>
              ) : (
                filteredOrders.map(o => (
                  <OrderCard
                    key={o.id}
                    order={o}
                    copiedKey={copiedKey}
                    onCopy={copyText}
                    onOpenJourney={setJourneyOrder}
                  />
                ))
              )}
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: ACCOUNT (TÀI KHOẢN & SHOP)                                         */}
        {/* ========================================================================= */}
        {activeTab === 'account' && (
          <div style={{ display: 'grid', gap: '14px' }}>

            <div className="pwa-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #4f46e5 0%, #312e81 100%)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '20px',
                  boxShadow: '0 4px 10px rgba(79,70,229,0.3)'
                }}>
                  {currentUser?.full_name?.charAt(0) || 'U'}
                </div>
                <div>
                  <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)' }}>
                    {currentUser?.full_name}
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {currentUser?.email}
                  </div>
                  <span style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '4px',
                    background: 'var(--primary-light)',
                    color: 'var(--primary)',
                    display: 'inline-block',
                    marginTop: '4px'
                  }}>
                    Vai trò: {currentUser?.role}
                  </span>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '14px', marginTop: '14px' }}>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                  Cửa hàng đang hoạt động: <strong style={{ color: 'var(--text-main)' }}>{activeShopName}</strong>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="pwa-card" style={{ display: 'grid', gap: '8px' }}>
              <button
                onClick={openShopControl}
                className="touch-action-btn"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '0 14px',
                  border: '1px solid var(--border)',
                  background: 'var(--bg-main)',
                  fontSize: '13.5px',
                  color: 'var(--text-main)'
                }}
              >
                <span>Cổng Quản Lý Cửa Hàng (Shop Options)</span>
                <ExternalLink size={15} color="var(--text-muted)" />
              </button>

              {canOpenAdminDashboard() && (
                <button
                  onClick={openAdminDashboard}
                  className="touch-action-btn"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '0 14px',
                    border: '1px solid #bfdbfe',
                    background: '#eff6ff',
                    fontSize: '13.5px',
                    color: '#1d4ed8',
                    fontWeight: 700
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Shield size={16} color="#2563eb" />
                    <span>Quản Trị Hệ Thống (Master Admin)</span>
                  </span>
                  <ExternalLink size={15} color="#2563eb" />
                </button>
              )}

              <button
                onClick={async () => {
                  if (window.confirm('Bạn có chắc chắn muốn đăng xuất khỏi máy trạm này?')) {
                    await AuthService.logout();
                    setIsAuthenticated(false);
                  }
                }}
                className="touch-action-btn"
                style={{
                  background: 'var(--danger-light)',
                  color: 'var(--danger)',
                  marginTop: '4px'
                }}
              >
                <LogOut size={15} />
                <span>Đăng Xuất Tài Khoản</span>
              </button>
            </div>

          </div>
        )}

      </main>

      {/* Fixed Bottom Navigation (Thumb Zone) */}
      <nav className="mobile-nav" aria-label="Điều hướng chính">
        <BottomNavButton
          active={activeTab === 'dashboard'}
          onClick={() => setActiveTab('dashboard')}
          icon={Sparkles}
          label="Tổng quan"
        />

        <BottomNavButton
          active={activeTab === 'parse'}
          onClick={() => setActiveTab('parse')}
          icon={Zap}
          label="Bóc tách"
        />

        <BottomNavButton
          active={activeTab === 'orders'}
          onClick={() => setActiveTab('orders')}
          icon={Package}
          label="Vận đơn"
          badgeCount={counts.all}
        />

        <BottomNavButton
          active={activeTab === 'account'}
          onClick={() => setActiveTab('account')}
          icon={User}
          label="Tài khoản"
        />
      </nav>

      {/* Carrier Journey Modal / Drawer */}
      {journeyOrder && (
        <CarrierJourneyDrawer
          isOpen={Boolean(journeyOrder)}
          onClose={() => setJourneyOrder(null)}
          order={journeyOrder}
        />
      )}

    </div>
  );
}
