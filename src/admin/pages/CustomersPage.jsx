import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { RefreshCw, Users, Search, Plus, Minus, Pencil, X, Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatINR, formatISTDate } from '../../lib/format';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { useToast } from '../../context/ToastContext';

function getSegment(m) {
  const daysSince = m.latest_purchase_at
    ? (Date.now() - new Date(m.latest_purchase_at).getTime()) / 86400000
    : 999;
  if (m.stamps_balance >= 4) return 'reward_eligible';
  if (daysSince > 30 && m.total_visits > 0) return 'inactive';
  if (m.total_visits >= 5) return 'frequent';
  if (m.total_visits >= 2) return 'returning';
  return 'new';
}

export default function CustomersPage() {
  const { showToast } = useToast();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [segment, setSegment] = useState('all');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [editing, setEditing] = useState(null);
  const debouncedSearch = useDebouncedValue(search, 400);

  const loadMembers = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    setError('');
    try {
      const { data, error: err } = await supabase
        .from('customer_memberships')
        .select('id, member_code, full_name, phone, phone_verified, stamps_balance, lifetime_stamps, total_visits, total_spend_paise, first_purchase_at, latest_purchase_at, is_active, deletion_requested_at, created_at, referral_codes(code)')
        .order('created_at', { ascending: false })
        .limit(300);
      if (err) throw err;
      setMembers(data || []);
    } catch (err) {
      setError(err?.message || 'Run migration 0008_smart_tables_loyalty_referrals_crm.sql to enable CRM.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return members.filter((m) => {
      const seg = getSegment(m);
      if (segment !== 'all' && seg !== segment) return false;
      if (!q) return true;
      return (
        m.full_name.toLowerCase().includes(q) ||
        m.member_code.toLowerCase().includes(q) ||
        (m.phone || '').includes(q)
      );
    });
  }, [members, segment, debouncedSearch]);

  const toggleActive = async (m) => {
    const { error: err } = await supabase
      .from('customer_memberships')
      .update({ is_active: !m.is_active })
      .eq('id', m.id);
    if (err) { showToast(err.message, 'error'); return; }
    showToast(`Membership ${!m.is_active ? 'activated' : 'deactivated'}.`, 'success');
    loadMembers();
  };

  const adjustStamps = async (m, delta) => {
    setBusyId(m.id);
    try {
      const { data, error: err } = await supabase.rpc('admin_adjust_member_stamps', {
        p_membership_id: m.id,
        p_delta: delta,
        p_reason: delta > 0 ? 'Admin added stamp' : 'Admin removed stamp',
      });
      if (err) throw err;
      if (data?.unlocked_reward) {
        showToast(`${m.full_name} unlocked reward ${data.unlocked_reward}!`, 'success', 6000);
      } else {
        showToast(`Updated ${m.full_name}'s stamps to ${data?.stamps_balance ?? '—'}/6`, 'success');
      }
      loadMembers();
    } catch (err) {
      showToast(err?.message || 'Run migration 0010_admin_adjust_stamps.sql first.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const saveEditMember = async (e) => {
    e.preventDefault();
    if (!editing?.full_name?.trim()) return;
    setBusyId(editing.id);
    try {
      const { error: err } = await supabase
        .from('customer_memberships')
        .update({
          full_name: editing.full_name.trim(),
          phone: editing.phone?.trim() || null,
        })
        .eq('id', editing.id);
      if (err) throw err;
      showToast('Customer details updated!', 'success');
      setEditing(null);
      loadMembers();
    } catch (err) {
      showToast(err?.message || 'Could not update customer details.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <div className="adm-kpi-grid">
        <div className="adm-kpi-card"><span className="adm-kpi-label">Total Members</span><span className="adm-kpi-value">{members.length}</span></div>
        <div className="adm-kpi-card"><span className="adm-kpi-label">Returning (2+ visits)</span><span className="adm-kpi-value">{members.filter((m) => m.total_visits >= 2).length}</span></div>
        <div className="adm-kpi-card"><span className="adm-kpi-label">Frequent (5+ visits)</span><span className="adm-kpi-value">{members.filter((m) => m.total_visits >= 5).length}</span></div>
        <div className="adm-kpi-card"><span className="adm-kpi-label">Total Member Spend</span><span className="adm-kpi-value">{formatINR(members.reduce((s, m) => s + Number(m.total_spend_paise || 0), 0))}</span></div>
      </div>

      <div className="adm-toolbar">
        <div className="adm-toolbar-group">
          <div className="adm-search-wrap">
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--adm-muted)' }} />
            <input className="adm-input adm-search-input" placeholder="Search member, ID, phone..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="adm-select" value={segment} onChange={(e) => setSegment(e.target.value)}>
            <option value="all">All Segments</option>
            <option value="new">New</option>
            <option value="returning">Returning</option>
            <option value="frequent">Frequent</option>
            <option value="inactive">Inactive (30d+)</option>
            <option value="reward_eligible">Near Reward (4+ stamps)</option>
          </select>
        </div>
        <button type="button" className="adm-btn" onClick={loadMembers}><RefreshCw size={15} /> Refresh</button>
      </div>

      {error && <div className="adm-alert warn">{error}</div>}

      <div className="adm-card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: 24 }}><div className="adm-skeleton" style={{ height: 42 }} /></div>
        ) : filtered.length === 0 ? (
          <div className="adm-empty"><Users size={34} style={{ margin: '0 auto 8px' }} /><h3>No members yet</h3><p>Customers can optionally join Chill-In Rewards from /rewards without login.</p></div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead><tr><th>Member</th><th>Refer Code</th><th>Phone</th><th>Segment</th><th>Visits</th><th>Stamp Card (6)</th><th>Spend</th><th>Last Visit</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map((m) => {
                  const refCode = Array.isArray(m.referral_codes) ? m.referral_codes[0]?.code : m.referral_codes?.code;
                  const bal = Number(m.stamps_balance || 0);
                  const isBusy = busyId === m.id;
                  return (
                    <tr key={m.id}>
                      <td><strong>{m.full_name}</strong><div style={{ fontSize: '0.73rem', color: 'var(--adm-muted)', fontFamily: 'monospace' }}>{m.member_code}</div></td>
                      <td>{refCode ? <code style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--adm-primary)' }}>{refCode}</code> : '—'}</td>
                      <td>{m.phone || '—'}</td>
                      <td><span className="adm-badge info">{getSegment(m)}</span></td>
                      <td>{m.total_visits}</td>
                      <td>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          <button
                            type="button"
                            disabled={isBusy || bal <= 0}
                            onClick={() => adjustStamps(m, -1)}
                            className="adm-btn adm-btn-sm"
                            style={{ padding: '2px 5px', minHeight: 24 }}
                            title="Remove 1 stamp"
                          >
                            <Minus size={11} />
                          </button>
                          {Array.from({ length: 6 }).map((_, i) => (
                            <span
                              key={i}
                              style={{
                                width: 10,
                                height: 10,
                                borderRadius: '50%',
                                background: i < bal ? 'var(--adm-primary)' : 'var(--adm-border)',
                                display: 'inline-block',
                              }}
                            />
                          ))}
                          <strong style={{ marginLeft: 2, fontSize: '0.78rem' }}>{bal}/6</strong>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => adjustStamps(m, 1)}
                            className="adm-btn adm-btn-sm adm-btn-primary"
                            style={{ padding: '2px 5px', minHeight: 24 }}
                            title="Add 1 stamp"
                          >
                            <Plus size={11} />
                          </button>
                        </div>
                      </td>
                      <td>{formatINR(m.total_spend_paise)}</td>
                      <td>{m.latest_purchase_at ? formatISTDate(m.latest_purchase_at) : '—'}</td>
                      <td>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <button
                            type="button"
                            className="adm-btn adm-btn-sm"
                            onClick={() => setEditing({ id: m.id, full_name: m.full_name, phone: m.phone || '' })}
                            title="Edit member"
                          >
                            <Pencil size={12} />
                          </button>
                          <button type="button" className={`adm-switch ${m.is_active ? 'on' : ''}`} onClick={() => toggleActive(m)} />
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

      {editing && (
        <div className="adm-modal-backdrop" onClick={() => setEditing(null)}>
          <form className="adm-modal" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()} onSubmit={saveEditMember}>
            <div className="adm-modal-header">
              <h3 className="adm-card-title">Edit Member Details</h3>
              <button type="button" onClick={() => setEditing(null)}><X size={18} /></button>
            </div>
            <div className="adm-modal-body">
              <div className="adm-field">
                <label className="adm-label">Full Name *</label>
                <input
                  className="adm-input"
                  required
                  value={editing.full_name}
                  onChange={(e) => setEditing({ ...editing, full_name: e.target.value })}
                />
              </div>
              <div className="adm-field">
                <label className="adm-label">WhatsApp Number</label>
                <input
                  className="adm-input"
                  type="tel"
                  value={editing.phone}
                  onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                />
              </div>
            </div>
            <div className="adm-modal-footer">
              <button type="button" className="adm-btn" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" disabled={busyId === editing.id} className="adm-btn adm-btn-primary">
                <Save size={14} /> Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
