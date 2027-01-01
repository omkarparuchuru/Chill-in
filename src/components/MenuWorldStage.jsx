import React, { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal, ArrowRight, Clock, Package, Sparkles, Award, Leaf } from 'lucide-react';

// Dynamic flavour colour world derived from actual item/category name & id
export function pickWorldTheme(item = {}, category = {}) {
  const hay = `${category.id || ''} ${category.title || ''} ${item.name || ''} ${item.id || ''}`.toLowerCase();
  if (hay.includes('badam')) {
    return { bg: 'radial-gradient(circle at 50% 42%, #E2A93B 0%, #A96F12 62%, #6E4508 100%)', accent: '#FFF8E1', ink: '#6E4508', wm: 'BADAM' };
  }
  if (hay.includes('mocktail') || hay.includes('mojito') || hay.includes('mint') || hay.includes('blue')) {
    return { bg: 'radial-gradient(circle at 50% 42%, #39B4A6 0%, #0E7078 62%, #08444A 100%)', accent: '#FFFFFF', ink: '#0A5258', wm: hay.includes('mojito') ? 'MOJITO' : 'CHILL' };
  }
  if (hay.includes('strawberry') || hay.includes('berry') || hay.includes('rose') || hay.includes('cherry')) {
    return { bg: 'radial-gradient(circle at 50% 42%, #C92952 0%, #7C122D 62%, #4B0919 100%)', accent: '#FCE8EE', ink: '#7C122D', wm: 'BERRY' };
  }
  if (hay.includes('pizza') || hay.includes('burger') || hay.includes('fries') || hay.includes('snack')) {
    return { bg: 'radial-gradient(circle at 50% 42%, #DC5524 0%, #9E300F 62%, #5F1A06 100%)', accent: '#FFF2E8', ink: '#8F290C', wm: hay.includes('burger') ? 'BURGER' : hay.includes('fries') ? 'CRISPY' : 'PIZZA' };
  }
  if (hay.includes('waffle') || hay.includes('mini') || hay.includes('conical')) {
    return { bg: 'radial-gradient(circle at 50% 42%, #F0B437 0%, #B87410 62%, #7A4806 100%)', accent: '#211827', ink: '#FFF8EC', wm: hay.includes('conical') ? 'CONICAL' : hay.includes('mini') ? 'MINI' : 'WAFFLE' };
  }
  if (hay.includes('cookie')) {
    return { bg: 'radial-gradient(circle at 50% 42%, #B5753C 0%, #7A4519 62%, #49260B 100%)', accent: '#FFF5E8', ink: '#6A3A13', wm: 'COOKIE' };
  }
  if (hay.includes('shake')) {
    return { bg: 'radial-gradient(circle at 50% 42%, #7C4FB8 0%, #4A2878 62%, #2B154A 100%)', accent: '#F3EEFC', ink: '#4A2878', wm: 'SHAKE' };
  }
  if (hay.includes('mango')) {
    return { bg: 'radial-gradient(circle at 50% 42%, #F5BC38 0%, #C7820E 62%, #855206 100%)', accent: '#211827', ink: '#FFF8EC', wm: 'MANGO' };
  }
  if (hay.includes('chocolate') || hay.includes('choco') || hay.includes('nutella') || hay.includes('oreo') || hay.includes('brownie') || hay.includes('dessert')) {
    return { bg: 'radial-gradient(circle at 50% 42%, #6D3D26 0%, #3E2013 62%, #24110A 100%)', accent: '#F6D889', ink: '#2A140C', wm: hay.includes('brownie') ? 'BROWNIE' : 'COCOA' };
  }
  if (hay.includes('pista') || hay.includes('dry')) {
    return { bg: 'radial-gradient(circle at 50% 42%, #4E8A64 0%, #2C5E3F 62%, #1A3A27 100%)', accent: '#EDF7F1', ink: '#245235', wm: 'ROYAL' };
  }
  return { bg: 'radial-gradient(circle at 50% 42%, #A61C3C 0%, #6E1025 62%, #470817 100%)', accent: '#FCE8EE', ink: '#6E1025', wm: 'ROLLS' };
}

export default function MenuWorldStage({ categories, onCustomizeItem }) {
  const flatItems = useMemo(() => {
    const out = [];
    for (const cat of categories || []) {
      for (const item of cat.items || []) {
        if (item.isAvailable !== false) {
          out.push({ item, category: cat });
        }
      }
    }
    return out;
  }, [categories]);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 40 });

  useEffect(() => {
    setSelectedIdx(0);
  }, [categories?.[0]?.id]);

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 16,
      ry: (x - 0.5) * 18,
      gx: x * 100,
      gy: y * 100,
    });
  };
  const resetTilt = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 40 });

  if (flatItems.length === 0) return null;

  const safeIdx = Math.min(selectedIdx, flatItems.length - 1);
  const { item, category } = flatItems[safeIdx];
  const theme = pickWorldTheme(item, category);
  const variants = (item.variants || []).filter((v) => v.isAvailable !== false);
  const displayPrice = variants[0]?.price;
  const addOnCount = (item.addOns || []).filter((a) => a.isAvailable !== false).length;
  const parcelCharge = typeof item.parcelCharge === 'number' ? item.parcelCharge : (category.parcelCharge || 0);

  return (
    <section
      className="mw-stage"
      style={{
        background: theme.bg,
        '--mw-accent': theme.accent,
        '--mw-ink': theme.ink,
      }}
      aria-label={`${category.title} interactive showcase`}
    >
      <div className="mw-watermark" key={`wm-${item.id}`} aria-hidden="true">
        {theme.wm}
      </div>

      <div className="mw-inner">
        {/* Left: Item Copy, Price & Single Clear Action */}
        <div className="mw-copy" key={`cp-${item.id}`}>
          <div className="mw-eyebrow">
            {String(safeIdx + 1).padStart(2, '0')} / {String(flatItems.length).padStart(2, '0')} &bull; {category.title.toUpperCase()}
          </div>
          <h2 className="mw-title">{item.name}</h2>
          {item.description && <p className="mw-desc">{item.description}</p>}
          <div className="mw-price-row">
            <span className="mw-from">FROM</span>
            <strong className="mw-price">
              {typeof displayPrice === 'number' ? `₹${displayPrice}/-` : 'In-Store'}
            </strong>
          </div>
          <button
            type="button"
            className="mw-cta"
            onClick={() => onCustomizeItem({ item, category })}
          >
            <SlidersHorizontal size={15} />
            <span>Customize &amp; Order</span>
            <ArrowRight size={15} />
          </button>
        </div>

        {/* Center: Floating 3D Cinematic Glass Product Showcase */}
        <div
          className="mw-visual cine-stage-3d"
          onMouseMove={handleMove}
          onMouseLeave={resetTilt}
        >
          <div className="mw-halo" aria-hidden="true" />
          <span className="cine-float-orb o1" aria-hidden="true" />
          <span className="cine-float-orb o2" aria-hidden="true" />
          <span className="cine-float-orb o3" aria-hidden="true" />
          <span className="cine-float-orb o4" aria-hidden="true" />
          <div
            className="mw-photo-card cine-card-3d"
            key={`ph-${item.id}`}
            style={{
              '--rx': `${tilt.rx.toFixed(2)}deg`,
              '--ry': `${tilt.ry.toFixed(2)}deg`,
              '--gx': `${tilt.gx.toFixed(1)}%`,
              '--gy': `${tilt.gy.toFixed(1)}%`,
            }}
          >
            <img src={item.image || category.image || '/images/logo.jpg'} alt={item.name} />
            <div className="cine-glare" aria-hidden="true" />
            <div className="cine-glass-rim" aria-hidden="true" />
          </div>
          <div className="cine-shadow" aria-hidden="true" />
        </div>

        {/* Right: Clean At-a-Glance Highlights Card (no duplicate buttons or controls!) */}
        <aside className="mw-panel" aria-label="Dish details">
          <div className="mw-panel-head">
            <span>AT A GLANCE</span>
            <Sparkles size={14} />
          </div>

          <div className="mw-badge-row">
            <span className="mw-info-chip"><Leaf size={12} /> 100% Veg</span>
            {item.popular && <span className="mw-info-chip gold">Bestseller</span>}
            {item.weekendOnly && <span className="mw-info-chip">Weekend Special</span>}
          </div>

          <div className="mw-fact-list">
            {category.prepTime && (
              <div className="mw-fact-row">
                <span><Clock size={13} /> Prep Time</span>
                <strong>{category.prepTime}</strong>
              </div>
            )}
            <div className="mw-fact-row">
              <span><Package size={13} /> Parcel</span>
              <strong>{parcelCharge > 0 ? `+₹${parcelCharge} Takeaway` : 'No Extra Charge'}</strong>
            </div>
            {(variants.length > 1 || addOnCount > 0) && (
              <div className="mw-fact-row">
                <span><SlidersHorizontal size={13} /> Available</span>
                <strong>
                  {[
                    variants.length > 1 ? `${variants.length} sizes` : null,
                    addOnCount > 0 ? `${addOnCount} add-ons` : null,
                  ].filter(Boolean).join(' • ')}
                </strong>
              </div>
            )}
          </div>

          <div className="mw-reward-hint">
            <Award size={15} />
            <span>Earn a loyalty stamp on paid orders worth <strong>₹500+</strong></span>
          </div>
        </aside>
      </div>

      {/* Bottom Circular Item Switcher — clicking switches entire colour world & item! */}
      {flatItems.length > 1 && (
        <div className="mw-switcher-wrap">
          <div className="mw-switcher" role="tablist" aria-label="Switch featured menu item">
            {flatItems.map((entry, idx) => (
              <button
                key={entry.item.id}
                type="button"
                role="tab"
                aria-selected={idx === safeIdx}
                className={`mw-orb ${idx === safeIdx ? 'active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
                title={entry.item.name}
              >
                <img
                  src={entry.item.image || entry.category.image || '/images/logo.jpg'}
                  alt={entry.item.name}
                />
              </button>
            ))}
          </div>
          <span className="mw-hint">Tap any circle to switch flavour world</span>
        </div>
      )}
    </section>
  );
}
