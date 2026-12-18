import React, { useEffect, useState, useCallback } from 'react';
import { Save, RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../context/ToastContext';

export default function SettingsPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadSettings = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from('store_settings').select('*').eq('id', 1).maybeSingle();
    if (error) { showToast(error.message, 'error'); return; }
    setForm(data);
  }, [showToast]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const toggleInArray = (key, val) => {
    setForm((p) => {
      const arr = p[key] || [];
      return { ...p, [key]: arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val] };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase
      .from('store_settings')
      .update({
        restaurant_name: form.restaurant_name,
        short_name: form.short_name,
        phone: form.phone,
        whatsapp_phone: form.whatsapp_phone,
        address: form.address,
        business_hours: form.business_hours,
        is_store_open: form.is_store_open,
        orders_paused: form.orders_paused,
        scheduled_ordering_enabled: form.scheduled_ordering_enabled,
        store_closed_message: form.store_closed_message,
        accepted_order_types: form.accepted_order_types,
        accepted_payment_methods: form.accepted_payment_methods,
        gst_enabled: form.gst_enabled,
        gst_percent: Number(form.gst_percent) || 0,
        gstin: form.gstin || null,
        prep_time_standard_mins: Number(form.prep_time_standard_mins) || 15,
        prep_time_pizza_mins: Number(form.prep_time_pizza_mins) || 20,
        inventory_deduction_stage: form.inventory_deduction_stage,
        receipt_footer: form.receipt_footer,
        sound_notifications_enabled: form.sound_notifications_enabled,
      })
      .eq('id', 1);
    setSaving(false);
    if (error) { showToast(error.message, 'error'); return; }
    showToast('Store settings saved & synced live!', 'success');
  };

  if (!form) {
    return <div className="adm-card"><div className="adm-skeleton" style={{ height: 220 }} /></div>;
  }

  return (
    <form className="adm-card" style={{ maxWidth: 820 }} onSubmit={handleSave}>
      <div className="adm-card-header">
        <h2 className="adm-card-title">Store &amp; Operational Settings</h2>
        <button type="button" className="adm-btn" onClick={loadSettings}><RefreshCw size={15} /> Reload</button>
      </div>

      {/* Live Store Open / Pause Toggles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 18 }}>
        <div style={{ padding: 12, borderRadius: 12, border: '1px solid var(--adm-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div><strong>Store Open</strong><div style={{ fontSize: '0.75rem', color: 'var(--adm-muted)' }}>Blocks checkout when closed</div></div>
          <button type="button" className={`adm-switch ${form.is_store_open ? 'on' : ''}`} onClick={() => setForm({ ...form, is_store_open: !form.is_store_open })} />
        </div>
        <div style={{ padding: 12, borderRadius: 12, border: '1px solid var(--adm-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div><strong>Pause Incoming Orders</strong><div style={{ fontSize: '0.75rem', color: 'var(--adm-muted)' }}>Menu stays browsable</div></div>
          <button type="button" className={`adm-switch ${form.orders_paused ? 'on' : ''}`} onClick={() => setForm({ ...form, orders_paused: !form.orders_paused })} />
        </div>
        <div style={{ padding: 12, borderRadius: 12, border: '1px solid var(--adm-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div><strong>Enable GST</strong><div style={{ fontSize: '0.75rem', color: 'var(--adm-muted)' }}>Off until owner enables</div></div>
          <button type="button" className={`adm-switch ${form.gst_enabled ? 'on' : ''}`} onClick={() => setForm({ ...form, gst_enabled: !form.gst_enabled })} />
        </div>
      </div>

      <div className="adm-form-grid" style={{ marginBottom: 14 }}>
        <div className="adm-field"><label className="adm-label">Restaurant Name</label><input className="adm-input" value={form.restaurant_name} onChange={(e) => setForm({ ...form, restaurant_name: e.target.value })} /></div>
        <div className="adm-field"><label className="adm-label">Business Hours</label><input className="adm-input" value={form.business_hours} onChange={(e) => setForm({ ...form, business_hours: e.target.value })} /></div>
        <div className="adm-field"><label className="adm-label">Phone</label><input className="adm-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
        <div className="adm-field"><label className="adm-label">WhatsApp Phone</label><input className="adm-input" value={form.whatsapp_phone} onChange={(e) => setForm({ ...form, whatsapp_phone: e.target.value })} /></div>
        <div className="adm-field"><label className="adm-label">Standard Prep (mins)</label><input className="adm-input" type="number" min="1" value={form.prep_time_standard_mins} onChange={(e) => setForm({ ...form, prep_time_standard_mins: e.target.value })} /></div>
        <div className="adm-field"><label className="adm-label">Inventory Deduction Stage</label>
          <select className="adm-select" value={form.inventory_deduction_stage} onChange={(e) => setForm({ ...form, inventory_deduction_stage: e.target.value })}>
            <option value="accepted">When Order Accepted</option>
            <option value="preparing">When Preparation Starts</option>
          </select>
        </div>
        {form.gst_enabled && (
          <>
            <div className="adm-field"><label className="adm-label">GST Rate (%)</label><input className="adm-input" type="number" step="0.5" min="0" max="28" value={form.gst_percent} onChange={(e) => setForm({ ...form, gst_percent: e.target.value })} /></div>
            <div className="adm-field"><label className="adm-label">GSTIN (optional)</label><input className="adm-input" value={form.gstin || ''} onChange={(e) => setForm({ ...form, gstin: e.target.value })} /></div>
          </>
        )}
      </div>

      <div className="adm-field" style={{ marginBottom: 12 }}>
        <label className="adm-label">Address</label>
        <input className="adm-input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
      </div>

      <div className="adm-field" style={{ marginBottom: 12 }}>
        <label className="adm-label">Store Closed Message</label>
        <textarea className="adm-textarea" rows={2} value={form.store_closed_message} onChange={(e) => setForm({ ...form, store_closed_message: e.target.value })} />
      </div>

      <div className="adm-field" style={{ marginBottom: 14 }}>
        <label className="adm-label">Receipt Footer</label>
        <input className="adm-input" value={form.receipt_footer} onChange={(e) => setForm({ ...form, receipt_footer: e.target.value })} />
      </div>

      <div className="adm-form-grid" style={{ marginBottom: 18 }}>
        <div>
          <label className="adm-label">Accepted Order Types</label>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: '0.86rem' }}>
            {['dine_in', 'takeaway', 'delivery'].map((t) => (
              <label key={t} style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                <input type="checkbox" checked={(form.accepted_order_types || []).includes(t)} onChange={() => toggleInArray('accepted_order_types', t)} /> {t}
              </label>
            ))}
          </div>
        </div>
        <div>
          <label className="adm-label">Accepted Payment Methods</label>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: '0.86rem' }}>
            {['cash', 'upi', 'card'].map((m) => (
              <label key={m} style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                <input type="checkbox" checked={(form.accepted_payment_methods || []).includes(m)} onChange={() => toggleInArray('accepted_payment_methods', m)} /> {m.toUpperCase()}
              </label>
            ))}
          </div>
        </div>
      </div>

      <button type="submit" disabled={saving} className="adm-btn adm-btn-primary">
        <Save size={16} /> {saving ? 'Saving...' : 'Save Settings'}
      </button>
    </form>
  );
}
