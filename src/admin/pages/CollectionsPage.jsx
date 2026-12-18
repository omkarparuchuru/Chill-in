import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { RefreshCw, Wallet, Calculator, RotateCcw, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import {
  formatINR,
  formatISTDateTime,
  formatStatusLabel,
  getDateRangeIST,
  getTodayISTDateString,
  rupeesToPaise,
} from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function CollectionsPage() {
  const { role } = useAuth();
  const { showToast } = useToast();
  const canRefund = role === 'owner' || role === 'manager';

  const [tab, setTab] = useState('payments'); // payments | closing
  const [datePreset, setDatePreset] = useState('today');
  const [methodFilter, setMethodFilter] = useState('all');

  const [payments, setPayments] = useState([]);
  const [refunds, setRefunds] = useState([]);
  const [orders, setOrders] = useState([]);
  const [expensesToday, setExpensesToday] = useState([]);
  const [closings, setClosings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [refundModal, setRefundModal] = useState(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundMethod, setRefundMethod] = useState('cash');
  const [refundReason, setRefundReason] = useState('');

  // Daily closing inputs
  const [closingDate, setClosingDate] = useState(getTodayISTDateString());
  const [openingCash, setOpeningCash] = useState('0');
  const [withdrawals, setWithdrawals] = useState('0');
  const [actualCash, setActualCash] = useState('');
  const [closingNotes, setClosingNotes] = useState('');
  const [savingClose, setSavingClose] = useState(false);

  const range = useMemo(() => getDateRangeIST(datePreset), [datePreset]);

  const loadData = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const todayStr = getTodayISTDateString();
    const [payRes, refRes, ordRes, expRes, closeRes] = await Promise.all([
      supabase
        .from('payments')
        .select('*, orders(order_number, order_type, customer_name)')
        .gte('created_at', range.start)
        .lte('created_at', range.end)
        .order('created_at', { ascending: false }),
      supabase
        .from('refunds')
        .select('*, orders(order_number)')
        .gte('created_at', range.start)
        .lte('created_at', range.end)
        .order('created_at', { ascending: false }),
      supabase
        .from('orders')
        .select('id, order_number, total_paise, paid_paise, order_status, payment_status, created_at')
        .gte('created_at', range.start)
        .lte('created_at', range.end),
      supabase
        .from('expenses')
        .select('amount_paise, payment_method, expense_date')
        .eq('expense_date', closingDate || todayStr),
      supabase.from('daily_closings').select('*').order('closing_date', { ascending: false }).limit(30),
    ]);

    setPayments(payRes.data || []);
    setRefunds(refRes.data || []);
    setOrders(ordRes.data || []);
    setExpensesToday(expRes.data || []);
    setClosings(closeRes.data || []);
    setLoading(false);
  }, [range.start, range.end, closingDate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const stats = useMemo(() => {
    const confirmed = payments.filter((p) => p.status === 'confirmed');
    const cash = confirmed.filter((p) => p.method === 'cash').reduce((s, p) => s + Number(p.amount_paise), 0);
    const upi = confirmed.filter((p) => p.method === 'upi').reduce((s, p) => s + Number(p.amount_paise), 0);
    const card = confirmed.filter((p) => p.method === 'card').reduce((s, p) => s + Number(p.amount_paise), 0);
    const online = confirmed.filter((p) => p.method === 'online').reduce((s, p) => s + Number(p.amount_paise), 0);
    const totalCollected = cash + upi + card + online;
    const totalRefunds = refunds.reduce((s, r) => s + Number(r.amount_paise), 0);
    const cashRefunds = refunds.filter((r) => r.method === 'cash').reduce((s, r) => s + Number(r.amount_paise), 0);
    const activeOrders = orders.filter((o) => !['cancelled', 'rejected'].includes(o.order_status));
    const totalRevenue = activeOrders.reduce((s, o) => s + Number(o.total_paise), 0);
    const pendingAmount = activeOrders.reduce((s, o) => s + Math.max(0, Number(o.total_paise) - Number(o.paid_paise)), 0);
    const cashExpenses = expensesToday
      .filter((e) => e.payment_method === 'cash')
      .reduce((s, e) => s + Number(e.amount_paise), 0);

    return {
      cash, upi, card, online, totalCollected, totalRefunds, cashRefunds,
      netCollection: totalCollected - totalRefunds,
      totalRevenue, pendingAmount, cashExpenses,
    };
  }, [payments, refunds, orders, expensesToday]);

  const filteredPayments = useMemo(
    () => payments.filter((p) => (methodFilter === 'all' ? true : p.method === methodFilter)),
    [payments, methodFilter]
  );

  const openingPaise = rupeesToPaise(openingCash);
  const withdrawalPaise = rupeesToPaise(withdrawals);
  const expectedClosingPaise =
    openingPaise + stats.cash - stats.cashExpenses - stats.cashRefunds - withdrawalPaise;
  const actualPaise = actualCash === '' ? expectedClosingPaise : rupeesToPaise(actualCash);
  const diffPaise = actualPaise - expectedClosingPaise;

  const handleCloseDay = async (e) => {
    e.preventDefault();
    if (actualCash === '') {
      showToast('Enter actual physical cash counted.', 'warning');
      return;
    }
    setSavingClose(true);
    try {
      const { error } = await supabase.from('daily_closings').upsert(
        {
          closing_date: closingDate,
          opening_cash_paise: openingPaise,
          cash_received_paise: stats.cash,
          upi_received_paise: stats.upi,
          card_received_paise: stats.card,
          cash_expenses_paise: stats.cashExpenses,
          cash_refunds_paise: stats.cashRefunds,
          cash_withdrawals_paise: withdrawalPaise,
          expected_closing_cash_paise: expectedClosingPaise,
          actual_physical_cash_paise: actualPaise,
          cash_difference_paise: diffPaise,
          closing_notes: closingNotes.trim() || null,
        },
        { onConflict: 'closing_date' }
      );
      if (error) throw error;
      try {
        const { error: auditErr } = await supabase.rpc('write_audit_log', {
          p_action: 'daily_closing_saved',
          p_entity_type: 'daily_closings',
          p_entity_id: closingDate,
          p_new_data: { expectedClosingPaise, actualPaise, diffPaise },
        });
        if (auditErr) console.error('write_audit_log error:', auditErr.message);
      } catch (auditEx) {
        console.error('write_audit_log failed:', auditEx);
      }
      showToast(`Business day ${closingDate} closed and saved!`, 'success');
      setClosingNotes('');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingClose(false);
    }
  };

  const handleRefundSubmit = async (e) => {
    e.preventDefault();
    if (!refundModal) return;
    const paise = rupeesToPaise(refundAmount);
    const { error } = await supabase.rpc('record_refund', {
      p_order_id: refundModal.order_id,
      p_payment_id: refundModal.id,
      p_amount_paise: paise,
      p_method: refundMethod,
      p_reason: refundReason.trim(),
    });
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    showToast(`Refund of ${formatINR(paise)} recorded.`, 'success');
    setRefundModal(null);
    setRefundReason('');
    loadData();
  };

  return (
    <div>
      <div className="adm-toolbar">
        <div className="adm-toolbar-group">
          <button type="button" className={`adm-btn ${tab === 'payments' ? 'adm-btn-primary' : ''}`} onClick={() => setTab('payments')}>
            <Wallet size={15} /> Payments &amp; Collections
          </button>
          <button type="button" className={`adm-btn ${tab === 'closing' ? 'adm-btn-primary' : ''}`} onClick={() => setTab('closing')}>
            <Calculator size={15} /> Daily Cash Closing
          </button>
        </div>
        <div className="adm-toolbar-group">
          <select className="adm-select" value={datePreset} onChange={(e) => setDatePreset(e.target.value)}>
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="last7">Last 7 Days</option>
            <option value="last30">Last 30 Days</option>
            <option value="thisMonth">This Month</option>
            <option value="lastMonth">Last Month</option>
          </select>
          <button type="button" className="adm-btn" onClick={loadData}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      {/* KPI Strip: clearly separates Sales Revenue from Actual Money Collected */}
      <div className="adm-kpi-grid">
        <div className="adm-kpi-card">
          <span className="adm-kpi-label">Sales Revenue (Billed)</span>
          <span className="adm-kpi-value">{formatINR(stats.totalRevenue)}</span>
          <span className="adm-kpi-sub">Excludes cancelled/rejected</span>
        </div>
        <div className="adm-kpi-card">
          <span className="adm-kpi-label">Actual Collection</span>
          <span className="adm-kpi-value" style={{ color: 'var(--adm-success)' }}>{formatINR(stats.totalCollected)}</span>
          <span className="adm-kpi-sub">Confirmed receipts</span>
        </div>
        <div className="adm-kpi-card">
          <span className="adm-kpi-label">Net Collection</span>
          <span className="adm-kpi-value">{formatINR(stats.netCollection)}</span>
          <span className="adm-kpi-sub">Refunds: {formatINR(stats.totalRefunds)}</span>
        </div>
        <div className="adm-kpi-card">
          <span className="adm-kpi-label">Pending Payments</span>
          <span className="adm-kpi-value" style={{ color: 'var(--adm-danger)' }}>{formatINR(stats.pendingAmount)}</span>
          <span className="adm-kpi-sub">Unpaid / Partial balance</span>
        </div>
        <div className="adm-kpi-card">
          <span className="adm-kpi-label">Cash Received</span>
          <span className="adm-kpi-value">{formatINR(stats.cash)}</span>
        </div>
        <div className="adm-kpi-card">
          <span className="adm-kpi-label">UPI Received</span>
          <span className="adm-kpi-value">{formatINR(stats.upi)}</span>
        </div>
        <div className="adm-kpi-card">
          <span className="adm-kpi-label">Card Received</span>
          <span className="adm-kpi-value">{formatINR(stats.card)}</span>
        </div>
      </div>

      {tab === 'payments' ? (
        <div className="adm-card" style={{ padding: 0 }}>
          <div className="adm-card-header" style={{ padding: '14px 18px', marginBottom: 0 }}>
            <h3 className="adm-card-title">Payment Transactions ({filteredPayments.length})</h3>
            <select className="adm-select" value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)}>
              <option value="all">All Methods</option>
              <option value="cash">Cash</option>
              <option value="upi">UPI</option>
              <option value="card">Card</option>
              <option value="online">Online</option>
            </select>
          </div>
          {loading ? (
            <div style={{ padding: 20 }}><div className="adm-skeleton" style={{ height: 40 }} /></div>
          ) : filteredPayments.length === 0 ? (
            <div className="adm-empty">
              <h3>No payment transactions</h3>
              <p>Payments recorded from Live Orders and POS will appear here.</p>
            </div>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Date / Time</th>
                    <th>Order</th>
                    <th>Method</th>
                    <th>Amount</th>
                    <th>Reference</th>
                    <th>Status</th>
                    {canRefund && <th style={{ textAlign: 'right' }}>Refund</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredPayments.map((p) => (
                    <tr key={p.id}>
                      <td>{formatISTDateTime(p.created_at)}</td>
                      <td><strong>{p.orders?.order_number || p.order_id}</strong></td>
                      <td style={{ textTransform: 'uppercase', fontWeight: 700 }}>{p.method}</td>
                      <td><strong>{formatINR(p.amount_paise)}</strong></td>
                      <td>{p.reference_no || '—'}</td>
                      <td><span className={`adm-badge ${p.status === 'confirmed' ? 'success' : 'warn'}`}>{formatStatusLabel(p.status)}</span></td>
                      {canRefund && (
                        <td style={{ textAlign: 'right' }}>
                          {p.status === 'confirmed' && (
                            <button
                              type="button"
                              className="adm-btn adm-btn-danger adm-btn-sm"
                              onClick={() => {
                                setRefundModal(p);
                                setRefundAmount(String(p.amount_paise / 100));
                                setRefundMethod(p.method);
                              }}
                            >
                              <RotateCcw size={13} /> Refund
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="adm-two-col">
          <form className="adm-card" onSubmit={handleCloseDay}>
            <h3 className="adm-card-title" style={{ marginBottom: 14 }}>Close Business Day</h3>
            <div className="adm-form-grid" style={{ marginBottom: 12 }}>
              <div className="adm-field">
                <label className="adm-label">Closing Date (IST)</label>
                <input className="adm-input" type="date" value={closingDate} onChange={(e) => setClosingDate(e.target.value)} />
              </div>
              <div className="adm-field">
                <label className="adm-label">Opening Cash (₹)</label>
                <input className="adm-input" type="number" min="0" value={openingCash} onChange={(e) => setOpeningCash(e.target.value)} />
              </div>
              <div className="adm-field">
                <label className="adm-label">Cash Withdrawals (₹)</label>
                <input className="adm-input" type="number" min="0" value={withdrawals} onChange={(e) => setWithdrawals(e.target.value)} />
              </div>
              <div className="adm-field">
                <label className="adm-label">Actual Physical Cash (₹) *</label>
                <input className="adm-input" type="number" min="0" required value={actualCash} onChange={(e) => setActualCash(e.target.value)} />
              </div>
            </div>

            <div style={{ background: 'var(--adm-surface-2)', border: '1px solid var(--adm-border)', borderRadius: 12, padding: 12, fontSize: '0.86rem', marginBottom: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Opening Cash</span><span>{formatINR(openingPaise)}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>+ Cash Received</span><span>{formatINR(stats.cash)}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>− Cash Expenses</span><span>{formatINR(stats.cashExpenses)}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>− Cash Refunds</span><span>{formatINR(stats.cashRefunds)}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>− Cash Withdrawals</span><span>{formatINR(withdrawalPaise)}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, borderTop: '1px dashed var(--adm-border)', paddingTop: 6 }}>
                <span>Expected Closing Cash</span><span>{formatINR(expectedClosingPaise)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: diffPaise === 0 ? 'var(--adm-success)' : diffPaise < 0 ? 'var(--adm-danger)' : '#D97706' }}>
                <span>Cash Difference</span><span>{diffPaise >= 0 ? '+' : ''}{formatINR(diffPaise)}</span>
              </div>
            </div>

            <div className="adm-field" style={{ marginBottom: 12 }}>
              <label className="adm-label">Closing Notes</label>
              <textarea className="adm-textarea" rows={2} value={closingNotes} onChange={(e) => setClosingNotes(e.target.value)} />
            </div>

            <button type="submit" disabled={savingClose} className="adm-btn adm-btn-primary" style={{ width: '100%' }}>
              {savingClose ? 'Saving Closing...' : 'Save Daily Cash Closing'}
            </button>
          </form>

          <div className="adm-card" style={{ padding: 0 }}>
            <div className="adm-card-header" style={{ padding: '14px 18px', marginBottom: 0 }}>
              <h3 className="adm-card-title">Closing History</h3>
            </div>
            {closings.length === 0 ? (
              <div className="adm-empty"><p>No historical closings saved yet.</p></div>
            ) : (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr><th>Date</th><th>Expected</th><th>Actual</th><th>Diff</th></tr>
                  </thead>
                  <tbody>
                    {closings.map((c) => (
                      <tr key={c.id}>
                        <td><strong>{c.closing_date}</strong></td>
                        <td>{formatINR(c.expected_closing_cash_paise)}</td>
                        <td>{formatINR(c.actual_physical_cash_paise)}</td>
                        <td style={{ fontWeight: 700, color: c.cash_difference_paise === 0 ? 'var(--adm-success)' : 'var(--adm-danger)' }}>
                          {c.cash_difference_paise >= 0 ? '+' : ''}{formatINR(c.cash_difference_paise)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {refundModal && (
        <div className="adm-modal-backdrop" onClick={() => setRefundModal(null)}>
          <div className="adm-modal" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-header">
              <h3 className="adm-card-title">Record Refund</h3>
              <button type="button" onClick={() => setRefundModal(null)}><X size={18} /></button>
            </div>
            <form onSubmit={handleRefundSubmit}>
              <div className="adm-modal-body">
                <div className="adm-field">
                  <label className="adm-label">Amount (₹)</label>
                  <input className="adm-input" type="number" step="0.01" min="1" required value={refundAmount} onChange={(e) => setRefundAmount(e.target.value)} />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Refund Method</label>
                  <select className="adm-select" value={refundMethod} onChange={(e) => setRefundMethod(e.target.value)}>
                    <option value="cash">Cash</option>
                    <option value="upi">UPI</option>
                    <option value="card">Card</option>
                  </select>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Reason *</label>
                  <textarea className="adm-textarea" rows={2} required minLength={3} value={refundReason} onChange={(e) => setRefundReason(e.target.value)} />
                </div>
              </div>
              <div className="adm-modal-footer">
                <button type="button" className="adm-btn" onClick={() => setRefundModal(null)}>Cancel</button>
                <button type="submit" className="adm-btn adm-btn-danger">Confirm Refund</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
