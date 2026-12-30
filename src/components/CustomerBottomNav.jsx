import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  UtensilsCrossed,
  ShoppingBag,
  ClipboardList,
  MoreHorizontal,
  X,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  Star,
  Smartphone,
  Download,
  ArrowRight,
  Gift,
  Share2,
  Ticket,
  Bell,
  HelpCircle,
} from 'lucide-react';
import { BRAND_INFO } from '../data/menuData';
import { formatINR, formatISTDateTime, formatOrderType } from '../lib/format';
import { getGuestOrderHistory } from '../lib/guestOrders';

export default function CustomerBottomNav({
  activeTab,
  cartCount,
  storeSettings,
  isStoreClosed,
  onGoHome,
  onGoMenu,
  onOpenCart,
  onOpenFeedback,
  canPromptInstall,
  isStandalone,
  isIos,
  onPromptInstall,
}) {
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [notifPerm, setNotifPerm] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );
  const [history, setHistory] = useState(() => getGuestOrderHistory());

  useEffect(() => {
    const sync = () => setHistory(getGuestOrderHistory());
    window.addEventListener('chillin-order-placed', sync);
    return () => window.removeEventListener('chillin-order-placed', sync);
  }, []);

  useEffect(() => {
    if (!ordersOpen && !moreOpen && !installOpen && !helpOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [ordersOpen, moreOpen, installOpen, helpOpen]);

  const handleEnableNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const res = await Notification.requestPermission();
      setNotifPerm(res);
    } catch {
      // ignore
    }
  };

  const phone = storeSettings?.whatsapp_phone || storeSettings?.phone || BRAND_INFO.phone;
  const address = storeSettings?.address || BRAND_INFO.location || 'Tenali, Andhra Pradesh';
  const hours = storeSettings?.business_hours || BRAND_INFO.hours || '11:00 AM – 11:00 PM';
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `Chill-In Ice Cream Rolls ${address}`
  )}`;

  const handleInstall = async () => {
    setMoreOpen(false);
    if (canPromptInstall) {
      await onPromptInstall();
    } else {
      setInstallOpen(true);
    }
  };

  return (
    <>
      <nav className="cust-bottom-nav" aria-label="Customer mobile navigation">
        <button
          type="button"
          className={`cust-bottom-item ${activeTab === 'home' && !ordersOpen && !moreOpen ? 'active' : ''}`}
          onClick={() => {
            setOrdersOpen(false);
            setMoreOpen(false);
            onGoHome();
          }}
        >
          <Home size={20} />
          <span>Home</span>
        </button>

        <button
          type="button"
          className={`cust-bottom-item ${activeTab === 'menu' && !ordersOpen && !moreOpen ? 'active' : ''}`}
          onClick={() => {
            setOrdersOpen(false);
            setMoreOpen(false);
            onGoMenu();
          }}
        >
          <UtensilsCrossed size={20} />
          <span>Menu</span>
        </button>

        <button
          type="button"
          className="cust-bottom-item"
          onClick={() => {
            setOrdersOpen(false);
            setMoreOpen(false);
            onOpenCart();
          }}
        >
          <ShoppingBag size={20} />
          <span>Cart</span>
          {cartCount > 0 && (
            <span className="cust-bottom-badge">{cartCount > 99 ? '99+' : cartCount}</span>
          )}
        </button>

        <button
          type="button"
          className={`cust-bottom-item ${ordersOpen ? 'active' : ''}`}
          onClick={() => {
            setHistory(getGuestOrderHistory());
            setMoreOpen(false);
            setOrdersOpen(true);
          }}
        >
          <ClipboardList size={20} />
          <span>Orders</span>
          {history.length > 0 && <span className="cust-bottom-dot" />}
        </button>

        <button
          type="button"
          className={`cust-bottom-item ${moreOpen ? 'active' : ''}`}
          onClick={() => {
            setOrdersOpen(false);
            setMoreOpen(true);
          }}
        >
          <MoreHorizontal size={20} />
          <span>More</span>
        </button>
      </nav>

      {/* My Orders Bottom Sheet (secure token-only guest references) */}
      {ordersOpen && (
        <div className="cust-sheet-backdrop" onClick={() => setOrdersOpen(false)}>
          <div className="cust-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="cust-sheet-handle" />
            <div className="cust-sheet-header">
              <div>
                <h3>My Recent Orders</h3>
                <span>Private guest tracking links stored only on this phone</span>
              </div>
              <button type="button" onClick={() => setOrdersOpen(false)} aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <div className="cust-sheet-body">
              {history.length === 0 ? (
                <div className="cust-empty-orders">
                  <ClipboardList size={34} />
                  <p>No orders placed from this device yet.</p>
                  <button
                    type="button"
                    className="cust-primary-btn"
                    onClick={() => {
                      setOrdersOpen(false);
                      onGoMenu();
                    }}
                  >
                    Browse Menu
                  </button>
                </div>
              ) : (
                <div className="cust-order-list">
                  {history.map((o) => (
                    <Link
                      key={o.order_token}
                      to={`/order/${o.order_token}`}
                      className="cust-order-card"
                      onClick={() => setOrdersOpen(false)}
                    >
                      <div>
                        <strong>{o.order_number}</strong>
                        <div className="cust-order-meta">
                          {o.order_type ? formatOrderType(o.order_type) : 'Guest Order'}
                          {o.table_number ? ` • Table ${o.table_number}` : ''}
                          {o.total_paise ? ` • ${formatINR(o.total_paise)}` : ''}
                        </div>
                        <div className="cust-order-time">{formatISTDateTime(o.placed_at)}</div>
                      </div>
                      <span className="cust-track-pill">
                        Track <ArrowRight size={14} />
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* More Sheet (ZERO admin links!) */}
      {moreOpen && (
        <div className="cust-sheet-backdrop" onClick={() => setMoreOpen(false)}>
          <div className="cust-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="cust-sheet-handle" />
            <div className="cust-sheet-header">
              <div>
                <h3>Chill-In Tenali</h3>
                <span style={{ color: isStoreClosed ? '#DC2626' : '#059669', fontWeight: 700 }}>
                  {isStoreClosed ? 'Currently Closed' : 'Open Now'} • {hours}
                </span>
              </div>
              <button type="button" onClick={() => setMoreOpen(false)} aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <div className="cust-sheet-body">
              <div className="cust-more-actions">
                {!isStandalone && (
                  <button type="button" className="cust-more-row highlight" onClick={handleInstall}>
                    <span className="cust-more-row-left">
                      <Smartphone size={18} />
                      Install Chill-In App
                    </span>
                    <Download size={16} />
                  </button>
                )}

                <Link
                  to="/rewards"
                  className="cust-more-row"
                  onClick={() => setMoreOpen(false)}
                >
                  <span className="cust-more-row-left">
                    <Gift size={18} color="#8B1E3F" />
                    Rewards Card
                  </span>
                  <ArrowRight size={15} />
                </Link>

                <Link
                  to="/rewards?tab=refer"
                  className="cust-more-row"
                  onClick={() => setMoreOpen(false)}
                >
                  <span className="cust-more-row-left">
                    <Share2 size={18} color="#0284C7" />
                    Refer &amp; Earn
                  </span>
                  <ArrowRight size={15} />
                </Link>

                <Link
                  to="/rewards?tab=coupons"
                  className="cust-more-row"
                  onClick={() => setMoreOpen(false)}
                >
                  <span className="cust-more-row-left">
                    <Ticket size={18} color="#D97706" />
                    My Coupons
                  </span>
                  <ArrowRight size={15} />
                </Link>

                <button
                  type="button"
                  className="cust-more-row"
                  onClick={handleEnableNotifications}
                >
                  <span className="cust-more-row-left">
                    <Bell size={18} color={notifPerm === 'granted' ? '#059669' : '#6B7280'} />
                    Notifications ({notifPerm === 'granted' ? 'On' : notifPerm === 'denied' ? 'Blocked' : 'Tap to enable'})
                  </span>
                </button>

                <button
                  type="button"
                  className="cust-more-row"
                  onClick={() => {
                    setMoreOpen(false);
                    setHelpOpen(true);
                  }}
                >
                  <span className="cust-more-row-left">
                    <HelpCircle size={18} color="#7C3AED" />
                    How It Works
                  </span>
                  <ArrowRight size={15} />
                </button>

                <button
                  type="button"
                  className="cust-more-row"
                  onClick={() => {
                    setMoreOpen(false);
                    onOpenFeedback();
                  }}
                >
                  <span className="cust-more-row-left">
                    <Star size={18} />
                    Share Feedback &amp; Rating
                  </span>
                </button>

                <a
                  href={`https://wa.me/91${phone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cust-more-row"
                >
                  <span className="cust-more-row-left">
                    <MessageCircle size={18} color="#16A34A" />
                    WhatsApp Us ({phone})
                  </span>
                </a>

                <a href={`tel:${phone}`} className="cust-more-row">
                  <span className="cust-more-row-left">
                    <Phone size={18} />
                    Call Store ({phone})
                  </span>
                </a>

                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cust-more-row"
                >
                  <span className="cust-more-row-left">
                    <MapPin size={18} />
                    {address}
                  </span>
                </a>

                <div className="cust-more-row static">
                  <span className="cust-more-row-left">
                    <Clock size={18} />
                    Hours: {hours}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* How It Works Customer Guide */}
      {helpOpen && (
        <div className="cust-sheet-backdrop" onClick={() => setHelpOpen(false)}>
          <div className="cust-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="cust-sheet-handle" />
            <div className="cust-sheet-header">
              <div>
                <h3>How It Works</h3>
                <span>Quick guide to ordering, QR tables &amp; rewards</span>
              </div>
              <button type="button" onClick={() => setHelpOpen(false)} aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <div className="cust-sheet-body" style={{ fontSize: '0.86rem', lineHeight: 1.55, display: 'grid', gap: 10 }}>
              <div><strong>1. Place an Order:</strong> Browse the menu, customize items, tap Bag, enter your name &amp; 10-digit WhatsApp number, and place your order — no login required!</div>
              <div><strong>2. Table QR Ordering:</strong> Scan the QR on your table to auto-select Dine-In and tag your table number. Your order goes straight to the kitchen.</div>
              <div><strong>3. Takeaway Ordering:</strong> Scan the Takeaway Counter QR (or choose Takeaway in Bag). Parcel charges apply where configured.</div>
              <div><strong>4. Call Waiter / Request Bill:</strong> When seated at a QR table, tap Call Waiter or Request Bill in the top bar anytime.</div>
              <div><strong>5. Rewards Card &amp; Stamps:</strong> Open Rewards Card in More to create an optional digital stamp card. Stamps are awarded by staff only after a qualifying order is paid and completed.</div>
              <div><strong>6. Refer &amp; Earn:</strong> Share your unique referral link from Refer &amp; Earn. Rewards are unlocked only when active and approved by the store owner.</div>
              <div><strong>7. My Coupons:</strong> View your earned rewards and available coupons inside Rewards Card &amp; My Coupons.</div>
              <div><strong>8. Order Ready Notifications:</strong> Tap Notifications above (or on your live order tracking page) to get alerted the moment your order is ready.</div>
              <button
                type="button"
                className="cust-primary-btn"
                style={{ marginTop: 8, width: '100%' }}
                onClick={() => setHelpOpen(false)}
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Install App Guide Modal (Android & iPhone) */}
      {installOpen && (
        <div className="cust-sheet-backdrop" onClick={() => setInstallOpen(false)}>
          <div className="cust-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="cust-sheet-handle" />
            <div className="cust-sheet-header">
              <div>
                <h3>Install Chill-In App</h3>
                <span>Faster menu browsing &amp; live order tracking</span>
              </div>
              <button type="button" onClick={() => setInstallOpen(false)} aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <div className="cust-sheet-body" style={{ fontSize: '0.9rem', lineHeight: 1.55 }}>
              {isIos ? (
                <ol className="cust-install-steps">
                  <li>Open this page in <strong>Safari</strong> on your iPhone.</li>
                  <li>Tap the <strong>Share</strong> button at the bottom.</li>
                  <li>Tap <strong>Add to Home Screen</strong>.</li>
                  <li>Tap <strong>Add</strong> — Chill-In appears right on your home screen!</li>
                </ol>
              ) : (
                <ol className="cust-install-steps">
                  <li>Open this page in <strong>Chrome</strong> on your Android phone.</li>
                  <li>Tap the <strong>⋮ (three dots)</strong> menu in the top-right corner.</li>
                  <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                  <li>Confirm <strong>Install</strong> to launch Chill-In like a native app!</li>
                </ol>
              )}
              <button
                type="button"
                className="cust-primary-btn"
                style={{ marginTop: 14, width: '100%' }}
                onClick={() => setInstallOpen(false)}
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
