import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw, Tag, Share2, Gift } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatINR, formatISTDate } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

export default function ReferralsPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('coupons');
  const [coupons, setCoupons] = useState([]);
  const [events, setEvents] = useState([]);
  const [members, setMembers] = useState([]);
  const [qualifyingOrders, setQualifyingOrders] = useState([]);
  const [refCode, setRefCode] = useState('');
  const [refereeId, setRefereeId] = useState('');
  const [orderId, setOrderId] = useState('');
  const [awarding, setAwarding] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    if (!supabase) return;
    setError('');
    try {
      const [cRes, eRes, mRes, oRes] = await Promise.all([
        supabase.from('reward_coupons').select('*').order('created_at', { ascending: false }),
        supabase.from('referral_events').select('*').order('created_at', { ascending: false }).limit(100),
        supabase.from('customer_memberships').select('id, full_name, member_code').order('created_at', { ascending: false }).limit(200),
        supabase
          .from('orders')
          .select('id, order_number, customer_name, total_paise')
          .eq('order_status', 'completed')
          .eq('payment_status', 'paid')
          .gte('total_paise', 50000)
          .order('created_at', { ascending: false })
          .limit(50),
      ]);
      if (cRes.error) throw cRes.error;
      setCoupons(cRes.data || []);
      setEvents(eRes.data || []);
      setMembers(mRes.data || []);
      setQualifyingOrders(oRes.data || []);
    } catch (err) {
      setError(err?.message || 'Run migration 0008_smart_tables_loyalty_referrals_crm.sql to enable Referrals & Coupons.');
    }
  }, []);

  const handleAwardDualStamps = async (e) => {
    e.preventDefault();
    if (!refCode.trim() || !refereeId || !orderId) {
      showToast('Enter referral code, referred member, and qualifying ₹500+ order.', 'warning');
      return;
    }
    setAwarding(true);
    try {
      const { data, error: err } = await supabase.rpc('award_referral_dual_stamps', {
        p_referral_code: refCode.trim().toUpperCase(),
        p_referee_membership_id: refereeId,
        p_order_id: orderId,
      });
      if (err) throw err;
      showToast(`+1 stamp added to BOTH referrer & referred customer for ${data?.order_number}!`, 'success', 6000);
      setRefCode('');
      setRefereeId('');
      setOrderId('');
      loadData();
    } catch (err) {
      showToast(err?.message || 'Run migration 0011_referral_dual_stamp_500.sql first.', 'error');
    } finally {
      setAwarding(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleCoupon = async (c) => {
    const { error: err } = await supabase.from('reward_coupons').update({ is_active: !c.is_active }).eq('id', c.id);
    if (err) { showToast(err.message, 'error'); return; }
    showToast(`Coupon ${c.code} ${!c.is_active ? 'activated' : 'paused'}.`, 'success');
    loadData();
  };

  const setEventStatus = async (ev, status) => {
    const { error: err } = await supabase.from('referral_events').update({ status, reviewed_at: new Date().toISOString() }).eq('id', ev.id);
    if (err) { showToast(err.message, 'error'); return; }
    showToast(`Referral marked ${status}.`, 'success');
    loadData();
  };

  return (
    <div>
      <div className="adm-toolbar">
        <div className="adm-toolbar-group">
          <button type="button" className={`adm-btn ${tab === 'coupons' ? 'adm-btn-primary' : ''}`} onClick={() => setTab('coupons')}>
            <Tag size={15} /> Reward Coupons ({coupons.length})
          </button>
          <button type="button" className={`adm-btn ${tab === 'events' ? 'adm-btn-primary' : ''}`} onClick={() => setTab('events')}>
            <Share2 size={15} /> Referral Events ({events.length})
          </button>
        </div>
        <button type="button" className="adm-btn" onClick={loadData}><RefreshCw size={15} /> Refresh</button>
      </div>

      {error && <div className="adm-alert warn">{error}</div>}
      <div className="adm-alert info">
        When a referred friend places a <strong>paid &amp; completed order of ₹500+</strong>, BOTH the referrer and the friend receive <strong>+1 stamp</strong> (auto-unlocks <strong>Free Sizzling Brownie</strong> at 6 stamps).
      </div>

      {tab === 'events' && (
        <form className="adm-card" onSubmit={handleAwardDualStamps} style={{ marginBottom: 14 }}>
          <h3 className="adm-card-title" style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 10 }}>
            <Gift size={16} color="var(--adm-primary)" /> Award Referral Bonus (+1 Stamp to Both)
          </h3>
          <div className="adm-form-grid" style={{ marginBottom: 10 }}>
            <div className="adm-field">
              <label className="adm-label">Referrer&apos;s Referral Code *</label>
              <input
                className="adm-input"
                placeholder="e.g. CHILL-AB12CD"
                value={refCode}
                onChange={(e) => setRefCode(e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Referred Customer (Member) *</label>
              <select className="adm-select" value={refereeId} onChange={(e) => setRefereeId(e.target.value)}>
                <option value="">Select member…</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>{m.full_name} ({m.member_code})</option>
                ))}
              </select>
            </div>
            <div className="adm-field">
              <label className="adm-label">Qualifying Order (₹500+, Paid &amp; Completed) *</label>
              <select className="adm-select" value={orderId} onChange={(e) => setOrderId(e.target.value)}>
                <option value="">Select order…</option>
                {qualifyingOrders.map((o) => (
                  <option key={o.id} value={o.id}>{o.order_number} — {o.customer_name || 'Guest'} ({formatINR(o.total_paise)})</option>
                ))}
              </select>
            </div>
          </div>
          <button type="submit" disabled={awarding} className="adm-btn adm-btn-primary">
            <Gift size={14} /> {awarding ? 'Awarding...' : 'Award +1 Stamp to Both'}
          </button>
        </form>
      )}

      <div className="adm-card" style={{ padding: 0 }}>
        {tab === 'coupons' ? (
          coupons.length === 0 ? (
            <div className="adm-empty"><p>No reward coupons configured yet.</p></div>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead><tr><th>Code</th><th>Title</th><th>Source</th><th>Discount</th><th>Min Order</th><th>Usage</th><th>Active</th></tr></thead>
                <tbody>
                  {coupons.map((c) => (
                    <tr key={c.id}>
                      <td><code style={{ fontWeight: 700, color: 'var(--adm-primary)' }}>{c.code}</code></td>
                      <td>{c.title}</td>
                      <td><span className="adm-badge info">{c.source}</span></td>
                      <td>{formatINR(c.discount_paise)}</td>
                      <td>{formatINR(c.min_order_paise)}</td>
                      <td>{c.used_count} / {c.usage_limit}</td>
                      <td><button type="button" className={`adm-switch ${c.is_active ? 'on' : ''}`} onClick={() => toggleCoupon(c)} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : events.length === 0 ? (
          <div className="adm-empty"><p>No referral events yet.</p></div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead><tr><th>Date</th><th>Status</th><th>Referee Disc.</th><th>Referrer Rwd.</th><th>Flag</th><th style={{ textAlign: 'right' }}>Review</th></tr></thead>
              <tbody>
                {events.map((ev) => (
                  <tr key={ev.id}>
                    <td>{formatISTDate(ev.created_at)}</td>
                    <td><span className={`adm-badge ${ev.status === 'rewarded' ? 'success' : ev.status === 'flagged' ? 'danger' : 'warn'}`}>{ev.status}</span></td>
                    <td>{formatINR(ev.referee_discount_paise)}</td>
                    <td>{formatINR(ev.referrer_reward_paise)}</td>
                    <td>{ev.flag_reason || '—'}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="adm-table-row-actions">
                        <button type="button" className="adm-btn adm-btn-sm adm-btn-danger" onClick={() => setEventStatus(ev, 'flagged')}>Flag</button>
                        <button type="button" className="adm-btn adm-btn-sm adm-btn-success" onClick={() => setEventStatus(ev, 'qualified')}>Approve</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
