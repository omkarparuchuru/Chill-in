import React, { useEffect, useState, useCallback } from 'react';
import { Plus, RefreshCw, Megaphone, Bell } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatISTDateTime } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

export default function CampaignsPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('campaigns');
  const [campaigns, setCampaigns] = useState([]);
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    segment: 'inactive',
    channel: 'web_push',
    message_body: '',
    inactive_days_threshold: 14,
    cooldown_days: 7,
  });

  const loadData = useCallback(async () => {
    if (!supabase) return;
    setError('');
    try {
      const [cRes, lRes] = await Promise.all([
        supabase.from('marketing_campaigns').select('*').order('created_at', { ascending: false }),
        supabase.from('notification_delivery_logs').select('*').order('created_at', { ascending: false }).limit(100),
      ]);
      if (cRes.error) throw cRes.error;
      setCampaigns(cRes.data || []);
      setLogs(lRes.data || []);
    } catch (err) {
      setError(err?.message || 'Run migration 0008_smart_tables_loyalty_referrals_crm.sql to enable Campaigns & Delivery Logs.');
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const createCampaign = async (e) => {
    e.preventDefault();
    const { error: err } = await supabase.from('marketing_campaigns').insert({
      ...form,
      inactive_days_threshold: Number(form.inactive_days_threshold) || 14,
      cooldown_days: Number(form.cooldown_days) || 7,
      status: 'draft', // Never auto-send without owner review!
    });
    if (err) { showToast(err.message, 'error'); return; }
    showToast('Campaign saved as draft (only consented members targeted).', 'success');
    setForm({ title: '', segment: 'inactive', channel: 'web_push', message_body: '', inactive_days_threshold: 14, cooldown_days: 7 });
    loadData();
  };

  return (
    <div>
      <div className="adm-toolbar">
        <div className="adm-toolbar-group">
          <button type="button" className={`adm-btn ${tab === 'campaigns' ? 'adm-btn-primary' : ''}`} onClick={() => setTab('campaigns')}>
            <Megaphone size={15} /> Campaigns ({campaigns.length})
          </button>
          <button type="button" className={`adm-btn ${tab === 'logs' ? 'adm-btn-primary' : ''}`} onClick={() => setTab('logs')}>
            <Bell size={15} /> Delivery Logs ({logs.length})
          </button>
        </div>
        <button type="button" className="adm-btn" onClick={loadData}><RefreshCw size={15} /> Refresh</button>
      </div>

      {error && <div className="adm-alert warn">{error}</div>}
      <div className="adm-alert info">
        Marketing messages respect <strong>separate marketing consent</strong> and frequency cooldown caps. All new campaigns save as <strong>Draft</strong>.
      </div>

      {tab === 'campaigns' ? (
        <div className="adm-two-col">
          <form className="adm-card" onSubmit={createCampaign}>
            <h3 className="adm-card-title" style={{ marginBottom: 12 }}>New Campaign Draft</h3>
            <div className="adm-field" style={{ marginBottom: 10 }}>
              <label className="adm-label">Campaign Title *</label>
              <input className="adm-input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Weekend Waffle Special" />
            </div>
            <div className="adm-form-grid" style={{ marginBottom: 10 }}>
              <div className="adm-field">
                <label className="adm-label">Segment</label>
                <select className="adm-select" value={form.segment} onChange={(e) => setForm({ ...form, segment: e.target.value })}>
                  <option value="all_consented">All Consented</option>
                  <option value="inactive">Inactive Members</option>
                  <option value="reward_eligible">Reward Unlocked / Near</option>
                  <option value="referral">Referral Members</option>
                  <option value="new_members">New Members</option>
                  <option value="birthday">Birthday Offers</option>
                </select>
              </div>
              <div className="adm-field">
                <label className="adm-label">Channel</label>
                <select className="adm-select" value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value })}>
                  <option value="web_push">Web Push</option>
                  <option value="whatsapp">WhatsApp (Meta API)</option>
                </select>
              </div>
              <div className="adm-field">
                <label className="adm-label">Inactive Days</label>
                <input className="adm-input" type="number" min="1" value={form.inactive_days_threshold} onChange={(e) => setForm({ ...form, inactive_days_threshold: e.target.value })} />
              </div>
              <div className="adm-field">
                <label className="adm-label">Cooldown (Days)</label>
                <input className="adm-input" type="number" min="1" value={form.cooldown_days} onChange={(e) => setForm({ ...form, cooldown_days: e.target.value })} />
              </div>
            </div>
            <div className="adm-field" style={{ marginBottom: 12 }}>
              <label className="adm-label">Message *</label>
              <textarea className="adm-textarea" rows={3} required value={form.message_body} onChange={(e) => setForm({ ...form, message_body: e.target.value })} placeholder="Fresh weekend treats waiting at Chill-In Tenali!" />
            </div>
            <button type="submit" className="adm-btn adm-btn-primary"><Plus size={15} /> Save Draft Campaign</button>
          </form>

          <div className="adm-card" style={{ padding: 0 }}>
            <div className="adm-card-header" style={{ padding: '14px 18px', marginBottom: 0 }}>
              <h3 className="adm-card-title">Saved Campaigns</h3>
            </div>
            {campaigns.length === 0 ? (
              <div className="adm-empty"><p>No campaigns created yet.</p></div>
            ) : (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead><tr><th>Title</th><th>Segment</th><th>Channel</th><th>Status</th></tr></thead>
                  <tbody>
                    {campaigns.map((c) => (
                      <tr key={c.id}>
                        <td><strong>{c.title}</strong></td>
                        <td>{c.segment}</td>
                        <td>{c.channel}</td>
                        <td><span className="adm-badge info">{c.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="adm-card" style={{ padding: 0 }}>
          {logs.length === 0 ? (
            <div className="adm-empty"><p>No notification delivery logs recorded yet.</p></div>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead><tr><th>Time (IST)</th><th>Channel</th><th>Type</th><th>Recipient</th><th>Status</th><th>Error</th></tr></thead>
                <tbody>
                  {logs.map((l) => (
                    <tr key={l.id}>
                      <td>{formatISTDateTime(l.created_at)}</td>
                      <td>{l.channel}</td>
                      <td>{l.notification_type}</td>
                      <td>{l.recipient_ref || '—'}</td>
                      <td><span className={`adm-badge ${l.status === 'sent' ? 'success' : l.status === 'failed' ? 'danger' : 'warn'}`}>{l.status}</span></td>
                      <td style={{ maxWidth: 240, fontSize: '0.76rem' }}>{l.error_message || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
