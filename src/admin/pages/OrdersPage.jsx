import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RefreshCw,
  Search,
  Printer,
  Check,
  X,
  Wallet,
  Clock,
  ChefHat,
  MessageCircle,
  Plus,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import {
  formatINR,
  formatISTDateTime,
  formatOrderType,
  formatStatusLabel,
  elapsedMinutes,
  stopOrderRingtone,
  randomIdempotencyKey,
  buildOrderReadyWhatsAppUrl,
} from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';

const STATUS_TABS = ['active', 'new', 'accepted', 'preparing', 'ready', 'completed', 'cancelled', 'all'];

export default function OrdersPage() {
  const { role } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const openAddItems = (o) => {
    const params = new URLSearchParams();
    params.set('type', o.order_type === 'takeaway' ? 'takeaway' : 'dine_in');
    if (o.table_number) params.set('table', String(o.table_number));
    if (o.customer_name) params.set('name', o.customer_name);
    if (o.customer_phone) params.set('phone', o.customer_phone);
    navigate(`/admin/pos?${params.toString()}`);
  };

  const [orders, setOrders] = useState([]);
  const [itemsByOrder, setItemsByOrder] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusTab, setStatusTab] = useState('active');
  const [viewMode, setViewMode] = useState('all'); // all | tables | takeaway
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 400);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelModal, setCancelModal] = useState(null); // { order, action: 'cancelled'|'rejected' }
  const [cancelReason, setCancelReason] = useState('');
  const [payModal, setPayModal] = useState(null);
  const [payMethod, setPayMethod] = useState('upi');
  const [payAmount, setPayAmount] = useState('');
  const [payRef, setPayRef] = useState('');
  const [printOrder, setPrintOrder] = useState(null);

  const loadOrders = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    setError('');
    try {
      const { data, error: err } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);
      if (err) throw err;

      const ids = (data || []).map((o) => o.id);
      let oiMap = {};
      if (ids.length) {
        const { data: items } = await supabase
          .from('order_items')
          .select('*')
          .in('order_id', ids)
          .order('created_at', { ascending: true });
        for (const it of items || []) {
          if (!oiMap[it.order_id]) oiMap[it.order_id] = [];
          oiMap[it.order_id].push(it);
        }
      }
      setOrders(data || []);
      setItemsByOrder(oiMap);
    } catch (err) {
      setError(err?.message || 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    if (!supabase) return;
    let timer = null;
    const scheduleReload = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        loadOrders();
      }, 400);
    };
    const channel = supabase
      .channel('admin-orders-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, scheduleReload)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders' }, scheduleReload)
      .subscribe();

    return () => {
      if (timer) window.clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [loadOrders]);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusTab === 'active' && ['completed', 'cancelled', 'rejected'].includes(o.order_status)) return false;
      else if (statusTab === 'cancelled' && !['cancelled', 'rejected'].includes(o.order_status)) return false;
      else if (!['active', 'all', 'cancelled'].includes(statusTab) && o.order_status !== statusTab) return false;

      if (viewMode === 'tables' && o.order_type !== 'dine_in') return false;
      if (viewMode === 'takeaway' && o.order_type !== 'takeaway') return false;

      if (!q) return true;
      return (
        o.order_number.toLowerCase().includes(q) ||
        (o.table_number || '').toLowerCase().includes(q) ||
        (o.customer_name || '').toLowerCase().includes(q) ||
        (o.customer_phone || '').toLowerCase().includes(q)
      );
    });
  }, [orders, statusTab, viewMode, debouncedSearch]);

  const groupedByTable = useMemo(() => {
    const map = {};
    for (const o of filtered) {
      if (o.order_type !== 'dine_in') continue;
      const key = o.table_number ? String(o.table_number).trim() : 'Unassigned';
      if (!map[key]) map[key] = [];
      map[key].push(o);
    }
    return Object.entries(map).sort(([a], [b]) => {
      const na = Number(a);
      const nb = Number(b);
      if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
      return a.localeCompare(b);
    });
  }, [filtered]);

  const transitionStatus = async (order, nextStatus, reason = null, prepMins = null) => {
    if (!navigator.onLine) {
      showToast('You are offline. Cannot update order status right now.', 'error');
      return;
    }
    const { error: err } = await supabase.rpc('transition_order_status', {
      p_order_id: order.id,
      p_next_status: nextStatus,
      p_cancel_reason: reason,
      p_estimated_prep_mins: prepMins,
    });
    if (err) {
      showToast(err.message, 'error');
      return;
    }
    if (['accepted', 'rejected', 'cancelled'].includes(nextStatus)) {
      stopOrderRingtone();
    }
    showToast(
      nextStatus === 'ready'
        ? order.customer_phone
          ? `${order.order_number} is READY! Tap the green WhatsApp button to notify the customer.`
          : `${order.order_number} is READY! Customer tracking page notified automatically.`
        : `${order.order_number} → ${formatStatusLabel(nextStatus)}`,
      'success'
    );
    setCancelModal(null);
    setCancelReason('');
    loadOrders();
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!navigator.onLine) {
      showToast('You are offline. Cannot record payments right now.', 'error');
      return;
    }
    if (!payModal) return;
    const paise = Math.round(Number(payAmount) * 100);
    if (!paise || paise <= 0) {
      showToast('Enter a valid amount.', 'error');
      return;
    }
    const { error: err } = await supabase.rpc('record_payment', {
      p_order_id: payModal.id,
      p_method: payMethod,
      p_amount_paise: paise,
      p_reference_no: payRef.trim() || null,
      p_idempotency_key: randomIdempotencyKey('pay'),
      p_confirm_now: true,
    });
    if (err) {
      showToast(err.message, 'error');
      return;
    }
    showToast(`Payment of ${formatINR(paise)} (${payMethod.toUpperCase()}) recorded!`, 'success');
    setPayModal(null);
    setPayRef('');
    loadOrders();
  };

  const handlePrint = (order) => {
    setPrintOrder(order);
    window.setTimeout(() => window.print(), 120);
  };

  return (
    <div>
      <div className="adm-toolbar" style={{ marginBottom: 10 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: 'All Orders' },
            { id: 'tables', label: 'By Table (Dine-In)' },
            { id: 'takeaway', label: 'Takeaway Only' },
          ].map((v) => (
            <button
              key={v.id}
              type="button"
              className={`adm-btn adm-btn-sm ${viewMode === v.id ? 'adm-btn-primary' : ''}`}
              onClick={() => setViewMode(v.id)}
            >
              {v.label}
            </button>
          ))}
        </div>
        <button type="button" className="adm-btn" onClick={loadOrders}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="adm-toolbar">
        <div className="adm-tabs-scroll">
          {STATUS_TABS.map((t) => (
            <button
              key={t}
              type="button"
              className={`adm-btn adm-btn-sm ${statusTab === t ? 'adm-btn-primary' : ''}`}
              onClick={() => setStatusTab(t)}
            >
              {t === 'active' ? 'Active Queue' : formatStatusLabel(t)}
            </button>
          ))}
        </div>
        <div className="adm-toolbar-group">
          <div className="adm-search-wrap">
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--adm-muted)' }} />
            <input
              className="adm-input adm-search-input"
              placeholder="Order #, table, name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {error && <div className="adm-alert danger">{error}</div>}

      {viewMode === 'tables' && !loading ? (
        groupedByTable.length === 0 ? (
          <div className="adm-card adm-empty">
            <h3>No Dine-In table orders</h3>
            <p>Orders assigned to Tables 1–10 will appear grouped here.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: 14 }}>
            {groupedByTable.map(([tbl, tOrders]) => {
              const total = tOrders.reduce((s, o) => s + Number(o.total_paise || 0), 0);
              const dueTotal = tOrders.reduce((s, o) => s + Math.max(0, Number(o.total_paise || 0) - Number(o.paid_paise || 0)), 0);
              return (
                <div key={tbl} className="adm-card" style={{ borderColor: '#FDBA74' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, paddingBottom: 8, borderBottom: '1px solid var(--adm-border)' }}>
                    <div>
                      <strong style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.1rem', color: '#9A3412' }}>
                        {tbl === 'Unassigned' ? 'Table Unassigned' : `Table ${tbl}`}
                      </strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--adm-muted)' }}>
                        {tOrders.length} order(s)
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <strong style={{ fontSize: '1.05rem' }}>{formatINR(total)}</strong>
                      {dueTotal > 0 && <div style={{ fontSize: '0.72rem', color: 'var(--adm-danger)', fontWeight: 700 }}>Due {formatINR(dueTotal)}</div>}
                    </div>
                  </div>
                  {tbl !== 'Unassigned' && tOrders.some((o) => !['completed', 'cancelled', 'rejected'].includes(o.order_status)) && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 8 }}>
                      <button
                        type="button"
                        className="adm-btn adm-btn-sm adm-btn-primary"
                        style={{ justifyContent: 'center' }}
                        onClick={() => openAddItems(tOrders[tOrders.length - 1])}
                      >
                        <Plus size={14} /> Add Items
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn-sm adm-btn-success"
                        style={{ justifyContent: 'center' }}
                        onClick={async () => {
                          try {
                            const { error: err } = await supabase.rpc('complete_table_orders', {
                              p_table_number: tbl,
                            });
                            if (err) throw err;
                            showToast(`Table ${tbl} completed and now empty!`, 'success');
                            loadOrders();
                          } catch (err) {
                            showToast(err?.message || 'Run migration 0009_stamp_500_and_tables_1_to_10.sql first.', 'error');
                          }
                        }}
                      >
                        <Check size={14} /> Complete Table
                      </button>
                    </div>
                  )}
                  <div style={{ display: 'grid', gap: 8 }}>
                    {tOrders.map((o, idx) => (
                      <div key={o.id} style={{ padding: 8, borderRadius: 10, background: 'var(--adm-surface-2)', border: '1px solid var(--adm-border)', fontSize: '0.8rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                          <button type="button" onClick={() => setSelectedOrder(o)} style={{ fontWeight: 700, color: 'var(--adm-primary)' }}>
                            #{idx + 1} • {o.order_number}
                          </button>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <span className="adm-badge" style={{ background: o.order_type === 'takeaway' ? '#EFF6FF' : '#FFF7ED', color: o.order_type === 'takeaway' ? '#1E40AF' : '#9A3412' }}>
                              {formatOrderType(o.order_type)}
                            </span>
                            <span className="adm-badge info">{formatStatusLabel(o.order_status)}</span>
                          </div>
                        </div>
                        <div style={{ marginTop: 3 }}>
                          <strong>{o.customer_name || 'Guest'}</strong> {o.customer_phone ? `• ${o.customer_phone}` : ''}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--adm-muted)', marginTop: 2 }}>
                          {(itemsByOrder[o.id] || []).map((it) => `${it.quantity}× ${it.item_name_snapshot}`).join(', ')}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, flexWrap: 'wrap', gap: 6 }}>
                          <span style={{ fontSize: '0.72rem', color: 'var(--adm-muted)' }}>
                            {formatISTDateTime(o.created_at)} • <strong>{formatINR(o.total_paise)}</strong>
                          </span>
                          {!['completed', 'cancelled', 'rejected'].includes(o.order_status) && (
                            <div style={{ display: 'inline-flex', gap: 4, flexWrap: 'wrap' }}>
                              {o.order_status === 'new' && (
                                <button type="button" className="adm-btn adm-btn-sm adm-btn-success" style={{ padding: '2px 7px', fontSize: '0.7rem' }} onClick={() => transitionStatus(o, 'accepted')}>
                                  Accept
                                </button>
                              )}
                              {o.order_status === 'accepted' && (
                                <button type="button" className="adm-btn adm-btn-sm adm-btn-primary" style={{ padding: '2px 7px', fontSize: '0.7rem' }} onClick={() => transitionStatus(o, 'preparing')}>
                                  Prep
                                </button>
                              )}
                              {o.order_status === 'preparing' && (
                                <button type="button" className="adm-btn adm-btn-sm adm-btn-success" style={{ padding: '2px 7px', fontSize: '0.7rem' }} onClick={() => transitionStatus(o, 'ready')}>
                                  Ready
                                </button>
                              )}
                              {['ready', 'served'].includes(o.order_status) && (
                                <button type="button" className="adm-btn adm-btn-sm adm-btn-success" style={{ padding: '2px 7px', fontSize: '0.7rem' }} onClick={() => transitionStatus(o, 'completed')}>
                                  Complete
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
      <div className="adm-card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[1, 2, 3, 4].map((i) => <div key={i} className="adm-skeleton" style={{ height: 42 }} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="adm-empty">
            <h3>No orders in this view</h3>
            <p>Guest orders, QR table orders, and POS counter orders will appear here live.</p>
          </div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Type / Source</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Elapsed</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((o) => {
                  const items = itemsByOrder[o.id] || [];
                  const due = Math.max(0, o.total_paise - o.paid_paise);
                  const mins = elapsedMinutes(o.created_at);
                  return (
                    <tr key={o.id}>
                      <td>
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(o)}
                          style={{ fontWeight: 700, color: 'var(--adm-primary)', textAlign: 'left' }}
                        >
                          {o.order_number}
                        </button>
                        <div style={{ fontSize: '0.74rem', color: 'var(--adm-muted)' }}>
                          {formatISTDateTime(o.created_at)}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>
                          {o.customer_name || 'Guest'}
                        </div>
                        {o.customer_phone ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
                            <a
                              href={`tel:${o.customer_phone}`}
                              style={{ fontSize: '0.77rem', color: 'var(--adm-primary)', textDecoration: 'none', fontWeight: 600 }}
                            >
                              {o.customer_phone}
                            </a>
                            <a
                              href={buildOrderReadyWhatsAppUrl(o, window.location.origin) || '#'}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ display: 'inline-flex', alignItems: 'center', color: '#16A34A' }}
                              title="Message on WhatsApp"
                              aria-label="Message on WhatsApp"
                            >
                              <MessageCircle size={13} />
                            </a>
                          </div>
                        ) : (
                          <div style={{ fontSize: '0.73rem', color: 'var(--adm-muted)' }}>No WhatsApp #</div>
                        )}
                      </td>
                      <td>
                        <strong>{formatOrderType(o.order_type)}</strong>
                        {o.order_type === 'dine_in' && o.table_number && (
                          <div style={{ marginTop: 2 }}>
                            <span style={{ background: '#FFF7ED', border: '1px solid #FDBA74', color: '#9A3412', borderRadius: 999, padding: '1px 7px', fontSize: '0.7rem', fontWeight: 700 }}>
                              Table {o.table_number}
                            </span>
                          </div>
                        )}
                        <div style={{ fontSize: '0.72rem', color: 'var(--adm-muted)', textTransform: 'uppercase', marginTop: 2 }}>
                          {o.source}
                        </div>
                      </td>
                      <td style={{ maxWidth: 220, fontSize: '0.8rem' }}>
                        {items.slice(0, 2).map((it) => `${it.quantity}× ${it.item_name_snapshot}`).join(', ')}
                        {items.length > 2 ? ` +${items.length - 2} more` : ''}
                      </td>
                      <td>
                        <strong>{formatINR(o.total_paise)}</strong>
                        {due > 0 && o.order_status !== 'cancelled' && o.order_status !== 'rejected' && (
                          <div style={{ fontSize: '0.72rem', color: 'var(--adm-danger)' }}>Due {formatINR(due)}</div>
                        )}
                      </td>
                      <td><span className={`adm-badge ${o.payment_status}`}>{formatStatusLabel(o.payment_status)}</span></td>
                      <td><span className={`adm-badge ${o.order_status}`}>{formatStatusLabel(o.order_status)}</span></td>
                      <td>
                        {['completed', 'cancelled', 'rejected'].includes(o.order_status) ? (
                          '—'
                        ) : (
                          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: mins > o.estimated_prep_mins ? 'var(--adm-danger)' : 'var(--adm-text-2)' }}>
                            <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                            {mins}m
                          </span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 5, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                          {o.order_status === 'new' && (
                            <>
                              <button type="button" className="adm-btn adm-btn-success adm-btn-sm" onClick={() => transitionStatus(o, 'accepted')}>
                                <Check size={13} /> Accept
                              </button>
                              <button type="button" className="adm-btn adm-btn-danger adm-btn-sm" onClick={() => setCancelModal({ order: o, action: 'rejected' })}>
                                <X size={13} />
                              </button>
                            </>
                          )}
                          {o.order_status === 'accepted' && (
                            <button type="button" className="adm-btn adm-btn-primary adm-btn-sm" onClick={() => transitionStatus(o, 'preparing')}>
                              <ChefHat size={13} /> Prep
                            </button>
                          )}
                          {o.order_status === 'preparing' && (
                            <button type="button" className="adm-btn adm-btn-success adm-btn-sm" onClick={() => transitionStatus(o, 'ready')}>
                              Ready
                            </button>
                          )}
                          {['new', 'accepted', 'preparing', 'ready'].includes(o.order_status) && buildOrderReadyWhatsAppUrl(o, window.location.origin) && (
                            <a
                              href={buildOrderReadyWhatsAppUrl(o, window.location.origin)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="adm-btn adm-btn-success adm-btn-sm"
                              style={{ textDecoration: 'none', background: '#25D366', borderColor: '#25D366' }}
                              title={o.order_status === 'ready' ? 'Send Order Ready alert on WhatsApp' : 'Send order status on WhatsApp'}
                            >
                              <MessageCircle size={13} /> WhatsApp
                            </a>
                          )}
                          {o.order_status === 'ready' && (
                            <button type="button" className="adm-btn adm-btn-primary adm-btn-sm" onClick={() => transitionStatus(o, 'completed')}>
                              Complete
                            </button>
                          )}
                          {o.order_status === 'served' && (
                            <button type="button" className="adm-btn adm-btn-primary adm-btn-sm" onClick={() => transitionStatus(o, 'completed')}>
                              Complete
                            </button>
                          )}
                          {due > 0 && !['cancelled', 'rejected'].includes(o.order_status) && (
                            <button
                              type="button"
                              className="adm-btn adm-btn-sm"
                              onClick={() => {
                                setPayModal(o);
                                setPayAmount(String(due / 100));
                              }}
                              title="Record Payment"
                            >
                              <Wallet size={13} /> Pay
                            </button>
                          )}
                          {['owner', 'manager', 'cashier'].includes(role) && !['completed', 'cancelled', 'rejected'].includes(o.order_status) && (
                            <button
                              type="button"
                              className="adm-btn adm-btn-sm"
                              onClick={() => openAddItems(o)}
                              title="Add extra items for this customer/table"
                            >
                              <Plus size={13} /> Items
                            </button>
                          )}
                          <button type="button" className="adm-btn adm-btn-sm" onClick={() => handlePrint(o)} title="Print Receipt">
                            <Printer size={13} />
                          </button>
                          {['owner', 'manager', 'cashier'].includes(role) && !['completed', 'cancelled', 'rejected'].includes(o.order_status) && (
                            <button
                              type="button"
                              className="adm-btn adm-btn-danger adm-btn-sm"
                              onClick={() => setCancelModal({ order: o, action: 'cancelled' })}
                              title="Cancel order"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="adm-modal-backdrop" onClick={() => setSelectedOrder(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-header">
              <div>
                <h3 className="adm-card-title">{selectedOrder.order_number}</h3>
                <span style={{ fontSize: '0.78rem', color: 'var(--adm-muted)' }}>
                  {formatOrderType(selectedOrder.order_type)} • {formatISTDateTime(selectedOrder.created_at)}
                </span>
              </div>
              <button type="button" onClick={() => setSelectedOrder(null)}><X size={20} /></button>
            </div>
            <div className="adm-modal-body">
              <div style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--adm-surface-2)', border: '1px solid var(--adm-border)', fontSize: '0.88rem' }}>
                <div><strong>Customer:</strong> {selectedOrder.customer_name || 'Guest'}</div>
                <div><strong>Mobile / WhatsApp:</strong> {selectedOrder.customer_phone || 'Not provided'}</div>
                <div>
                  <strong>Order Type:</strong> {formatOrderType(selectedOrder.order_type)}
                  {selectedOrder.order_type === 'dine_in' && selectedOrder.table_number
                    ? ` • Table ${selectedOrder.table_number}`
                    : ''}
                </div>
              </div>
              {selectedOrder.special_instructions && (
                <div className="adm-alert warn" style={{ marginBottom: 0 }}>
                  <strong>Note:</strong> {selectedOrder.special_instructions}
                </div>
              )}
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr><th>Item</th><th>Qty</th><th>Unit</th><th style={{ textAlign: 'right' }}>Total</th></tr>
                  </thead>
                  <tbody>
                    {(itemsByOrder[selectedOrder.id] || []).map((it) => (
                      <tr key={it.id}>
                        <td>
                          <strong>{it.item_name_snapshot}</strong>
                          <div style={{ fontSize: '0.74rem', color: 'var(--adm-muted)' }}>
                            {it.variant_label_snapshot}
                            {it.waffle_base ? ` • ${it.waffle_base}` : ''}
                            {it.selected_scoops?.length ? ` • ${it.selected_scoops.join(' + ')}` : ''}
                            {it.addons_snapshot?.length ? ` • +${it.addons_snapshot.map((a) => a.name).join(', ')}` : ''}
                          </div>
                        </td>
                        <td>{it.quantity}</td>
                        <td>{formatINR(it.unit_price_paise)}</td>
                        <td style={{ textAlign: 'right' }}>{formatINR(it.line_total_paise)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, borderTop: '1px solid var(--adm-border)', paddingTop: 10, fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>{formatINR(selectedOrder.subtotal_paise)}</span></div>
                {selectedOrder.parcel_paise > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Parcel</span><span>{formatINR(selectedOrder.parcel_paise)}</span></div>}
                {selectedOrder.discount_paise > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--adm-success)' }}><span>Discount</span><span>−{formatINR(selectedOrder.discount_paise)}</span></div>}
                {selectedOrder.tax_paise > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>GST</span><span>{formatINR(selectedOrder.tax_paise)}</span></div>}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.05rem', paddingTop: 4 }}><span>Total</span><span>{formatINR(selectedOrder.total_paise)}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--adm-text-2)' }}><span>Paid</span><span>{formatINR(selectedOrder.paid_paise)}</span></div>
              </div>
              {selectedOrder.cancel_reason && (
                <div className="adm-alert danger" style={{ marginBottom: 0 }}>
                  <strong>Reason:</strong> {selectedOrder.cancel_reason}
                </div>
              )}
            </div>
            <div className="adm-modal-footer">
              {buildOrderReadyWhatsAppUrl(selectedOrder, window.location.origin) && (
                <a
                  href={buildOrderReadyWhatsAppUrl(selectedOrder, window.location.origin)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="adm-btn adm-btn-success"
                  style={{ textDecoration: 'none', background: '#25D366', borderColor: '#25D366' }}
                >
                  <MessageCircle size={15} /> Notify on WhatsApp
                </a>
              )}
              <button type="button" className="adm-btn" onClick={() => handlePrint(selectedOrder)}><Printer size={15} /> Print</button>
              <button type="button" className="adm-btn adm-btn-primary" onClick={() => setSelectedOrder(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel / Reject Modal */}
      {cancelModal && (
        <div className="adm-modal-backdrop" onClick={() => setCancelModal(null)}>
          <div className="adm-modal" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-header">
              <h3 className="adm-card-title">
                {cancelModal.action === 'rejected' ? 'Reject' : 'Cancel'} {cancelModal.order.order_number}
              </h3>
              <button type="button" onClick={() => setCancelModal(null)}><X size={18} /></button>
            </div>
            <div className="adm-modal-body">
              <div className="adm-field">
                <label className="adm-label">Mandatory Reason *</label>
                <textarea
                  className="adm-textarea"
                  rows={3}
                  placeholder="Enter reason for cancellation/rejection..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                />
              </div>
            </div>
            <div className="adm-modal-footer">
              <button type="button" className="adm-btn" onClick={() => setCancelModal(null)}>Back</button>
              <button
                type="button"
                className="adm-btn adm-btn-danger"
                disabled={cancelReason.trim().length < 3}
                onClick={() => transitionStatus(cancelModal.order, cancelModal.action, cancelReason.trim())}
              >
                Confirm {cancelModal.action === 'rejected' ? 'Reject' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {payModal && (
        <div className="adm-modal-backdrop" onClick={() => setPayModal(null)}>
          <div className="adm-modal" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-header">
              <h3 className="adm-card-title">Confirm Payment — {payModal.order_number}</h3>
              <button type="button" onClick={() => setPayModal(null)}><X size={18} /></button>
            </div>
            <form onSubmit={handleRecordPayment}>
              <div className="adm-modal-body">
                <div className="adm-field">
                  <label className="adm-label">Payment Method</label>
                  <select className="adm-select" value={payMethod} onChange={(e) => setPayMethod(e.target.value)}>
                    <option value="cash">Cash</option>
                    <option value="upi">UPI (Verified Receipt)</option>
                    <option value="card">Card</option>
                  </select>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Amount Received (₹)</label>
                  <input className="adm-input" type="number" step="0.01" min="1" required value={payAmount} onChange={(e) => setPayAmount(e.target.value)} />
                </div>
                <div className="adm-field">
                  <label className="adm-label">UTR / Reference No (optional)</label>
                  <input className="adm-input" value={payRef} onChange={(e) => setPayRef(e.target.value)} />
                </div>
              </div>
              <div className="adm-modal-footer">
                <button type="button" className="adm-btn" onClick={() => setPayModal(null)}>Cancel</button>
                <button type="submit" className="adm-btn adm-btn-success">Confirm Payment</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Hidden Printable Receipt */}
      {printOrder && (
        <div className="printable-area print-only">
          <div style={{ maxWidth: 300, margin: '0 auto', fontFamily: 'monospace', fontSize: 12 }}>
            <h2 style={{ textAlign: 'center', marginBottom: 2 }}>Chill-In Ice Cream Rolls</h2>
            <p style={{ textAlign: 'center', marginBottom: 8 }}>Tenali • 6305544902</p>
            <hr />
            <div>Order: {printOrder.order_number}</div>
            <div>Type: {formatOrderType(printOrder.order_type)}</div>
            <div>Customer: {printOrder.customer_name || 'Guest'}</div>
            <div>Mobile / WA: {printOrder.customer_phone || '—'}</div>
            <div>Date: {formatISTDateTime(printOrder.created_at)}</div>
            <hr />
            {(itemsByOrder[printOrder.id] || []).map((it) => (
              <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', margin: '4px 0' }}>
                <span>{it.quantity}× {it.item_name_snapshot} ({it.variant_label_snapshot})</span>
                <span>{formatINR(it.line_total_paise)}</span>
              </div>
            ))}
            <hr />
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>{formatINR(printOrder.subtotal_paise)}</span></div>
            {printOrder.parcel_paise > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Parcel</span><span>{formatINR(printOrder.parcel_paise)}</span></div>}
            {printOrder.discount_paise > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Discount</span><span>-{formatINR(printOrder.discount_paise)}</span></div>}
            {printOrder.tax_paise > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>GST</span><span>{formatINR(printOrder.tax_paise)}</span></div>}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginTop: 4 }}>
              <span>TOTAL</span><span>{formatINR(printOrder.total_paise)}</span>
            </div>
            <p style={{ textAlign: 'center', marginTop: 10 }}>Thank you for chilling with us!</p>
          </div>
        </div>
      )}
    </div>
  );
}
