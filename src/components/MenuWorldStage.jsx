import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Leaf,
  Minus,
  Plus,
  ShoppingBag,
  Check,
  SlidersHorizontal,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { getFlavourTheme } from '../lib/flavourThemes';
import { getProductSceneConfig, parseVariantSizeScale } from '../data/productSceneConfig';
import ProductScene from './ProductScene';
import AddToBagFlyer from './AddToBagFlyer';
import IMAGE_MANIFEST from '../data/imagePipelineManifest.json';

const MANIFEST_BY_ID = new Map(IMAGE_MANIFEST.map((m) => [m.id, m]));

// Re-export pickWorldTheme so FlavourWorldHero continues working seamlessly
export function pickWorldTheme(item = {}, category = {}) {
  return getFlavourTheme(item, category);
}

export default function MenuWorldStage({
  categories,
  onCustomizeItem,
  onAddToCart,
}) {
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
  const [variantIdx, setVariantIdx] = useState(0);
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [extrasOpen, setExtrasOpen] = useState(true);
  const [flyTrigger, setFlyTrigger] = useState(null);
  const touchStartX = useRef(null);

  useEffect(() => {
    setSelectedIdx(0);
  }, [categories?.[0]?.id]);

  useEffect(() => {
    setVariantIdx(0);
    setSelectedAddOns([]);
    setQty(1);
    setJustAdded(false);
  }, [selectedIdx, categories?.[0]?.id]);

  // Preload adjacent flavour images so transitions feel instant
  useEffect(() => {
    if (flatItems.length < 2) return;
    const prev = flatItems[(selectedIdx - 1 + flatItems.length) % flatItems.length];
    const next = flatItems[(selectedIdx + 1) % flatItems.length];
    [prev, next].forEach((entry) => {
      const src = entry?.item?.image || entry?.category?.image;
      if (src) {
        const img = new Image();
        img.src = src;
      }
    });
  }, [selectedIdx, flatItems]);

  if (flatItems.length === 0) return null;

  const safeIdx = Math.min(selectedIdx, flatItems.length - 1);
  const { item, category } = flatItems[safeIdx];
  const sceneConfig = getProductSceneConfig(item, category);
  const theme = sceneConfig.theme;

  const variants = (item.variants || []).filter((v) => v.isAvailable !== false);
  const activeVariant = variants[Math.min(variantIdx, Math.max(variants.length - 1, 0))] || variants[0] || { label: 'Standard', price: 0 };
  const availableAddOns = (activeVariant.addOns || item.addOns || []).filter((a) => a.isAvailable !== false);
  const needsCustomModal = Boolean(category.waffleOptions || item.scoopSlots);

  const heroImage = activeVariant.image || item.image || category.image || '/images/logo.jpg';
  const isCutout = typeof heroImage === 'string' && heroImage.includes('/cutouts/');
  const manifestInfo = MANIFEST_BY_ID.get(item.id);
  const nativeMax = manifestInfo ? Math.max(manifestInfo.width || 0, manifestInfo.height || 0) : 0;
  // Never upscale small source images past their crisp native limit!
  const smartHeroMax = nativeMax > 0 && nativeMax < 500
    ? Math.max(240, Math.min(300, nativeMax))
    : undefined;
  const basePrice = typeof activeVariant.price === 'number' ? activeVariant.price : null;
  const addOnTotal = selectedAddOns.reduce((sum, a) => sum + (Number(a.price) || 0), 0);
  const unitPrice = basePrice !== null ? basePrice + addOnTotal : null;
  const totalPrice = unitPrice !== null ? unitPrice * qty : null;
  const parcelCharge = activeVariant.parcelCharge ?? item.parcelCharge ?? category.parcelCharge ?? 0;

  const goPrev = () =>
    setSelectedIdx((i) => (i - 1 + flatItems.length) % flatItems.length);
  const goNext = () =>
    setSelectedIdx((i) => (i + 1) % flatItems.length);

  const toggleAddOn = (addOn) => {
    setSelectedAddOns((prev) =>
      prev.some((a) => a.id === addOn.id)
        ? prev.filter((a) => a.id !== addOn.id)
        : [...prev, addOn]
    );
  };

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({ rx: (0.5 - y) * 14, ry: (x - 0.5) * 16 });
  };
  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };
  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || flatItems.length < 2) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (dx > 52) goPrev();
    else if (dx < -52) goNext();
  };

  const handleAdd = (e) => {
    if (needsCustomModal || !onAddToCart || unitPrice === null) {
      onCustomizeItem({ item, category });
      return;
    }
    const addOnKey = selectedAddOns.map((a) => a.id).sort().join(',');
    const configKey = `${item.id}::${activeVariant.label}::${addOnKey}::::`;
    for (let i = 0; i < qty; i += 1) {
      onAddToCart({
        configKey,
        itemId: item.id,
        name: item.name,
        categoryTitle: category.title,
        variantLabel: activeVariant.label,
        waffleBase: null,
        chocolateDip: null,
        selectedScoops: null,
        addOns: selectedAddOns,
        unitPrice,
        parcelCharge,
        noParcel: Boolean(item.noParcel),
        image: heroImage,
      });
    }
    // Trigger closing-box-to-Bag animation AFTER adding (zero delay!)
    const stageImg = document.querySelector('.ps-product-layer img');
    const r = stageImg ? stageImg.getBoundingClientRect() : e?.currentTarget?.getBoundingClientRect?.();
    setFlyTrigger({
      id: `${item.id}-${Date.now()}`,
      image: heroImage,
      x: r ? r.left + r.width / 2 : undefined,
      y: r ? r.top + r.height / 2 : undefined,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 950);
  };

  const sizeScale = parseVariantSizeScale(activeVariant.label);

  return (
    <>
    <ProductScene
      sceneConfig={sceneConfig}
      heroImage={heroImage}
      heroAlt={item.name}
      isCutout={isCutout}
      smartHeroMax={smartHeroMax}
      sizeScale={sizeScale}
      activeAddOns={selectedAddOns}
      itemKey={`${item.id}-${activeVariant.label}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {({ centerVisual }) => (
        <>
          <div className="ms-grid">
            {/* LEFT: Editorial Product Story & Real Details */}
            <div className="ms-left" key={`lt-${item.id}`}>
              <div className="ms-eyebrow">
                {String(safeIdx + 1).padStart(2, '0')} / {String(flatItems.length).padStart(2, '0')} &bull; {category.title.toUpperCase()}
              </div>
              <h2 className="ms-title">{item.name}</h2>
              {item.description && <p className="ms-desc">{item.description}</p>}

              <div className="ms-meta-row">
                <span className="ms-meta-chip"><Leaf size={12} /> 100% Veg</span>
                {category.prepTime && (
                  <span className="ms-meta-chip"><Clock size={12} /> {category.prepTime}</span>
                )}
                {item.popular && (
                  <span className="ms-meta-chip highlight"><Sparkles size={12} /> Bestseller</span>
                )}
              </div>

              <div className="ms-notes">
                {theme.notes.map((n) => (
                  <span key={n} className="ms-note-dot">&bull; {n}</span>
                ))}
              </div>
            </div>

            {/* CENTER: 8-Layer Visual Composition (Layers 4, 5, 6, 7) */}
            {centerVisual}

        {/* RIGHT: Integrated Real Supabase Ordering Controls */}
        <aside className="ms-controls" aria-label={`Order ${item.name}`}>
          {/* Portion / Variant Selector */}
          {variants.length > 0 && (
            <div className="ms-ctrl-block">
              <div className="ms-ctrl-label">
                {category.id === 'pizza-burger' ? 'PORTION SIZE' : 'CHOOSE SIZE'}
              </div>
              <div className="ms-var-row">
                {variants.map((v, i) => (
                  <button
                    key={v.id || v.label}
                    type="button"
                    className={`ms-var-pill ${i === Math.min(variantIdx, variants.length - 1) ? 'active' : ''}`}
                    onClick={() => setVariantIdx(i)}
                  >
                    <span>{v.label}</span>
                    <strong>₹{v.price}</strong>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Optional Toppings / Add-ons from Supabase */}
          {availableAddOns.length > 0 && (
            <div className="ms-ctrl-block">
              <div className="ms-ctrl-head">
                <button
                  type="button"
                  className="ms-ctrl-toggle"
                  onClick={() => setExtrasOpen((v) => !v)}
                >
                  <span>OPTIONAL EXTRAS ({availableAddOns.length})</span>
                  {extrasOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
                {selectedAddOns.length > 0 && (
                  <button
                    type="button"
                    className="ms-skip-btn"
                    onClick={() => setSelectedAddOns([])}
                  >
                    Skip Extras
                  </button>
                )}
              </div>
              {extrasOpen && (
                <div className="ms-addon-grid">
                  {availableAddOns.map((a) => {
                    const on = selectedAddOns.some((x) => x.id === a.id);
                    return (
                      <button
                        key={a.id}
                        type="button"
                        className={`ms-addon-chip ${on ? 'active' : ''}`}
                        onClick={() => toggleAddOn(a)}
                      >
                        <span>{a.name || a.label}</span>
                        <strong>+₹{a.price}</strong>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Quantity + Dynamic Price + Primary Add to Bag */}
          <div className="ms-buy-row">
            {!needsCustomModal && (
              <div className="ms-qty">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  <Minus size={15} />
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                >
                  <Plus size={15} />
                </button>
              </div>
            )}

            <button
              type="button"
              className={`ms-add-btn ${justAdded ? 'added' : ''}`}
              onClick={handleAdd}
            >
              {justAdded ? (
                <>
                  <Check size={17} />
                  <span>Added to Bag!</span>
                </>
              ) : needsCustomModal ? (
                <>
                  <SlidersHorizontal size={16} />
                  <span>Customize &amp; Add</span>
                </>
              ) : (
                <>
                  <ShoppingBag size={16} />
                  <span>Add to Bag</span>
                  {totalPrice !== null && (
                    <strong key={totalPrice} className="ps-price-pop">
                      &bull; ₹{totalPrice}/-
                    </strong>
                  )}
                </>
              )}
            </button>
          </div>
          {parcelCharge > 0 && (
            <div className="ms-parcel-note">Takeaway parcel: +₹{parcelCharge}/item &bull; Free Dine-In</div>
          )}
        </aside>
      </div>

      {/* BOTTOM: Interactive Flavour Thumbnails + Prev / Next */}
      {flatItems.length > 1 && (
        <div className="ms-bottom">
          <button
            type="button"
            className="ms-nav-arrow"
            onClick={goPrev}
            aria-label="Previous item"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="ms-thumb-strip" role="tablist" aria-label="Switch flavour">
            {flatItems.map((entry, idx) => (
              <button
                key={entry.item.id}
                type="button"
                role="tab"
                aria-selected={idx === safeIdx}
                className={`ms-thumb ${idx === safeIdx ? 'active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
                title={entry.item.name}
              >
                <img
                  src={entry.item.image || entry.category.image || '/images/logo.jpg'}
                  alt={entry.item.name}
                  loading="lazy"
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            className="ms-nav-arrow"
            onClick={goNext}
            aria-label="Next item"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
        </>
      )}
    </ProductScene>
    <AddToBagFlyer trigger={flyTrigger} />
    </>
  );
}
