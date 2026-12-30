import React, { useEffect, useState } from 'react';

const SESSION_KEY = 'chillin_royal_intro_done_v2';

export default function RoyalIntro() {
  const [visible, setVisible] = useState(() => {
    try {
      return !sessionStorage.getItem(SESSION_KEY);
    } catch {
      return true;
    }
  });
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!visible) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const t1 = window.setTimeout(() => setLeaving(true), 2900);
    const t2 = window.setTimeout(() => {
      try {
        sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // ignore storage limits
      }
      setVisible(false);
    }, 3550);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [visible]);

  const dismissNow = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore
    }
    setLeaving(true);
    window.setTimeout(() => setVisible(false), 380);
  };

  if (!visible) return null;

  return (
    <div
      className={`royal-intro ${leaving ? 'is-leaving' : ''}`}
      role="presentation"
      aria-label="Chill-In Tenali Ice Cream Rolls cinematic intro"
    >
      {/* Floating Cold Frost Mist & Gold Dust */}
      <div className="ri-frost-orb ri-orb-1" aria-hidden="true" />
      <div className="ri-frost-orb ri-orb-2" aria-hidden="true" />
      <div className="ri-sparkles" aria-hidden="true">
        {Array.from({ length: 14 }).map((_, i) => (
          <span key={i} className={`ri-spark ri-s-${i}`} />
        ))}
      </div>

      <div className="royal-intro-content">
        {/* Animated Thai Ice Cream Roll on Cold Pan */}
        <div className="ri-stage" aria-hidden="true">
          <div className="ri-cold-pan">
            <div className="ri-frost-sheen" />
            <div className="ri-cream-ribbon" />
            <div className="ri-roll ri-roll-1">
              <div className="ri-swirl" />
            </div>
            <div className="ri-roll ri-roll-2">
              <div className="ri-swirl" />
            </div>
            <div className="ri-roll ri-roll-3">
              <div className="ri-swirl" />
            </div>
            <div className="ri-spatula">
              <div className="ri-spatula-blade" />
              <div className="ri-spatula-handle" />
            </div>
          </div>
          <div className="ri-mist-cloud" />
        </div>

        {/* Gold Crest Logo & Shimmering Title */}
        <div className="ri-brand-reveal">
          <div className="royal-crest-ring ri-crest-sm">
            <img
              src="/images/logo.jpg"
              alt="Chill-In Ice Cream Rolls"
              className="royal-intro-logo ri-logo-sm"
            />
          </div>
          <h1 className="royal-intro-title ri-title-shimmer">Chill-In</h1>
          <div className="royal-intro-line" aria-hidden="true" />
          <p className="royal-intro-sub">
            Thailand Rolled Ice Creams &bull; Tenali
          </p>
        </div>

        <button type="button" className="ri-skip-btn" onClick={dismissNow}>
          Enter Menu &rarr;
        </button>
      </div>
    </div>
  );
}
