import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Gift, Sparkles, Plus, Check } from 'lucide-react';

const WORLDS = [
  {
    id: 'cherry',
    name: 'Berry Velvet',
    eyebrow: '01 • SIGNATURE ICE CREAM ROLLS',
    watermark: 'BERRY',
    tagline: 'SWEET, RICH, FRESHLY ROLLED.',
    desc: 'Pure milk rolled live on our chilled stone with real berry swirls & crisp artisan toppings.',
    priceLabel: '₹120',
    sectionId: 'ice-cream-rolls',
    image: '/images/hero-rolls.jpg',
    bg: 'radial-gradient(circle at 52% 45%, #A61C3C 0%, #6E1025 58%, #470817 100%)',
    accent: '#FCE8EE',
    accentText: '#6E1025',
    chipBg: 'rgba(255, 255, 255, 0.14)',
    tags: ['PURE MILK', '100% VEG', 'FRESH ROLLS'],
    sizes: ['Regular', 'Large'],
  },
  {
    id: 'cloud',
    name: 'Cotton Cloud',
    eyebrow: '02 • BLUEBERRY & SKY ROLLS',
    watermark: 'CLOUD',
    tagline: 'LIGHT, CREAMY, CHILLED PERFECTION.',
    desc: 'Dreamy sky-blue blueberry & vanilla cream ribbons served frosty in every Chill-In cup.',
    priceLabel: '₹120',
    sectionId: 'ice-cream-rolls',
    image: '/images/intro-hero-cup.jpg',
    bg: 'radial-gradient(circle at 50% 42%, #7CCBF3 0%, #3E9AD2 62%, #246D9E 100%)',
    accent: '#FFFFFF',
    accentText: '#1E5B88',
    chipBg: 'rgba(255, 255, 255, 0.22)',
    tags: ['BLUEBERRY', 'STRAWBERRY', 'CHOCO CARAMEL'],
    sizes: ['Regular', 'Large'],
  },
  {
    id: 'cocoa',
    name: 'Cocoa Caramel',
    eyebrow: '03 • DARK CHOCOLATE & DESSERTS',
    watermark: 'COCOA',
    tagline: 'BOLD, VELVETY, INDULGENT.',
    desc: 'Rich Belgian-style chocolate rolls, sizzling brownies & warm fudge drizzle made fresh.',
    priceLabel: '₹130',
    sectionId: 'desserts',
    image: '/images/cat-chocolate-rolls.jpg',
    bg: 'radial-gradient(circle at 50% 45%, #6A3A24 0%, #3D1F13 62%, #24110A 100%)',
    accent: '#F5D27B',
    accentText: '#2A140C',
    chipBg: 'rgba(255, 255, 255, 0.13)',
    tags: ['DARK CHOCO', 'BROWNIE', 'CARAMEL'],
    sizes: ['Regular', 'Large'],
  },
  {
    id: 'mango',
    name: 'Golden Waffle',
    eyebrow: '04 • STICK WAFFLES & DIPS',
    watermark: 'WAFFLE',
    tagline: 'WARM, CRISPY, DIPPED TO ORDER.',
    desc: 'Golden baked waffles on a stick coated in your choice of Dark, Milk, or White chocolate.',
    priceLabel: '₹90',
    sectionId: 'stick-waffles',
    image: '/images/cat-stick-waffles.jpg',
    bg: 'radial-gradient(circle at 50% 45%, #F2B83B 0%, #C87E11 64%, #8E5407 100%)',
    accent: '#211827',
    accentText: '#FFF8EC',
    chipBg: 'rgba(33, 24, 39, 0.14)',
    tags: ['VANILLA', 'CHOCOLATE', '3 DIPS'],
    sizes: ['Single', 'Combo'],
  },
  {
    id: 'mint',
    name: 'Mint Splash',
    eyebrow: '05 • MOCKTAILS & COOLERS',
    watermark: 'FRESH',
    tagline: 'CRISP, FIZZY, ICE-COLD.',
    desc: 'Sparkling mojitos & fruity coolers blended fresh to refresh every visit in Tenali.',
    priceLabel: '₹80',
    sectionId: 'mocktails',
    image: '/images/cat-mocktails.jpg',
    bg: 'radial-gradient(circle at 50% 45%, #37B5A5 0%, #0E7478 62%, #08484D 100%)',
    accent: '#FFFFFF',
    accentText: '#0A5559',
    chipBg: 'rgba(255, 255, 255, 0.18)',
    tags: ['MOJITO', 'CITRUS', 'CHILLED'],
    sizes: ['Glass', 'Jumbo'],
  },
];

export default function FlavourWorldHero({ onOpenSection, onExploreMenu }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [sizeIdx, setSizeIdx] = useState(0);
  const [extras, setExtras] = useState(['Extra Drizzle']);
  const w = WORLDS[activeIdx];

  const toggleExtra = (label) => {
    setExtras((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]
    );
  };

  return (
    <section
      className="fw-hero"
      style={{
        background: w.bg,
        '--fw-accent': w.accent,
        '--fw-accent-text': w.accentText,
        '--fw-chip': w.chipBg,
      }}
    >
      {/* Giant watermark word behind centerpiece (Video 3 signature!) */}
      <div className="fw-watermark" aria-hidden="true" key={`wm-${w.id}`}>
        {w.watermark}
      </div>

      <div className="container fw-grid">
        {/* Left: Editorial Italic Serif Showcase */}
        <div className="fw-left" key={`lt-${w.id}`}>
          <div className="fw-eyebrow">{w.eyebrow}</div>
          <h1 className="fw-title">{w.name}</h1>
          <div className="fw-tagline">{w.tagline}</div>
          <p className="fw-desc">{w.desc}</p>

          <div className="fw-tags">
            {w.tags.map((t) => (
              <span key={t} className="fw-tag">{t}</span>
            ))}
          </div>

          <div className="fw-price-row">
            <span className="fw-from">FROM</span>
            <strong className="fw-price">{w.priceLabel}</strong>
          </div>

          <div className="fw-cta-row">
            <button
              type="button"
              className="fw-order-btn"
              onClick={() => onOpenSection(w.sectionId)}
            >
              <span>Order Now</span>
              <ArrowRight size={16} />
            </button>
            <Link to="/rewards" className="fw-rewards-link">
              <Gift size={15} /> Rewards Club
            </Link>
          </div>
        </div>

        {/* Center: Floating Large Real Product Showcase */}
        <div className="fw-center">
          <div className="fw-photo-halo" aria-hidden="true" />
          <div className="fw-photo-frame" key={`img-${w.id}`}>
            <img src={w.image} alt={w.name} className="fw-photo" />
          </div>
        </div>

        {/* Right: Translucent "BUILD YOURS" Panel (Desktop, Video 3 exact!) */}
        <aside className="fw-builder" aria-label="Quick customize">
          <div className="fw-builder-head">
            <span>BUILD YOURS</span>
            <Sparkles size={14} />
          </div>
          <div className="fw-builder-label">SIZE</div>
          <div className="fw-size-row">
            {w.sizes.map((s, i) => (
              <button
                key={s}
                type="button"
                className={`fw-size-btn ${i === sizeIdx ? 'active' : ''}`}
                onClick={() => setSizeIdx(i)}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="fw-builder-label">POPULAR EXTRAS</div>
          <div className="fw-extras">
            {['Extra Drizzle', 'Choco Chips', 'Nutella Swirl'].map((ex) => {
              const on = extras.includes(ex);
              return (
                <button
                  key={ex}
                  type="button"
                  className={`fw-extra-row ${on ? 'active' : ''}`}
                  onClick={() => toggleExtra(ex)}
                >
                  <span>{ex}</span>
                  {on ? <Check size={14} /> : <Plus size={14} />}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            className="fw-builder-cta"
            onClick={() => onOpenSection(w.sectionId)}
          >
            Customize in Menu &rarr;
          </button>
        </aside>
      </div>

      {/* Bottom Circular Flavour World Selector Bar (Video 3 exact!) */}
      <div className="fw-selector-wrap">
        <div className="fw-selector" role="tablist" aria-label="Switch flavour world">
          {WORLDS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIdx}
              className={`fw-orb-btn ${idx === activeIdx ? 'active' : ''}`}
              onClick={() => {
                setActiveIdx(idx);
                setSizeIdx(0);
              }}
              title={item.name}
            >
              <img src={item.image} alt={item.name} />
            </button>
          ))}
        </div>
        <button type="button" className="fw-explore-link" onClick={onExploreMenu}>
          Browse Full Menu &darr;
        </button>
      </div>
    </section>
  );
}
