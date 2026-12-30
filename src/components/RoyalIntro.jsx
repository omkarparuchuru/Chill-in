import React, { useEffect, useState } from 'react';

const SESSION_KEY = 'chillin_royal_intro_done';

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

    const t1 = window.setTimeout(() => setLeaving(true), 1650);
    const t2 = window.setTimeout(() => {
      try {
        sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // ignore storage restrictions
      }
      setVisible(false);
    }, 2250);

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
    window.setTimeout(() => setVisible(false), 320);
  };

  if (!visible) return null;

  return (
    <div
      className={`royal-intro ${leaving ? 'is-leaving' : ''}`}
      onClick={dismissNow}
      role="presentation"
      aria-label="Chill-In Tenali welcome intro"
    >
      <div className="royal-intro-glow" aria-hidden="true" />
      <div className="royal-intro-content">
        <div className="royal-crest-ring">
          <img
            src="/images/logo.jpg"
            alt="Chill-In Ice Cream Rolls"
            className="royal-intro-logo"
          />
        </div>
        <div className="royal-intro-line" aria-hidden="true" />
        <h1 className="royal-intro-title">Chill-In</h1>
        <p className="royal-intro-sub">Tenali • Artisan Rolls &amp; Desserts</p>
      </div>
    </div>
  );
}
