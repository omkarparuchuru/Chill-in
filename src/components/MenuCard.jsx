import React, { useState } from 'react';
import { Plus, Minus, ShoppingBag, Check } from 'lucide-react';

export default function MenuCard({ item, category, cartItems, onAddToCart, onUpdateQuantity, onOpenCustomizer }) {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [waffleBase, setWaffleBase] = useState(category.waffleOptions?.bases?.[0] || '');
  const showChocolateDip =
    Boolean(category.waffleOptions?.chocolates?.length) && item.hasChocolateDip !== false;
  const [chocolateDip, setChocolateDip] = useState(category.waffleOptions?.chocolates?.[0] || '');
  const [selectedScoops, setSelectedScoops] = useState(() => {
    if (!item.scoopSlots || !item.scoopOptions?.length) return [];
    return Array.from({ length: item.scoopSlots }, (_, idx) => {
      return item.scoopOptions[idx % item.scoopOptions.length];
    });
  });
  const [justAdded, setJustAdded] = useState(false);

  const activeVariant = item.variants[selectedVariantIdx] || item.variants[0];
  const availableAddOns = activeVariant.addOns || item.addOns || [];
  const cardImage = activeVariant.image || item.image;
  const isItemUnavailable =
    item.isAvailable === false || activeVariant.isAvailable === false;
  const unavailableLabel =
    item.unavailableReason || (activeVariant.isAvailable === false ? 'Option Unavailable' : 'Sold Out');

  const toggleAddOn = (addOn) => {
    setSelectedAddOns((prev) =>
      prev.some((a) => a.id === addOn.id)
        ? prev.filter((a) => a.id !== addOn.id)
        : [...prev, addOn]
    );
  };

  const handleScoopChange = (slotIdx, flavour) => {
    setSelectedScoops((prev) => prev.map((val, i) => (i === slotIdx ? flavour : val)));
  };

  const addOnTotal = selectedAddOns.reduce((sum, a) => sum + a.price, 0);
  const basePrice = activeVariant.price;
  const finalPrice = basePrice !== null ? basePrice + addOnTotal : null;
  const parcelCharge = activeVariant.parcelCharge ?? item.parcelCharge ?? category.parcelCharge ?? 0;

  // Build unique key for current configuration in cart
  const addOnKey = selectedAddOns
    .map((a) => a.id)
    .sort()
    .join(',');
  const waffleKey = category.waffleOptions
    ? showChocolateDip
      ? `${waffleBase}|${chocolateDip}`
      : waffleBase
    : '';
  const scoopKey = selectedScoops.length ? selectedScoops.join('|') : '';
  const configKey = `${item.id}::${activeVariant.label}::${addOnKey}::${waffleKey}::${scoopKey}`;

  const existingCartItem = cartItems.find((ci) => ci.configKey === configKey);

  const handleAdd = () => {
    if (finalPrice === null || isItemUnavailable) return;
    onAddToCart({
      configKey,
      itemId: item.id,
      name: item.name,
      categoryTitle: category.title,
      variantLabel: activeVariant.label,
      waffleBase: category.waffleOptions ? waffleBase : null,
      chocolateDip: showChocolateDip ? chocolateDip : null,
      selectedScoops: selectedScoops.length ? selectedScoops : null,
      addOns: selectedAddOns,
      unitPrice: finalPrice,
      parcelCharge,
      noParcel: Boolean(item.noParcel),
      image: cardImage,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 680);
  };

  return (
    <article className="menu-card" style={isItemUnavailable ? { opacity: 0.78 } : undefined}>
      <div
        className="menu-card-media"
        style={onOpenCustomizer ? { cursor: 'pointer' } : undefined}
        onClick={() => onOpenCustomizer && onOpenCustomizer({ item, category })}
        title="Tap to customize"
      >
        <img
          src={cardImage}
          alt={item.name}
          loading="lazy"
          style={isItemUnavailable ? { filter: 'grayscale(0.65)' } : undefined}
        />
        <div className="card-badges">
          {isItemUnavailable && (
            <span
              className="card-tag"
              style={{ background: 'rgba(220, 38, 38, 0.94)', color: '#fff' }}
            >
              {unavailableLabel}
            </span>
          )}
          {item.popular && <span className="card-tag popular">Bestseller</span>}
          {item.weekendOnly && <span className="card-tag weekend">Sat &amp; Sun</span>}
          {item.seasonal && <span className="card-tag seasonal">Seasonal</span>}
          {item.customizable && <span className="card-tag custom">Build Your Own</span>}
        </div>
        <span className="veg-dot" title="100% Vegetarian" aria-label="100% Vegetarian" />
      </div>

      <div className="menu-card-body">
        <h3 className="menu-card-title">{item.name}</h3>
        {item.localName && <div className="menu-card-local">{item.localName}</div>}
        <p className="menu-card-desc">{item.description}</p>

        {/* Variant selector when more than 1 option or show clear size tag */}
        {item.variants.length > 1 ? (
          <div className="variants-grid" role="group" aria-label={`Choose option for ${item.name}`}>
            {item.variants.map((variant, idx) => (
              <button
                key={variant.label}
                type="button"
                className={`variant-pill ${idx === selectedVariantIdx ? 'selected' : ''}`}
                onClick={() => {
                  setSelectedVariantIdx(idx);
                  // Keep only add-ons valid for newly selected variant
                  const nextAddOns = variant.addOns || item.addOns || [];
                  setSelectedAddOns((prev) =>
                    nextAddOns.filter((na) => prev.some((p) => p.id === na.id))
                      .map((na) => na)
                  );
                }}
              >
                <span>{variant.label}</span>
                <span className="v-price">₹{variant.price}/-</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="variants-grid">
            <div className="variant-pill selected" style={{ flex: '0 0 auto' }}>
              <span>{activeVariant.label}</span>
              <span className="v-price">
                {activeVariant.price !== null ? `₹${activeVariant.price}/-` : activeVariant.priceLabel}
              </span>
            </div>
          </div>
        )}

        {/* Double / Triple Scoop Flavour Selectors */}
        {item.scoopSlots > 0 && item.scoopOptions?.length > 0 && (
          <div
            className="waffle-selects"
            style={{
              gridTemplateColumns:
                item.scoopSlots === 3 ? 'repeat(3, 1fr)' : 'repeat(2, 1fr)',
            }}
          >
            {selectedScoops.map((flavour, slotIdx) => (
              <div className="mini-select-wrap" key={slotIdx}>
                <label htmlFor={`${item.id}-scoop-${slotIdx}`}>
                  Scoop {slotIdx + 1}
                </label>
                <select
                  id={`${item.id}-scoop-${slotIdx}`}
                  className="mini-select"
                  value={flavour}
                  onChange={(e) => handleScoopChange(slotIdx, e.target.value)}
                >
                  {item.scoopOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}

        {/* Stick Waffles base & chocolate dip selectors */}
        {category.waffleOptions && (
          <div
            className="waffle-selects"
            style={{ gridTemplateColumns: showChocolateDip ? '1fr 1fr' : '1fr' }}
          >
            <div className="mini-select-wrap">
              <label htmlFor={`${item.id}-base`}>Waffle Flavour</label>
              <select
                id={`${item.id}-base`}
                className="mini-select"
                value={waffleBase}
                onChange={(e) => setWaffleBase(e.target.value)}
              >
                {category.waffleOptions.bases.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            {showChocolateDip && (
              <div className="mini-select-wrap">
                <label htmlFor={`${item.id}-dip`}>Chocolate Dip</label>
                <select
                  id={`${item.id}-dip`}
                  className="mini-select"
                  value={chocolateDip}
                  onChange={(e) => setChocolateDip(e.target.value)}
                >
                  {category.waffleOptions.chocolates.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {/* Add-on chips */}
        {availableAddOns.length > 0 && (
          <div className="addons-row">
            {availableAddOns.map((addOn) => {
              const isSelected = selectedAddOns.some((a) => a.id === addOn.id);
              return (
                <button
                  key={addOn.id}
                  type="button"
                  className={`addon-chip ${isSelected ? 'selected' : ''}`}
                  onClick={() => toggleAddOn(addOn)}
                >
                  {isSelected ? <Check size={13} /> : <Plus size={13} />}
                  <span>
                    {addOn.name} (+₹{addOn.price}/-)
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className="menu-card-footer">
          <div className="price-display">
            <span className="price-main">
              {finalPrice !== null ? `₹${finalPrice}/-` : activeVariant.priceLabel}
            </span>
            {item.noParcel ? (
              <span className="price-parcel-hint">Dine-In Only (No Parcel)</span>
            ) : (
              parcelCharge > 0 && (
                <span className="price-parcel-hint">Parcel: +₹{parcelCharge}/-</span>
              )
            )}
          </div>

          {isItemUnavailable ? (
            <button
              type="button"
              className="add-btn"
              disabled
              style={{
                background: '#E5E7EB',
                color: '#6B7280',
                cursor: 'not-allowed',
                boxShadow: 'none',
              }}
            >
              <span>Unavailable</span>
            </button>
          ) : finalPrice !== null ? (
            existingCartItem ? (
              <div className={`qty-stepper ${justAdded ? 'is-popping' : ''}`}>
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => onUpdateQuantity(configKey, existingCartItem.quantity - 1)}
                >
                  <Minus size={14} />
                </button>
                <span>{existingCartItem.quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => {
                    onUpdateQuantity(configKey, existingCartItem.quantity + 1);
                    setJustAdded(true);
                    window.setTimeout(() => setJustAdded(false), 450);
                  }}
                >
                  <Plus size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className={`add-btn ${justAdded ? 'is-added' : ''}`}
                onClick={handleAdd}
              >
                {justAdded ? <Check size={15} /> : <ShoppingBag size={15} />}
                <span>{justAdded ? 'Added!' : 'Add'}</span>
              </button>
            )
          ) : (
            <a href={`tel:6305544902`} className="add-btn" style={{ textDecoration: 'none' }}>
              In-Store Pack
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
