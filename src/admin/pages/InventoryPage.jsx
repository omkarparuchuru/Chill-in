import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Plus, RefreshCw, AlertTriangle, X, Layers } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatINR, formatISTDateTime, rupeesToPaise, paiseToRupees } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

const UNITS = ['grams', 'kilograms', 'millilitres', 'litres', 'pieces', 'packets'];

export default function InventoryPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('stock'); // stock | recipes | log
  const [items, setItems] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [txLog, setTxLog] = useState([]);
  const [loading, setLoading] = useState(true);

  const [itemModal, setItemModal] = useState(false);
  const [form, setForm] = useState({ name: '', unit: 'grams', available_qty: 0, min_stock_qty: 0, purchase_price: '', supplier_name: '', supplier_phone: '', batch_no: '', expiry_date: '' });
  const [txModal, setTxModal] = useState(null);
  const [txForm, setTxForm] = useState({ tx_type: 'stock_in', qty: '', notes: '' });
  const [recipeForm, setRecipeForm] = useState({ menu_item_id: '', inventory_item_id: '', qty_required: '' });

  const loadData = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const [invRes, menuRes, recRes, txRes] = await Promise.all([
      supabase.from('inventory_items').select('*').order('name'),
      supabase.from('menu_items').select('id, name').eq('is_archived', false).order('name'),
      supabase.from('product_recipes').select('*, inventory_items(name, unit, purchase_price_paise), menu_items(name)'),
      supabase.from('inventory_transactions').select('*, inventory_items(name, unit)').order('created_at', { ascending: false }).limit(100),
    ]);
    setItems(invRes.data || []);
    setMenuItems(menuRes.data || []);
    setRecipes(recRes.data || []);
    setTxLog(txRes.data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const valuationPaise = useMemo(
    () => items.reduce((s, i) => s + Number(i.available_qty) * Number(i.purchase_price_paise), 0),
    [items]
  );
  const lowCount = items.filter((i) => Number(i.available_qty) > 0 && Number(i.available_qty) <= Number(i.min_stock_qty)).length;
  const outCount = items.filter((i) => Number(i.available_qty) <= 0).length;
  const soonExpiry = items.filter((i) => {
    if (!i.expiry_date) return false;
    const days = (new Date(i.expiry_date) - Date.now()) / 86400000;
    return days <= 7;
  }).length;

  const saveItem = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('inventory_items').upsert(
      {
        name: form.name.trim(),
        unit: form.unit,
        available_qty: Number(form.available_qty) || 0,
        min_stock_qty: Number(form.min_stock_qty) || 0,
        purchase_price_paise: rupeesToPaise(form.purchase_price || 0),
        supplier_name: form.supplier_name.trim() || null,
        supplier_phone: form.supplier_phone.trim() || null,
        batch_no: form.batch_no.trim() || null,
        expiry_date: form.expiry_date || null,
      },
      { onConflict: 'name' }
    );
    if (error) { showToast(error.message, 'error'); return; }
    showToast('Ingredient saved!', 'success');
    setItemModal(false);
    loadData();
  };

  const submitTx = async (e) => {
    e.preventDefault();
    const rawQty = Number(txForm.qty);
    if (!rawQty || rawQty <= 0) { showToast('Enter a valid quantity.', 'error'); return; }
    const delta = ['stock_out', 'wastage'].includes(txForm.tx_type) ? -rawQty : rawQty;
    const { error } = await supabase.rpc('record_inventory_transaction', {
      p_inventory_item_id: txModal.id,
      p_tx_type: txForm.tx_type,
      p_qty_delta: delta,
      p_notes: txForm.notes.trim() || null,
    });
    if (error) { showToast(error.message, 'error'); return; }
    showToast('Stock updated!', 'success');
    setTxModal(null);
    setTxForm({ tx_type: 'stock_in', qty: '', notes: '' });
    loadData();
  };

  const addRecipe = async (e) => {
    e.preventDefault();
    if (!recipeForm.menu_item_id || !recipeForm.inventory_item_id || Number(recipeForm.qty_required) <= 0) return;
    const { error } = await supabase.from('product_recipes').insert({
      menu_item_id: recipeForm.menu_item_id,
      inventory_item_id: recipeForm.inventory_item_id,
      qty_required: Number(recipeForm.qty_required),
    });
    if (error) { showToast(error.message, 'error'); return; }
    showToast('Recipe mapping added!', 'success');
    setRecipeForm({ ...recipeForm, qty_required: '' });
    loadData();
  };

  const deleteRecipe = async (id) => {
    await supabase.from('product_recipes').delete().eq('id', id);
    loadData();
  };

  return (
    <div>
      <div className="adm-kpi-grid">
        <div className="adm-kpi-card"><span className="adm-kpi-label">Inventory Valuation</span><span className="adm-kpi-value">{formatINR(valuationPaise)}</span></div>
        <div className="adm-kpi-card"><span className="adm-kpi-label">Low Stock Alerts</span><span className="adm-kpi-value" style={{ color: '#D97706' }}>{lowCount}</span></div>
        <div className="adm-kpi-card"><span className="adm-kpi-label">Out of Stock</span><span className="adm-kpi-value" style={{ color: 'var(--adm-danger)' }}>{outCount}</span></div>
        <div className="adm-kpi-card"><span className="adm-kpi-label">Expiring (≤7 days)</span><span className="adm-kpi-value">{soonExpiry}</span></div>
      </div>

      <div className="adm-toolbar">
        <div className="adm-toolbar-group">
          <button type="button" className={`adm-btn ${tab === 'stock' ? 'adm-btn-primary' : ''}`} onClick={() => setTab('stock')}>Ingredients Stock</button>
          <button type="button" className={`adm-btn ${tab === 'recipes' ? 'adm-btn-primary' : ''}`} onClick={() => setTab('recipes')}><Layers size={14} /> Recipe Mappings</button>
          <button type="button" className={`adm-btn ${tab === 'log' ? 'adm-btn-primary' : ''}`} onClick={() => setTab('log')}>Transaction Log</button>
        </div>
        <div className="adm-toolbar-group">
          <button type="button" className="adm-btn" onClick={loadData}><RefreshCw size={15} /> Refresh</button>
          <button type="button" className="adm-btn adm-btn-primary" onClick={() => { setForm({ name: '', unit: 'grams', available_qty: 0, min_stock_qty: 0, purchase_price: '', supplier_name: '', supplier_phone: '', batch_no: '', expiry_date: '' }); setItemModal(true); }}>
            <Plus size={16} /> Add Ingredient
          </button>
        </div>
      </div>

      {tab === 'stock' && (
        <div className="adm-card" style={{ padding: 0 }}>
          {loading ? <div style={{ padding: 20 }}><div className="adm-skeleton" style={{ height: 40 }} /></div> : items.length === 0 ? (
            <div className="adm-empty"><h3>No ingredients tracked yet</h3><p>Add premix, milk, chocolate, toppings, boxes, and cups to track real consumption.</p></div>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead><tr><th>Ingredient</th><th>Available</th><th>Min Stock</th><th>Unit Cost</th><th>Supplier</th><th>Expiry</th><th>Status</th><th>Adjust</th></tr></thead>
                <tbody>
                  {items.map((it) => {
                    const status = Number(it.available_qty) <= 0 ? 'out' : Number(it.available_qty) <= Number(it.min_stock_qty) ? 'low' : 'available';
                    return (
                      <tr key={it.id}>
                        <td><strong>{it.name}</strong>{it.batch_no && <div style={{ fontSize: '0.73rem', color: 'var(--adm-muted)' }}>Batch: {it.batch_no}</div>}</td>
                        <td><strong>{it.available_qty}</strong> {it.unit}</td>
                        <td>{it.min_stock_qty} {it.unit}</td>
                        <td>{formatINR(it.purchase_price_paise)}/{it.unit}</td>
                        <td>{it.supplier_name || '—'}</td>
                        <td>{it.expiry_date || '—'}</td>
                        <td><span className={`adm-badge ${status}`}>{status === 'out' ? 'Out' : status === 'low' ? 'Low Stock' : 'OK'}</span></td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button type="button" className="adm-btn adm-btn-sm" onClick={() => setTxModal(it)}>Stock In/Out</button>
                            <button type="button" className="adm-btn adm-btn-sm" onClick={() => { setForm({ ...it, purchase_price: paiseToRupees(it.purchase_price_paise) }); setItemModal(true); }}>Edit</button>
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

      {tab === 'recipes' && (
        <div className="adm-card">
          <p style={{ fontSize: '0.86rem', color: 'var(--adm-text-2)', marginBottom: 14 }}>
            Map menu products to ingredients. When an order reaches the configured deduction stage, ingredients are deducted exactly once.
          </p>
          <form onSubmit={addRecipe} className="adm-recipe-grid">
            <select className="adm-select" required value={recipeForm.menu_item_id} onChange={(e) => setRecipeForm({ ...recipeForm, menu_item_id: e.target.value })}>
              <option value="">Select Menu Item</option>
              {menuItems.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
            <select className="adm-select" required value={recipeForm.inventory_item_id} onChange={(e) => setRecipeForm({ ...recipeForm, inventory_item_id: e.target.value })}>
              <option value="">Select Ingredient</option>
              {items.map((i) => <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>)}
            </select>
            <input className="adm-input" type="number" step="0.001" min="0.001" placeholder="Qty per unit" required value={recipeForm.qty_required} onChange={(e) => setRecipeForm({ ...recipeForm, qty_required: e.target.value })} />
            <button type="submit" className="adm-btn adm-btn-primary">Link</button>
          </form>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead><tr><th>Menu Item</th><th>Ingredient</th><th>Qty Required</th><th>Est. Cost</th><th /></tr></thead>
              <tbody>
                {recipes.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.menu_items?.name || r.menu_item_id}</strong></td>
                    <td>{r.inventory_items?.name}</td>
                    <td>{r.qty_required} {r.inventory_items?.unit}</td>
                    <td>{formatINR(Math.round(Number(r.qty_required) * Number(r.inventory_items?.purchase_price_paise || 0)))}</td>
                    <td><button type="button" className="adm-btn adm-btn-danger adm-btn-sm" onClick={() => deleteRecipe(r.id)}>Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'log' && (
        <div className="adm-card" style={{ padding: 0 }}>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead><tr><th>Date</th><th>Ingredient</th><th>Type</th><th>Delta</th><th>Notes</th></tr></thead>
              <tbody>
                {txLog.map((t) => (
                  <tr key={t.id}>
                    <td>{formatISTDateTime(t.created_at)}</td>
                    <td><strong>{t.inventory_items?.name}</strong></td>
                    <td><span className="adm-badge info">{t.tx_type}</span></td>
                    <td style={{ fontWeight: 700, color: Number(t.qty_delta) < 0 ? 'var(--adm-danger)' : 'var(--adm-success)' }}>
                      {Number(t.qty_delta) > 0 ? '+' : ''}{t.qty_delta} {t.inventory_items?.unit}
                    </td>
                    <td>{t.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {itemModal && (
        <div className="adm-modal-backdrop" onClick={() => setItemModal(false)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-header"><h3 className="adm-card-title">Save Ingredient</h3><button type="button" onClick={() => setItemModal(false)}><X size={18} /></button></div>
            <form onSubmit={saveItem}>
              <div className="adm-modal-body">
                <div className="adm-form-grid">
                  <div className="adm-field"><label className="adm-label">Ingredient Name *</label><input className="adm-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Unit</label><select className="adm-select" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>{UNITS.map((u) => <option key={u} value={u}>{u}</option>)}</select></div>
                  <div className="adm-field"><label className="adm-label">Available Qty</label><input className="adm-input" type="number" step="0.001" min="0" value={form.available_qty} onChange={(e) => setForm({ ...form, available_qty: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Min Stock Alert Qty</label><input className="adm-input" type="number" step="0.001" min="0" value={form.min_stock_qty} onChange={(e) => setForm({ ...form, min_stock_qty: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Purchase Price per Unit (₹)</label><input className="adm-input" type="number" step="0.01" min="0" value={form.purchase_price} onChange={(e) => setForm({ ...form, purchase_price: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Expiry Date</label><input className="adm-input" type="date" value={form.expiry_date || ''} onChange={(e) => setForm({ ...form, expiry_date: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Supplier Name</label><input className="adm-input" value={form.supplier_name || ''} onChange={(e) => setForm({ ...form, supplier_name: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Batch No</label><input className="adm-input" value={form.batch_no || ''} onChange={(e) => setForm({ ...form, batch_no: e.target.value })} /></div>
                </div>
              </div>
              <div className="adm-modal-footer">
                <button type="button" className="adm-btn" onClick={() => setItemModal(false)}>Cancel</button>
                <button type="submit" className="adm-btn adm-btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {txModal && (
        <div className="adm-modal-backdrop" onClick={() => setTxModal(null)}>
          <div className="adm-modal" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-header"><h3 className="adm-card-title">Adjust {txModal.name}</h3><button type="button" onClick={() => setTxModal(null)}><X size={18} /></button></div>
            <form onSubmit={submitTx}>
              <div className="adm-modal-body">
                <div className="adm-alert info" style={{ marginBottom: 0 }}>
                  <AlertTriangle size={15} /> Current stock: <strong>{txModal.available_qty} {txModal.unit}</strong>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Transaction Type</label>
                  <select className="adm-select" value={txForm.tx_type} onChange={(e) => setTxForm({ ...txForm, tx_type: e.target.value })}>
                    <option value="stock_in">Stock In (+)</option>
                    <option value="stock_out">Stock Out (−)</option>
                    <option value="wastage">Wastage (−)</option>
                    <option value="adjustment">Manual Adjustment (+)</option>
                  </select>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Quantity ({txModal.unit})</label>
                  <input className="adm-input" type="number" step="0.001" min="0.001" required value={txForm.qty} onChange={(e) => setTxForm({ ...txForm, qty: e.target.value })} />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Notes</label>
                  <input className="adm-input" value={txForm.notes} onChange={(e) => setTxForm({ ...txForm, notes: e.target.value })} />
                </div>
              </div>
              <div className="adm-modal-footer">
                <button type="button" className="adm-btn" onClick={() => setTxModal(null)}>Cancel</button>
                <button type="submit" className="adm-btn adm-btn-primary">Apply</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
