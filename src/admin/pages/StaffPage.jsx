import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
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
        <button type="button" className="adm-btn" onClick={loadData}><RefreshCw size={15} /> Refresh</button>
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
    </div>
  );
}
