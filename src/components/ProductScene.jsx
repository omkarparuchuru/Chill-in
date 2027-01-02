import React, { useEffect, useState } from 'react';

/**
 * Missing-asset-safe image: renders nothing if the WebP/PNG file isn't present yet.
 */
function SafeLayerImg({ src, alt = '', className = '' }) {
  const [ok, setOk] = useState(Boolean(src));
  useEffect(() => {
    setOk(Boolean(src));
  }, [src]);
  if (!ok || !src) return null;
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={() => setOk(false)}
    />
  );
}

// Pure minimal SVG rising fizz bubbles for Mocktails (no emojis, pure geometry)
const BUBBLES = [
  { cx: 18, cy: 84, r: 4, dur: 3.4, delay: 0.0 },
  { cx: 30, cy: 90, r: 2.8, dur: 4.1, delay: 0.7 },
  { cx: 46, cy: 88, r: 3.5, dur: 3.7, delay: 1.2 },
  { cx: 64, cy: 86, r: 2.5, dur: 4.3, delay: 0.4 },
  { cx: 78, cy: 92, r: 4.2, dur: 3.9, delay: 1.5 },
  { cx: 86, cy: 80, r: 3.0, dur: 3.2, delay: 0.9 },
];

/**
 * 8-Layer Reusable ProductScene Architecture
 * Layer 1: Dynamic flavour-specific background gradient (crossfades smoothly)
 * Layer 2: Soft environmental glow spotlight
 * Layer 3: Oversized heavy condensed Anton typography (slides on flavour change)
 * Layer 4: Floating background ingredients (only real PNG/WebP files)
 * Layer 5: Crisp main product image (drops in cleanly; zero will-change/translateZ/upscaling)
 * Layer 6: Optional liquid splash / fizz SVG bubbles effect
 * Layer 7: Foreground floating ingredients + flying selected add-on badges
 * Layer 8: Product story, controls & bottom navigation (passed via render prop)
 */
export default function ProductScene({
  sceneConfig,
  heroImage,
  heroAlt,
  isCutout,
  smartHeroMax,
  sizeScale = 1,
  activeAddOns = [],
  itemKey,
  onTouchStart,
  onTouchEnd,
  children,
}) {
  const { theme, effect, effectSrc, showBubbles, animPreset, ingredients } = sceneConfig;
  const realIngs = (ingredients || []).filter((ing) => Boolean(ing.imageSrc));
  const bgIngs = realIngs.filter((ing) => ing.layer === 'bg');
  const fgIngs = realIngs.filter((ing) => ing.layer === 'fg');

  return (
    <section
      className={`ms-stage ps-scene ps-preset-${animPreset || 'default'}`}
      style={{
        background: theme.bg,
        color: theme.text,
        '--ms-accent': theme.accent,
        '--ms-ink': theme.ink,
        '--ms-muted': theme.muted,
        '--ms-orb': theme.orbColor,
        '--ms-wm': theme.wmColor,
        '--ps-effect': effect?.color || 'rgba(255,255,255,0.2)',
      }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      aria-label={`${heroAlt} showcase`}
    >
      {/* Layer 2: Environmental Glow */}
      <div className="ps-env-glow" aria-hidden="true" />

      {/* Layer 3: Oversized Flavour Typography (slides on flavour switch) */}
      <div className="ms-watermark ps-wm-slide" key={`wm-${itemKey}`} aria-hidden="true">
        {theme.wm}
      </div>

      {/* Layer 8 wraps the 3-region grid; Center column hosts Layers 4–7 */}
      {typeof children === 'function'
        ? children({
            centerVisual: (
              <div className="ms-center ps-visual">
                {/* Layer 6a: Soft effect aura + optional real splash WebP */}
                <div className="ps-effect-ring" aria-hidden="true" />
                {effectSrc && (
                  <div className="ps-splash-wrap" key={`sp-${itemKey}`} aria-hidden="true">
                    <SafeLayerImg src={effectSrc} className="ps-splash-img" />
                  </div>
                )}

                {/* Layer 6b: Pure crisp SVG rising fizz bubbles for Mocktails */}
                {showBubbles && (
                  <svg
                    className="ps-bubbles-svg"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="xMidYMid meet"
                    aria-hidden="true"
                  >
                    {BUBBLES.map((b, i) => (
                      <circle
                        key={i}
                        cx={b.cx}
                        cy={b.cy}
                        r={b.r}
                        className="ps-bubble"
                        style={{
                          animationDuration: `${b.dur}s`,
                          animationDelay: `${b.delay}s`,
                        }}
                      />
                    ))}
                  </svg>
                )}

                {/* Layer 4: Background Floating Ingredients (missing files skip silently) */}
                {bgIngs.map((ing) => (
                  <span
                    key={`bg-${itemKey}-${ing.id}`}
                    className={`ps-ing ps-ing-bg ${ing.hideOnMobile ? 'ps-hide-mobile' : ''}`}
                    aria-hidden="true"
                    style={{
                      '--dt-top': ing.desktop.top || 'auto',
                      '--dt-bottom': ing.desktop.bottom || 'auto',
                      '--dt-left': ing.desktop.left || 'auto',
                      '--dt-right': ing.desktop.right || 'auto',
                      '--mb-top': ing.mobile.top || 'auto',
                      '--mb-bottom': ing.mobile.bottom || 'auto',
                      '--mb-left': ing.mobile.left || 'auto',
                      '--mb-right': ing.mobile.right || 'auto',
                      '--ps-size': `${ing.size}px`,
                      '--ps-rot': `${ing.rot}deg`,
                      '--ps-delay': `${ing.delay}s`,
                      '--ps-dur': `${ing.dur}s`,
                    }}
                  >
                    <SafeLayerImg src={ing.imageSrc} alt={ing.alt} />
                  </span>
                ))}

                {/* Layer 5: Crisp Main Product Image (drops in cleanly; scales on variant change) */}
                <div
                  className="ms-hero-float ps-product-layer"
                  key={`img-${itemKey}`}
                  style={{
                    ...(smartHeroMax
                      ? { maxWidth: smartHeroMax, width: `min(${smartHeroMax}px, 80vw)` }
                      : {}),
                    '--ps-size-scale': sizeScale,
                  }}
                >
                  <div className="ps-scale-wrap">
                    <img
                      src={heroImage}
                      alt={heroAlt}
                      decoding="async"
                      fetchPriority="high"
                      className={`ms-hero-img ${isCutout ? 'is-cutout' : ''}`}
                    />
                  </div>
                </div>

                {/* Layer 7a: Foreground Floating Ingredients (missing files skip silently) */}
                {fgIngs.map((ing) => (
                  <span
                    key={`fg-${itemKey}-${ing.id}`}
                    className={`ps-ing ps-ing-fg ${ing.hideOnMobile ? 'ps-hide-mobile' : ''}`}
                    aria-hidden="true"
                    style={{
                      '--dt-top': ing.desktop.top || 'auto',
                      '--dt-bottom': ing.desktop.bottom || 'auto',
                      '--dt-left': ing.desktop.left || 'auto',
                      '--dt-right': ing.desktop.right || 'auto',
                      '--mb-top': ing.mobile.top || 'auto',
                      '--mb-bottom': ing.mobile.bottom || 'auto',
                      '--mb-left': ing.mobile.left || 'auto',
                      '--mb-right': ing.mobile.right || 'auto',
                      '--ps-size': `${ing.size}px`,
                      '--ps-rot': `${ing.rot}deg`,
                      '--ps-delay': `${ing.delay}s`,
                      '--ps-dur': `${ing.dur}s`,
                    }}
                  >
                    <SafeLayerImg src={ing.imageSrc} alt={ing.alt} />
                  </span>
                ))}

                {/* Layer 7b: Selected Add-ons fly onto the product edge & stay (pure typographic chips) */}
                {activeAddOns.slice(0, 4).map((addon, idx) => (
                  <span
                    key={addon.id || addon.name}
                    className={`ps-addon-fly pos-${idx}`}
                    aria-hidden="true"
                  >
                    + {addon.name || addon.label}
                  </span>
                ))}

                <div className="ms-floor-shadow" aria-hidden="true" />
                <span className="ms-swipe-hint">Swipe or tap circles to switch</span>
              </div>
            ),
          })
        : children}
    </section>
  );
}
