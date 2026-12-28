import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatINR } from '../../lib/format';

export default function CustomerAnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    if (!supabase) return;
    setError('');
    try {
      const [mRes, rRes, evRes, oRes] = await Promise.all([
        supabase.from('customer_memberships').select('id, total_visits, total_spend_paise, is_active'),
        supabase.from('loyalty_rewards').select('id, status'),
        supabase.from('referral_events').select('id, status, referee_discount_paise, referrer_reward_paise'),
        supabase.from('orders').select('id, total_paise, discount_paise, order_status').neq('order_status', 'cancelled').neq('order_status', 'rejected'),
      ]);
      if (mRes.error) throw mRes.error;

      const members = mRes.data || [];
      const rewards = rRes.data || [];
      const refEvents = evRes.data || [];
      const orders = oRes.data || [];

      const returning = members.filter((m) => m.total_visits >= 2).length;
      const totalMemberSpend = members.reduce((s, m) => s + Number(m.total_spend_paise || 0), 0);
      const redeemed = rewards.filter((r) => r.status === 'redeemed').length;
      const qualifiedRefs = refEvents.filter((e) => ['qualified', 'rewarded'].includes(e.status)).length;
      const totalDiscount = orders.reduce((s, o) => s + Number(o.discount_paise || 0), 0);

      setStats({
        totalMembers: members.length,
        activeMembers: members.filter((m) => m.is_active).length,
        returning,
        repeatRate: members.length ? ((returning / members.length) * 100).toFixed(1) : '0.0',
        avgMemberSpend: members.length ? Math.round(totalMemberSpend / members.length) : 0,
        rewardsIssued: rewards.length,
        rewardsRedeemed: redeemed,
        redemptionRate: rewards.length ? ((redeemed / rewards.length) * 100).toFixed(1) : '0.0',
        referralConversions: qualifiedRefs,
        totalDiscount,
        totalActiveOrders: orders.length,
      });
    } catch (err) {
      setError(err?.message || 'Run migration 0008_smart_tables_loyalty_referrals_crm.sql to enable Customer Analytics.');
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return (
    <div>
      <div className="adm-toolbar">
        <span style={{ color: 'var(--adm-text-2)', fontSize: '0.88rem' }}>
          Live member vs anonymous metrics calculated strictly from verified database records.
        </span>
        <button type="button" className="adm-btn" onClick={loadStats}><RefreshCw size={15} /> Refresh</button>
      </div>

      {error && <div className="adm-alert warn">{error}</div>}

      {stats && (
        <div className="adm-kpi-grid">
          <div className="adm-kpi-card"><span className="adm-kpi-label">Loyalty Enrolments</span><span className="adm-kpi-value">{stats.totalMembers}</span><span className="adm-kpi-sub">Active: {stats.activeMembers}</span></div>
          <div className="adm-kpi-card"><span className="adm-kpi-label">Returning Members</span><span className="adm-kpi-value">{stats.returning}</span><span className="adm-kpi-sub">Repeat Rate: {stats.repeatRate}%</span></div>
          <div className="adm-kpi-card"><span className="adm-kpi-label">Avg Member Spend</span><span className="adm-kpi-value">{formatINR(stats.avgMemberSpend)}</span></div>
          <div className="adm-kpi-card"><span className="adm-kpi-label">Rewards Issued / Redeemed</span><span className="adm-kpi-value">{stats.rewardsIssued} / {stats.rewardsRedeemed}</span><span className="adm-kpi-sub">Rate: {stats.redemptionRate}%</span></div>
          <div className="adm-kpi-card"><span className="adm-kpi-label">Referral Conversions</span><span className="adm-kpi-value">{stats.referralConversions}</span></div>
          <div className="adm-kpi-card"><span className="adm-kpi-label">Total Discount Cost</span><span className="adm-kpi-value">{formatINR(stats.totalDiscount)}</span><span className="adm-kpi-sub">Across {stats.totalActiveOrders} orders</span></div>
        </div>
      )}
    </div>
  );
}
