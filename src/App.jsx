import React, { useMemo, useState } from 'react';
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
} from 'lucide-react';
import {
  BRAND_INFO,
  MENU_CATEGORIES,
  FRONT_PAGE_SECTIONS,
} from './data/menuData';
import MenuCard from './components/MenuCard';
import CartDrawer from './components/CartDrawer';

export default function App() {
  const [activeSectionId, setActiveSectionId] = useState('front');
  const [activeRollSubCat, setActiveRollSubCat] = useState('all');
  const [pizzaSubFilter, setPizzaSubFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPopular, setFilterPopular] = useState(false);
  const [filterWeekend, setFilterWeekend] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orderMode, setOrderMode] = useState('dine-in');

  const isSearchingOrFiltering =
    searchQuery.trim().length > 0 || filterPopular || filterWeekend;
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
  };

  const handleUpdateQuantity = (configKey, nextQty) => {
    setCartItems((prev) => {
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
    () => FRONT_PAGE_SECTIONS.find((s) => s.id === activeSectionId) || null,
    [activeSectionId]
  );

  const visibleCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return MENU_CATEGORIES.filter((cat) => {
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
    searchQuery,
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
    for (const cat of MENU_CATEGORIES) {
      for (const item of cat.items) {
        if (targetIds.includes(item.id)) {
          picks.push({ item, category: cat });
        }
      }
    }
    return picks;
  }, []);

  const totalBagCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const totalBagAmount = cartItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  const totalMenuItems = useMemo(
    () => MENU_CATEGORIES.reduce((sum, cat) => sum + cat.items.length, 0),
    []
  );

  const rollCategories = useMemo(
    () => MENU_CATEGORIES.filter((c) => c.group === 'Ice Cream Rolls'),
    []
  );

  return (
    <div id="top">
      {/* Top Announcement Strip */}
      <div className="promo-banner">
        <span className="promo-pill">10% INSTANT DISCOUNT</span>
        <span>{BRAND_INFO.socialPromoText}</span>
        <span className="promo-pill" style={{ background: 'rgba(255,255,255,0.12)', color: '#FCE29C' }}>
          Prep Time: {BRAND_INFO.prepTimeStandard}
        </span>
      </div>

      {/* Sticky Header */}
      <header className="site-header">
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
                      <span>{FRONT_PAGE_SECTIONS.length} Menu Sections • {totalMenuItems} Items • 100% Veg</span>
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
                {FRONT_PAGE_SECTIONS.map((sec) => (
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
                {FRONT_PAGE_SECTIONS.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    className="front-section-card"
                    onClick={() => openSection(sec.id)}
                  >
                    <div className="front-card-media">
                      <img src={sec.image} alt={sec.title} loading="lazy" />
                      <span className="front-card-badge">{sec.badge}</span>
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
                ))}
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
                {FRONT_PAGE_SECTIONS.map((sec) => (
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
                    {searchQuery.trim()
                      ? activeFrontSection
                        ? `Search results for "${searchQuery.trim()}" in ${activeFrontSection.title}`
                        : `Search results for "${searchQuery.trim()}" across all sections`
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
      />
    </div>
  );
}
