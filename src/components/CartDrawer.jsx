import React from 'react';
import { X, Plus, Minus, Trash2, MessageCircle } from 'lucide-react';
import { BRAND_INFO } from '../data/menuData';

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  orderMode,
  setOrderMode,
  onUpdateQuantity,
  onClearCart,
}) {
  if (!isOpen) return null;

  const itemsSubtotal = cartItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const parcelTotal =
    orderMode === 'parcel'
      ? cartItems.reduce((sum, item) => sum + item.parcelCharge * item.quantity, 0)
      : 0;

  const grandTotal = itemsSubtotal + parcelTotal;

  const buildWhatsAppLink = () => {
    const lines = [
      `Hi ${BRAND_INFO.name}! I'd like to place an order (${orderMode === 'parcel' ? 'Takeaway / Parcel' : 'Dine-In'}):`,
      '',
      ...cartItems.map((item, idx) => {
        const extras = [
          item.variantLabel,
          item.selectedScoops?.length ? item.selectedScoops.join(' + ') : null,
          item.waffleBase ? `${item.waffleBase} Waffle` : null,
          item.addOns.length > 0 ? `+ ${item.addOns.map((a) => a.name).join(', ')}` : null,
        ]
          .filter(Boolean)
          .join(' • ');
        const parcelNote =
          orderMode === 'parcel' && item.noParcel ? ' [Dine-In Only - No Parcel]' : '';
        return `${idx + 1}. ${item.name} (${extras})${parcelNote} x${item.quantity} = ₹${item.unitPrice * item.quantity}/-`;
      }),
      '',
      `Items Subtotal: ₹${itemsSubtotal}/-`,
      orderMode === 'parcel' ? `Parcel Charges: ₹${parcelTotal}/-` : null,
      `Total Payable: ₹${grandTotal}/-`,
    ].filter((l) => l !== null);

    return `https://wa.me/91${BRAND_INFO.phone}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  return (
    <div className="drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Your Order Bag">
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h3>Your Order Bag</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Prep time: {BRAND_INFO.prepTimeStandard} (Pizza/Burger: 15–25 mins)
            </span>
          </div>
          <button type="button" className="drawer-close" onClick={onClose} aria-label="Close order bag">
            <X size={20} />
          </button>
        </div>

        <div className="order-mode-toggle">
          <button
            type="button"
            className={`mode-btn ${orderMode === 'dine-in' ? 'active' : ''}`}
            onClick={() => setOrderMode('dine-in')}
          >
            Dine-In (No Parcel Fee)
          </button>
          <button
            type="button"
            className={`mode-btn ${orderMode === 'parcel' ? 'active' : ''}`}
            onClick={() => setOrderMode('parcel')}
          >
            Takeaway / Parcel
          </button>
        </div>

        <div className="drawer-body">
          {cartItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 12px', color: 'var(--text-secondary)' }}>
              <p style={{ fontWeight: 600, fontSize: '1.05rem', marginBottom: 6 }}>
                Your Chill-In bag is empty
              </p>
              <p style={{ fontSize: '0.88rem' }}>
                Add rolled ice creams, waffles, thick shakes, or pizza slices to calculate your total bill!
              </p>
            </div>
          ) : (
            cartItems.map((item) => (
              <div className="cart-item-row" key={item.configKey}>
                <div className="cart-item-info">
                  <strong>{item.name}</strong>
                  <div className="cart-item-meta">
                    {item.variantLabel}
                    {item.selectedScoops?.length ? ` • ${item.selectedScoops.join(' + ')}` : ''}
                    {item.waffleBase ? ` • ${item.waffleBase}` : ''}
                  </div>
                  {item.addOns.length > 0 && (
                    <div className="cart-item-meta" style={{ color: '#065F46', fontWeight: 600 }}>
                      + {item.addOns.map((a) => `${a.name} (₹${a.price})`).join(', ')}
                    </div>
                  )}
                  {orderMode === 'parcel' && item.noParcel && (
                    <div className="cart-item-meta" style={{ color: '#B45309', fontWeight: 600 }}>
                      Dine-In only (no parcel option)
                    </div>
                  )}
                  {orderMode === 'parcel' && !item.noParcel && item.parcelCharge > 0 && (
                    <div className="cart-item-meta">
                      Parcel charge: ₹{item.parcelCharge}/- each
                    </div>
                  )}
                </div>

                <div className="cart-item-controls">
                  <strong style={{ fontSize: '0.96rem' }}>
                    ₹{item.unitPrice * item.quantity}/-
                  </strong>
                  <div className="qty-stepper" style={{ padding: '3px 8px', fontSize: '0.84rem' }}>
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => onUpdateQuantity(item.configKey, item.quantity - 1)}
                    >
                      <Minus size={12} />
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => onUpdateQuantity(item.configKey, item.quantity + 1)}
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="drawer-footer">
            <div className="bill-line">
              <span>Items Subtotal</span>
              <span>₹{itemsSubtotal}/-</span>
            </div>
            {orderMode === 'parcel' && (
              <div className="bill-line">
                <span>Parcel Charges</span>
                <span>₹{parcelTotal}/-</span>
              </div>
            )}

            <div className="bill-total">
              <span>Estimated Total</span>
              <span>₹{grandTotal}/-</span>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                onClick={onClearCart}
                style={{
                  padding: '0 14px',
                  borderRadius: 'var(--radius-pill)',
                  border: '1px solid var(--border-soft)',
                  background: '#fff',
                  color: 'var(--text-secondary)',
                }}
                title="Clear bag"
                aria-label="Clear bag"
              >
                <Trash2 size={18} />
              </button>
              <a
                href={buildWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="whatsapp-order-btn"
              >
                <MessageCircle size={18} />
                <span>Order via WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
