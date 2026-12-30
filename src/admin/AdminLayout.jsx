import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Calculator,
  ChefHat,
  UtensilsCrossed,
  FolderKanban,
  Boxes,
  Wallet,
  Receipt,
  BarChart3,
  Tag,
  QrCode,
  MessageSquareHeart,
  Users,
  UserRound,
  Gift,
  Share2,
  Megaphone,
  TrendingUp,
  FileDown,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  BellRing,
  Smartphone,
  Download,
  MoreHorizontal,
  WifiOff,
  RefreshCw,
  HelpCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import {
  formatISTDateTime,
  playNotificationChime,
  playNewOrderAlarm,
  startOrderRingtone,
  stopOrderRingtone,
  unlockOrderAudio,
  isOrderAudioReady,
  sendBrowserNotification,
} from '../lib/format';
import { useToast } from '../context/ToastContext';
import { useAdminPwa } from '../hooks/useAdminPwa';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  isPushConfigured,
  isPushSupported,
  getExistingPushSubscription,
  subscribeAdminPush,
  unsubscribeAdminPush,
} from '../lib/push';
import './admin.css';

const NAV_GROUPS = [
  {
    label: 'Operations',
    items: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, perm: 'dashboard', end: true },
      { to: '/admin/orders', label: 'Live Orders', icon: ClipboardList, perm: 'orders' },
      { to: '/admin/pos', label: 'POS Billing', icon: Calculator, perm: 'pos' },
      { to: '/admin/kitchen', label: 'Kitchen Display', icon: ChefHat, perm: 'kitchen' },
    ],
  },
  {
    label: 'Catalogue & Stock',
    items: [
      { to: '/admin/menu', label: 'Menu Items', icon: UtensilsCrossed, perm: 'menu' },
      { to: '/admin/categories', label: 'Categories', icon: FolderKanban, perm: 'categories' },
      { to: '/admin/inventory', label: 'Inventory', icon: Boxes, perm: 'inventory' },
      { to: '/admin/offers', label: 'Offers & Coupons', icon: Tag, perm: 'offers' },
    ],
  },
  {
    label: 'Finance & Growth',
    items: [
      { to: '/admin/collections', label: 'Collections', icon: Wallet, perm: 'collections' },
      { to: '/admin/expenses', label: 'Expenses', icon: Receipt, perm: 'expenses' },
      { to: '/admin/analytics', label: 'Analytics & Profit', icon: BarChart3, perm: 'analytics' },
      { to: '/admin/reports', label: 'Reports & Export', icon: FileDown, perm: 'reports' },
    ],
  },
  {
    label: 'Growth & CRM',
    items: [
      { to: '/admin/customers', label: 'Customers', icon: UserRound, perm: 'analytics' },
      { to: '/admin/loyalty', label: 'Loyalty & Rewards', icon: Gift, perm: 'offers' },
      { to: '/admin/referrals', label: 'Referrals & Coupons', icon: Share2, perm: 'offers' },
      { to: '/admin/campaigns', label: 'Campaigns & Logs', icon: Megaphone, perm: 'offers' },
      { to: '/admin/customer-analytics', label: 'Customer Analytics', icon: TrendingUp, perm: 'analytics' },
    ],
  },
  {
    label: 'Store & Team',
    items: [
      { to: '/admin/tables', label: 'Tables & QR', icon: QrCode, perm: 'tables' },
      { to: '/admin/feedback', label: 'Feedback', icon: MessageSquareHeart, perm: 'feedback' },
      { to: '/admin/staff', label: 'Staff & Audit', icon: Users, perm: 'staff' },
      { to: '/admin/settings', label: 'Store Settings', icon: Settings, perm: 'settings' },
      { to: '/admin/help', label: 'Help Guide', icon: HelpCircle, perm: 'dashboard' },
    ],
  },
];

export default function AdminLayout() {
  const { profile, role, hasPermission, signOut } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('chillin-adm-theme') === 'dark');
  const [soundEnabled, setSoundEnabled] = useState(() => localStorage.getItem('chillin-adm-sound') !== 'off');
  const [audioReady, setAudioReady] = useState(
    () => isOrderAudioReady() || localStorage.getItem('chillin-adm-audio-armed') === '1'
  );
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [newOrderCount, setNewOrderCount] = useState(0);
  const [ringingOrder, setRingingOrder] = useState(null);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const notifWrapRef = useRef(null);
  const alarmedOrderIdsRef = useRef(new Set());
  const isOnline = useOnlineStatus();
  const {
    canPromptInstall,
    isStandalone,
    isIos,
    updateAvailable,
    swRegistration,
    promptInstall,
    applyUpdate,
  } = useAdminPwa();

  const loadNewOrderCount = useCallback(async () => {
    if (!supabase || !profile || !hasPermission('orders')) return;
    try {
      const { count } = await supabase
        .from('orders')
        .select('id', { count: 'exact', head: true })
        .eq('order_status', 'new');
      if (typeof count === 'number') setNewOrderCount(count);
    } catch {
      // ignore transient network errors
    }
  }, [profile, hasPermission]);

  useEffect(() => {
    loadNewOrderCount();
  }, [loadNewOrderCount]);

  useEffect(() => {
    let active = true;
    getExistingPushSubscription(swRegistration).then((sub) => {
      if (active) setPushSubscribed(Boolean(sub));
    });
    return () => {
      active = false;
    };
  }, [swRegistration]);

  const handleTogglePush = async () => {
    if (!isPushConfigured) {
      showToast('Background push requires VAPID keys & Edge Function setup (see docs).', 'warning');
      return;
    }
    setPushBusy(true);
    try {
      if (pushSubscribed) {
        await unsubscribeAdminPush(swRegistration);
        setPushSubscribed(false);
        showToast('Background push alerts turned off on this device.', 'info');
      } else {
        await subscribeAdminPush({ registration: swRegistration, userId: profile?.id });
        setPushSubscribed(true);
        showToast('Background push alerts enabled!', 'success');
      }
    } catch (err) {
      showToast(err?.message || 'Could not update push notifications.', 'error');
    } finally {
      setPushBusy(false);
    }
  };

  const armAudio = useCallback(async ({ test = false } = {}) => {
    const ok = await unlockOrderAudio();
    if (ok) {
      setAudioReady(true);
      try {
        localStorage.setItem('chillin-adm-audio-armed', '1');
      } catch {
        // ignore
      }
    }
    if (test) {
      playNewOrderAlarm();
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {});
      }
      showToast('Loud new-order alarm tested!', 'info');
    }
    return ok;
  }, [showToast]);

  // Auto-arm Web Audio on the first click/tap anywhere inside the admin app
  useEffect(() => {
    if (!soundEnabled) return undefined;
    const onGesture = async () => {
      const ok = await unlockOrderAudio();
      if (ok) {
        setAudioReady(true);
        try {
          localStorage.setItem('chillin-adm-audio-armed', '1');
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('pointerdown', onGesture, { once: true });
    window.addEventListener('keydown', onGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
    };
  }, [soundEnabled]);

  const handleInstallClick = async () => {
    if (canPromptInstall) {
      await promptInstall();
    } else {
      setInstallModalOpen(true);
    }
  };

  useEffect(() => {
    setNotifOpen(false);
    setSidebarOpen(false);
    setMoreOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!sidebarOpen && !moreOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [sidebarOpen, moreOpen]);

  useEffect(() => {
    if (!notifOpen) return undefined;
    const onDocClick = (e) => {
      if (notifWrapRef.current && !notifWrapRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [notifOpen]);

  const toggleTheme = () => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem('chillin-adm-theme', next ? 'dark' : 'light');
      return next;
    });
  };

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('chillin-adm-sound', next ? 'on' : 'off');
      if (next) {
        armAudio({ test: false });
      }
      return next;
    });
  };

  const loadNotifications = useCallback(async () => {
    if (!supabase || !profile) return;
    const { data } = await supabase
      .from('notifications')
      .select('id, type, title, message, is_read, created_at')
      .order('created_at', { ascending: false })
      .limit(20);
    if (data) setNotifications(data);
  }, [profile]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    if (!supabase || !profile) return;

    const triggerNewOrderAlert = (orderId, title, message) => {
      if (orderId && alarmedOrderIdsRef.current.has(orderId)) return;
      if (orderId) {
        alarmedOrderIdsRef.current.add(orderId);
        if (alarmedOrderIdsRef.current.size > 200) {
          const first = alarmedOrderIdsRef.current.values().next().value;
          alarmedOrderIdsRef.current.delete(first);
        }
      }
      showToast(`${title}: ${message}`, 'warning');
      sendBrowserNotification(title, message, orderId ? `order-${orderId}` : 'chillin-new-order');
      setRingingOrder({ id: orderId, title, message });
      if (soundEnabled) {
        startOrderRingtone();
      }
    };

    const channel = supabase
      .channel(`admin-notifications-${profile.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        (payload) => {
          const order = payload.new;
          if (!order) return;
          const label = order.order_number || 'New Order';
          const detail = order.table_number ? `Table ${order.table_number}` : order.order_type || 'Incoming order';
          loadNewOrderCount();
          triggerNewOrderAlert(order.id, `NEW ORDER ${label}`, detail);
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders' },
        () => {
          loadNewOrderCount();
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications' },
        (payload) => {
          const row = payload.new;
          if (row.target_roles && !row.target_roles.includes(role)) return;
          setNotifications((prev) => {
            if (prev.some((n) => n.id === row.id)) return prev;
            return [row, ...prev.slice(0, 19)];
          });
          if (row.type === 'new_order') {
            triggerNewOrderAlert(row.order_id || row.id, row.title || 'NEW ORDER', row.message || '');
          } else {
            showToast(`${row.title}: ${row.message}`, row.type === 'out_of_stock' ? 'error' : 'info');
            if (soundEnabled) playNotificationChime();
          }
        }
      )
      .subscribe();

    return () => {
      stopOrderRingtone();
      supabase.removeChannel(channel);
    };
  }, [profile, role, soundEnabled, showToast, loadNewOrderCount]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const markAllRead = async () => {
    if (!supabase) return;
    const ids = notifications.filter((n) => !n.is_read).map((n) => n.id);
    if (!ids.length) return;
    await supabase.from('notifications').update({ is_read: true }).in('id', ids);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  const pageTitle = useMemo(() => {
    for (const g of NAV_GROUPS) {
      for (const item of g.items) {
        if (item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)) {
          return item.label;
        }
      }
    }
    return 'Admin Dashboard';
  }, [location.pathname]);

  const silenceRingtone = () => {
    stopOrderRingtone();
    setRingingOrder(null);
  };

  const handleSignOut = async () => {
    stopOrderRingtone();
    setRingingOrder(null);
    setNotifications([]);
    setNewOrderCount(0);
    setMoreOpen(false);
    setNotifOpen(false);
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  const primaryBottomItems = useMemo(() => {
    const candidates = [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, perm: 'dashboard', end: true },
      { to: '/admin/orders', label: 'Orders', icon: ClipboardList, perm: 'orders', badge: newOrderCount },
      { to: '/admin/menu', label: 'Menu', icon: UtensilsCrossed, perm: 'menu' },
      { to: '/admin/pos', label: 'POS', icon: Calculator, perm: 'pos' },
    ].filter((i) => hasPermission(i.perm));
    if (candidates.length === 0 && hasPermission('kitchen')) {
      candidates.push({ to: '/admin/kitchen', label: 'Kitchen', icon: ChefHat, perm: 'kitchen' });
    }
    return candidates;
  }, [hasPermission, newOrderCount]);

  const allPermittedItems = useMemo(() => {
    const list = [];
    for (const g of NAV_GROUPS) {
      for (const item of g.items) {
        if (hasPermission(item.perm)) list.push(item);
      }
    }
    return list;
  }, [hasPermission]);

  return (
    <div className="admin-app" data-theme={darkMode ? 'dark' : 'light'}>
      <div
        className={`adm-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`adm-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="adm-sidebar-brand">
          <img src="/images/logo.jpg" alt="Chill-In" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <strong>Chill-In Tenali</strong>
            <span>Restaurant Manager</span>
          </div>
          <button
            type="button"
            className="adm-menu-toggle"
            style={{ background: 'transparent', borderColor: 'rgba(255,255,255,0.18)', color: '#fff' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="adm-sidebar-nav">
          {NAV_GROUPS.map((group) => {
            const visibleItems = group.items.filter((i) => hasPermission(i.perm));
            if (visibleItems.length === 0) return null;
            return (
              <div className="adm-nav-group" key={group.label}>
                <div className="adm-nav-group-label">{group.label}</div>
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) => `adm-nav-link ${isActive ? 'active' : ''}`}
                    >
                      <Icon size={17} />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="adm-sidebar-footer">
          <div className="adm-sidebar-user">
            <strong>{profile?.full_name}</strong>
            <span>{profile?.email}</span>
          </div>
          {!isStandalone && (
            <button
              type="button"
              onClick={handleInstallClick}
              className="adm-nav-link adm-install-btn"
            >
              <Smartphone size={16} />
              <span>Install Admin App</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="adm-nav-link"
            style={{ width: '100%', background: 'rgba(239,68,68,0.14)', color: '#FCA5A5', justifyContent: 'center' }}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="adm-main">
        <header className="adm-topbar">
          <div className="adm-topbar-left">
            <button
              type="button"
              className="adm-menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={19} />
            </button>
            <h1 className="adm-page-title">{pageTitle}</h1>
          </div>

          <div className="adm-topbar-right">
            <span className="adm-role-chip">{profile?.role_display_name || role}</span>

            {!isStandalone && (
              <button
                type="button"
                className="adm-icon-btn"
                onClick={handleInstallClick}
                title="Install Admin App on Phone"
                aria-label="Install Admin App"
              >
                <Download size={16} />
              </button>
            )}

            <button
              type="button"
              className="adm-icon-btn"
              onClick={() => armAudio({ test: true })}
              title="Test loud order alarm"
              aria-label="Test loud order alarm"
            >
              <BellRing size={16} />
            </button>

            <button
              type="button"
              className="adm-icon-btn"
              onClick={toggleSound}
              title={soundEnabled ? 'Mute order sound' : 'Enable order sound'}
              aria-label="Toggle order sound"
            >
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>

            <button
              type="button"
              className="adm-icon-btn"
              onClick={toggleTheme}
              title="Toggle light/dark mode"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <div ref={notifWrapRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="adm-icon-btn"
                onClick={() => setNotifOpen((p) => !p)}
                aria-label="Notifications"
              >
                <Bell size={16} />
                {unreadCount > 0 && <span className="adm-dot-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
              </button>

              {notifOpen && (
                <div className="adm-notif-popover">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderBottom: '1px solid var(--adm-border)' }}>
                    <strong style={{ fontSize: '0.88rem' }}>Notifications</strong>
                    {unreadCount > 0 && (
                      <button type="button" className="adm-btn adm-btn-sm" onClick={markAllRead}>
                        Mark all read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <div style={{ padding: 20, textAlign: 'center', color: 'var(--adm-muted)', fontSize: '0.84rem' }}>
                      No alerts yet
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        style={{
                          padding: '10px 14px',
                          borderBottom: '1px solid var(--adm-border)',
                          background: n.is_read ? 'transparent' : 'var(--adm-primary-soft)',
                        }}
                      >
                        <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>{n.title}</div>
                        <div style={{ fontSize: '0.79rem', color: 'var(--adm-text-2)' }}>{n.message}</div>
                        <div style={{ fontSize: '0.71rem', color: 'var(--adm-muted)', marginTop: 2 }}>
                          {formatISTDateTime(n.created_at)}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="adm-content">
          {ringingOrder && (
            <div className="adm-ringing-banner" role="alert">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <BellRing size={22} className="adm-ring-icon" />
                <div>
                  <strong style={{ display: 'block', fontSize: '0.96rem' }}>{ringingOrder.title}</strong>
                  <span style={{ fontSize: '0.82rem', opacity: 0.92 }}>{ringingOrder.message}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="adm-btn adm-btn-sm"
                  style={{ background: '#fff', color: '#B91C1C', borderColor: '#fff', fontWeight: 700 }}
                  onClick={() => {
                    silenceRingtone();
                    navigate('/admin/orders');
                  }}
                >
                  View Orders
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn-sm"
                  style={{ background: 'rgba(255,255,255,0.18)', color: '#fff', borderColor: 'rgba(255,255,255,0.4)' }}
                  onClick={silenceRingtone}
                >
                  Silence Ringtone
                </button>
              </div>
            </div>
          )}

          {!isOnline && (
            <div className="adm-status-banner offline" role="status">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <WifiOff size={16} />
                You are offline — live order updates and database changes are paused until connection returns.
              </span>
            </div>
          )}

          {updateAvailable && (
            <div className="adm-status-banner update" role="status">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <RefreshCw size={16} />
                A new version of Chill-In Admin is ready!
              </span>
              <button type="button" className="adm-btn adm-btn-sm adm-btn-primary" onClick={applyUpdate}>
                Update Now
              </button>
            </div>
          )}

          {soundEnabled && !audioReady && (
            <div className="adm-alarm-banner">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <BellRing size={16} />
                Tap to enable loud new-order alarm sound on this device
              </span>
              <button type="button" className="adm-btn adm-btn-sm adm-btn-primary" onClick={() => armAudio({ test: true })}>
                Enable &amp; Test Alarm
              </button>
            </div>
          )}
          <Outlet />
        </main>
      </div>

      {/* Mobile-First Bottom Navigation (Dashboard / Orders / Menu / POS / More) */}
      <nav className="adm-bottom-nav" aria-label="Mobile navigation">
        {primaryBottomItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `adm-bottom-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
              {item.badge > 0 && (
                <span className="adm-bottom-badge">{item.badge > 9 ? '9+' : item.badge}</span>
              )}
            </NavLink>
          );
        })}
        <button
          type="button"
          className={`adm-bottom-item ${moreOpen ? 'active' : ''}`}
          onClick={() => setMoreOpen(true)}
          aria-label="More admin modules"
        >
          <MoreHorizontal size={20} />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile "More" Bottom Sheet */}
      {moreOpen && (
        <div className="adm-more-backdrop" onClick={() => setMoreOpen(false)}>
          <div className="adm-more-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="adm-more-handle" />
            <div className="adm-more-header">
              <div>
                <strong style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.05rem' }}>All Modules</strong>
                <div style={{ fontSize: '0.75rem', color: 'var(--adm-muted)' }}>
                  {profile?.full_name} • {profile?.role_display_name || role}
                </div>
              </div>
              <button type="button" onClick={() => setMoreOpen(false)} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div className="adm-more-body">
              <div className="adm-more-grid">
                {allPermittedItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setMoreOpen(false)}
                      className={({ isActive }) => `adm-more-tile ${isActive ? 'active' : ''}`}
                    >
                      <Icon size={21} />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>

              <div className="adm-more-actions">
                {!isStandalone && (
                  <button
                    type="button"
                    className="adm-more-action-btn"
                    onClick={() => {
                      setMoreOpen(false);
                      handleInstallClick();
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                      <Smartphone size={18} color="var(--adm-primary)" />
                      Install Chill-In Admin App
                    </span>
                    <Download size={16} />
                  </button>
                )}

                <button
                  type="button"
                  className="adm-more-action-btn"
                  onClick={() => armAudio({ test: true })}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                    <BellRing size={18} color="var(--adm-primary)" />
                    Test Loud Order Ringtone
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--adm-muted)' }}>
                    {soundEnabled ? 'Armed' : 'Muted'}
                  </span>
                </button>

                <a
                  href="/sounds/chillin-order-ringtone.wav"
                  download="chillin-order-ringtone.wav"
                  className="adm-more-action-btn"
                  style={{ textDecoration: 'none' }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                    <Download size={18} color="var(--adm-primary)" />
                    Download Ringtone (.wav)
                  </span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--adm-muted)' }}>
                    For Phone Sound
                  </span>
                </a>

                {isPushSupported() && (
                  <button
                    type="button"
                    className="adm-more-action-btn"
                    disabled={pushBusy}
                    onClick={handleTogglePush}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                      <Bell size={18} color="var(--adm-primary)" />
                      Background Push Alerts
                    </span>
                    <span style={{ fontSize: '0.75rem', color: isPushConfigured ? 'var(--adm-success)' : 'var(--adm-warn)' }}>
                      {!isPushConfigured ? 'Setup Needed' : pushSubscribed ? 'On' : 'Off'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  className="adm-more-action-btn"
                  onClick={toggleTheme}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                    {darkMode ? <Sun size={18} /> : <Moon size={18} />}
                    {darkMode ? 'Light Mode' : 'Dark Mode'}
                  </span>
                </button>

                <button
                  type="button"
                  className="adm-more-action-btn danger"
                  onClick={handleSignOut}
                >
                  <LogOut size={17} />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {installModalOpen && (
        <div className="adm-modal-backdrop" onClick={() => setInstallModalOpen(false)}>
          <div className="adm-modal" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-header">
              <h3 className="adm-card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Smartphone size={18} color="var(--adm-primary)" />
                Install Chill-In Admin App
              </h3>
              <button type="button" onClick={() => setInstallModalOpen(false)} aria-label="Close"><X size={20} /></button>
            </div>
            <div className="adm-modal-body" style={{ fontSize: '0.88rem', lineHeight: 1.55 }}>
              {isIos ? (
                <ol style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <li>Open <strong>/admin</strong> in <strong>Safari</strong> on your iPhone.</li>
                  <li>Tap the <strong>Share</strong> icon at the bottom of Safari.</li>
                  <li>Select <strong>Add to Home Screen</strong>.</li>
                  <li>Tap <strong>Add</strong> — Chill-In Admin opens like a full-screen phone app.</li>
                </ol>
              ) : (
                <ol style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <li>Open <strong>/admin</strong> in <strong>Chrome</strong> on your Android phone.</li>
                  <li>Tap the <strong>⋮ (three dots)</strong> menu in the top-right corner.</li>
                  <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                  <li>Confirm <strong>Install</strong> — it adds the Chill-In Admin icon directly to your phone!</li>
                </ol>
              )}
              <p style={{ fontSize: '0.8rem', color: 'var(--adm-muted)' }}>
                This installs only the private Admin Dashboard directly to <strong>/admin</strong> without affecting the customer menu.
              </p>
            </div>
            <div className="adm-modal-footer">
              <button type="button" className="adm-btn adm-btn-primary" onClick={() => setInstallModalOpen(false)}>Got it</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
