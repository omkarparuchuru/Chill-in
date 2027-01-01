import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Gift, Sparkles, Leaf, Award } from 'lucide-react';
import { pickWorldTheme } from './MenuWorldStage';

export default function FlavourWorldHero({ sections = [], onOpenSection }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 40 });
  const safeSections = Array.isArray(sections) ? sections : [];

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

  useEffect(() => {
    if (safeSections.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % safeSections.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [safeSections.length]);

  useEffect(() => {
    if (activeIdx >= safeSections.length) setActiveIdx(0);
  }, [activeIdx, safeSections.length]);

  if (safeSections.length === 0) return null;

  const sec = safeSections[activeIdx] || safeSections[0];
  const theme = pickWorldTheme({ name: sec.title }, { id: sec.id, title: sec.title });

  return (
    <section
      className="fw-hero"
      style={{
        background: theme.bg,
        '--fw-accent': theme.accent,
        '--fw-accent-text': theme.ink,
      }}
    >
      <div className="fw-watermark" aria-hidden="true" key={`wm-${sec.id}`}>
        {theme.wm}
      </div>

      <div className="fw-inner-full">
        <div className="fw-grid fw-grid-centered">
          {/* Left: Actual Menu Section Heading */}
          <div className="fw-left" key={`lt-${sec.id}`}>
            <div className="fw-eyebrow">
              {String(activeIdx + 1).padStart(2, '0')} / {String(safeSections.length).padStart(2, '0')} &bull; CHILL-IN MENU
            </div>
            <h1 className="fw-title">{sec.title}</h1>
            {sec.tagline && <p className="fw-desc">{sec.tagline}</p>}

            <div className="fw-cta-row">
              <button
                type="button"
                className="fw-order-btn"
                onClick={() => onOpenSection(sec.id)}
              >
                <span>Open {sec.title}</span>
                <ArrowRight size={16} />
              </button>
              <Link to="/rewards" className="fw-rewards-link">
                <Gift size={15} /> Rewards Club
              </Link>
            </div>
          </div>

          {/* Center: Exact Middle 3D Floating Cinematic Image above Circular Menu */}
          <div
            className="fw-center cine-stage-3d"
            onMouseMove={handleMove}
            onMouseLeave={resetTilt}
          >
            <div className="fw-photo-halo" aria-hidden="true" />
            <span className="cine-float-orb o1" aria-hidden="true" />
            <span className="cine-float-orb o2" aria-hidden="true" />
            <span className="cine-float-orb o3" aria-hidden="true" />
            <span className="cine-float-orb o4" aria-hidden="true" />
            <div
              className="fw-photo-frame cine-card-3d"
              key={`img-${sec.id}`}
              style={{
                '--rx': `${tilt.rx.toFixed(2)}deg`,
                '--ry': `${tilt.ry.toFixed(2)}deg`,
                '--gx': `${tilt.gx.toFixed(1)}%`,
                '--gy': `${tilt.gy.toFixed(1)}%`,
              }}
            >
              <img src={sec.image} alt={sec.title} className="fw-photo" />
              <div className="cine-glare" aria-hidden="true" />
              <div className="cine-glass-rim" aria-hidden="true" />
            </div>
            <div className="cine-shadow" aria-hidden="true" />
          </div>

          {/* Right: Clean Highlights Balance Card (no duplicate CTA!) */}
          <aside className="mw-panel fw-side-panel" aria-label="Section highlights">
            <div className="mw-panel-head">
              <span>{sec.badge || 'CHILL-IN SPECIAL'}</span>
              <Sparkles size={14} />
            </div>
            {sec.priceRange && (
              <div className="fw-side-price">
                <span>PRICE RANGE</span>
                <strong>{sec.priceRange}</strong>
              </div>
            )}
            <div className="mw-badge-row">
              <span className="mw-info-chip"><Leaf size={12} /> 100% Veg</span>
              <span className="mw-info-chip">Made Fresh</span>
            </div>
            <div className="mw-reward-hint">
              <Award size={15} />
              <span>Earn a loyalty stamp on paid orders worth <strong>₹500+</strong></span>
            </div>
          </aside>
        </div>

        {/* Clean Circular Menu Section Switcher — centered directly beneath middle image */}
        <div className="fw-selector-wrap">
          <div className="fw-selector" role="tablist" aria-label="Menu headings">
            {safeSections.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIdx}
                className={`fw-orb-btn ${idx === activeIdx ? 'active' : ''}`}
                onClick={() => setActiveIdx(idx)}
                title={item.title}
              >
                <img src={item.image} alt={item.title} />
              </button>
            ))}
          </div>
          <span className="mw-hint">{sec.title} &bull; Tap any circle to switch menu</span>
        </div>
      </div>
    </section>
  );
}
