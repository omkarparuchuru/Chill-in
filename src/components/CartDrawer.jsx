import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  Plus,
  Minus,
  Trash2,
  MessageCircle,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import { BRAND_INFO } from '../data/menuData';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  formatINR,
  randomIdempotencyKey,
  normalizeIndianPhone,
  buildPosOrderWhatsAppUrl,
  playOrderReadyChime,
  sendBrowserNotification,
} from '../lib/format';
import { addGuestOrder } from '../lib/guestOrders';
import { useToast } from '../context/ToastContext';

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  orderMode,
  setOrderMode,
  onUpdateQuantity,
  onClearCart,
  categories = [],
  storeSettings = null,
  qrTable = null,
}) {
  const { showToast } = useToast();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [instructions, setInstructions] = useState('');
  const [placing, setPlacing] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [idempotencyKey, setIdempotencyKey] = useState(() => randomIdempotencyKey('guest'));

  useEffect(() => {
    if (qrTable?.table_number) {
      setOrderMode('dine-in');
    }
  }, [qrTable, setOrderMode]);

  // Build live lookup for cart revalidation
  const liveItemMap = useMemo(() => {
    const map = new Map();
    for (const c of categories) {
      for (const i of c.items || []) {
        map.set(i.id, i);
      }
    }
    return map;
  }, [categories]);

  const unavailableCartKeys = useMemo(() => {
    const set = new Set();
    for (const ci of cartItems) {
      const live = liveItemMap.get(ci.itemId);
      if (live && live.isAvailable === false) set.add(ci.configKey);
    }
    return set;
  }, [cartItems, liveItemMap]);

  if (!isOpen) return null;

  const isStoreClosed = storeSettings && storeSettings.is_store_open === false;
  const isOrdersPaused = storeSettings && storeSettings.orders_paused === true;
  const gstEnabled = Boolean(storeSettings?.gst_enabled && Number(storeSettings?.gst_percent) > 0);
  const gstPercent = gstEnabled ? Number(storeSettings.gst_percent) : 0;

  const itemsSubtotal = cartItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const parcelTotal =
    orderMode === 'parcel'
      ? cartItems.reduce((sum, item) => sum + item.parcelCharge * item.quantity, 0)
      : 0;
  const taxableRupees = Math.max(0, itemsSubtotal);
  const taxRupees = gstEnabled ? Math.round(taxableRupees * (gstPercent / 100)) : 0;
  const grandTotal = taxableRupees + parcelTotal + taxRupees;

  const phone = storeSettings?.whatsapp_phone || storeSettings?.phone || BRAND_INFO.phone;
  const storeName = storeSettings?.restaurant_name || BRAND_INFO.name;

  const handlePlaceOrder = async () => {
    setOrderError('');
    if (!navigator.onLine) {
      setOrderError('You are offline. Reconnect to the internet before placing your order so live prices and availability can be verified.');
      return;
    }
    if (!isSupabaseConfigured || !supabase) {
      setOrderError('Online order submission is not connected yet. You can still order via WhatsApp below.');
      return;
    }
    if (isStoreClosed) {
      setOrderError(storeSettings?.store_closed_message || 'Store is currently closed.');
      return;
    }
    if (isOrdersPaused) {
      setOrderError('Orders are temporarily paused. Please try again shortly.');
      return;
    }
    if (unavailableCartKeys.size > 0) {
      setOrderError('Please remove unavailable / sold-out items before placing your order.');
      return;
    }
    if (orderMode === 'parcel' && cartItems.some((i) => i.noParcel)) {
      setOrderError('Your bag contains a Dine-In only item that cannot be packed for takeaway.');
      return;
    }
    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.trim();
    const normalizedPhone = normalizeIndianPhone(cleanPhone);
    if (!cleanName) {
      setOrderError('Please enter your Name so we can send order updates.');
      return;
    }
    if (!normalizedPhone || normalizedPhone.length < 12) {
      setOrderError('Please enter a valid 10-digit WhatsApp mobile number for order details.');
      return;
    }

    setPlacing(true);
    try {
      const payloadItems = cartItems.map((item) => ({
        menu_item_id: item.itemId,
        variant_label: item.variantLabel,
        quantity: item.quantity,
        waffle_base: item.waffleBase
          ? item.chocolateDip
            ? `${item.waffleBase} • ${item.chocolateDip}`
            : item.waffleBase
          : null,
        selected_scoops: item.selectedScoops || null,
        addon_keys: (item.addOns || []).map((a) => a.id),
      }));

      const { data, error } = await supabase.rpc('submit_guest_order', {
        p_items: payloadItems,
        p_order_type: orderMode === 'parcel' ? 'takeaway' : 'dine_in',
        p_table_number: qrTable?.table_number || null,
        p_table_token: qrTable?.table_token || null,
        p_customer_name: customerName.trim() || null,
        p_customer_phone: customerPhone.trim() || null,
        p_special_instructions: instructions.trim() || null,
        p_coupon_code: null,
        p_preferred_payment_method: 'pay_at_counter',
        p_idempotency_key: idempotencyKey,
      });

      if (error) throw error;
      const fullConfirm = {
        ...data,
        items: cartItems.map((it) => ({
          name: it.name,
          variant_label: it.variantLabel,
          qty: it.quantity,
          unit_paise: Math.round(Number(it.unitPrice || 0) * 100),
          waffle_base: it.waffleBase ? (it.chocolateDip ? `${it.waffleBase} • ${it.chocolateDip}` : it.waffleBase) : null,
          addon_names: (it.addOns || []).map((a) => a.name),
        })),
        orderType: orderMode === 'parcel' ? 'takeaway' : 'dine_in',
        customerName: cleanName,
        customerPhone: cleanPhone,
        subtotalPaise: Math.round(itemsSubtotal * 100),
        parcelPaise: Math.round(parcelTotal * 100),
        taxPaise: Math.round(taxRupees * 100),
        createdAt: new Date().toISOString(),
      };
      addGuestOrder({
        order_number: data.order_number,
        order_token: data.order_token,
        total_paise: data.total_paise,
        order_type: fullConfirm.orderType,
        table_number: qrTable?.table_number || null,
        placed_at: Date.now(),
      });
      setConfirmation(fullConfirm);
      onClearCart();
      setInstructions('');
      setIdempotencyKey(randomIdempotencyKey('guest'));
      showToast(`Order ${data.order_number} placed!`, 'success');
      // Immediate automatic in-app chime + native phone/browser notification (if permitted)
      playOrderReadyChime();
      const orderTitle = `Order ${data.order_number} Placed!`;
      const orderBody = `Hi ${cleanName}! Your order (${formatINR(data.total_paise)}) is sent to Chill-In. We'll alert you as soon as it's ready!`;
      if (typeof window !== 'undefined' && 'Notification' in window) {
        if (Notification.permission === 'granted') {
          sendBrowserNotification(orderTitle, orderBody, `order-placed-${data.order_number}`);
        } else if (Notification.permission === 'default') {
          Notification.requestPermission()
            .then((perm) => {
              if (perm === 'granted') {
                sendBrowserNotification(orderTitle, orderBody, `order-placed-${data.order_number}`);
              }
            })
            .catch(() => {});
        }
      }
    } catch (err) {
      setOrderError(err?.message || 'Could not place your order. Please try again.');
    } finally {
      setPlacing(false);
    }
  };

  const buildWhatsAppLink = () => {
    const lines = [
      `Hi ${storeName}! I'd like to place an order (${orderMode === 'parcel' ? 'Takeaway / Parcel' : 'Dine-In'}${qrTable?.table_number ? ` • Table ${qrTable.table_number}` : ''}):`,
      customerName.trim() ? `Customer: ${customerName.trim()}` : null,
      customerPhone.trim() ? `WhatsApp: ${customerPhone.trim()}` : null,
      '',
      ...cartItems.map((item, idx) => {
        const extras = [
          item.variantLabel,
          item.selectedScoops?.length ? item.selectedScoops.join(' + ') : null,
          item.waffleBase ? `${item.waffleBase} Waffle` : null,
          item.chocolateDip ? item.chocolateDip : null,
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
      gstEnabled ? `GST (${gstPercent}%): ₹${taxRupees}/-` : null,
      `Total Payable: ₹${grandTotal}/-`,
      instructions.trim() ? `Note: ${instructions.trim()}` : null,
    ].filter((l) => l !== null);

    return `https://wa.me/91${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  return (
    <div className="drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Your Order Bag">
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h3>{confirmation ? 'Order Confirmed!' : 'Your Order Bag'}</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {confirmation
                ? `Order #${confirmation.order_number}`
                : `Prep time: ${BRAND_INFO.prepTimeStandard} (Pizza/Burger: 15–25 mins)`}
            </span>
          </div>
          <button
            type="button"
            className="drawer-close"
            onClick={() => {
              setConfirmation(null);
              onClose();
            }}
            aria-label="Close order bag"
          >
            <X size={20} />
          </button>
        </div>

        {confirmation ? (
          <div className="drawer-body" style={{ textAlign: 'center', padding: '32px 20px' }}>
            <CheckCircle2 size={54} color="#10B981" style={{ margin: '0 auto 14px' }} />
            <h4 style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.35rem', marginBottom: 6 }}>
              Thank you for your order!
            </h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 16 }}>
              Your order <strong>{confirmation.order_number}</strong> has been sent to the Chill-In kitchen.
            </p>
            <div
              style={{
                background: 'var(--bg-blush)',
                borderRadius: 16,
                padding: 14,
                marginBottom: 18,
                fontSize: '0.9rem',
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span>Total Payable</span>
                <strong>{formatINR(confirmation.total_paise)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span>Estimated Prep Time</span>
                <strong>{confirmation.estimated_prep_mins} mins</strong>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                Payment: Pay at counter via Cash, UPI, or Card.
              </div>
            </div>
            {buildPosOrderWhatsAppUrl(confirmation, window.location.origin) && (
              <a
                href={buildPosOrderWhatsAppUrl(confirmation, window.location.origin)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
                style={{
                  justifyContent: 'center',
                  width: '100%',
                  marginBottom: 10,
                  textDecoration: 'none',
                  background: '#25D366',
                  boxShadow: '0 8px 20px rgba(37, 211, 102, 0.3)',
                }}
              >
                <MessageCircle size={17} />
                <span>Send Order Details on WhatsApp</span>
              </a>
            )}
            <Link
              to={`/order/${confirmation.order_token}`}
              onClick={() => {
                setConfirmation(null);
                onClose();
              }}
              className="btn-primary"
              style={{ justifyContent: 'center', width: '100%', marginBottom: 10 }}
            >
              <ExternalLink size={16} />
              <span>Track Live &amp; Get Ready Alerts</span>
            </Link>
            <button
              type="button"
              className="btn-secondary"
              style={{ justifyContent: 'center', width: '100%' }}
              onClick={() => {
                setConfirmation(null);
                onClose();
              }}
            >
              Back to Menu
            </button>
          </div>
        ) : (
          <>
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
                disabled={Boolean(qrTable)}
                onClick={() => setOrderMode('parcel')}
              >
                Takeaway / Parcel
              </button>
            </div>

            <div className="drawer-body">
              {(isStoreClosed || isOrdersPaused) && (
                <div
                  style={{
                    background: '#FEF2F2',
                    border: '1px solid #FECACA',
                    color: '#991B1B',
                    padding: '10px 12px',
                    borderRadius: 12,
                    fontSize: '0.84rem',
                    marginBottom: 12,
                    display: 'flex',
                    gap: 8,
                    alignItems: 'flex-start',
                  }}
                >
                  <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>
                    {isStoreClosed
                      ? storeSettings.store_closed_message
                      : 'Orders are temporarily paused. Please check back shortly.'}
                  </span>
                </div>
              )}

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
                <>
                  {cartItems.map((item) => {
                    const isUnavail = unavailableCartKeys.has(item.configKey);
                    return (
                      <div
                        className="cart-item-row"
                        key={item.configKey}
                        style={
                          isUnavail
                            ? { background: '#FEF2F2', borderColor: '#FECACA' }
                            : undefined
                        }
                      >
                        <div className="cart-item-info">
                          <strong>{item.name}</strong>
                          <div className="cart-item-meta">
                            {item.variantLabel}
                            {item.selectedScoops?.length ? ` • ${item.selectedScoops.join(' + ')}` : ''}
                            {item.waffleBase ? ` • ${item.waffleBase}` : ''}
                            {item.chocolateDip ? ` • ${item.chocolateDip}` : ''}
                          </div>
                          {item.addOns.length > 0 && (
                            <div className="cart-item-meta" style={{ color: '#065F46', fontWeight: 600 }}>
                              + {item.addOns.map((a) => `${a.name} (₹${a.price})`).join(', ')}
                            </div>
                          )}
                          {isUnavail && (
                            <div className="cart-item-meta" style={{ color: '#DC2626', fontWeight: 700 }}>
                              Currently unavailable — remove to proceed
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
                    );
                  })}

                  {/* Guest Checkout Fields (no login required) */}
                  <div
                    style={{
                      marginTop: 4,
                      paddingTop: 14,
                      borderTop: '1px dashed var(--border-soft)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                      flexShrink: 0,
                    }}
                  >
                    <div
                      style={{
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        color: 'var(--text-primary)',
                      }}
                    >
                      Customer Details (Required for Order Updates) <span style={{ color: '#DC2626' }}>*</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 8 }}>
                      <input
                        type="text"
                        required
                        placeholder="Your name *"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        maxLength={80}
                        style={{
                          width: '100%',
                          minWidth: 0,
                          padding: '10px 12px',
                          borderRadius: 12,
                          border: '1.5px solid var(--border-soft)',
                          background: '#FFFFFF',
                          fontFamily: 'inherit',
                          fontSize: '0.86rem',
                          color: 'var(--text-primary)',
                        }}
                      />
                      <input
                        type="tel"
                        required
                        inputMode="tel"
                        placeholder="WhatsApp number *"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        maxLength={15}
                        style={{
                          width: '100%',
                          minWidth: 0,
                          padding: '10px 12px',
                          borderRadius: 12,
                          border: '1.5px solid var(--border-soft)',
                          background: '#FFFFFF',
                          fontFamily: 'inherit',
                          fontSize: '0.86rem',
                          color: 'var(--text-primary)',
                        }}
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Special instructions (less sweet, extra spicy...)"
                      value={instructions}
                      onChange={(e) => setInstructions(e.target.value)}
                      maxLength={300}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: 12,
                        border: '1.5px solid var(--border-soft)',
                        background: '#FFFFFF',
                        fontFamily: 'inherit',
                        fontSize: '0.86rem',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                </>
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="drawer-footer">
                {orderError && (
                  <div
                    style={{
                      background: '#FEF2F2',
                      color: '#991B1B',
                      border: '1px solid #FECACA',
                      borderRadius: 10,
                      padding: '8px 10px',
                      fontSize: '0.8rem',
                      marginBottom: 8,
                      fontWeight: 600,
                    }}
                  >
                    {orderError}
                  </div>
                )}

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
                {gstEnabled && (
                  <div className="bill-line">
                    <span>GST ({gstPercent}%)</span>
                    <span>₹{taxRupees}/-</span>
                  </div>
                )}

                <div className="bill-total">
                  <span>Estimated Total</span>
                  <span>₹{grandTotal}/-</span>
                </div>

                {isSupabaseConfigured && (
                  <button
                    type="button"
                    disabled={placing || isStoreClosed || isOrdersPaused || unavailableCartKeys.size > 0}
                    onClick={handlePlaceOrder}
                    className="btn-primary"
                    style={{ width: '100%', justifyContent: 'center', marginBottom: 8, padding: '12px 16px' }}
                  >
                    <span>
                      {placing
                        ? 'Placing Order...'
                        : `Place Order • ₹${grandTotal}/-`}
                    </span>
                  </button>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button
                    type="button"
                    onClick={onClearCart}
                    style={{
                      width: 48,
                      height: 48,
                      flexShrink: 0,
                      display: 'grid',
                      placeItems: 'center',
                      borderRadius: 'var(--radius-pill)',
                      border: '1.5px solid var(--border-soft)',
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
                    style={{ height: 48, padding: '0 18px', flex: 1 }}
                    onClick={(e) => {
                      const cleanName = customerName.trim();
                      const normalizedPhone = normalizeIndianPhone(customerPhone.trim());
                      if (!cleanName) {
                        e.preventDefault();
                        setOrderError('Please enter your Name before ordering via WhatsApp.');
                        return;
                      }
                      if (!normalizedPhone || normalizedPhone.length < 12) {
                        e.preventDefault();
                        setOrderError('Please enter a valid 10-digit WhatsApp mobile number before ordering.');
                        return;
                      }
                      setOrderError('');
                    }}
                  >
                    <MessageCircle size={18} />
                    <span>Order via WhatsApp</span>
                  </a>
                </div>
              </div>
            )}
          </>
        )}
      </aside>
    </div>
  );
}
