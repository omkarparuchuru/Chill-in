import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Edit3, Archive, Upload, X, RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatINR, rupeesToPaise, paiseToRupees } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

const EMPTY_CAT = {
  id: '',
  title: '',
  group_name: 'Ice Cream Rolls',
  front_section_id: 'ice-cream-rolls',
  subtitle: '',
  badge: '',
  image_url: '',
  parcel_charge: 5,
  prep_time_label: '15 to 20 mins',
  display_order: 0,
  is_paused: false,
};

export default function CategoryManagement() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [salesByCat, setSalesByCat] = useState({});
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_CAT);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadData = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const [catRes, oiRes] = await Promise.all([
      supabase.from('categories').select('*').order('display_order', { ascending: true }),
      supabase.from('order_items').select('category_title_snapshot, line_total_paise, quantity'),
    ]);
    setCategories(catRes.data || []);

    const sales = {};
    for (const row of oiRes.data || []) {
      const key = row.category_title_snapshot || 'Other';
      if (!sales[key]) sales[key] = { revenue: 0, qty: 0 };
      sales[key].revenue += Number(row.line_total_paise || 0);
      sales[key].qty += Number(row.quantity || 0);
    }
    setSalesByCat(sales);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const togglePause = async (cat) => {
    const next = !cat.is_paused;
    const { error } = await supabase.from('categories').update({ is_paused: next }).eq('id', cat.id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setCategories((prev) => prev.map((c) => (c.id === cat.id ? { ...c, is_paused: next } : c)));
    showToast(`${cat.title} ${next ? 'paused — all items hidden from checkout' : 'resumed!'}`, next ? 'warning' : 'success');
  };

  const toggleArchive = async (cat) => {
    const next = !cat.is_archived;
    const { error } = await supabase.from('categories').update({ is_archived: next }).eq('id', cat.id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setCategories((prev) => prev.map((c) => (c.id === cat.id ? { ...c, is_archived: next } : c)));
    showToast(next ? `Archived ${cat.title}` : `Restored ${cat.title}`, 'info');
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `categories/${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from('menu-images').upload(path, file, { upsert: true });
      if (error) throw error;
      const { data } = supabase.storage.from('menu-images').getPublicUrl(path);
      setForm((p) => ({ ...p, image_url: data.publicUrl }));
      showToast('Category image uploaded!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const id = editingId || form.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const { error } = await supabase.from('categories').upsert(
        {
          id,
          title: form.title.trim(),
          group_name: form.group_name.trim(),
          front_section_id: form.front_section_id.trim() || id,
          subtitle: form.subtitle.trim(),
          badge: form.badge.trim(),
          image_url: form.image_url.trim() || '/images/logo.jpg',
          parcel_charge_paise: rupeesToPaise(form.parcel_charge || 0),
          prep_time_label: form.prep_time_label.trim() || '15 to 20 mins',
          display_order: Number(form.display_order) || 0,
          is_paused: Boolean(form.is_paused),
        },
        { onConflict: 'id' }
      );
      if (error) throw error;
      showToast(editingId ? 'Category updated!' : 'Category added!', 'success');
      setModalOpen(false);
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="adm-toolbar">
        <span style={{ color: 'var(--adm-text-2)', fontSize: '0.88rem' }}>
          Pausing a category instantly marks every item inside it unavailable on the public website.
        </span>
        <div className="adm-toolbar-group">
          <button type="button" className="adm-btn" onClick={loadData}><RefreshCw size={15} /> Refresh</button>
          <button
            type="button"
            className="adm-btn adm-btn-primary"
            onClick={() => {
              setEditingId(null);
              setForm({ ...EMPTY_CAT, display_order: categories.length });
              setModalOpen(true);
            }}
          >
            <Plus size={16} /> Add Category
          </button>
        </div>
      </div>

      <div className="adm-card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: 24 }}><div className="adm-skeleton" style={{ height: 42 }} /></div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Group</th>
                  <th>Parcel Fee</th>
                  <th>Prep Time</th>
                  <th>Sales Qty</th>
                  <th>Revenue</th>
                  <th>Order</th>
                  <th>Active</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => {
                  const s = salesByCat[cat.title] || { qty: 0, revenue: 0 };
                  return (
                    <tr key={cat.id} style={cat.is_archived ? { opacity: 0.55 } : undefined}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <img src={cat.image_url || '/images/logo.jpg'} alt={cat.title} className="adm-item-thumb" />
                          <div>
                            <strong>{cat.title}</strong>
                            <div style={{ fontSize: '0.75rem', color: 'var(--adm-muted)' }}>{cat.subtitle}</div>
                          </div>
                        </div>
                      </td>
                      <td>{cat.group_name}</td>
                      <td>{formatINR(cat.parcel_charge_paise)}</td>
                      <td>{cat.prep_time_label}</td>
                      <td>{s.qty}</td>
                      <td>{formatINR(s.revenue)}</td>
                      <td>{cat.display_order}</td>
                      <td>
                        <button
                          type="button"
                          className={`adm-switch ${!cat.is_paused ? 'on' : ''}`}
                          onClick={() => togglePause(cat)}
                          title={cat.is_paused ? 'Resume category' : 'Pause category'}
                        />
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="adm-btn adm-btn-sm"
                            onClick={() => {
                              setEditingId(cat.id);
                              setForm({
                                id: cat.id,
                                title: cat.title,
                                group_name: cat.group_name,
                                front_section_id: cat.front_section_id,
                                subtitle: cat.subtitle,
                                badge: cat.badge,
                                image_url: cat.image_url,
                                parcel_charge: paiseToRupees(cat.parcel_charge_paise),
                                prep_time_label: cat.prep_time_label,
                                display_order: cat.display_order,
                                is_paused: Boolean(cat.is_paused),
                              });
                              setModalOpen(true);
                            }}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button type="button" className="adm-btn adm-btn-sm" onClick={() => toggleArchive(cat)}>
                            <Archive size={14} />
                          </button>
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

      {modalOpen && (
        <div className="adm-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-header">
              <h3 className="adm-card-title">{editingId ? `Edit ${form.title}` : 'Add Category'}</h3>
              <button type="button" onClick={() => setModalOpen(false)}><X size={20} color="var(--adm-muted)" /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="adm-modal-body">
                <div className="adm-form-grid">
                  <div className="adm-field">
                    <label className="adm-label">Category Title *</label>
                    <input className="adm-input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Group *</label>
                    <input className="adm-input" required value={form.group_name} onChange={(e) => setForm({ ...form, group_name: e.target.value })} />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Parcel Charge (₹)</label>
                    <input className="adm-input" type="number" min="0" value={form.parcel_charge} onChange={(e) => setForm({ ...form, parcel_charge: e.target.value })} />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Prep Time Label</label>
                    <input className="adm-input" value={form.prep_time_label} onChange={(e) => setForm({ ...form, prep_time_label: e.target.value })} />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Badge</label>
                    <input className="adm-input" value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Display Order</label>
                    <input className="adm-input" type="number" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: e.target.value })} />
                  </div>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Subtitle</label>
                  <input className="adm-input" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Image URL or Upload</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input className="adm-input" style={{ flex: 1 }} value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
                    <label className="adm-btn" style={{ cursor: 'pointer' }}>
                      <Upload size={14} /> {uploading ? '...' : 'Upload'}
                      <input type="file" accept="image/*" hidden onChange={handleUpload} />
                    </label>
                  </div>
                </div>
              </div>
              <div className="adm-modal-footer">
                <button type="button" className="adm-btn" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" disabled={saving} className="adm-btn adm-btn-primary">
                  {saving ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
