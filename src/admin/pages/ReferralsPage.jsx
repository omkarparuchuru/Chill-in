import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw, Tag, Share2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatINR, formatISTDate } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

export default function ReferralsPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('coupons');
  const [coupons, setCoupons] = useState([]);
  const [events, setEvents] = useState([]);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    if (!supabase) return;
    setError('');
    try {
      const [cRes, eRes] = await Promise.all([
        supabase.from('reward_coupons').select('*').order('created_at', { ascending: false }),
        supabase.from('referral_events').select('*').order('created_at', { ascending: false }).limit(100),
      ]);
      if (cRes.error) throw cRes.error;
      setCoupons(cRes.data || []);
      setEvents(eRes.data || []);
    } catch (err) {
      setError(err?.message || 'Run migration 0008_smart_tables_loyalty_referrals_crm.sql to enable Referrals & Coupons.');
    }
  }, []);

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
        Suggested referral coupons start <strong>INACTIVE</strong>. Review amounts and enable only when approved.
      </div>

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
