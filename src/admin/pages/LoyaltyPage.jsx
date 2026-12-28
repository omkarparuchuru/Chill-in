import React, { useEffect, useState, useCallback } from 'react';
import { Gift, Save, RefreshCw, Wallet } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatINR, formatISTDate, paiseToRupees, rupeesToPaise } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function LoyaltyPage() {
  const { role } = useAuth();
  const { showToast } = useToast();
  const [program, setProgram] = useState(null);
  const [rewards, setRewards] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    if (!supabase) return;
    setError('');
    try {
      const [pRes, rRes] = await Promise.all([
        supabase.from('loyalty_programs').select('*').order('created_at', { ascending: true }).limit(1).maybeSingle(),
        supabase.from('loyalty_rewards').select('*, customer_memberships(full_name, member_code)').order('created_at', { ascending: false }).limit(50),
      ]);
      if (pRes.error) throw pRes.error;
      if (pRes.data) {
        setProgram({
          ...pRes.data,
          min_order_rupees: paiseToRupees(pRes.data.min_order_paise),
          discount_rupees: paiseToRupees(pRes.data.reward_discount_paise),
        });
      }
      setRewards(rRes.data || []);
    } catch (err) {
      setError(err?.message || 'Run migration 0008_smart_tables_loyalty_referrals_crm.sql to enable Loyalty.');
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!program) return;
    setSaving(true);
    const { error: err } = await supabase
      .from('loyalty_programs')
      .update({
        min_order_paise: rupeesToPaise(program.min_order_rupees),
        stamps_required: Number(program.stamps_required) || 5,
        max_stamps_per_day: Number(program.max_stamps_per_day) || 1,
        reward_title: program.reward_title,
        reward_discount_paise: rupeesToPaise(program.discount_rupees),
        reward_expiry_days: Number(program.reward_expiry_days) || 60,
        is_active: Boolean(program.is_active),
      })
      .eq('id', program.id);
    setSaving(false);
    if (err) { showToast(err.message, 'error'); return; }
    showToast('Loyalty program settings saved!', 'success');
    loadData();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {error && <div className="adm-alert warn">{error}</div>}

      {program && (
        <form className="adm-card" onSubmit={handleSave} style={{ maxWidth: 820 }}>
          <div className="adm-card-header">
            <h2 className="adm-card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Gift size={18} color="var(--adm-primary)" /> Chill-In Rewards Configuration
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: program.is_active ? 'var(--adm-success)' : 'var(--adm-muted)' }}>
                {program.is_active ? 'ACTIVE' : 'DRAFT (INACTIVE)'}
              </span>
              <button
                type="button"
                disabled={role !== 'owner'}
                className={`adm-switch ${program.is_active ? 'on' : ''}`}
                onClick={() => setProgram({ ...program, is_active: !program.is_active })}
              />
            </div>
          </div>

          <div className="adm-alert info">
            Suggested defaults start <strong>INACTIVE</strong> until the Owner explicitly turns the switch ON.
          </div>

          <div className="adm-form-grid" style={{ marginBottom: 14 }}>
            <div className="adm-field">
              <label className="adm-label">Min Qualifying Order (₹)</label>
              <input className="adm-input" type="number" min="0" value={program.min_order_rupees} onChange={(e) => setProgram({ ...program, min_order_rupees: e.target.value })} />
            </div>
            <div className="adm-field">
              <label className="adm-label">Stamps Required</label>
              <input className="adm-input" type="number" min="1" value={program.stamps_required} onChange={(e) => setProgram({ ...program, stamps_required: e.target.value })} />
            </div>
            <div className="adm-field">
              <label className="adm-label">Max Stamps / Day</label>
              <input className="adm-input" type="number" min="1" value={program.max_stamps_per_day} onChange={(e) => setProgram({ ...program, max_stamps_per_day: e.target.value })} />
            </div>
            <div className="adm-field">
              <label className="adm-label">Reward Expiry (Days)</label>
              <input className="adm-input" type="number" min="1" value={program.reward_expiry_days} onChange={(e) => setProgram({ ...program, reward_expiry_days: e.target.value })} />
            </div>
            <div className="adm-field">
              <label className="adm-label">Reward Title</label>
              <input className="adm-input" value={program.reward_title} onChange={(e) => setProgram({ ...program, reward_title: e.target.value })} />
            </div>
            <div className="adm-field">
              <label className="adm-label">Discount Value (₹, optional)</label>
              <input className="adm-input" type="number" min="0" value={program.discount_rupees} onChange={(e) => setProgram({ ...program, discount_rupees: e.target.value })} />
            </div>
          </div>

          {role === 'owner' && (
            <button type="submit" disabled={saving} className="adm-btn adm-btn-primary">
              <Save size={15} /> {saving ? 'Saving...' : 'Save Program'}
            </button>
          )}
        </form>
      )}

      <div className="adm-two-col">
        <div className="adm-card">
          <h3 className="adm-card-title" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <Wallet size={16} /> Google Wallet Passes
          </h3>
          <span className="adm-badge warn">Pending External Setup</span>
          <p style={{ fontSize: '0.82rem', color: 'var(--adm-text-2)', marginTop: 8 }}>
            Requires <code>GOOGLE_WALLET_ISSUER_ID</code> and <code>GOOGLE_WALLET_SERVICE_ACCOUNT_JSON</code> in Supabase Edge Function Secrets.
          </p>
        </div>
        <div className="adm-card">
          <h3 className="adm-card-title" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <Wallet size={16} /> Apple Wallet Passes
          </h3>
          <span className="adm-badge warn">Pending External Setup</span>
          <p style={{ fontSize: '0.82rem', color: 'var(--adm-text-2)', marginTop: 8 }}>
            Requires Apple Developer <code>APPLE_PASS_TYPE_ID</code>, <code>APPLE_TEAM_ID</code>, and signed <code>.p12</code> cert in Supabase Secrets.
          </p>
        </div>
      </div>

      <div className="adm-card" style={{ padding: 0 }}>
        <div className="adm-card-header" style={{ padding: '14px 18px', marginBottom: 0 }}>
          <h3 className="adm-card-title">Issued &amp; Redeemed Rewards</h3>
          <button type="button" className="adm-btn adm-btn-sm" onClick={loadData}><RefreshCw size={14} /> Refresh</button>
        </div>
        {rewards.length === 0 ? (
          <div className="adm-empty"><p>No rewards unlocked yet.</p></div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead><tr><th>Code</th><th>Member</th><th>Reward</th><th>Value</th><th>Status</th><th>Expires</th></tr></thead>
              <tbody>
                {rewards.map((r) => (
                  <tr key={r.id}>
                    <td><code>{r.reward_code}</code></td>
                    <td>{r.customer_memberships?.full_name || '—'}</td>
                    <td>{r.title}</td>
                    <td>{r.discount_paise > 0 ? formatINR(r.discount_paise) : 'Item'}</td>
                    <td><span className={`adm-badge ${r.status === 'available' ? 'success' : 'muted'}`}>{r.status}</span></td>
                    <td>{formatISTDate(r.expires_at)}</td>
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
