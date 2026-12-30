import React, { useEffect, useState } from 'react';

const SESSION_KEY = 'chillin_royal_intro_done_v3';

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

    const t1 = window.setTimeout(() => setLeaving(true), 3200);
    const t2 = window.setTimeout(() => {
      try {
        sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // ignore storage limits
      }
      setVisible(false);
    }, 3850);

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
      className={`ci-intro ${leaving ? 'is-leaving' : ''}`}
      role="presentation"
      aria-label="Chill-In Tenali welcome animation"
    >
      <div className="ci-aura" aria-hidden="true" />

      {/* Top Logo Crest */}
      <div className="ci-top-brand">
        <div className="ci-logo-ring">
          <img src="/images/logo.jpg" alt="Chill-In Logo" className="ci-logo-img" />
        </div>
        <div className="ci-brand-word">Chill-In</div>
        <div className="ci-brand-sub">TENALI &bull; ICE CREAM ROLLS</div>
      </div>

      {/* Cup Stage: Empty Chill-In Cup + 5 Ice Cream Rolls Flying In From Different Sides */}
      <div className="ci-cup-stage" aria-hidden="true">
        {/* 5 Rolled Ice Creams settling inside the cup */}
        <div className="ci-roll ci-r1" />
        <div className="ci-roll ci-r2" />
        <div className="ci-roll ci-r3" />
        <div className="ci-roll ci-r4" />
        <div className="ci-roll ci-r5" />

        {/* Subtle golden sparkle pop when all rolls land */}
        <div className="ci-pop-ring" />
        <div className="ci-cherry" />

        {/* Cup Back Rim (sits behind rolls for real 3D depth) */}
        <div className="ci-cup-back" />

        {/* Cup Front Body (sits in front of rolls so they nest INSIDE!) */}
        <div className="ci-cup-front">
          <div className="ci-cup-rim" />
          <div className="ci-cup-band">
            <img src="/images/logo.jpg" alt="" className="ci-cup-mini-logo" />
            <span>Chill-In</span>
          </div>
          <div className="ci-cup-shine" />
        </div>
        <div className="ci-cup-shadow" />
      </div>

      <button type="button" className="ci-skip" onClick={dismissNow}>
        Enter Menu &rarr;
      </button>
    </div>
  );
}
