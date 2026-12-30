import React, { useEffect, useState } from 'react';

const SESSION_KEY = 'chillin_royal_intro_done_v5';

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

    const t1 = window.setTimeout(() => setLeaving(true), 3400);
    const t2 = window.setTimeout(() => {
      try {
        sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // ignore storage limits
      }
      setVisible(false);
    }, 4050);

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
      className={`ci-real-intro ${leaving ? 'is-leaving' : ''}`}
      role="presentation"
      aria-label="Chill-In Tenali Ice Cream Rolls"
    >
      <div className="ci-real-glow" aria-hidden="true" />

      <div className="ci-real-stack">
        <div className="ci-real-photo-wrap ci-scene-wrap">
          {/* Layer 1: Falling Strawberry Pink Roll (from straight top) */}
          <img
            src="/images/intro-hero-cup.jpg"
            alt=""
            aria-hidden="true"
            className="ci-scene-layer ci-fall-berry"
          />
          {/* Layer 2: Falling Dark Chocolate Caramel Roll (from top-left) */}
          <img
            src="/images/intro-hero-cup.jpg"
            alt=""
            aria-hidden="true"
            className="ci-scene-layer ci-fall-choco"
          />
          {/* Layer 3: Falling Sky-Blue Blueberry Roll (from top-right) */}
          <img
            src="/images/intro-hero-cup.jpg"
            alt=""
            aria-hidden="true"
            className="ci-scene-layer ci-fall-blue"
          />
          {/* Layer 4: The Empty Real Cocoa Cup (sits in front so rolls drop INSIDE) */}
          <img
            src="/images/intro-hero-cup.jpg"
            alt="Chill-In signature dark chocolate, strawberry and blueberry ice cream rolls"
            className="ci-scene-layer ci-cup-base"
          />
          {/* Layer 5: Seamless Final Full Image once all 3 rolls settle */}
          <img
            src="/images/intro-hero-cup.jpg"
            alt=""
            aria-hidden="true"
            className="ci-scene-layer ci-final-merge"
          />

          <div className="ci-real-vignette" aria-hidden="true" />
          <div className="ci-real-cup-label" aria-hidden="true">
            Chill-<span>in</span>
          </div>
        </div>

        <div className="ci-real-brand">
          <div className="ci-real-line" aria-hidden="true" />
          <div className="ci-real-tagline">TENALI &bull; THAILAND ICE CREAM ROLLS</div>
        </div>

        <button type="button" className="ci-skip" onClick={dismissNow}>
          Enter Menu &rarr;
        </button>
      </div>
    </div>
  );
}
