import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw, ShieldCheck, UserPlus, Copy, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatISTDateTime } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function StaffPage() {
  const { profile, role } = useAuth();
  const { showToast } = useToast();
  const isOwner = role === 'owner';

  const [tab, setTab] = useState('staff'); // staff | audit
  const [staff, setStaff] = useState([]);
  const [roles, setRoles] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [savingStaff, setSavingStaff] = useState(false);
  const [newStaff, setNewStaff] = useState({
    id: '',
    full_name: '',
    email: '',
    role_key: 'cashier',
  });

  const loadData = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const [profRes, roleRes, auditRes] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: true }),
      supabase.from('staff_roles').select('*').order('role_key'),
      isOwner
        ? supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(150)
        : Promise.resolve({ data: [] }),
    ]);
    setStaff(profRes.data || []);
    setRoles(roleRes.data || []);
    setAuditLogs(auditRes.data || []);
    setLoading(false);
  }, [isOwner]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateStaffRole = async (member, newRole) => {
    if (member.id === profile?.id) {
      showToast('You cannot change your own role or permissions.', 'error');
      return;
    }
    const { error } = await supabase.from('profiles').update({ role_key: newRole }).eq('id', member.id);
    if (error) { showToast(error.message, 'error'); return; }
    try {
      const { error: auditErr } = await supabase.rpc('write_audit_log', {
        p_action: 'staff_role_changed',
        p_entity_type: 'profiles',
        p_entity_id: member.id,
        p_old_data: { email: member.email, role_key: member.role_key },
        p_new_data: { email: member.email, role_key: newRole },
      });
      if (auditErr) console.error('write_audit_log error:', auditErr.message);
    } catch (auditEx) {
      console.error('write_audit_log failed:', auditEx);
    }
    showToast(`${member.full_name} updated to ${newRole}.`, 'success');
    loadData();
  };

  const toggleActive = async (member) => {
    if (member.id === profile?.id) {
      showToast('You cannot deactivate your own owner account.', 'error');
      return;
    }
    const { error } = await supabase.from('profiles').update({ is_active: !member.is_active }).eq('id', member.id);
    if (error) { showToast(error.message, 'error'); return; }
    try {
      const { error: auditErr } = await supabase.rpc('write_audit_log', {
        p_action: member.is_active ? 'staff_deactivated' : 'staff_activated',
        p_entity_type: 'profiles',
        p_entity_id: member.id,
        p_new_data: { email: member.email, is_active: !member.is_active },
      });
      if (auditErr) console.error('write_audit_log error:', auditErr.message);
    } catch (auditEx) {
      console.error('write_audit_log failed:', auditEx);
    }
    showToast(`${member.full_name} ${member.is_active ? 'deactivated' : 'activated'}.`, 'info');
    loadData();
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    const uid = newStaff.id.trim();
    const name = newStaff.full_name.trim();
    const email = newStaff.email.trim();
    if (!uid || !name || !email) {
      showToast('Enter Auth UUID, Full Name, and Email.', 'warning');
      return;
    }
    setSavingStaff(true);
    try {
      const { error } = await supabase.from('profiles').upsert({
        id: uid,
        full_name: name,
        email,
        role_key: newStaff.role_key,
        is_active: true,
      });
      if (error) throw error;
      try {
        await supabase.rpc('write_audit_log', {
          p_action: 'staff_added',
          p_entity_type: 'profiles',
          p_entity_id: uid,
          p_new_data: { email, role_key: newStaff.role_key },
        });
      } catch {
        // ignore optional audit failure
      }
      showToast(`${name} added as ${newStaff.role_key}!`, 'success');
      setNewStaff({ id: '', full_name: '', email: '', role_key: 'cashier' });
      setAddOpen(false);
      loadData();
    } catch (err) {
      showToast(err?.message || 'Could not add staff profile.', 'error');
    } finally {
      setSavingStaff(false);
    }
  };

  const copyStaffSql = () => {
    const sql = `INSERT INTO public.profiles (id, full_name, email, role_key, is_active)
VALUES (
  '${newStaff.id.trim() || 'PASTE-STAFF-AUTH-UUID-HERE'}'::uuid,
  '${newStaff.full_name.trim() || 'Staff Full Name'}',
  '${newStaff.email.trim() || 'staff@chillintenali.com'}',
  '${newStaff.role_key}',
  TRUE
)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  email     = EXCLUDED.email,
  role_key  = EXCLUDED.role_key,
  is_active = TRUE;`;
    navigator.clipboard?.writeText(sql);
    showToast('Ready-to-run SQL copied!', 'success');
  };

  return (
    <div>
      <div className="adm-toolbar">
        <div className="adm-toolbar-group">
          <button type="button" className={`adm-btn ${tab === 'staff' ? 'adm-btn-primary' : ''}`} onClick={() => setTab('staff')}>Staff Accounts</button>
          {isOwner && (
            <button type="button" className={`adm-btn ${tab === 'audit' ? 'adm-btn-primary' : ''}`} onClick={() => setTab('audit')}>
              <ShieldCheck size={14} /> Audit Logs
            </button>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {isOwner && tab === 'staff' && (
            <button type="button" className="adm-btn adm-btn-primary" onClick={() => setAddOpen(true)}>
              <UserPlus size={15} /> Add New Staff
            </button>
          )}
          <button type="button" className="adm-btn" onClick={loadData}><RefreshCw size={15} /> Refresh</button>
        </div>
      </div>

      {tab === 'staff' ? (
        <>
          <div className="adm-alert info">
            <div>
              <strong>Adding new staff securely:</strong> Public registration is disabled. Create the user inside Supabase Dashboard → Authentication → Users, then insert their row into <code>public.profiles</code> with the desired <code>role_key</code> (<code>manager</code>, <code>cashier</code>, or <code>kitchen</code>). See <code>SETUP_GUIDE.md</code>.
            </div>
          </div>
          <div className="adm-card" style={{ padding: 0 }}>
            {loading ? <div style={{ padding: 20 }}><div className="adm-skeleton" style={{ height: 40 }} /></div> : (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Last Login</th><th>Active</th></tr></thead>
                  <tbody>
                    {staff.map((m) => (
                      <tr key={m.id}>
                        <td><strong>{m.full_name}</strong>{m.id === profile?.id && <span className="adm-badge info" style={{ marginLeft: 6 }}>You</span>}</td>
                        <td>{m.email}</td>
                        <td>
                          {isOwner && m.id !== profile?.id ? (
                            <select className="adm-select" value={m.role_key} onChange={(e) => updateStaffRole(m, e.target.value)}>
                              {roles.map((r) => <option key={r.role_key} value={r.role_key}>{r.display_name}</option>)}
                            </select>
                          ) : (
                            <span className="adm-badge success">{m.role_key}</span>
                          )}
                        </td>
                        <td>{formatISTDateTime(m.last_login_at)}</td>
                        <td>
                          <button
                            type="button"
                            disabled={!isOwner || m.id === profile?.id}
                            className={`adm-switch ${m.is_active ? 'on' : ''}`}
                            onClick={() => toggleActive(m)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="adm-card" style={{ padding: 0 }}>
          {auditLogs.length === 0 ? (
            <div className="adm-empty"><h3>No audit events recorded yet</h3><p>Price changes, pauses, cancellations, refunds, payments, and role edits are logged automatically.</p></div>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead><tr><th>Time (IST)</th><th>Actor</th><th>Action</th><th>Entity</th><th>Details</th></tr></thead>
                <tbody>
                  {auditLogs.map((l) => (
                    <tr key={l.id}>
                      <td>{formatISTDateTime(l.created_at)}</td>
                      <td><strong>{l.actor_email || 'System'}</strong><div style={{ fontSize: '0.73rem', color: 'var(--adm-muted)' }}>{l.actor_role}</div></td>
                      <td><span className="adm-badge info">{l.action}</span></td>
                      <td>{l.entity_type}</td>
                      <td style={{ maxWidth: 300, fontSize: '0.76rem', color: 'var(--adm-text-2)' }}>
                        <code className="adm-code-wrap">{JSON.stringify(l.new_data || l.old_data || {})}</code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {addOpen && (
        <div className="adm-modal-backdrop" onClick={() => setAddOpen(false)}>
          <form className="adm-modal" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()} onSubmit={handleAddStaff}>
            <div className="adm-modal-header">
              <h3 className="adm-card-title">Add New Staff Account</h3>
              <button type="button" onClick={() => setAddOpen(false)}><X size={18} /></button>
            </div>
            <div className="adm-modal-body">
              <div className="adm-alert info" style={{ marginBottom: 4, fontSize: '0.78rem' }}>
                Step 1: In <strong>Supabase Dashboard → Authentication → Users</strong>, click <strong>Add User</strong> and copy their <strong>User UID</strong>.<br />
                Step 2: Paste the UID below and save — zero SQL editing needed!
              </div>
              <div className="adm-field">
                <label className="adm-label">Supabase Auth User UID *</label>
                <input
                  className="adm-input"
                  required
                  placeholder="e.g. 550e8400-e29b-41d4-a716-446655440000"
                  value={newStaff.id}
                  onChange={(e) => setNewStaff({ ...newStaff, id: e.target.value })}
                />
              </div>
              <div className="adm-form-grid">
                <div className="adm-field">
                  <label className="adm-label">Full Name *</label>
                  <input
                    className="adm-input"
                    required
                    placeholder="Staff Name"
                    value={newStaff.full_name}
                    onChange={(e) => setNewStaff({ ...newStaff, full_name: e.target.value })}
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Email *</label>
                  <input
                    className="adm-input"
                    type="email"
                    required
                    placeholder="staff@chillintenali.com"
                    value={newStaff.email}
                    onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                  />
                </div>
              </div>
              <div className="adm-field">
                <label className="adm-label">Role</label>
                <select
                  className="adm-select"
                  value={newStaff.role_key}
                  onChange={(e) => setNewStaff({ ...newStaff, role_key: e.target.value })}
                >
                  <option value="cashier">Cashier (POS &amp; Payments)</option>
                  <option value="manager">Manager (Orders, Menu, Inventory, Reports)</option>
                  <option value="kitchen">Kitchen Staff (Kitchen Display Only)</option>
                </select>
              </div>
            </div>
            <div className="adm-modal-footer" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <button type="button" className="adm-btn" onClick={copyStaffSql}>
                <Copy size={14} /> Copy SQL
              </button>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="adm-btn" onClick={() => setAddOpen(false)}>Cancel</button>
                <button type="submit" disabled={savingStaff} className="adm-btn adm-btn-primary">
                  <UserPlus size={14} /> {savingStaff ? 'Saving...' : 'Save Staff Account'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
