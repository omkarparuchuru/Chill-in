import React, { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  X,
  Phone,
  ShoppingBag,
  Clock,
  Sparkles,
  Flame,
  Calendar,
  Instagram,
  Youtube,
  Facebook,
  MessageCircle,
  Truck,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Package,
  LayoutGrid,
  Tag,
  AlertTriangle,
  Star,
  WifiOff,
  RefreshCw,
  Bell,
  Receipt,
  Gift,
} from 'lucide-react';
import { BRAND_INFO } from './data/menuData';
import { usePublicMenu } from './hooks/usePublicMenu';
import { useCustomerPwa } from './hooks/useCustomerPwa';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useDebouncedValue } from './hooks/useDebouncedValue';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import MenuCard from './components/MenuCard';
import CartDrawer from './components/CartDrawer';
import FeedbackModal from './components/FeedbackModal';
import CustomerBottomNav from './components/CustomerBottomNav';

export default function App() {
  const {
    categories: liveCategories,
    frontSections: liveFrontSections,
    storeSettings,
    activeOffers,
    loading: menuLoading,
  } = usePublicMenu();
  const isOnline = useOnlineStatus();
  const {
    canPromptInstall,
    isStandalone,
    isIos,
    updateAvailable,
    promptInstall,
    applyUpdate,
  } = useCustomerPwa();
  const [activeSectionId, setActiveSectionId] = useState('front');
  const [activeRollSubCat, setActiveRollSubCat] = useState('all');
  const [pizzaSubFilter, setPizzaSubFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 400);
  const [filterPopular, setFilterPopular] = useState(false);
  const [filterWeekend, setFilterWeekend] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orderMode, setOrderMode] = useState('dine-in');
  const [qrTable, setQrTable] = useState(null);
  const [qrTableSession, setQrTableSession] = useState(null);
  const [tableReqBusy, setTableReqBusy] = useState(false);
  const [tableReqMsg, setTableReqMsg] = useState('');
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [bagPulse, setBagPulse] = useState(0);
  const [addedToast, setAddedToast] = useState(null);
  const [lastOrder, setLastOrder] = useState(() => {
    try {
      const raw = localStorage.getItem('chillin_last_order');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      // Keep quick-track shortcut for 12 hours
      if (parsed?.order_token && Date.now() - Number(parsed.placed_at || 0) < 12 * 3600 * 1000) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const syncLastOrder = () => {
      try {
        const raw = localStorage.getItem('chillin_last_order');
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed?.order_token) setLastOrder(parsed);
      } catch {
        // Ignore storage read errors
      }
    };
    window.addEventListener('chillin-order-placed', syncLastOrder);
    return () => window.removeEventListener('chillin-order-placed', syncLastOrder);
  }, []);

  // Validate QR code table token (?table=...) OR Takeaway Counter QR (?mode=takeaway)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    if (mode === 'takeaway') {
      setQrTable(null);
      setQrTableSession(null);
      setOrderMode('takeaway');
      return;
    }

    const token = params.get('table');
    if (!token || !isSupabaseConfigured || !supabase) return;

    let active = true;
    const validateTable = async () => {
      try {
        const { data, error } = await supabase.rpc('validate_table_token', {
          p_table_token: token,
        });
        if (error) {
          console.error('validate_table_token RPC error:', error.message);
          return;
        }
        const row = Array.isArray(data) ? data[0] : data;
        if (active && row?.is_active) {
          setQrTable({ ...row, table_token: token });
          setOrderMode('dine-in');
          try {
            const { data: sess } = await supabase.rpc('open_or_get_table_session', {
              p_table_token: token,
            });
            if (active && sess?.ok && sess?.session_token) {
              setQrTableSession(sess);
            }
          } catch {
            // Optional session RPC before 0008 migration is applied
          }
        }
      } catch (err) {
        console.error('validate_table_token failed:', err);
      }
    };

    validateTable();
    return () => {
      active = false;
    };
  }, []);

  const isSearchingOrFiltering =
    debouncedSearchQuery.trim().length > 0 || filterPopular || filterWeekend;
  const showFrontPage = activeSectionId === 'front' && !isSearchingOrFiltering;

  const clearFiltersOnly = () => {
    setSearchQuery('');
    setFilterPopular(false);
    setFilterWeekend(false);
  };

  const searchAllSections = () => {
    setActiveSectionId('all');
    setActiveRollSubCat('all');
    setPizzaSubFilter('all');
  };

  const openSection = (sectionId, rollSubCat = 'all') => {
    setActiveSectionId(sectionId);
    setActiveRollSubCat(rollSubCat);
    setPizzaSubFilter('all');
    setSearchQuery('');
    setFilterPopular(false);
    setFilterWeekend(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToFrontPage = () => {
    setActiveSectionId('front');
    setActiveRollSubCat('all');
    setPizzaSubFilter('all');
    setSearchQuery('');
    setFilterPopular(false);
    setFilterWeekend(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Auto-hide sticky header on scroll down to maximize menu visibility; reappear on scroll up
  useEffect(() => {
    let lastY = window.scrollY || 0;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const currentY = window.scrollY || 0;
        const delta = currentY - lastY;
        if (currentY < 90 || searchFocused || isCartOpen) {
          setHeaderHidden(false);
        } else if (delta > 12) {
          setHeaderHidden(true);
        } else if (delta < -10) {
          setHeaderHidden(false);
        }
        lastY = currentY;
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [searchFocused, isCartOpen]);

  // Auto-clear mini "Added to Bag" toast pill
  useEffect(() => {
    if (!addedToast) return undefined;
    const t = window.setTimeout(() => setAddedToast(null), 1900);
    return () => window.clearTimeout(t);
  }, [addedToast]);

  const triggerBagFeedback = (itemName) => {
    setBagPulse((p) => p + 1);
    setAddedToast({ id: Date.now(), name: itemName });
  };

  const formatTableLabel = (raw) => {
    const clean = String(raw || '').trim();
    if (!clean) return 'Table';
    return /^table\b/i.test(clean) ? clean.replace(/^table\s*/i, 'Table ') : `Table ${clean}`;
  };

  const sendTableServiceRequest = async (requestType) => {
    if (!qrTable?.table_token || !supabase) return;
    setTableReqBusy(true);
    setTableReqMsg('');
    try {
      let sessionToken = qrTableSession?.session_token || null;
      if (!sessionToken) {
        const { data: sess } = await supabase.rpc('open_or_get_table_session', {
          p_table_token: qrTable.table_token,
        });
        if (sess?.ok && sess?.session_token) {
          setQrTableSession(sess);
          sessionToken = sess.session_token;
        }
      }
      if (!sessionToken) {
        setTableReqMsg('Table request unavailable — please call our staff.');
        return;
      }
      const { data, error } = await supabase.rpc('create_table_service_request', {
        p_session_token: sessionToken,
        p_request_type: requestType,
        p_note: null,
      });
      if (error) {
        setTableReqMsg(error.message || 'Could not send request. Please call our staff.');
      } else if (data?.rate_limited) {
        setTableReqMsg('Already sent — staff will be with you shortly!');
      } else {
        setTableReqMsg(
          requestType === 'request_bill'
            ? `Bill requested for ${formatTableLabel(qrTable.table_number)}!`
            : `Waiter notified for ${formatTableLabel(qrTable.table_number)}!`
        );
      }
    } catch {
      setTableReqMsg('Could not reach server. Please call our staff.');
    } finally {
      setTableReqBusy(false);
      window.setTimeout(() => setTableReqMsg(''), 4500);
    }
  };

  const handleAddToCart = (newItem) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.configKey === newItem.configKey);
      if (existing) {
        return prev.map((i) =>
          i.configKey === newItem.configKey ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...newItem, quantity: 1 }];
    });
    triggerBagFeedback(newItem.name);
  };

  const handleUpdateQuantity = (configKey, nextQty) => {
    setCartItems((prev) => {
      const target = prev.find((i) => i.configKey === configKey);
      if (target && nextQty > target.quantity) {
        triggerBagFeedback(target.name);
      }
      if (nextQty <= 0) {
        return prev.filter((i) => i.configKey !== configKey);
      }
      return prev.map((i) =>
        i.configKey === configKey ? { ...i, quantity: nextQty } : i
      );
    });
  };

  const handleClearCart = () => setCartItems([]);

  const activeFrontSection = useMemo(
    () => liveFrontSections.find((s) => s.id === activeSectionId) || null,
    [activeSectionId, liveFrontSections]
  );

  const visibleCategories = useMemo(() => {
    const q = debouncedSearchQuery.trim().toLowerCase();

    return liveCategories.filter((cat) => {
      // When no specific section is selected (Front Page or All Menu), search/filter across all sections
      if (activeSectionId === 'front' || activeSectionId === 'all') return true;
      if (!activeFrontSection) return false;
      if (!activeFrontSection.categoryIds.includes(cat.id)) return false;
      if (activeSectionId === 'ice-cream-rolls' && activeRollSubCat !== 'all') {
        return cat.id === activeRollSubCat;
      }
      return true;
    })
      .map((cat) => {
        const items = cat.items.filter((item) => {
          if (filterPopular && !item.popular) return false;
          if (filterWeekend && !item.weekendOnly) return false;
          if (activeSectionId === 'pizza-burger' && pizzaSubFilter !== 'all') {
            if (pizzaSubFilter === 'pizza' && !item.id.startsWith('pizza-')) return false;
            if (pizzaSubFilter === 'burger' && !item.id.startsWith('burger-')) return false;
          }
          if (!q) return true;
          return (
            item.name.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            (!activeFrontSection && cat.title.toLowerCase().includes(q)) ||
            (item.localName && item.localName.toLowerCase().includes(q))
          );
        });
        return { ...cat, items };
      })
      .filter((cat) => cat.items.length > 0);
  }, [
    liveCategories,
    debouncedSearchQuery,
    filterPopular,
    filterWeekend,
    activeSectionId,
    activeFrontSection,
    activeRollSubCat,
    pizzaSubFilter,
  ]);

  const spotlightPicks = useMemo(() => {
    const targetIds = [
      'combo-oreo-gems',
      'mock-mojito-mint',
      'pizza-spl-paneer',
      'scoop-triple',
      'waffle-nutella-brownie',
      'des-sizzling-brownie',
    ];
    const picks = [];
    for (const cat of liveCategories) {
      for (const item of cat.items) {
        if (targetIds.includes(item.id)) {
          picks.push({ item, category: cat });
        }
      }
    }
    return picks;
  }, [liveCategories]);

  const totalBagCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const totalBagAmount = cartItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  const totalMenuItems = useMemo(
    () => liveCategories.reduce((sum, cat) => sum + cat.items.length, 0),
    [liveCategories]
  );

  const rollCategories = useMemo(
    () => liveCategories.filter((c) => c.group === 'Ice Cream Rolls'),
    [liveCategories]
  );

  return (
    <div id="top">
      {/* Top Announcement Strip (Store Closed / Paused always visible; promo banner on Home only for compact mobile menu!) */}
      {(storeSettings?.is_store_open === false || storeSettings?.orders_paused || showFrontPage) && (
        <div className="promo-banner">
          {storeSettings && storeSettings.is_store_open === false ? (
            <>
              <span className="promo-pill" style={{ background: '#DC2626' }}>
                <AlertTriangle size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
                STORE CLOSED
              </span>
              <span>{storeSettings.store_closed_message}</span>
            </>
          ) : storeSettings?.orders_paused ? (
            <>
              <span className="promo-pill" style={{ background: '#D97706' }}>ORDERS PAUSED</span>
              <span>You can browse our menu — online orders will resume shortly.</span>
            </>
          ) : (
            <>
              <span className="promo-pill">10% INSTANT DISCOUNT</span>
              <span>{BRAND_INFO.socialPromoText}</span>
              <span className="promo-pill" style={{ background: 'rgba(255,255,255,0.12)', color: '#FCE29C' }}>
                Prep Time: {BRAND_INFO.prepTimeStandard}
              </span>
            </>
          )}
        </div>
      )}

      {/* Offline / App Update Status Banners (strictly informational, zero admin links) */}
      {!isOnline && (
        <div className="cust-status-bar offline" role="status">
          <WifiOff size={15} />
          <span>You are offline — showing saved menu. Reconnect to place orders with live prices.</span>
        </div>
      )}
      {updateAvailable && (
        <div className="cust-status-bar update" role="status">
          <RefreshCw size={15} />
          <span>A newer version of Chill-In is available!</span>
          <button type="button" className="cust-status-btn" onClick={applyUpdate}>
            Update Now
          </button>
        </div>
      )}

      {/* Subtle Active DB Offers Bar (Home page only for compact mobile menu!) */}
      {showFrontPage && activeOffers.length > 0 && (
        <div
          style={{
            background: 'var(--bg-blush)',
            borderBottom: '1px solid var(--border-soft)',
            padding: '7px 16px',
            display: 'flex',
            justifyContent: 'center',
            gap: 12,
            flexWrap: 'wrap',
            fontSize: '0.82rem',
            color: 'var(--bg-cocoa)',
          }}
        >
          {activeOffers.slice(0, 3).map((offer) => (
            <span key={offer.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600 }}>
              <Tag size={13} color="var(--accent-berry)" />
              <span>{offer.title}</span>
              {offer.coupon_code && (
                <code style={{ background: '#fff', border: '1px solid var(--border-soft)', borderRadius: 6, padding: '1px 6px', fontSize: '0.75rem', color: 'var(--accent-berry)' }}>
                  {offer.coupon_code}
                </code>
              )}
            </span>
          ))}
        </div>
      )}

      {/* Sticky Header (auto-hides smoothly on scroll down to free screen space) */}
      <header className={`site-header ${headerHidden ? 'is-hidden' : ''}`}>
        <div className="container header-inner">
          <button type="button" className="brand-logo" onClick={goToFrontPage}>
            <img
              src="/images/logo.jpg"
              alt="Chill-In Ice Cream Rolls Logo"
              className="brand-logo-img"
            />
            <div style={{ textAlign: 'left' }}>
              <div className="brand-text-main">
                Chill-<span>In</span>
              </div>
              <div className="brand-text-sub">Ice Cream Rolls &amp; Café</div>
            </div>
          </button>

          <div className="search-wrap">
            <Search size={17} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder={
                activeFrontSection
                  ? `Search in ${activeFrontSection.title}...`
                  : 'Search Nutella, Mojito, Paneer Pizza, Scoops...'
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => {
                setSearchFocused(true);
                setHeaderHidden(false);
              }}
              onBlur={() => setSearchFocused(false)}
              aria-label="Search menu items"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="header-actions">
            <Link
              to="/rewards"
              className="phone-chip"
              style={{ textDecoration: 'none', color: 'var(--accent-berry)', fontWeight: 700 }}
              title="Chill-In Rewards & Refer"
            >
              <Gift size={15} />
              <span>Rewards</span>
            </Link>

            <a href={`tel:${BRAND_INFO.phone}`} className="phone-chip">
              <Phone size={15} />
              <span>{BRAND_INFO.phone}</span>
            </a>

            <button
              type="button"
              className="cart-btn"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open order bag"
            >
              <ShoppingBag size={17} />
              <span>Bag</span>
              <span className="cart-count-pill">
                {totalBagCount > 0 ? `${totalBagCount} • ₹${totalBagAmount}` : '0'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {qrTable && (
        <div
          style={{
            background: '#FFF7ED',
            borderBottom: '1px solid #FED7AA',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            fontSize: '0.84rem',
          }}
        >
          <strong style={{ color: '#9A3412', display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ background: '#EA580C', color: '#fff', padding: '2px 8px', borderRadius: 999, fontSize: '0.72rem' }}>
              {formatTableLabel(qrTable.table_number)}
            </span>
            <span>Dine-In</span>
            {tableReqMsg ? <span style={{ fontWeight: 600 }}>• {tableReqMsg}</span> : null}
          </strong>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              disabled={tableReqBusy}
              onClick={() => sendTableServiceRequest('call_waiter')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 11px',
                borderRadius: 999,
                background: '#FFFFFF',
                border: '1px solid #FDBA74',
                color: '#9A3412',
                fontWeight: 700,
                fontSize: '0.78rem',
              }}
            >
              <Bell size={13} /> Call Waiter
            </button>
            <button
              type="button"
              disabled={tableReqBusy}
              onClick={() => sendTableServiceRequest('request_bill')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 11px',
                borderRadius: 999,
                background: '#EA580C',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.78rem',
              }}
            >
              <Receipt size={13} /> Request Bill
            </button>
          </div>
        </div>
      )}

      {showFrontPage ? (
        <>
          {/* Hero Section */}
          <section className="hero-section">
            <div className="container hero-grid">
              <div>
                <div className="hero-eyebrow">
                  <Sparkles size={15} />
                  <span>Thailand Rolled Ice Creams • Made With Pure Milk</span>
                </div>

                <h1 className="hero-title">
                  Thailand Rolled <span className="highlight">Ice Creams</span>, Mocktails, Pizzas &amp; More
                </h1>

                <p className="hero-subtitle">
                  Explore our complete café menu by section — from Thailand Ice Cream Rolls,
                  Classic Scoops &amp; Stick Waffles to Refreshing Mocktails, Thick Shakes, Sizzling
                  Brownies &amp; Fresh Pizzas.
                </p>

                <div className="hero-cta-row">
                  <a href="#front-menu-hub" className="btn-primary">
                    <span>Browse Menu Sections</span>
                    <ArrowDown size={17} />
                  </a>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => openSection('all')}
                  >
                    <LayoutGrid size={16} />
                    <span>View Full Menu ({totalMenuItems} Items)</span>
                  </button>
                </div>

                <div className="hero-meta-strip">
                  <div className="hero-meta-item">
                    <div className="hero-meta-icon">
                      <Clock size={16} />
                    </div>
                    <div>
                      <strong>15–20 Mins</strong> (Pizza/Burger: 15–25 mins)
                    </div>
                  </div>
                  <div className="hero-meta-item">
                    <div className="hero-meta-icon">
                      <Truck size={16} />
                    </div>
                    <div>
                      On <strong>Swiggy &amp; Zomato</strong>
                    </div>
                  </div>
                  <div className="hero-meta-item">
                    <div className="hero-meta-icon">
                      <Sparkles size={16} />
                    </div>
                    <div>
                      <strong>10% Off</strong> on Social Follow
                    </div>
                  </div>
                </div>
              </div>

              <div className="hero-visual">
                <div className="hero-image-card">
                  <img
                    src="/images/hero-rolls.jpg"
                    alt="Chill-In Signature Thailand Ice Cream Rolls"
                  />
                  <div className="hero-floating-badge">
                    <div>
                      <strong>Chill-In Ice Cream Rolls</strong>
                      <span>{liveFrontSections.length} Menu Sections • {totalMenuItems} Items • 100% Veg</span>
                    </div>
                    <div className="discount-badge-tag">10% Social Off</div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Front Page Menu Directory & Quick Section Buttons */}
          <section className="front-hub-section" id="front-menu-hub">
            <div className="container">
              <div className="front-hub-header">
                <div>
                  <span className="front-hub-eyebrow">Digital Menu Directory</span>
                  <h2 className="front-hub-title">Choose a Menu Section</h2>
                  <p className="front-hub-subtitle">
                    Tap any button below to open that menu section with exact prices, sizes &amp; add-ons.
                  </p>
                </div>

                <div className="quick-toggles">
                  <button
                    type="button"
                    className="filter-pill-btn"
                    onClick={() => setFilterPopular(true)}
                  >
                    <Flame size={14} />
                    <span>Bestsellers</span>
                  </button>
                  <button
                    type="button"
                    className="filter-pill-btn"
                    onClick={() => setFilterWeekend(true)}
                  >
                    <Calendar size={14} />
                    <span>Sat &amp; Sun Specials</span>
                  </button>
                </div>
              </div>

              {/* Quick Single-Click Menu Buttons Row */}
              <div className="front-quick-buttons" role="navigation" aria-label="Menu Section Buttons">
                {liveFrontSections.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    className="front-pill-action"
                    onClick={() => openSection(sec.id)}
                  >
                    <span>{sec.title}</span>
                    <span className="front-pill-price">{sec.priceRange}</span>
                  </button>
                ))}
              </div>

              {/* Visual Illustrated Front Page Menu Grid */}
              <div className="front-sections-grid">
                {menuLoading && liveFrontSections.length === 0 ? (
                  <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '36px 16px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                    Loading live menu…
                  </div>
                ) : (
                  liveFrontSections.map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      className="front-section-card"
                      onClick={() => openSection(sec.id)}
                    >
                      <div className="front-card-media">
                        <img src={sec.image} alt={sec.title} loading="lazy" />
                        <span className="front-card-badge">{sec.isPaused ? 'Paused' : sec.badge}</span>
                        <span className="front-card-price">{sec.priceRange}</span>
                      </div>

                      <div className="front-card-body">
                        <h3>{sec.title}</h3>
                        <p>{sec.tagline}</p>
                        <div className="front-card-cta">
                          <span>Open {sec.title}</span>
                          <ArrowRight size={16} />
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>

              {/* Ice Cream Rolls Direct Sub-Menu Shortcuts */}
              <div className="rolls-shortcut-strip">
                <div className="rolls-shortcut-label">
                  <strong>Jump straight to an Ice Cream Roll type:</strong>
                </div>
                <div className="rolls-shortcut-pills">
                  {rollCategories.map((rc) => (
                    <button
                      key={rc.id}
                      type="button"
                      className="roll-sub-btn"
                      onClick={() => openSection('ice-cream-rolls', rc.id)}
                    >
                      {rc.title.replace(' Ice Cream Rolls', '')} ({rc.items.length})
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Customer Bestsellers Spotlight on Front Page */}
          <section className="spotlight-section">
            <div className="container">
              <div className="front-hub-header" style={{ marginBottom: 22 }}>
                <div>
                  <span className="front-hub-eyebrow">Most Ordered</span>
                  <h2 className="front-hub-title">Customer Favourites</h2>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setFilterPopular(true)}
                >
                  <span>View All Bestsellers</span>
                  <ArrowRight size={15} />
                </button>
              </div>

              <div className="menu-grid">
                {spotlightPicks.map(({ item, category }) => (
                  <MenuCard
                    key={item.id}
                    item={item}
                    category={category}
                    cartItems={cartItems}
                    onAddToCart={handleAddToCart}
                    onUpdateQuantity={handleUpdateQuantity}
                  />
                ))}
              </div>
            </div>
          </section>
        </>
      ) : (
        /* Dedicated Section / Search View */
        <section className="section-view-wrapper">
          <div className="section-nav-bar">
            <div className="container section-nav-inner">
              <button
                type="button"
                className="back-front-btn"
                onClick={goToFrontPage}
              >
                <ArrowLeft size={16} />
                <span>Front Page</span>
              </button>

              <div className="section-switcher-scroll">
                {liveFrontSections.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    className={`section-switch-pill ${activeSectionId === sec.id ? 'active' : ''
                      }`}
                    onClick={() => openSection(sec.id)}
                  >
                    {sec.title}
                  </button>
                ))}
                <button
                  type="button"
                  className={`section-switch-pill ${activeSectionId === 'all' ? 'active' : ''
                    }`}
                  onClick={() => openSection('all')}
                >
                  All Menu ({totalMenuItems})
                </button>
              </div>
            </div>
          </div>

          <div className="container" style={{ paddingTop: 22 }}>
            {/* Active Search / Quick Filter Header */}
            {isSearchingOrFiltering && (
              <div className="active-filter-bar">
                <div>
                  <strong>
                    {debouncedSearchQuery.trim()
                      ? activeFrontSection
                        ? `Search results for "${debouncedSearchQuery.trim()}" in ${activeFrontSection.title}`
                        : `Search results for "${debouncedSearchQuery.trim()}" across all sections`
                      : filterPopular
                        ? 'Showing Bestsellers across all sections'
                        : 'Showing Sat & Sun Weekend Specials'}
                  </strong>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {activeFrontSection && (
                    <button
                      type="button"
                      className="filter-pill-btn"
                      onClick={searchAllSections}
                    >
                      <Search size={14} />
                      <span>Search All Sections</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="filter-pill-btn active"
                    onClick={activeFrontSection ? clearFiltersOnly : goToFrontPage}
                  >
                    <X size={14} />
                    <span>
                      {activeFrontSection ? 'Clear Search' : 'Clear & Back to Front Page'}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* Sub-category filter pills inside Ice Cream Rolls */}
            {activeSectionId === 'ice-cream-rolls' && (
              <div className="subfilter-bar">
                <button
                  type="button"
                  className={`group-tab ${activeRollSubCat === 'all' ? 'active' : ''}`}
                  onClick={() => setActiveRollSubCat('all')}
                >
                  All Ice Cream Rolls
                </button>
                {rollCategories.map((rc) => (
                  <button
                    key={rc.id}
                    type="button"
                    className={`group-tab ${activeRollSubCat === rc.id ? 'active' : ''}`}
                    onClick={() => setActiveRollSubCat(rc.id)}
                  >
                    {rc.title.replace(' Ice Cream Rolls', '')} ({rc.items.length})
                  </button>
                ))}
              </div>
            )}

            {/* Sub-filter pills inside Pizzas & Burgers */}
            {activeSectionId === 'pizza-burger' && (
              <div className="subfilter-bar">
                <button
                  type="button"
                  className={`group-tab ${pizzaSubFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setPizzaSubFilter('all')}
                >
                  All Pizzas &amp; Burgers (17)
                </button>
                <button
                  type="button"
                  className={`group-tab ${pizzaSubFilter === 'pizza' ? 'active' : ''}`}
                  onClick={() => setPizzaSubFilter('pizza')}
                >
                  Pizzas (14)
                </button>
                <button
                  type="button"
                  className={`group-tab ${pizzaSubFilter === 'burger' ? 'active' : ''}`}
                  onClick={() => setPizzaSubFilter('burger')}
                >
                  Burgers (3)
                </button>
              </div>
            )}

            {/* Render Selected Category Sections */}
            <main className="menu-sections">
              {visibleCategories.length === 0 ? (
                <div className="empty-state">
                  <h3>
                    {activeFrontSection
                      ? `No matching items found in ${activeFrontSection.title}`
                      : 'No matching menu items found'}
                  </h3>
                  <p>
                    {activeFrontSection
                      ? 'Try another search term, clear your search, or search across all menu sections.'
                      : 'Try a different search term or return to the Front Page.'}
                  </p>
                  <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                    {activeFrontSection ? (
                      <>
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={clearFiltersOnly}
                        >
                          Clear Search
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={searchAllSections}
                        >
                          Search All Sections
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={goToFrontPage}
                      >
                        Back to Front Page
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                visibleCategories.map((category) => (
                  <section key={category.id} id={category.id} className="category-section">
                    <div className="category-banner">
                      <div className="category-banner-img">
                        <img src={category.image} alt={category.title} loading="lazy" />
                      </div>

                      <div>
                        <div className="category-banner-top">
                          <span className="category-badge">{category.badge}</span>
                          <span className="meta-pill">
                            <Clock size={13} />
                            <span>{category.prepTime}</span>
                          </span>
                          {category.parcelCharge > 0 && (
                            <span className="meta-pill">
                              <Package size={13} />
                              <span>
                                Parcel: ₹{category.parcelCharge}/-
                                {category.id === 'pizza-burger' ? ' (₹5 for 2 slices)' : ''}
                              </span>
                            </span>
                          )}
                        </div>

                        <h2 className="category-title">{category.title}</h2>
                        <p className="category-subtitle">{category.subtitle}</p>

                        {category.waffleOptions && (
                          <div className="waffle-options-bar">
                            <span>
                              <strong>Waffle Flavours:</strong> {category.waffleOptions.bases.join(' • ')}
                            </span>
                            {category.waffleOptions.chocolates?.length > 0 && (
                              <span>
                                <strong>Chocolate Dip (except Plain):</strong>{' '}
                                {category.waffleOptions.chocolates.join(' • ')}
                              </span>
                            )}
                            <span>
                              <strong>Extra Chocolate:</strong> ₹10/-
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="menu-grid">
                      {category.items.map((item) => (
                        <MenuCard
                          key={item.id}
                          item={item}
                          category={category}
                          cartItems={cartItems}
                          onAddToCart={handleAddToCart}
                          onUpdateQuantity={handleUpdateQuantity}
                        />
                      ))}
                    </div>
                  </section>
                ))
              )}
            </main>
          </div>
        </section>
      )}

      {/* Delivery Partners & Social Discount Footer */}
      <footer className="partners-section">
        <div className="container">
          <div className="partners-grid">
            <div className="partner-box">
              <h3>Order Online via Delivery Partners</h3>
              <p>
                Craving Chill-In at home? Find us on India&apos;s favourite food delivery platforms
                under the restaurant name <strong>Chill-in Ice Cream Rolls</strong>.
              </p>

              <div className="delivery-cards">
                {BRAND_INFO.deliveryPartners.map((partner) => (
                  <div className="delivery-card" key={partner.name}>
                    <div className="delivery-brand" style={{ color: partner.color }}>
                      {partner.name}
                    </div>
                    <div style={{ fontSize: '0.86rem', color: '#E8DCD6' }}>
                      Search: <strong>{partner.label}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="partner-box">
              <h3>Follow Us &amp; Get 10% Instant Discount</h3>
              <p>
                Follow our social media accounts to unlock a <strong>10% Instant Discount</strong> on
                your order! (Terms &amp; Conditions Apply)
              </p>

              <div className="social-grid">
                <div className="social-pill-card">
                  <Instagram size={20} color="#F472B6" />
                  <div>
                    <strong>Instagram</strong>
                    <span>Follow for 10% Off</span>
                  </div>
                </div>
                <div className="social-pill-card">
                  <Youtube size={20} color="#F87171" />
                  <div>
                    <strong>YouTube</strong>
                    <span>Chill-In Ice Cream Rolls</span>
                  </div>
                </div>
                <div className="social-pill-card">
                  <Facebook size={20} color="#60A5FA" />
                  <div>
                    <strong>Facebook</strong>
                    <span>Chill-In Ice Cream Rolls</span>
                  </div>
                </div>
                <a
                  href={`https://wa.me/91${BRAND_INFO.phone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-pill-card"
                  style={{ textDecoration: 'none' }}
                >
                  <MessageCircle size={20} color="#34D399" />
                  <div>
                    <strong>WhatsApp Business</strong>
                    <span>{BRAND_INFO.phone}</span>
                  </div>
                </a>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <div className="footer-brand-row">
              <img
                src="/images/logo.jpg"
                alt="Chill-In Ice Cream Rolls"
                className="footer-logo-img"
              />
              <span>
                © {new Date().getFullYear()} {BRAND_INFO.name} • Call / WhatsApp: {BRAND_INFO.phone}
              </span>
            </div>
            <span>
              Minimum Prep Time: {BRAND_INFO.prepTimeStandard} (Pizza &amp; Burger: {BRAND_INFO.prepTimePizzaBurger})
            </span>
            {!isStandalone && canPromptInstall && (
              <button
                type="button"
                onClick={promptInstall}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '6px 12px',
                  borderRadius: 999,
                  background: '#E63965',
                  color: '#FFFFFF',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                }}
              >
                <span>Install Chill-In App</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsFeedbackOpen(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '6px 12px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.12)',
                color: '#FCE29C',
                fontSize: '0.8rem',
                fontWeight: 600,
              }}
            >
              <Star size={13} />
              <span>Share Feedback</span>
            </button>
          </div>
          <p className="footer-image-note">
            Note: All images shown on this menu are AI-generated for representational purposes.
          </p>
        </div>
      </footer>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        orderMode={orderMode}
        setOrderMode={setOrderMode}
        onUpdateQuantity={handleUpdateQuantity}
        onClearCart={handleClearCart}
        categories={liveCategories}
        storeSettings={storeSettings}
        qrTable={qrTable}
      />

      <FeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
      />

      {addedToast && (
        <div key={addedToast.id} className="cust-added-toast" role="status" aria-live="polite">
          <Sparkles size={14} />
          <span>Added <strong>{addedToast.name}</strong></span>
        </div>
      )}

      {/* Floating Bottom-Right Bag Button (always easy to reach while scrolling!) */}
      <button
        key={`fab-${bagPulse}`}
        type="button"
        className={`cust-fab-bag ${bagPulse > 0 ? 'is-popping' : ''} ${totalBagCount === 0 ? 'is-empty' : ''}`}
        onClick={() => setIsCartOpen(true)}
        aria-label={`Open order bag (${totalBagCount} items)`}
      >
        {bagPulse > 0 && <span className="cust-fab-ripple" aria-hidden="true" />}
        <ShoppingBag size={20} />
        <span className="cust-fab-text">
          {totalBagCount > 0 ? `${totalBagCount} • ₹${totalBagAmount}` : 'Bag'}
        </span>
      </button>

      {lastOrder?.order_token && (
        <Link
          to={`/order/${lastOrder.order_token}`}
          className="cust-track-float"
        >
          <Clock size={15} color="#FCE29C" />
          <span>Track {lastOrder.order_number}</span>
        </Link>
      )}

      <CustomerBottomNav
        activeTab={activeSectionId === 'front' ? 'home' : 'menu'}
        cartCount={totalBagCount}
        storeSettings={storeSettings}
        isStoreClosed={storeSettings?.is_store_open === false || Boolean(storeSettings?.orders_paused)}
        onGoHome={() => {
          setActiveSectionId('front');
          setActiveRollSubCat('all');
          setPizzaSubFilter('all');
          setSearchQuery('');
          setFilterPopular(false);
          setFilterWeekend(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onGoMenu={() => {
          setActiveSectionId('all');
          setSearchQuery('');
          setFilterPopular(false);
          setFilterWeekend(false);
          window.requestAnimationFrame(() => {
            const el = document.querySelector('.menu-sections') || document.getElementById('front-menu-hub');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          });
        }}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenFeedback={() => setIsFeedbackOpen(true)}
        canPromptInstall={canPromptInstall}
        isStandalone={isStandalone}
        isIos={isIos}
        onPromptInstall={promptInstall}
      />
    </div>
  );
}
