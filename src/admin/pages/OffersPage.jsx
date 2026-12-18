import React, { useEffect, useState, useCallback } from 'react';
import { Plus, RefreshCw, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatINR, rupeesToPaise, paiseToRupees } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

const EMPTY = {
  title: '',
  description: '',
  offer_type: 'percentage',
  coupon_code: '',
  discount_percent: 10,
  discount_amount: '',
  max_discount: '',
  min_order: 0,
  usage_limit: '',
  starts_at: '',
  ends_at: '',
  is_active: true,
  show_on_menu: true,
};

export default function OffersPage() {
  const { showToast } = useToast();
  const [offers, setOffers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const loadOffers = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase.from('offers').select('*').order('created_at', { ascending: false });
    setOffers(data || []);
  }, []);

  useEffect(() => {
    loadOffers();
  }, [loadOffers]);

  const toggleActive = async (o) => {
    const { error } = await supabase.from('offers').update({ is_active: !o.is_active }).eq('id', o.id);
    if (error) showToast(error.message, 'error');
    else loadOffers();
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      offer_type: form.offer_type,
      coupon_code: form.coupon_code.trim() ? form.coupon_code.trim().toUpperCase() : null,
      discount_percent: form.offer_type === 'percentage' ? Number(form.discount_percent || 0) : null,
      discount_paise: form.offer_type === 'fixed' ? rupeesToPaise(form.discount_amount || 0) : null,
      max_discount_paise: form.max_discount !== '' ? rupeesToPaise(form.max_discount) : null,
      min_order_paise: rupeesToPaise(form.min_order || 0),
      usage_limit: form.usage_limit !== '' ? Number(form.usage_limit) : null,
      starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null,
      ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
      is_active: Boolean(form.is_active),
      show_on_menu: Boolean(form.show_on_menu),
    };
    const res = editingId
      ? await supabase.from('offers').update(payload).eq('id', editingId)
      : await supabase.from('offers').insert(payload);
    if (res.error) { showToast(res.error.message, 'error'); return; }
    showToast('Offer saved!', 'success');
    setModalOpen(false);
    loadOffers();
  };

  return (
    <div>
      <div className="adm-toolbar">
        <span style={{ fontSize: '0.86rem', color: 'var(--adm-text-2)' }}>All coupon codes are validated server-side inside the checkout RPC.</span>
        <div className="adm-toolbar-group">
          <button type="button" className="adm-btn" onClick={loadOffers}><RefreshCw size={15} /> Refresh</button>
          <button type="button" className="adm-btn adm-btn-primary" onClick={() => { setEditingId(null); setForm(EMPTY); setModalOpen(true); }}>
            <Plus size={16} /> New Offer
          </button>
        </div>
      </div>

      <div className="adm-card" style={{ padding: 0 }}>
        {offers.length === 0 ? (
          <div className="adm-empty"><h3>No offers configured</h3><p>Create percentage, fixed amount, or coupon discounts.</p></div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead><tr><th>Offer</th><th>Code</th><th>Discount</th><th>Min Order</th><th>Usage</th><th>Active</th><th /></tr></thead>
              <tbody>
                {offers.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.title}</strong><div style={{ fontSize: '0.75rem', color: 'var(--adm-muted)' }}>{o.description}</div></td>
                    <td>{o.coupon_code ? <code style={{ fontWeight: 700, color: 'var(--adm-primary)' }}>{o.coupon_code}</code> : '—'}</td>
                    <td>{o.discount_percent ? `${o.discount_percent}%` : formatINR(o.discount_paise || 0)}</td>
                    <td>{formatINR(o.min_order_paise || 0)}</td>
                    <td>{o.usage_count}{o.usage_limit ? ` / ${o.usage_limit}` : ''}</td>
                    <td><button type="button" className={`adm-switch ${o.is_active ? 'on' : ''}`} onClick={() => toggleActive(o)} /></td>
                    <td>
                      <button
                        type="button"
                        className="adm-btn adm-btn-sm"
                        onClick={() => {
                          setEditingId(o.id);
                          setForm({
                            title: o.title, description: o.description || '', offer_type: o.offer_type,
                            coupon_code: o.coupon_code || '', discount_percent: o.discount_percent ?? '',
                            discount_amount: paiseToRupees(o.discount_paise), max_discount: paiseToRupees(o.max_discount_paise),
                            min_order: paiseToRupees(o.min_order_paise), usage_limit: o.usage_limit ?? '',
                            starts_at: o.starts_at ? o.starts_at.slice(0, 16) : '', ends_at: o.ends_at ? o.ends_at.slice(0, 16) : '',
                            is_active: o.is_active, show_on_menu: o.show_on_menu,
                          });
                          setModalOpen(true);
                        }}
                      >Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="adm-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-header"><h3 className="adm-card-title">{editingId ? 'Edit Offer' : 'Create Offer'}</h3><button type="button" onClick={() => setModalOpen(false)}><X size={18} /></button></div>
            <form onSubmit={handleSave}>
              <div className="adm-modal-body">
                <div className="adm-form-grid">
                  <div className="adm-field"><label className="adm-label">Title *</label><input className="adm-input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Coupon Code</label><input className="adm-input" placeholder="CHILL10" value={form.coupon_code} onChange={(e) => setForm({ ...form, coupon_code: e.target.value.toUpperCase() })} /></div>
                  <div className="adm-field"><label className="adm-label">Type</label><select className="adm-select" value={form.offer_type} onChange={(e) => setForm({ ...form, offer_type: e.target.value })}><option value="percentage">Percentage (%)</option><option value="fixed">Fixed Amount (₹)</option><option value="coupon">Coupon</option></select></div>
                  {form.offer_type === 'percentage' ? (
                    <div className="adm-field"><label className="adm-label">Discount %</label><input className="adm-input" type="number" min="1" max="100" value={form.discount_percent} onChange={(e) => setForm({ ...form, discount_percent: e.target.value })} /></div>
                  ) : (
                    <div className="adm-field"><label className="adm-label">Discount Amount (₹)</label><input className="adm-input" type="number" min="1" value={form.discount_amount} onChange={(e) => setForm({ ...form, discount_amount: e.target.value })} /></div>
                  )}
                  <div className="adm-field"><label className="adm-label">Min Order (₹)</label><input className="adm-input" type="number" min="0" value={form.min_order} onChange={(e) => setForm({ ...form, min_order: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Usage Limit</label><input className="adm-input" type="number" min="1" placeholder="Unlimited" value={form.usage_limit} onChange={(e) => setForm({ ...form, usage_limit: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Starts At</label><input className="adm-input" type="datetime-local" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Ends At</label><input className="adm-input" type="datetime-local" value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} /></div>
                </div>
                <div className="adm-field"><label className="adm-label">Description</label><input className="adm-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
                <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: '0.86rem' }}>
                  <input type="checkbox" checked={form.show_on_menu} onChange={(e) => setForm({ ...form, show_on_menu: e.target.checked })} /> Display banner on public menu
                </label>
              </div>
              <div className="adm-modal-footer">
                <button type="button" className="adm-btn" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="adm-btn adm-btn-primary">Save Offer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
