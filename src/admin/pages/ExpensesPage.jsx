import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Plus, Upload, X, RefreshCw, Download, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatINR, getTodayISTDateString, rupeesToPaise, paiseToRupees } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

const EXPENSE_CATEGORIES = [
  'Raw materials',
  'Ingredients',
  'Packaging',
  'Electricity',
  'Rent',
  'Staff salaries',
  'Transportation',
  'Maintenance',
  'Marketing',
  'Miscellaneous',
];

const EMPTY = {
  title: '',
  category: 'Ingredients',
  amount: '',
  expense_date: getTodayISTDateString(),
  payment_method: 'cash',
  description: '',
  receipt_url: '',
};

export default function ExpensesPage() {
  const { showToast } = useToast();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [catFilter, setCatFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadExpenses = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .order('expense_date', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(300);
    if (error) showToast(error.message, 'error');
    setExpenses(data || []);
    setLoading(false);
  }, [showToast]);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  const filtered = useMemo(
    () => expenses.filter((e) => (catFilter === 'all' ? true : e.category === catFilter)),
    [expenses, catFilter]
  );

  const totalPaise = filtered.reduce((s, e) => s + Number(e.amount_paise || 0), 0);

  const handleReceiptUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `receipts/${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from('expense-receipts').upload(path, file);
      if (error) throw error;
      setForm((p) => ({ ...p, receipt_url: path }));
      showToast('Receipt uploaded securely!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const paise = rupeesToPaise(form.amount);
    if (paise <= 0) {
      showToast('Enter a valid expense amount.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        category: form.category,
        amount_paise: paise,
        expense_date: form.expense_date,
        payment_method: form.payment_method,
        description: form.description.trim() || null,
        receipt_url: form.receipt_url || null,
      };
      if (editingId) {
        const { error } = await supabase.from('expenses').update(payload).eq('id', editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('expenses').insert(payload);
        if (error) throw error;
      }
      try {
        const { error: auditErr } = await supabase.rpc('write_audit_log', {
          p_action: editingId ? 'expense_updated' : 'expense_added',
          p_entity_type: 'expenses',
          p_entity_id: editingId || payload.title,
          p_new_data: payload,
        });
        if (auditErr) console.error('write_audit_log error:', auditErr.message);
      } catch (auditEx) {
        console.error('write_audit_log failed:', auditEx);
      }
      showToast(editingId ? 'Expense updated!' : 'Expense recorded!', 'success');
      setModalOpen(false);
      loadExpenses();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (exp) => {
    if (!window.confirm(`Delete expense "${exp.title}"?`)) return;
    const { error } = await supabase.from('expenses').delete().eq('id', exp.id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    showToast('Expense deleted.', 'info');
    loadExpenses();
  };

  const exportCsv = () => {
    const rows = [
      ['Date', 'Title', 'Category', 'Method', 'Amount (INR)', 'Description'],
      ...filtered.map((e) => [
        e.expense_date,
        `"${e.title.replace(/"/g, '""')}"`,
        e.category,
        e.payment_method,
        (e.amount_paise / 100).toFixed(2),
        `"${(e.description || '').replace(/"/g, '""')}"`,
      ]),
    ];
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `chillin-expenses-${getTodayISTDateString()}.csv`;
    a.click();
  };

  return (
    <div>
      <div className="adm-kpi-grid" style={{ maxWidth: 460 }}>
        <div className="adm-kpi-card">
          <span className="adm-kpi-label">Filtered Total Expenses</span>
          <span className="adm-kpi-value">{formatINR(totalPaise)}</span>
          <span className="adm-kpi-sub">{filtered.length} records</span>
        </div>
      </div>

      <div className="adm-toolbar">
        <select className="adm-select" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
          <option value="all">All Categories</option>
          {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <div className="adm-toolbar-group">
          <button type="button" className="adm-btn" onClick={exportCsv}><Download size={14} /> CSV</button>
          <button type="button" className="adm-btn" onClick={loadExpenses}><RefreshCw size={15} /> Refresh</button>
          <button
            type="button"
            className="adm-btn adm-btn-primary"
            onClick={() => { setEditingId(null); setForm({ ...EMPTY, expense_date: getTodayISTDateString() }); setModalOpen(true); }}
          >
            <Plus size={16} /> Add Expense
          </button>
        </div>
      </div>

      <div className="adm-card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: 20 }}><div className="adm-skeleton" style={{ height: 42 }} /></div>
        ) : filtered.length === 0 ? (
          <div className="adm-empty">
            <h3>No expenses recorded</h3>
            <p>Track rent, salaries, electricity, packaging, and raw materials accurately.</p>
          </div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr><th>Date</th><th>Title</th><th>Category</th><th>Method</th><th>Amount</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map((exp) => (
                  <tr key={exp.id}>
                    <td>{exp.expense_date}</td>
                    <td>
                      <strong>{exp.title}</strong>
                      {exp.description && <div style={{ fontSize: '0.75rem', color: 'var(--adm-muted)' }}>{exp.description}</div>}
                    </td>
                    <td><span className="adm-badge info">{exp.category}</span></td>
                    <td style={{ textTransform: 'uppercase', fontSize: '0.78rem', fontWeight: 700 }}>{exp.payment_method}</td>
                    <td><strong>{formatINR(exp.amount_paise)}</strong></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="adm-btn adm-btn-sm"
                          onClick={() => {
                            setEditingId(exp.id);
                            setForm({
                              title: exp.title,
                              category: exp.category,
                              amount: paiseToRupees(exp.amount_paise),
                              expense_date: exp.expense_date,
                              payment_method: exp.payment_method,
                              description: exp.description || '',
                              receipt_url: exp.receipt_url || '',
                            });
                            setModalOpen(true);
                          }}
                        >
                          Edit
                        </button>
                        <button type="button" className="adm-btn adm-btn-danger adm-btn-sm" onClick={() => handleDelete(exp)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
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
            <div className="adm-modal-header">
              <h3 className="adm-card-title">{editingId ? 'Edit Expense' : 'Record Expense'}</h3>
              <button type="button" onClick={() => setModalOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="adm-modal-body">
                <div className="adm-form-grid">
                  <div className="adm-field">
                    <label className="adm-label">Expense Title *</label>
                    <input className="adm-input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Category *</label>
                    <select className="adm-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                      {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Amount (₹) *</label>
                    <input className="adm-input" type="number" step="0.01" min="0.01" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Date *</label>
                    <input className="adm-input" type="date" required value={form.expense_date} onChange={(e) => setForm({ ...form, expense_date: e.target.value })} />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Payment Method</label>
                    <select className="adm-select" value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })}>
                      <option value="cash">Cash</option>
                      <option value="upi">UPI</option>
                      <option value="card">Card</option>
                      <option value="bank_transfer">Bank Transfer</option>
                    </select>
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Receipt (Private Storage)</label>
                    <label className="adm-btn" style={{ cursor: 'pointer', justifyContent: 'flex-start' }}>
                      <Upload size={14} /> {uploading ? 'Uploading...' : form.receipt_url ? 'Receipt Attached' : 'Upload Receipt'}
                      <input type="file" accept="image/*,application/pdf" hidden onChange={handleReceiptUpload} />
                    </label>
                  </div>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Description</label>
                  <textarea className="adm-textarea" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
              </div>
              <div className="adm-modal-footer">
                <button type="button" className="adm-btn" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" disabled={saving} className="adm-btn adm-btn-primary">
                  {saving ? 'Saving...' : 'Save Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
