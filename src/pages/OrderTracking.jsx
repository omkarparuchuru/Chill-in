import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  ChefHat,
  Sparkles,
  XCircle,
  RefreshCw,
  ArrowLeft,
  Bell,
  BellRing,
  Volume2,
  WifiOff,
  Star,
  ExternalLink,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { getGuestOrderHistory, updateGuestOrderStatus } from '../lib/guestOrders';
import {
  formatINR,
  formatISTDateTime,
  formatOrderType,
  formatStatusLabel,
  playOrderReadyChime,
  startOrderRingtone,
  stopOrderRingtone,
  unlockOrderAudio,
  sendBrowserNotification,
} from '../lib/format';
import { useToast } from '../context/ToastContext';

const STEPS = [
  { key: 'new', label: 'Order Placed', icon: Clock },
  { key: 'accepted', label: 'Accepted', icon: CheckCircle2 },
  { key: 'preparing', label: 'Preparing', icon: ChefHat },
  { key: 'ready', label: 'Ready', icon: Sparkles },
  { key: 'completed', label: 'Completed', icon: CheckCircle2 },
];

export default function OrderTracking() {
  const { token } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const isOnline = useOnlineStatus();
  const [notifPerm, setNotifPerm] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );
  const [readyRinging, setReadyRinging] = useState(false);
  const [googleReviewUrl, setGoogleReviewUrl] = useState('');
  const [guestOrders] = useState(() => getGuestOrderHistory());
  const prevStatusRef = useRef(null);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;
    const loadReviewUrl = async () => {
      try {
        const { data } = await supabase
          .from('public_store_settings')
          .select('google_review_url')
          .limit(1)
          .maybeSingle();
        if (active && data?.google_review_url) {
          setGoogleReviewUrl(data.google_review_url);
        }
      } catch {
        // Optional column before 0008 migration
      }
    };
    loadReviewUrl();
    return () => {
      active = false;
    };
  }, []);

  // Unlock loud WAV ringtone on first tap anywhere on tracking page
  useEffect(() => {
    const onGesture = () => {
      unlockOrderAudio();
    };
    window.addEventListener('pointerdown', onGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', onGesture);
      stopOrderRingtone();
    };
  }, []);

  const stopReadyAlarm = () => {
    stopOrderRingtone();
    setReadyRinging(false);
  };

  const enableAlerts = async () => {
    await unlockOrderAudio();
    playOrderReadyChime();
    if (typeof window === 'undefined' || !('Notification' in window)) {
      showToast('In-page sound alerts enabled (browser notifications unsupported on this device).', 'info');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setNotifPerm(result);
      if (result === 'granted') {
        sendBrowserNotification(
          'Chill-In Alerts Enabled',
          'We will notify you right here as soon as your order is ready!',
          'chillin-alerts-on'
        );
        showToast('Ready notifications enabled!', 'success');
      } else {
        showToast('Browser notifications blocked — keep this tab open for sound alerts.', 'warning');
      }
    } catch {
      showToast('Could not request notification permission.', 'warning');
    }
  };

  const fetchStatus = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase || !token) {
      setError('Live order tracking requires a connected database and valid order token.');
      setLoading(false);
      return;
    }
    try {
      const { data, error: err } = await supabase.rpc('get_order_status_by_token', {
        p_order_token: token,
      });
      if (err) {
        setError(err.message);
      } else if (!data) {
        setError('Order not found. Please check your order tracking link.');
      } else {
        const prev = prevStatusRef.current;
        if (prev && prev !== data.order_status) {
          if (data.order_status === 'ready') {
            startOrderRingtone();
            setReadyRinging(true);
            sendBrowserNotification(
              `Order ${data.order_number} is READY!`,
              data.table_number
                ? `Coming to Table ${data.table_number} shortly.`
                : 'Please collect your fresh order at the Chill-In counter!',
              `chillin-ready-${data.order_number}`
            );
            showToast(`Your order ${data.order_number} is READY!`, 'success', 10000);
          } else {
            if (['completed', 'served', 'cancelled', 'rejected'].includes(data.order_status)) {
              stopOrderRingtone();
              setReadyRinging(false);
            }
            const label = formatStatusLabel(data.order_status);
            sendBrowserNotification(
              `Order ${data.order_number}: ${label}`,
              `Status updated to ${label}.`,
              `chillin-status-${data.order_number}`
            );
            showToast(`Order status updated: ${label}`, 'info');
          }
        }
        prevStatusRef.current = data.order_status;
        setOrder(data);
        if (data?.status) updateGuestOrderStatus(token, data.status);
        setError('');
      }
    } catch (ex) {
      setError(ex?.message || 'Unable to check order status right now.');
    } finally {
      setLoading(false);
    }
  }, [token, showToast]);

  useEffect(() => {
    fetchStatus();
    if (!isSupabaseConfigured || !supabase) return;
    const timer = window.setInterval(fetchStatus, 5000);
    return () => window.clearInterval(timer);
  }, [fetchStatus]);

  const currentStepIdx = order
    ? STEPS.findIndex((s) => s.key === (order.order_status === 'served' ? 'ready' : order.order_status))
    : -1;
  const isCancelled = order && ['cancelled', 'rejected'].includes(order.order_status);
  const isReady = order && order.order_status === 'ready';

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-cream)', padding: '24px 16px 60px' }}>
      <div style={{ maxWidth: 620, margin: '0 auto' }}>
        {!isOnline && (
          <div className="cust-status-bar offline" style={{ borderRadius: 12, marginBottom: 14 }} role="status">
            <WifiOff size={15} />
            <span>You are offline — showing last loaded order status. Reconnect to refresh.</span>
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              textDecoration: 'none',
              color: 'var(--bg-cocoa)',
              fontWeight: 600,
              fontSize: '0.92rem',
            }}
          >
            <ArrowLeft size={16} />
            Back to Menu
          </Link>
          <button
            type="button"
            onClick={fetchStatus}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 12px',
              borderRadius: 999,
              border: '1px solid var(--border-soft)',
              background: '#fff',
              fontSize: '0.84rem',
              fontWeight: 600,
              color: 'var(--bg-cocoa)',
            }}
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>

        <div
          style={{
            background: '#FFFFFF',
            border: '1.5px solid var(--border-soft)',
            borderRadius: 24,
            padding: 24,
            boxShadow: 'var(--shadow-md)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 18, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img
                src="/images/logo.jpg"
                alt="Chill-In"
                style={{ width: 46, height: 46, borderRadius: 12, objectFit: 'cover', border: '1px solid var(--border-soft)' }}
              />
              <div>
                <h1 style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.35rem', color: 'var(--bg-cocoa)' }}>
                  Live Order Tracking
                </h1>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Auto-updates every 5 seconds
                </span>
              </div>
            </div>

            {order && !isCancelled && order.order_status !== 'completed' && (
              notifPerm === 'granted' ? (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '6px 12px',
                    borderRadius: 999,
                    background: '#ECFDF5',
                    color: '#065F46',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                  }}
                >
                  <BellRing size={14} /> Alerts On
                </span>
              ) : (
                <button
                  type="button"
                  onClick={enableAlerts}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '7px 13px',
                    borderRadius: 999,
                    background: 'var(--accent-berry)',
                    color: '#fff',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                  }}
                >
                  <Bell size={14} /> Notify When Ready
                </button>
              )
            )}
          </div>

          {isReady && (
            <div
              className={readyRinging ? 'cust-ready-ringing' : ''}
              style={{
                background: readyRinging ? 'linear-gradient(135deg, #059669 0%, #10B981 100%)' : '#ECFDF5',
                border: '2px solid #10B981',
                borderRadius: 16,
                padding: '14px 16px',
                marginBottom: 18,
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
                color: readyRinging ? '#FFFFFF' : '#065F46',
              }}
            >
              <BellRing size={26} color={readyRinging ? '#FFFFFF' : '#10B981'} style={{ flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 160 }}>
                <strong style={{ display: 'block', fontSize: '1.02rem' }}>
                  Your order is READY!
                </strong>
                <span style={{ fontSize: '0.86rem', opacity: readyRinging ? 0.94 : 1 }}>
                  Please collect your fresh order at the Chill-In counter.
                </span>
              </div>
              {readyRinging ? (
                <button
                  type="button"
                  onClick={stopReadyAlarm}
                  style={{
                    padding: '9px 16px',
                    borderRadius: 999,
                    background: '#FFFFFF',
                    color: '#065F46',
                    fontWeight: 700,
                    fontSize: '0.84rem',
                    boxShadow: '0 4px 14px rgba(0,0,0,0.16)',
                  }}
                >
                  Got It — Stop Sound
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    startOrderRingtone();
                    setReadyRinging(true);
                  }}
                  title="Replay loud alert"
                  style={{ color: '#065F46', padding: 6 }}
                >
                  <Volume2 size={18} />
                </button>
              )}
            </div>
          )}

          {loading ? (
            <p style={{ color: 'var(--text-secondary)', padding: '24px 0', textAlign: 'center' }}>
              Checking live order status...
            </p>
          ) : error ? (
            <div style={{ textAlign: 'center', padding: '24px 12px' }}>
              <XCircle size={38} color="#EF4444" style={{ margin: '0 auto 10px' }} />
              <p style={{ color: '#991B1B', fontWeight: 600 }}>{error}</p>
            </div>
          ) : (
            order && (
              <>
                <div
                  style={{
                    background: 'var(--bg-blush)',
                    borderRadius: 16,
                    padding: 16,
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 10,
                    marginBottom: 20,
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                      ORDER NUMBER
                    </div>
                    <div style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.25rem', color: 'var(--bg-cocoa)' }}>
                      {order.order_number}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {formatOrderType(order.order_type)}
                      {order.table_number ? ` • Table ${order.table_number}` : ''} •{' '}
                      {formatISTDateTime(order.created_at)}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '5px 12px',
                        borderRadius: 999,
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        background: isCancelled ? '#FEE2E2' : '#D1FAE5',
                        color: isCancelled ? '#991B1B' : '#065F46',
                      }}
                    >
                      {formatStatusLabel(order.order_status)}
                    </span>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                      Est. Prep: <strong>{order.estimated_prep_mins} mins</strong>
                    </div>
                  </div>
                </div>

                {isCancelled ? (
                  <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 14, padding: 14, marginBottom: 20 }}>
                    <strong style={{ color: '#991B1B' }}>Order {formatStatusLabel(order.order_status)}</strong>
                    {order.cancel_reason && (
                      <p style={{ color: '#7F1D1D', fontSize: '0.88rem', marginTop: 4 }}>
                        Reason: {order.cancel_reason}
                      </p>
                    )}
                  </div>
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, marginBottom: 24, flexWrap: 'wrap' }}>
                    {STEPS.map((step, idx) => {
                      const done = idx <= currentStepIdx;
                      const Icon = step.icon;
                      return (
                        <div
                          key={step.key}
                          style={{
                            flex: 1,
                            minWidth: 72,
                            textAlign: 'center',
                            opacity: done ? 1 : 0.4,
                          }}
                        >
                          <div
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: '50%',
                              margin: '0 auto 6px',
                              display: 'grid',
                              placeItems: 'center',
                              background: done ? 'var(--accent-berry)' : 'var(--border-soft)',
                              color: done ? '#fff' : 'var(--text-secondary)',
                            }}
                          >
                            <Icon size={17} />
                          </div>
                          <div style={{ fontSize: '0.73rem', fontWeight: 600, color: 'var(--bg-cocoa)' }}>
                            {step.label}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <h2 style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1rem', marginBottom: 10 }}>
                  Ordered Items
                </h2>
                <div style={{ borderTop: '1px solid var(--border-soft)', marginBottom: 14 }}>
                  {(order.items || []).map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        padding: '10px 0',
                        borderBottom: '1px solid var(--border-soft)',
                        fontSize: '0.9rem',
                      }}
                    >
                      <span>
                        <strong>{item.quantity}×</strong> {item.name}{' '}
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                          ({item.variant})
                        </span>
                      </span>
                      <strong>{formatINR(item.line_total_paise)}</strong>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.9rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Subtotal</span>
                    <span>{formatINR(order.subtotal_paise)}</span>
                  </div>
                  {order.parcel_paise > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Parcel Charges</span>
                      <span>{formatINR(order.parcel_paise)}</span>
                    </div>
                  )}
                  {order.discount_paise > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#059669' }}>
                      <span>Discount</span>
                      <span>−{formatINR(order.discount_paise)}</span>
                    </div>
                  )}
                  {order.tax_paise > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>GST</span>
                      <span>{formatINR(order.tax_paise)}</span>
                    </div>
                  )}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontWeight: 700,
                      fontSize: '1.08rem',
                      paddingTop: 8,
                      marginTop: 4,
                      borderTop: '1px dashed var(--border-soft)',
                    }}
                  >
                    <span>Total Payable</span>
                    <span>{formatINR(order.total_paise)}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    Payment Status: <strong>{formatStatusLabel(order.payment_status)}</strong>
                  </div>
                </div>

                {order.order_status === 'completed' && googleReviewUrl && (
                  <div
                    style={{
                      marginTop: 20,
                      padding: 16,
                      borderRadius: 16,
                      background: '#FFFBEB',
                      border: '1px solid #FDE68A',
                      textAlign: 'center',
                    }}
                  >
                    <Star size={22} color="#D97706" style={{ margin: '0 auto 6px' }} />
                    <div style={{ fontWeight: 700, fontSize: '0.96rem', color: '#78350F' }}>
                      Enjoyed your order at Chill-In Tenali?
                    </div>
                    <p style={{ fontSize: '0.82rem', color: '#92400E', margin: '4px 0 12px' }}>
                      Share an honest review on Google — every customer&apos;s feedback helps us improve.
                    </p>
                    <a
                      href={googleReviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '9px 18px',
                        borderRadius: 999,
                        background: '#D97706',
                        color: '#FFFFFF',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        textDecoration: 'none',
                      }}
                    >
                      Write a Google Review <ExternalLink size={14} />
                    </a>
                  </div>
                )}
              </>
            )
          )}
        </div>

        {guestOrders.length > 1 && (
          <div
            style={{
              marginTop: 18,
              background: '#FFFFFF',
              border: '1.5px solid var(--border-soft)',
              borderRadius: 20,
              padding: 18,
            }}
          >
            <h2 style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1rem', color: 'var(--bg-cocoa)', marginBottom: 10 }}>
              All My Orders ({guestOrders.length})
            </h2>
            <div style={{ display: 'grid', gap: 8 }}>
              {guestOrders.map((o) => {
                const isCurrent = o.order_token === token;
                return (
                  <Link
                    key={o.order_token}
                    to={`/order/${o.order_token}`}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 12px',
                      borderRadius: 12,
                      textDecoration: 'none',
                      background: isCurrent ? 'var(--bg-blush)' : 'var(--bg-cream)',
                      border: isCurrent ? '1.5px solid var(--accent-berry)' : '1px solid var(--border-soft)',
                      color: 'var(--bg-cocoa)',
                      fontSize: '0.84rem',
                    }}
                  >
                    <div>
                      <strong>{o.order_number}</strong>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                        {o.order_type ? formatOrderType(o.order_type) : 'Order'}
                        {o.table_number ? ` • Table ${o.table_number}` : ''}
                        {o.total_paise ? ` • ${formatINR(o.total_paise)}` : ''}
                      </div>
                    </div>
                    <span style={{ fontSize: '0.74rem', fontWeight: 700, color: isCurrent ? 'var(--accent-berry)' : 'var(--text-secondary)' }}>
                      {isCurrent ? 'Viewing' : 'Track →'}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
