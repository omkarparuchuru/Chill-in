import React, { useEffect, useState } from 'react';

/**
 * Lightweight < 900ms "closing box -> fly to Bag" overlay.
 * Triggered AFTER onAddToCart has already fired so adding to bag is never delayed.
 */
export default function AddToBagFlyer({ trigger, targetSelector = '.header-actions .cart-btn, .cust-bottom-item[aria-label*="Cart"]' }) {
  const [fly, setFly] = useState(null);

  useEffect(() => {
    if (!trigger?.id) return undefined;
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const fromX = trigger.x ?? window.innerWidth * 0.5;
    const fromY = trigger.y ?? window.innerHeight * 0.42;

    let toX = window.innerWidth - 64;
    let toY = 36;
    const candidates = Array.from(document.querySelectorAll(targetSelector));
    const visibleTarget = candidates.find((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    if (visibleTarget) {
      const r = visibleTarget.getBoundingClientRect();
      toX = r.left + r.width / 2;
      toY = r.top + r.height / 2;
    }

    setFly({
      id: trigger.id,
      image: trigger.image || null,
      fromX,
      fromY,
      dx: toX - fromX,
      dy: toY - fromY,
    });

    const timer = window.setTimeout(() => setFly(null), 820);
    return () => window.clearTimeout(timer);
  }, [trigger?.id, targetSelector]);

  if (!fly) return null;

  return (
    <div className="ab-fly-layer" aria-hidden="true">
      <div
        key={fly.id}
        className="ab-fly-box"
        style={{
          left: fly.fromX,
          top: fly.fromY,
          '--ab-dx': `${fly.dx.toFixed(1)}px`,
          '--ab-dy': `${fly.dy.toFixed(1)}px`,
        }}
      >
        <div className="ab-fly-inner">
          {fly.image && <img src={fly.image} alt="" className="ab-fly-thumb" />}
          <span className="ab-fly-lid ab-lid-l" />
          <span className="ab-fly-lid ab-lid-r" />
        </div>
      </div>
    </div>
  );
}
