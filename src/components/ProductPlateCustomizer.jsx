import React, { useMemo, useState, useEffect } from 'react';
import { ChevronLeft, ShoppingBag, Plus, Check } from 'lucide-react';
import { getProductSceneConfig, parseVariantSizeScale } from '../data/productSceneConfig';

function parsePieceCount(label = '') {
  const s = String(label).toLowerCase();
  if (s.includes('2 pc') || s.includes('2 piece') || s.includes('double') || s.includes('2 scoop')) return 2;
  if (s.includes('4 pc') || s.includes('full pizza')) return 4;
  if (s.includes('6 pc')) return 6;
  return 1;
}

export default function ProductPlateCustomizer({
  data,
  orderMode,
  cartCount,
  onClose,
  onAddToCart,
  onOpenCart,
}) {
  const item = data?.item;
  const category = data?.category;

  const [variantIdx, setVariantIdx] = useState(0);
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [waffleBase, setWaffleBase] = useState('');
  const [chocoDip, setChocoDip] = useState('');

  useEffect(() => {
    setVariantIdx(0);
    setSelectedAddOns([]);
    setWaffleBase(category?.waffleOptions?.bases?.[0] || '');
    setChocoDip(category?.waffleOptions?.chocolates?.[0] || '');
  }, [item?.id, category?.id]);

  useEffect(() => {
    if (!item) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [item]);

  const variants = item?.variants || [];
  const activeVar = variants[variantIdx] || variants[0];

  const unitPrice = useMemo(() => {
    const base = typeof activeVar?.price === 'number' ? activeVar.price : 0;
    const extras = selectedAddOns.reduce((s, a) => s + Number(a.price || 0), 0);
    return base + extras;
  }, [activeVar, selectedAddOns]);

  if (!item || !category) return null;

  const waffleBases = category.waffleOptions?.bases || [];
  const waffleDips = category.waffleOptions?.chocolates || [];
  const showWaffleBase = waffleBases.length > 0;
  const showChocoDip = waffleDips.length > 0 && item.hasChocolateDip !== false;

  const rawAddOns = activeVar?.addOns || item.addOns || [];
  const availableAddOns = rawAddOns.filter((a) => a && a.isAvailable !== false);

  const toggleAddOn = (addon) => {
    setSelectedAddOns((prev) =>
      prev.some((x) => x.id === addon.id)
        ? prev.filter((x) => x.id !== addon.id)
        : [...prev, addon]
    );
  };

  const rawParcel = activeVar?.parcelCharge ?? item.parcelCharge ?? category.parcelCharge ?? 0;
  const parcelDisplay = orderMode === 'takeaway' && !item.noParcel ? Number(rawParcel) : 0;

  const pieceCount = parsePieceCount(activeVar?.label);
  const isPizza = String(item?.name || '').toLowerCase().includes('pizza') ||
    String(category?.id || '').toLowerCase().includes('pizza') && !String(item?.name || '').toLowerCase().includes('burger');
  const isHalfPizza = isPizza && (pieceCount === 2 || String(activeVar?.label || '').toLowerCase().includes('2 slice') || String(activeVar?.label || '').toLowerCase().includes('half'));
  const isWholePizza = isPizza && (pieceCount === 4 || String(activeVar?.label || '').toLowerCase().includes('4 slice') || String(activeVar?.label || '').toLowerCase().includes('full'));
  const imgSrc = activeVar?.image || item.image || category.image || '/images/logo.jpg';
  const sceneCfg = getProductSceneConfig(item, category);
  const sizeScale = parseVariantSizeScale(activeVar?.label);
  const isCutoutImg = typeof imgSrc === 'string' && imgSrc.includes('/cutouts/');

  const floatingChips = [
    ...(showWaffleBase && waffleBase ? [{ key: 'base', label: waffleBase }] : []),
    ...(showChocoDip && chocoDip ? [{ key: 'dip', label: chocoDip }] : []),
    ...selectedAddOns.map((a) => ({ key: a.id, label: a.name })),
  ];

  const isUnavailable = item.isAvailable === false || activeVar?.isAvailable === false;

  const handleConfirm = () => {
    if (!activeVar || activeVar.price === null || isUnavailable) return;
    const addOnKey = selectedAddOns.map((a) => a.id).sort().join(',');
    const waffleKey = category.waffleOptions
      ? showChocoDip
        ? `${waffleBase}|${chocoDip}`
        : waffleBase
      : '';
    const configKey = `${item.id}::${activeVar.label}::${addOnKey}::${waffleKey}::`;
    onAddToCart({
      configKey,
      itemId: item.id,
      name: item.name,
      categoryTitle: category.title,
      variantLabel: activeVar.label,
      waffleBase: showWaffleBase ? waffleBase : null,
      chocolateDip: showChocoDip ? chocoDip : null,
      selectedScoops: null,
      addOns: selectedAddOns,
      unitPrice,
      parcelCharge: rawParcel,
      noParcel: Boolean(item.noParcel),
      image: imgSrc,
    });
    onClose();
  };

  return (
    <div className="pp-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={`Customize ${item.name}`}>
      <div className="pp-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="pp-topbar">
          <button type="button" className="pp-circle-btn" onClick={onClose} aria-label="Back">
            <ChevronLeft size={20} />
          </button>
          <div className="pp-topbar-center">
            <strong>{category.title}</strong>
            <span>Tap options to preview</span>
          </div>
          <button
            type="button"
            className="pp-circle-btn"
            onClick={() => {
              onClose();
              onOpenCart();
            }}
            aria-label="Open bag"
          >
            <ShoppingBag size={18} />
            {cartCount > 0 && <span className="pp-bag-dot">{cartCount}</span>}
          </button>
        </div>

        {/* Center Plate Showcase (2 pieces pair, orbiting topping/dip chips!) */}
        <div
          className="pp-stage"
          style={{
            background: sceneCfg.theme.bg,
            borderRadius: 22,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {sceneCfg.showBubbles && (
            <svg className="ps-bubbles-svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
              <circle cx="20" cy="88" r="3.4" className="ps-bubble" style={{ animationDuration: '3.2s' }} />
              <circle cx="48" cy="92" r="2.8" className="ps-bubble" style={{ animationDuration: '3.8s', animationDelay: '0.6s' }} />
              <circle cx="76" cy="86" r="3.8" className="ps-bubble" style={{ animationDuration: '3.5s', animationDelay: '1.1s' }} />
            </svg>
          )}
          {floatingChips.slice(0, 4).map((chip, idx) => (
            <span key={chip.key} className={`pp-float-chip ps-addon-fly-pp pp-fc-${idx}`}>
              {chip.label}
            </span>
          ))}

          <div className="pp-plate" style={{ background: isCutoutImg ? 'transparent' : '#FFFFFF', border: isCutoutImg ? 'none' : undefined, boxShadow: isCutoutImg ? 'none' : undefined }}>
            <div className="ps-scale-wrap" style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', '--ps-size-scale': sizeScale }}>
            {isHalfPizza ? (
              <div className="pp-half-pizza-wrap">
                <img src={imgSrc} alt={`${item.name} half pizza (2 slices)`} className="pp-half-pizza-img" />
              </div>
            ) : isWholePizza ? (
              <img src={imgSrc} alt={`${item.name} whole pizza (4 slices)`} className="pp-single-img" />
            ) : pieceCount === 2 ? (
              <div className="pp-multi-pair">
                <img src={imgSrc} alt={`${item.name} piece 1`} />
                <img src={imgSrc} alt={`${item.name} piece 2`} />
              </div>
            ) : (
              <img
                src={imgSrc}
                alt={item.name}
                className={isCutoutImg ? 'ms-hero-img is-cutout' : 'pp-single-img'}
                style={isCutoutImg ? { width: '92%', height: '92%' } : undefined}
              />
            )}
            </div>
            {isHalfPizza ? (
              <span className="pp-count-badge">Half Pizza • 2 Slices</span>
            ) : isWholePizza ? (
              <span className="pp-count-badge">Whole Pizza • 4 Slices</span>
            ) : pieceCount > 1 ? (
              <span className="pp-count-badge">{pieceCount} Pieces</span>
            ) : null}
          </div>
        </div>

        <div className="pp-info">
          <h2 className="pp-title">{item.name}</h2>
          {item.description && <p className="pp-desc">{item.description}</p>}
          <div className="pp-price">
            <span key={unitPrice} className="ps-price-pop">₹{unitPrice}/-</span>
            {parcelDisplay > 0 && <small> (+₹{parcelDisplay} parcel)</small>}
          </div>
        </div>

        {variants.length > 0 && (
          <div className="pp-section">
            <div className="pp-sec-label">Choose Size / Option</div>
            <div className="pp-variant-strip">
              {variants.map((v, idx) => {
                const count = parsePieceCount(v.label);
                const selected = idx === variantIdx;
                return (
                  <button
                    key={v.label}
                    type="button"
                    disabled={v.isAvailable === false}
                    className={`pp-var-card ${selected ? 'active' : ''}`}
                    onClick={() => {
                      setVariantIdx(idx);
                      setSelectedAddOns([]);
                    }}
                  >
                    <div className="pp-var-thumb">
                      <img src={v.image || imgSrc} alt={v.label} />
                      {count > 1 && <span className="pp-mini-x">{count}×</span>}
                    </div>
                    <span className="pp-var-name">{v.label}</span>
                    <span className="pp-var-price">₹{v.price}/-</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {showWaffleBase && (
          <div className="pp-section">
            <div className="pp-sec-label">Waffle Batter</div>
            <div className="pp-chip-row">
              {waffleBases.map((b) => (
                <button
                  key={b}
                  type="button"
                  className={`pp-chip ${waffleBase === b ? 'active' : ''}`}
                  onClick={() => setWaffleBase(b)}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>
        )}

        {showChocoDip && (
          <div className="pp-section">
            <div className="pp-sec-label">Chocolate Dip</div>
            <div className="pp-chip-row">
              {waffleDips.map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`pp-chip ${chocoDip === d ? 'active' : ''}`}
                  onClick={() => setChocoDip(d)}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        )}

        {availableAddOns.length > 0 && (
          <div className="pp-section">
            <div className="pp-sec-label">Extra Toppings &amp; Add-Ons</div>
            <div className="pp-chip-row">
              {availableAddOns.map((addon) => {
                const on = selectedAddOns.some((x) => x.id === addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    className={`pp-chip ${on ? 'active' : ''}`}
                    onClick={() => toggleAddOn(addon)}
                  >
                    {on ? <Check size={13} /> : <Plus size={13} />}
                    <span>{addon.name}</span>
                    {addon.price > 0 && <small>+₹{addon.price}</small>}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="pp-footer">
          <button
            type="button"
            disabled={!activeVar || activeVar.price === null || isUnavailable}
            className="pp-add-btn"
            onClick={handleConfirm}
          >
            <span>{isUnavailable ? 'Sold Out' : 'Add to cart'}</span>
            <span>₹{unitPrice}/-</span>
          </button>
        </div>
      </div>
    </div>
  );
}
