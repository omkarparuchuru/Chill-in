import React, { useState } from 'react';
import { FileDown, FileSpreadsheet, FileText, Printer } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { supabase } from '../../lib/supabase';
import { formatINR, getDateRangeIST, getTodayISTDateString } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

const REPORT_TYPES = [
  { key: 'sales', label: 'Sales Orders Summary' },
  { key: 'products', label: 'Product-wise Sales' },
  { key: 'collections', label: 'Collections & Payments' },
  { key: 'expenses', label: 'Expenses Report' },
  { key: 'inventory', label: 'Inventory Valuation & Stock' },
  { key: 'closings', label: 'Daily Cash Closings' },
];

export default function ReportsPage() {
  const { showToast } = useToast();
  const [reportType, setReportType] = useState('sales');
  const [preset, setPreset] = useState('thisMonth');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [busy, setBusy] = useState(false);

  const fetchReportRows = async () => {
    const range = getDateRangeIST(preset, customStart, customEnd);
    const startDate = range.start.slice(0, 10);
    const endDate = range.end.slice(0, 10);

    if (reportType === 'sales') {
      const { data, error } = await supabase.from('orders').select('*').gte('created_at', range.start).lte('created_at', range.end).order('created_at', { ascending: false });
      if (error) throw error;
      return {
        title: 'Sales Orders Report',
        period: range.label,
        columns: ['Order #', 'Type', 'Source', 'Status', 'Payment', 'Subtotal (₹)', 'Discount (₹)', 'Tax (₹)', 'Total (₹)'],
        rows: (data || []).map((o) => [
          o.order_number, o.order_type, o.source, o.order_status, o.payment_status,
          (o.subtotal_paise / 100).toFixed(2), (o.discount_paise / 100).toFixed(2),
          (o.tax_paise / 100).toFixed(2), (o.total_paise / 100).toFixed(2),
        ]),
        totalLine: `Total Billed (excl. cancelled): ${formatINR((data || []).filter((o) => !['cancelled', 'rejected'].includes(o.order_status)).reduce((s, o) => s + Number(o.total_paise), 0))}`,
      };
    }
    if (reportType === 'products') {
      const { data: ords, error } = await supabase.from('orders').select('id').gte('created_at', range.start).lte('created_at', range.end).not('order_status', 'in', '("cancelled","rejected")');
      if (error) throw error;
      const ids = (ords || []).map((o) => o.id);
      const { data: items } = ids.length ? await supabase.from('order_items').select('*').in('order_id', ids) : { data: [] };
      const map = {};
      for (const it of items || []) {
        if (!map[it.item_name_snapshot]) map[it.item_name_snapshot] = { cat: it.category_title_snapshot, qty: 0, rev: 0 };
        map[it.item_name_snapshot].qty += Number(it.quantity);
        map[it.item_name_snapshot].rev += Number(it.line_total_paise);
      }
      return {
        title: 'Product-wise Sales Report',
        period: range.label,
        columns: ['Product', 'Category', 'Qty Sold', 'Revenue (₹)'],
        rows: Object.entries(map).map(([name, v]) => [name, v.cat, v.qty, (v.rev / 100).toFixed(2)]),
        totalLine: `Total Items Sold: ${Object.values(map).reduce((s, v) => s + v.qty, 0)}`,
      };
    }
    if (reportType === 'collections') {
      const { data, error } = await supabase.from('payments').select('*, orders(order_number)').gte('created_at', range.start).lte('created_at', range.end).order('created_at', { ascending: false });
      if (error) throw error;
      return {
        title: 'Collections & Payments Report',
        period: range.label,
        columns: ['Date', 'Order #', 'Method', 'Status', 'Reference', 'Amount (₹)'],
        rows: (data || []).map((p) => [p.created_at.slice(0, 16).replace('T', ' '), p.orders?.order_number || '—', p.method.toUpperCase(), p.status, p.reference_no || '—', (p.amount_paise / 100).toFixed(2)]),
        totalLine: `Confirmed Total: ${formatINR((data || []).filter((p) => p.status === 'confirmed').reduce((s, p) => s + Number(p.amount_paise), 0))}`,
      };
    }
    if (reportType === 'expenses') {
      const { data, error } = await supabase.from('expenses').select('*').gte('expense_date', startDate).lte('expense_date', endDate).order('expense_date', { ascending: false });
      if (error) throw error;
      return {
        title: 'Expenses Report',
        period: range.label,
        columns: ['Date', 'Title', 'Category', 'Method', 'Amount (₹)'],
        rows: (data || []).map((e) => [e.expense_date, e.title, e.category, e.payment_method, (e.amount_paise / 100).toFixed(2)]),
        totalLine: `Total Expenses: ${formatINR((data || []).reduce((s, e) => s + Number(e.amount_paise), 0))}`,
      };
    }
    if (reportType === 'inventory') {
      const { data, error } = await supabase.from('inventory_items').select('*').order('name');
      if (error) throw error;
      return {
        title: 'Inventory Stock & Valuation Report',
        period: getTodayISTDateString(),
        columns: ['Ingredient', 'Unit', 'Available Qty', 'Min Stock', 'Unit Cost (₹)', 'Value (₹)', 'Expiry'],
        rows: (data || []).map((i) => [
          i.name, i.unit, i.available_qty, i.min_stock_qty,
          (i.purchase_price_paise / 100).toFixed(2),
          ((Number(i.available_qty) * Number(i.purchase_price_paise)) / 100).toFixed(2),
          i.expiry_date || '—',
        ]),
        totalLine: `Total Valuation: ${formatINR((data || []).reduce((s, i) => s + Number(i.available_qty) * Number(i.purchase_price_paise), 0))}`,
      };
    }
    const { data, error } = await supabase.from('daily_closings').select('*').order('closing_date', { ascending: false });
    if (error) throw error;
    return {
      title: 'Daily Cash Closing History',
      period: 'All Closings',
      columns: ['Date', 'Opening (₹)', 'Cash Sales (₹)', 'UPI (₹)', 'Expected (₹)', 'Actual (₹)', 'Diff (₹)'],
      rows: (data || []).map((c) => [
        c.closing_date, (c.opening_cash_paise / 100).toFixed(2), (c.cash_received_paise / 100).toFixed(2),
        (c.upi_received_paise / 100).toFixed(2), (c.expected_closing_cash_paise / 100).toFixed(2),
        (c.actual_physical_cash_paise / 100).toFixed(2), (c.cash_difference_paise / 100).toFixed(2),
      ]),
      totalLine: `Total Closings: ${(data || []).length}`,
    };
  };

  const handleExport = async (format) => {
    setBusy(true);
    try {
      const report = await fetchReportRows();
      const stamp = getTodayISTDateString();
      const fname = `chillin-${reportType}-${stamp}`;

      if (format === 'csv') {
        const csvLines = [
          report.columns.join(','),
          ...report.rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')),
        ];
        const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${fname}.csv`;
        a.click();
      } else if (format === 'excel') {
        const ws = XLSX.utils.aoa_to_sheet([
          [`Chill-In Tenali — ${report.title}`],
          [`Period: ${report.period}`, `Generated: ${new Date().toLocaleString('en-IN')}`],
          [],
          report.columns,
          ...report.rows,
          [],
          [report.totalLine],
        ]);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Report');
        XLSX.writeFile(wb, `${fname}.xlsx`);
      } else if (format === 'pdf') {
        const doc = new jsPDF({ orientation: 'landscape' });
        doc.setFontSize(16);
        doc.text(`Chill-In Tenali — ${report.title}`, 14, 16);
        doc.setFontSize(10);
        doc.text(`Period: ${report.period}  |  Generated: ${new Date().toLocaleString('en-IN')}`, 14, 23);
        autoTable(doc, { startY: 28, head: [report.columns], body: report.rows, styles: { fontSize: 8 } });
        doc.setFontSize(11);
        doc.text(report.totalLine, 14, (doc.lastAutoTable?.finalY || 40) + 10);
        doc.save(`${fname}.pdf`);
      }
      showToast(`${format.toUpperCase()} report exported!`, 'success');
    } catch (err) {
      showToast(err?.message || 'Export failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="adm-card" style={{ maxWidth: 720 }}>
      <h2 className="adm-card-title" style={{ marginBottom: 6 }}>Downloadable Business Reports</h2>
      <p style={{ color: 'var(--adm-text-2)', fontSize: '0.88rem', marginBottom: 18 }}>
        Exports pull live records from Supabase with Chill-In Tenali branding and Asia/Kolkata timestamps.
      </p>

      <div className="adm-form-grid" style={{ marginBottom: 16 }}>
        <div className="adm-field">
          <label className="adm-label">Report Type</label>
          <select className="adm-select" value={reportType} onChange={(e) => setReportType(e.target.value)}>
            {REPORT_TYPES.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
          </select>
        </div>
        <div className="adm-field">
          <label className="adm-label">Date Range</label>
          <select className="adm-select" value={preset} onChange={(e) => setPreset(e.target.value)}>
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="last7">Last 7 Days</option>
            <option value="last30">Last 30 Days</option>
            <option value="thisMonth">This Month</option>
            <option value="lastMonth">Last Month</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>
        {preset === 'custom' && (
          <>
            <div className="adm-field">
              <label className="adm-label">Start Date</label>
              <input className="adm-input" type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} />
            </div>
            <div className="adm-field">
              <label className="adm-label">End Date</label>
              <input className="adm-input" type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} />
            </div>
          </>
        )}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <button type="button" disabled={busy} className="adm-btn adm-btn-primary" onClick={() => handleExport('pdf')}>
          <FileText size={16} /> Export PDF
        </button>
        <button type="button" disabled={busy} className="adm-btn adm-btn-success" onClick={() => handleExport('excel')}>
          <FileSpreadsheet size={16} /> Export Excel (.xlsx)
        </button>
        <button type="button" disabled={busy} className="adm-btn" onClick={() => handleExport('csv')}>
          <FileDown size={16} /> Export CSV
        </button>
        <button type="button" className="adm-btn" onClick={() => window.print()}>
          <Printer size={16} /> Print Page
        </button>
      </div>
    </div>
  );
}
