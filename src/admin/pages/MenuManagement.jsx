import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Plus,
  Search,
  PauseCircle,
  PlayCircle,
  Edit3,
  Copy,
  Archive,
  Upload,
  X,
  RefreshCw,
  Image as ImageIcon,
} from 'lucide-react';
import AdminImageManager from '../components/AdminImageManager';
import { supabase } from '../../lib/supabase';
import { formatINR, rupeesToPaise, paiseToRupees } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';

const EMPTY_FORM = {
  id: '',
  name: '',
  local_name: '',
  category_id: '',
  description: '',
  image_url: '',
  selling_price: '',
  cost_price: '',
  parcel_charge: '',
  no_parcel: false,
  prep_time_mins: 15,
  daily_limit: '',
  is_popular: false,
  is_featured: false,
  is_weekend_only: false,
  is_seasonal: false,
  is_available: true,
  track_inventory: false,
  auto_sold_out: true,
  stock_quantity: '',
  available_from: '',
  available_until: '',
  display_order: 0,
  variants: [{ label: 'Standard', price: '', cost_price: '', parcel_charge: '', is_available: true }],
  addons: [],
};

export default function MenuManagement() {
  const { role } = useAuth();
  const { showToast } = useToast();
  const canSeeCost = role === 'owner' || role === 'manager';

  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [variantsByItem, setVariantsByItem] = useState({});
  const [addonsByItem, setAddonsByItem] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 400);
  const [catFilter, setCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('active'); // active | paused | archived
  const [selectedIds, setSelectedIds] = useState(new Set());

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showImageManager, setShowImageManager] = useState(false);

  const loadData = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    setError('');
    try {
      const [catRes, itemRes, varRes, addonRes] = await Promise.all([
        supabase.from('categories').select('*').order('display_order', { ascending: true }),
        supabase.from('menu_items').select('*').order('display_order', { ascending: true }),
        supabase.from('menu_variants').select('*').order('display_order', { ascending: true }),
        supabase.from('menu_addons').select('*').order('display_order', { ascending: true }),
      ]);
      if (catRes.error) throw catRes.error;
      if (itemRes.error) throw itemRes.error;
      if (varRes.error) throw varRes.error;

      setCategories(catRes.data || []);
      setItems(itemRes.data || []);

      const vMap = {};
      for (const v of varRes.data || []) {
        if (!vMap[v.menu_item_id]) vMap[v.menu_item_id] = [];
        vMap[v.menu_item_id].push(v);
      }
      setVariantsByItem(vMap);

      const aMap = {};
      for (const a of addonRes.data || []) {
        if (!aMap[a.menu_item_id]) aMap[a.menu_item_id] = [];
        aMap[a.menu_item_id].push(a);
      }
      setAddonsByItem(aMap);
    } catch (err) {
      setError(err?.message || 'Failed to load menu items.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const catMap = useMemo(() => {
    const m = {};
    for (const c of categories) m[c.id] = c;
    return m;
  }, [categories]);

  const filteredItems = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter === 'active' && item.is_archived) return false;
      if (statusFilter === 'paused' && (item.is_archived || item.is_available)) return false;
      if (statusFilter === 'archived' && !item.is_archived) return false;
      if (catFilter !== 'all' && item.category_id !== catFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        (catMap[item.category_id]?.title || '').toLowerCase().includes(q)
      );
    });
  }, [items, debouncedSearch, catFilter, statusFilter, catMap]);

  const toggleItemAvailability = async (item) => {
    const next = !item.is_available;
    const { error: err } = await supabase
      .from('menu_items')
      .update({ is_available: next })
      .eq('id', item.id);
    if (err) {
      showToast(err.message, 'error');
      return;
    }
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, is_available: next } : i)));
    try {
      const { error: auditErr } = await supabase.rpc('write_audit_log', {
        p_action: next ? 'menu_item_resumed' : 'menu_item_paused',
        p_entity_type: 'menu_items',
        p_entity_id: item.id,
        p_old_data: { is_available: item.is_available },
        p_new_data: { is_available: next, name: item.name },
      });
      if (auditErr) console.error('write_audit_log error:', auditErr.message);
    } catch (auditEx) {
      console.error('write_audit_log failed:', auditEx);
    }
    showToast(`${item.name} is now ${next ? 'Available' : 'Paused / Sold Out'}`, next ? 'success' : 'warning');
  };

  const bulkSetAvailability = async (nextAvailable) => {
    const ids = Array.from(selectedIds);
    if (!ids.length) return;
    const { error: err } = await supabase
      .from('menu_items')
      .update({ is_available: nextAvailable })
      .in('id', ids);
    if (err) {
      showToast(err.message, 'error');
      return;
    }
    setItems((prev) => prev.map((i) => (selectedIds.has(i.id) ? { ...i, is_available: nextAvailable } : i)));
    setSelectedIds(new Set());
    showToast(`${ids.length} items ${nextAvailable ? 'resumed' : 'paused'}.`, 'success');
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      category_id: categories[0]?.id || '',
      display_order: items.length,
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    const vars = variantsByItem[item.id] || [];
    const adds = (addonsByItem[item.id] || []).filter((a) => !a.variant_id);
    setEditingId(item.id);
    setForm({
      id: item.id,
      name: item.name,
      local_name: item.local_name || '',
      category_id: item.category_id,
      description: item.description || '',
      image_url: item.image_url || '',
      selling_price: paiseToRupees(item.selling_price_paise),
      cost_price: paiseToRupees(item.cost_price_paise),
      parcel_charge: paiseToRupees(item.parcel_charge_paise),
      no_parcel: Boolean(item.no_parcel),
      prep_time_mins: item.prep_time_mins ?? 15,
      daily_limit: item.daily_limit ?? '',
      is_popular: Boolean(item.is_popular),
      is_featured: Boolean(item.is_featured),
      is_weekend_only: Boolean(item.is_weekend_only),
      is_seasonal: Boolean(item.is_seasonal),
      is_available: Boolean(item.is_available),
      track_inventory: Boolean(item.track_inventory),
      auto_sold_out: Boolean(item.auto_sold_out),
      stock_quantity: item.stock_quantity ?? '',
      available_from: item.available_from ? item.available_from.slice(0, 5) : '',
      available_until: item.available_until ? item.available_until.slice(0, 5) : '',
      display_order: item.display_order ?? 0,
      variants: vars.length
        ? vars.map((v) => ({
            id: v.id,
            label: v.label,
            price: paiseToRupees(v.price_paise),
            cost_price: paiseToRupees(v.cost_price_paise),
            parcel_charge: paiseToRupees(v.parcel_charge_paise),
            is_available: v.is_available !== false,
          }))
        : [{ label: 'Standard', price: paiseToRupees(item.selling_price_paise), cost_price: '', parcel_charge: '', is_available: true }],
      addons: adds.map((a) => ({
        addon_key: a.addon_key,
        name: a.name,
        price: paiseToRupees(a.price_paise),
        is_available: a.is_available !== false,
      })),
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      showToast('Please select a JPEG, PNG, WebP, or GIF image.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image must be 5MB or smaller.', 'error');
      return;
    }
    setUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const filePath = `items/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: upErr } = await supabase.storage.from('menu-images').upload(filePath, file, { upsert: true });
      if (upErr) throw upErr;
      const { data: pub } = supabase.storage.from('menu-images').getPublicUrl(filePath);
      setForm((prev) => ({ ...prev, image_url: pub.publicUrl }));
      showToast('Image uploaded to Supabase Storage!', 'success');
    } catch (err) {
      showToast(err?.message || 'Image upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.category_id) {
      showToast('Item name and category are required.', 'error');
      return;
    }
    const slugId =
      editingId ||
      (form.id.trim() || form.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));

    setSaving(true);
    try {
      const firstVarPrice = form.variants[0]?.price;
      const sellingPaise =
        firstVarPrice !== '' && firstVarPrice !== null && firstVarPrice !== undefined
          ? rupeesToPaise(firstVarPrice)
          : form.selling_price !== ''
            ? rupeesToPaise(form.selling_price)
            : null;

      const payload = {
        id: slugId,
        name: form.name.trim(),
        local_name: form.local_name.trim() || null,
        category_id: form.category_id,
        description: form.description.trim(),
        image_url: form.image_url.trim() || catMap[form.category_id]?.image_url || '/images/logo.jpg',
        selling_price_paise: sellingPaise,
        cost_price_paise: form.cost_price !== '' ? rupeesToPaise(form.cost_price) : null,
        parcel_charge_paise: form.parcel_charge !== '' ? rupeesToPaise(form.parcel_charge) : null,
        no_parcel: Boolean(form.no_parcel),
        prep_time_mins: Number(form.prep_time_mins) || 15,
        daily_limit: form.daily_limit !== '' ? Number(form.daily_limit) : null,
        is_popular: Boolean(form.is_popular),
        is_featured: Boolean(form.is_featured),
        is_weekend_only: Boolean(form.is_weekend_only),
        is_seasonal: Boolean(form.is_seasonal),
        is_available: Boolean(form.is_available),
        track_inventory: Boolean(form.track_inventory),
        auto_sold_out: Boolean(form.auto_sold_out),
        stock_quantity: form.track_inventory && form.stock_quantity !== '' ? Number(form.stock_quantity) : null,
        available_from: form.available_from ? `${form.available_from}:00` : null,
        available_until: form.available_until ? `${form.available_until}:00` : null,
        display_order: Number(form.display_order) || 0,
      };

      const oldItem = editingId ? items.find((i) => i.id === editingId) : null;
      const { error: itemErr } = await supabase
        .from('menu_items')
        .upsert(payload, { onConflict: 'id' });
      if (itemErr) throw itemErr;

      // Upsert variants
      for (let idx = 0; idx < form.variants.length; idx++) {
        const v = form.variants[idx];
        if (!v.label.trim()) continue;
        await supabase.from('menu_variants').upsert(
          {
            menu_item_id: slugId,
            label: v.label.trim(),
            price_paise: v.price !== '' && v.price !== null ? rupeesToPaise(v.price) : null,
            cost_price_paise: v.cost_price !== '' && v.cost_price !== null ? rupeesToPaise(v.cost_price) : null,
            parcel_charge_paise: v.parcel_charge !== '' && v.parcel_charge !== null ? rupeesToPaise(v.parcel_charge) : null,
            is_available: v.is_available !== false,
            display_order: idx,
          },
          { onConflict: 'menu_item_id,label' }
        );
      }

      // Sync item-level add-ons
      await supabase.from('menu_addons').delete().eq('menu_item_id', slugId).is('variant_id', null);
      for (let idx = 0; idx < form.addons.length; idx++) {
        const a = form.addons[idx];
        if (!a.name.trim()) continue;
        const key = (a.addon_key || a.name).toLowerCase().replace(/[^a-z0-9]+/g, '-');
        await supabase.from('menu_addons').insert({
          addon_key: key,
          menu_item_id: slugId,
          variant_id: null,
          name: a.name.trim(),
          price_paise: rupeesToPaise(a.price || 0),
          is_available: a.is_available !== false,
          display_order: idx,
        });
      }

      if (oldItem && oldItem.selling_price_paise !== payload.selling_price_paise) {
        try {
          const { error: auditErr } = await supabase.rpc('write_audit_log', {
            p_action: 'menu_price_changed',
            p_entity_type: 'menu_items',
            p_entity_id: slugId,
            p_old_data: { name: oldItem.name, selling_price_paise: oldItem.selling_price_paise },
            p_new_data: { name: payload.name, selling_price_paise: payload.selling_price_paise },
          });
          if (auditErr) console.error('write_audit_log error:', auditErr.message);
        } catch (auditEx) {
          console.error('write_audit_log failed:', auditEx);
        }
      }

      showToast(editingId ? 'Menu item updated!' : 'Menu item created!', 'success');
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showToast(err?.message || 'Failed to save menu item.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const duplicateItem = async (item) => {
    const newId = `${item.id}-copy-${Date.now().toString(36).slice(-4)}`;
    const { error: err } = await supabase.from('menu_items').insert({
      ...item,
      id: newId,
      name: `${item.name} (Copy)`,
      total_sold: 0,
      sold_today: 0,
      created_at: undefined,
      updated_at: undefined,
    });
    if (err) {
      showToast(err.message, 'error');
      return;
    }
    const vars = variantsByItem[item.id] || [];
    for (const v of vars) {
      await supabase.from('menu_variants').insert({
        menu_item_id: newId,
        label: v.label,
        price_paise: v.price_paise,
        cost_price_paise: v.cost_price_paise,
        price_label: v.price_label,
        parcel_charge_paise: v.parcel_charge_paise,
        image_url: v.image_url,
        is_available: v.is_available,
        display_order: v.display_order,
      });
    }
    showToast(`Duplicated "${item.name}"`, 'success');
    loadData();
  };

  const toggleArchive = async (item) => {
    const next = !item.is_archived;
    const { error: err } = await supabase.from('menu_items').update({ is_archived: next }).eq('id', item.id);
    if (err) {
      showToast(err.message, 'error');
      return;
    }
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, is_archived: next } : i)));
    showToast(next ? `Archived "${item.name}"` : `Restored "${item.name}"`, 'info');
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div>
      <div className="adm-toolbar">
        <div className="adm-toolbar-group">
          <div className="adm-search-wrap">
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--adm-muted)' }} />
            <input
              className="adm-input adm-search-input"
              placeholder="Search items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="adm-select" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
          <select className="adm-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="active">Active Items</option>
            <option value="paused">Paused / Sold Out</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <div className="adm-toolbar-group">
          {selectedIds.size > 0 && (
            <>
              <button type="button" className="adm-btn adm-btn-danger" onClick={() => bulkSetAvailability(false)}>
                <PauseCircle size={15} />
                Pause ({selectedIds.size})
              </button>
              <button type="button" className="adm-btn adm-btn-success" onClick={() => bulkSetAvailability(true)}>
                <PlayCircle size={15} />
                Resume ({selectedIds.size})
              </button>
            </>
          )}
          {canSeeCost && (
            <button
              type="button"
              className={`adm-btn ${showImageManager ? 'adm-btn-primary' : ''}`}
              onClick={() => setShowImageManager((v) => !v)}
            >
              <ImageIcon size={15} />
              {showImageManager ? 'Back to Menu Items' : 'Image Manager'}
            </button>
          )}
          <button type="button" className="adm-btn" onClick={loadData}>
            <RefreshCw size={15} />
            Refresh
          </button>
          <button type="button" className="adm-btn adm-btn-primary" onClick={openCreateModal}>
            <Plus size={16} />
            Add Item
          </button>
        </div>
      </div>

      {error && <div className="adm-alert danger">{error}</div>}

      {showImageManager ? (
        <AdminImageManager items={items} categories={categories} onRefresh={loadData} />
      ) : (
      <div className="adm-card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[1, 2, 3, 4, 5].map((i) => <div key={i} className="adm-skeleton" style={{ height: 38 }} />)}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="adm-empty">
            <h3>No menu items found</h3>
            <p>Import your existing menu with <code>supabase/seed_menu.sql</code> or add a new item.</p>
          </div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th style={{ width: 32 }}>
                    <input
                      type="checkbox"
                      checked={selectedIds.size > 0 && selectedIds.size === filteredItems.length}
                      onChange={(e) =>
                        setSelectedIds(e.target.checked ? new Set(filteredItems.map((i) => i.id)) : new Set())
                      }
                    />
                  </th>
                  <th>Item</th>
                  <th>Category</th>
                  <th>Price</th>
                  {canSeeCost && <th>Cost</th>}
                  <th>Prep</th>
                  <th>Stock</th>
                  <th>Sold</th>
                  <th>Available</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => {
                  const vars = variantsByItem[item.id] || [];
                  const priceLabel = vars.length > 1
                    ? vars.map((v) => `${v.label}: ${v.price_paise !== null ? formatINR(v.price_paise) : 'Ask'}`).join(' • ')
                    : item.selling_price_paise !== null
                      ? formatINR(item.selling_price_paise)
                      : 'Ask In-Store';

                  return (
                    <tr key={item.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedIds.has(item.id)}
                          onChange={() => toggleSelect(item.id)}
                        />
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <img src={item.image_url || '/images/logo.jpg'} alt={item.name} className="adm-item-thumb" />
                          <div>
                            <strong style={{ display: 'block' }}>{item.name}</strong>
                            <span style={{ fontSize: '0.74rem', color: 'var(--adm-muted)' }}>
                              {item.is_popular ? '★ Bestseller ' : ''}
                              {item.is_featured ? '• Featured ' : ''}
                              {item.is_weekend_only ? '• Weekend ' : ''}
                              #{item.display_order}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span>{catMap[item.category_id]?.title || item.category_id}</span>
                        {catMap[item.category_id]?.is_paused && (
                          <span className="adm-badge paused" style={{ marginLeft: 6 }}>Cat Paused</span>
                        )}
                      </td>
                      <td style={{ maxWidth: 220, fontSize: '0.82rem' }}>{priceLabel}</td>
                      {canSeeCost && (
                        <td>{item.cost_price_paise !== null ? formatINR(item.cost_price_paise) : <span style={{ color: 'var(--adm-muted)' }}>Not set</span>}</td>
                      )}
                      <td>{item.prep_time_mins}m</td>
                      <td>{item.track_inventory ? item.stock_quantity ?? 0 : '—'}</td>
                      <td>{item.total_sold || 0}</td>
                      <td>
                        <button
                          type="button"
                          className={`adm-switch ${item.is_available ? 'on' : ''}`}
                          onClick={() => toggleItemAvailability(item)}
                          title={item.is_available ? 'Click to pause / mark sold out' : 'Click to resume'}
                          aria-label={`Toggle availability for ${item.name}`}
                        />
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                          <button type="button" className="adm-btn adm-btn-sm" onClick={() => openEditModal(item)} title="Edit">
                            <Edit3 size={14} />
                          </button>
                          <button type="button" className="adm-btn adm-btn-sm" onClick={() => duplicateItem(item)} title="Duplicate">
                            <Copy size={14} />
                          </button>
                          <button type="button" className="adm-btn adm-btn-sm" onClick={() => toggleArchive(item)} title={item.is_archived ? 'Restore' : 'Archive'}>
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
      )}

      {/* Add / Edit Item Modal */}
      {modalOpen && (
        <div className="adm-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="adm-modal" style={{ maxWidth: 740 }} onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-header">
              <h3 className="adm-card-title">{editingId ? `Edit ${form.name}` : 'Add Menu Item'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Close">
                <X size={20} color="var(--adm-muted)" />
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="adm-modal-body">
                <div className="adm-form-grid">
                  <div className="adm-field">
                    <label className="adm-label">Product Name *</label>
                    <input className="adm-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Category *</label>
                    <select className="adm-select" required value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                    </select>
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Base Selling Price (₹)</label>
                    <input className="adm-input" type="number" step="0.01" min="0" value={form.selling_price} onChange={(e) => setForm({ ...form, selling_price: e.target.value })} />
                  </div>
                  {canSeeCost && (
                    <div className="adm-field">
                      <label className="adm-label">Cost Price (₹) — Staff Only</label>
                      <input className="adm-input" type="number" step="0.01" min="0" value={form.cost_price} onChange={(e) => setForm({ ...form, cost_price: e.target.value })} />
                    </div>
                  )}
                  <div className="adm-field">
                    <label className="adm-label">Parcel Charge Override (₹)</label>
                    <input className="adm-input" type="number" step="1" min="0" placeholder="Category default" value={form.parcel_charge} onChange={(e) => setForm({ ...form, parcel_charge: e.target.value })} />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Prep Time (mins)</label>
                    <input className="adm-input" type="number" min="1" value={form.prep_time_mins} onChange={(e) => setForm({ ...form, prep_time_mins: e.target.value })} />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Daily Quantity Limit</label>
                    <input className="adm-input" type="number" min="1" placeholder="Unlimited" value={form.daily_limit} onChange={(e) => setForm({ ...form, daily_limit: e.target.value })} />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Display Order</label>
                    <input className="adm-input" type="number" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: e.target.value })} />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Available From (IST)</label>
                    <input className="adm-input" type="time" value={form.available_from} onChange={(e) => setForm({ ...form, available_from: e.target.value })} />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Available Until (IST)</label>
                    <input className="adm-input" type="time" value={form.available_until} onChange={(e) => setForm({ ...form, available_until: e.target.value })} />
                  </div>
                </div>

                <div className="adm-field">
                  <label className="adm-label">Description</label>
                  <textarea className="adm-textarea" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>

                <div className="adm-field">
                  <label className="adm-label">Image URL or Upload</label>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input className="adm-input" style={{ flex: 1 }} placeholder="/images/items/..." value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
                    <label className="adm-btn" style={{ cursor: 'pointer' }}>
                      <Upload size={14} />
                      <span>{uploading ? 'Uploading...' : 'Upload'}</span>
                      <input type="file" accept="image/*" hidden onChange={handleImageUpload} />
                    </label>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: '0.84rem' }}>
                  <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <input type="checkbox" checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} /> Available
                  </label>
                  <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <input type="checkbox" checked={form.is_popular} onChange={(e) => setForm({ ...form, is_popular: e.target.checked })} /> Bestseller
                  </label>
                  <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} /> Featured
                  </label>
                  <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <input type="checkbox" checked={form.is_weekend_only} onChange={(e) => setForm({ ...form, is_weekend_only: e.target.checked })} /> Weekend Only
                  </label>
                  <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <input type="checkbox" checked={form.is_seasonal} onChange={(e) => setForm({ ...form, is_seasonal: e.target.checked })} /> Seasonal
                  </label>
                  <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <input type="checkbox" checked={form.no_parcel} onChange={(e) => setForm({ ...form, no_parcel: e.target.checked })} /> Dine-In Only
                  </label>
                  <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <input type="checkbox" checked={form.track_inventory} onChange={(e) => setForm({ ...form, track_inventory: e.target.checked })} /> Track Stock Qty
                  </label>
                  {form.track_inventory && (
                    <input
                      className="adm-input"
                      style={{ width: 90, padding: '4px 8px' }}
                      type="number"
                      min="0"
                      placeholder="Qty"
                      value={form.stock_quantity}
                      onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
                    />
                  )}
                </div>

                {/* Variants Editor */}
                <div style={{ borderTop: '1px solid var(--adm-border)', paddingTop: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <strong style={{ fontSize: '0.88rem' }}>Variants (Sizes / Options)</strong>
                    <button
                      type="button"
                      className="adm-btn adm-btn-sm"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          variants: [...p.variants, { label: '', price: '', cost_price: '', parcel_charge: '', is_available: true }],
                        }))
                      }
                    >
                      + Add Variant
                    </button>
                  </div>
                  {form.variants.map((v, idx) => (
                    <div key={idx} className="adm-variant-row">
                      <input
                        className="adm-input"
                        placeholder="Label (Small/Large)"
                        value={v.label}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            variants: p.variants.map((rv, i) => (i === idx ? { ...rv, label: e.target.value } : rv)),
                          }))
                        }
                      />
                      <input
                        className="adm-input"
                        type="number"
                        placeholder="Price ₹"
                        value={v.price}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            variants: p.variants.map((rv, i) => (i === idx ? { ...rv, price: e.target.value } : rv)),
                          }))
                        }
                      />
                      <input
                        className="adm-input"
                        type="number"
                        placeholder="Cost ₹"
                        value={v.cost_price}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            variants: p.variants.map((rv, i) => (i === idx ? { ...rv, cost_price: e.target.value } : rv)),
                          }))
                        }
                      />
                      <input
                        className="adm-input"
                        type="number"
                        placeholder="Parcel ₹"
                        value={v.parcel_charge}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            variants: p.variants.map((rv, i) => (i === idx ? { ...rv, parcel_charge: e.target.value } : rv)),
                          }))
                        }
                      />
                      {form.variants.length > 1 && (
                        <button
                          type="button"
                          className="adm-btn adm-btn-danger adm-btn-sm"
                          onClick={() => setForm((p) => ({ ...p, variants: p.variants.filter((_, i) => i !== idx) }))}
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Add-ons Editor */}
                <div style={{ borderTop: '1px solid var(--adm-border)', paddingTop: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <strong style={{ fontSize: '0.88rem' }}>Item Add-Ons</strong>
                    <button
                      type="button"
                      className="adm-btn adm-btn-sm"
                      onClick={() => setForm((p) => ({ ...p, addons: [...p.addons, { addon_key: '', name: '', price: '', is_available: true }] }))}
                    >
                      + Add Add-On
                    </button>
                  </div>
                  {form.addons.map((a, idx) => (
                    <div key={idx} className="adm-addon-row">
                      <input
                        className="adm-input"
                        placeholder="Add-on name (e.g. Extra Cheese)"
                        value={a.name}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, addons: p.addons.map((ra, i) => (i === idx ? { ...ra, name: e.target.value } : ra)) }))
                        }
                      />
                      <input
                        className="adm-input"
                        type="number"
                        placeholder="Price ₹"
                        value={a.price}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, addons: p.addons.map((ra, i) => (i === idx ? { ...ra, price: e.target.value } : ra)) }))
                        }
                      />
                      <button
                        type="button"
                        className="adm-btn adm-btn-danger adm-btn-sm"
                        onClick={() => setForm((p) => ({ ...p, addons: p.addons.filter((_, i) => i !== idx) }))}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="adm-modal-footer">
                <button type="button" className="adm-btn" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" disabled={saving} className="adm-btn adm-btn-primary">
                  {saving ? 'Saving...' : 'Save Menu Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
