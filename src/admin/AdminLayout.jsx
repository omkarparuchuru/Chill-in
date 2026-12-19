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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { formatISTDateTime, playNotificationChime } from '../lib/format';
import { useToast } from '../context/ToastContext';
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
    label: 'Store & Team',
    items: [
      { to: '/admin/tables', label: 'Tables & QR', icon: QrCode, perm: 'tables' },
      { to: '/admin/feedback', label: 'Feedback', icon: MessageSquareHeart, perm: 'feedback' },
      { to: '/admin/staff', label: 'Staff & Audit', icon: Users, perm: 'staff' },
      { to: '/admin/settings', label: 'Store Settings', icon: Settings, perm: 'settings' },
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
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifWrapRef = useRef(null);

  useEffect(() => {
    setNotifOpen(false);
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [sidebarOpen]);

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
    const channel = supabase
      .channel(`admin-notifications-${profile.id}`)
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
          showToast(`${row.title}: ${row.message}`, row.type === 'out_of_stock' ? 'error' : 'info');
          if (soundEnabled) playNotificationChime();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile, role, soundEnabled, showToast]);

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

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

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
          <Outlet />
        </main>
      </div>
    </div>
  );
}
