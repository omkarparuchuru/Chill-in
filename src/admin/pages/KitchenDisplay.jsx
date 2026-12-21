import React, { useEffect, useState, useCallback, useRef } from 'react';
import { RefreshCw, Clock, ChefHat, CheckCircle2, AlertTriangle, BellRing } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { elapsedMinutes, formatOrderType, startOrderRingtone, stopOrderRingtone, unlockOrderAudio, sendBrowserNotification } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

const COLUMNS = [
  { key: 'new', title: 'New Orders', color: '#3B82F6', next: 'accepted', nextLabel: 'Accept' },
  { key: 'accepted', title: 'Accepted', color: '#8B5CF6', next: 'preparing', nextLabel: 'Start Prep' },
  { key: 'preparing', title: 'Preparing', color: '#F59E0B', next: 'ready', nextLabel: 'Mark Ready & Alert' },
  { key: 'ready', title: 'Ready for Pickup', color: '#10B981', next: null, nextLabel: null },
];

export default function KitchenDisplay() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [tick, setTick] = useState(0);
  const knownIdsRef = useRef(new Set());
  const firstLoadRef = useRef(true);

  // Strictly uses get_kitchen_orders() RPC so ZERO financial info is ever exposed to Kitchen Staff
  const loadKitchenOrders = useCallback(async ({ silent = false } = {}) => {
    if (!supabase) return;
    try {
      const { data, error } = await supabase.rpc('get_kitchen_orders');
      if (error) {
        setErrorMsg(error.message || 'Unable to load kitchen orders.');
        if (!silent) showToast(error.message, 'error');
        return;
      }

      const list = Array.isArray(data) ? data : [];
      const currentIds = new Set(list.map((o) => o.id));

      // Detect newly arrived orders (works even when Realtime is blocked by RLS for kitchen role)
      if (!firstLoadRef.current) {
        const newArrivals = list.filter((o) => !knownIdsRef.current.has(o.id) && o.order_status === 'new');
        if (newArrivals.length > 0) {
          startOrderRingtone();
          const summary = newArrivals.map((n) => n.order_number).join(', ');
          showToast(`NEW ORDER: ${summary}`, 'warning');
          sendBrowserNotification('New Kitchen Order!', summary, `kds-${newArrivals[0].id}`);
        }
      }
      firstLoadRef.current = false;
      knownIdsRef.current = currentIds;

      setOrders(list);
      setErrorMsg('');
      setLastSyncedAt(new Date());
    } catch (err) {
      const msg = err?.message || 'Network error while refreshing kitchen orders.';
      setErrorMsg(msg);
      if (!silent) showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  // Unlock Web Audio on first click/tap so the loud order alarm plays automatically
  useEffect(() => {
    const onGesture = () => {
      unlockOrderAudio();
    };
    window.addEventListener('pointerdown', onGesture, { once: true });
    return () => window.removeEventListener('pointerdown', onGesture);
  }, []);

  // Initial load + 4-second live polling fallback (guarantees Kitchen role always sees new orders!)
  useEffect(() => {
    loadKitchenOrders();
    const pollTimer = window.setInterval(() => loadKitchenOrders({ silent: true }), 4000);
    const clockTimer = window.setInterval(() => setTick((t) => t + 1), 30000);
    return () => {
      window.clearInterval(pollTimer);
      window.clearInterval(clockTimer);
    };
  }, [loadKitchenOrders]);

  // Instant Realtime boost for owner/manager/cashier sessions
  useEffect(() => {
    if (!supabase) return;
    const channel = supabase
      .channel('kitchen-display-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, () => {
        loadKitchenOrders({ silent: true });
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders' }, () => {
        loadKitchenOrders({ silent: true });
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadKitchenOrders]);

  const advance = async (orderId, nextStatus) => {
    if (!navigator.onLine) {
      showToast('You are offline. Reconnect before updating kitchen status.', 'error');
      return;
    }
    try {
      const { error } = await supabase.rpc('transition_order_status', {
        p_order_id: orderId,
        p_next_status: nextStatus,
      });
      if (error) {
        showToast(error.message, 'error');
        return;
      }
      showToast(
        nextStatus === 'ready'
          ? 'Order marked READY! Customer tracking & counter alerts triggered.'
          : `Order moved to ${nextStatus.toUpperCase()}`,
        'success'
      );
      if (nextStatus === 'accepted') stopOrderRingtone();
      await loadKitchenOrders({ silent: true });
    } catch (err) {
      showToast(err?.message || 'Failed to update order status.', 'error');
    }
  };

  return (
    <div>
      <div className="adm-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <ChefHat size={20} color="var(--adm-primary)" />
          <span style={{ fontWeight: 600 }}>Live Kitchen Display ({orders.length} active tickets)</span>
          {lastSyncedAt && (
            <span style={{ fontSize: '0.78rem', color: 'var(--adm-muted)' }}>
              Auto-sync every 4s • Last: {lastSyncedAt.toLocaleTimeString('en-IN')}
            </span>
          )}
        </div>
        <button type="button" className="adm-btn" onClick={() => loadKitchenOrders()}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {errorMsg && (
        <div className="adm-alert danger">
          <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Kitchen Feed Error:</strong> {errorMsg}
          </div>
        </div>
      )}

      {loading ? (
        <div className="kds-grid">
          {COLUMNS.map((c) => <div key={c.key} className="adm-skeleton" style={{ height: 320 }} />)}
        </div>
      ) : (
        <div className="kds-grid" data-tick={tick}>
          {COLUMNS.map((col) => {
            const colOrders = orders.filter((o) => o.order_status === col.key);
            return (
              <div className="kds-col" key={col.key}>
                <div className="kds-col-header" style={{ borderBottomColor: col.color }}>
                  <span>{col.title}</span>
                  <span className="adm-badge info">{colOrders.length}</span>
                </div>

                {colOrders.length === 0 ? (
                  <p style={{ textAlign: 'center', color: 'var(--adm-muted)', fontSize: '0.84rem', padding: '24px 0' }}>
                    No orders
                  </p>
                ) : (
                  colOrders.map((o) => {
                    const mins = elapsedMinutes(o.created_at);
                    const est = o.estimated_prep_mins || 15;
                    const delayClass = mins > est ? 'late-delay' : mins > est * 0.75 ? 'warn-delay' : '';
                    return (
                      <div key={o.id} className={`kds-card ${delayClass}`}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                          <strong style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.05rem' }}>
                            {o.order_number}
                          </strong>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              color: mins > est ? 'var(--adm-danger)' : mins > est * 0.75 ? '#D97706' : 'var(--adm-text-2)',
                            }}
                          >
                            <Clock size={12} /> {mins}m / {est}m
                          </span>
                        </div>

                        <div style={{ fontSize: '0.78rem', color: 'var(--adm-muted)', marginBottom: 8, fontWeight: 600 }}>
                          {formatOrderType(o.order_type)}
                          {o.table_number ? ` • TABLE ${o.table_number}` : ''}
                          {o.source ? ` • ${o.source.toUpperCase()}` : ''}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 10 }}>
                          {(o.items || []).map((it, idx) => (
                            <div key={idx} style={{ fontSize: '0.9rem', borderTop: idx > 0 ? '1px dashed var(--adm-border)' : 'none', paddingTop: idx > 0 ? 4 : 0 }}>
                              <strong>{it.quantity}× {it.name}</strong>
                              <span style={{ color: 'var(--adm-muted)', fontSize: '0.8rem' }}> ({it.variant})</span>
                              {it.waffle_base && <div style={{ fontSize: '0.76rem', color: 'var(--adm-primary)' }}>Base: {it.waffle_base}</div>}
                              {it.selected_scoops?.length > 0 && <div style={{ fontSize: '0.76rem', color: 'var(--adm-primary)' }}>Scoops: {it.selected_scoops.join(' + ')}</div>}
                              {it.addons?.length > 0 && <div style={{ fontSize: '0.76rem', color: '#059669' }}>+ {it.addons.join(', ')}</div>}
                            </div>
                          ))}
                        </div>

                        {o.special_instructions && (
                          <div style={{ background: 'var(--adm-warn-soft)', padding: '6px 8px', borderRadius: 8, fontSize: '0.8rem', marginBottom: 10, color: '#92400E', fontWeight: 600 }}>
                            Note: {o.special_instructions}
                          </div>
                        )}

                        {col.key === 'ready' && (
                          <div style={{ background: 'var(--adm-success-soft)', color: 'var(--adm-success)', padding: '6px 8px', borderRadius: 8, fontSize: '0.78rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <BellRing size={14} /> Ready — counter notified
                          </div>
                        )}

                        {col.next && (
                          <button
                            type="button"
                            className={`adm-btn ${col.next === 'ready' ? 'adm-btn-success' : 'adm-btn-primary'}`}
                            style={{ width: '100%' }}
                            onClick={() => advance(o.id, col.next)}
                          >
                            <CheckCircle2 size={15} /> {col.nextLabel}
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
