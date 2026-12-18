import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatINR, getDateRangeIST, BUSINESS_TZ } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';

export default function AnalyticsPage() {
  const { hasPermission } = useAuth();
  const canSeeProfit = hasPermission('profit');

  const [preset, setPreset] = useState('last30');
  const [orders, setOrders] = useState([]);
  const [items, setItems] = useState([]);
  const [payments, setPayments] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('revenue'); // revenue | qty | profit

  const range = useMemo(() => getDateRangeIST(preset), [preset]);

  const loadData = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const [ordRes, payRes, expRes] = await Promise.all([
      supabase.from('orders').select('*').gte('created_at', range.start).lte('created_at', range.end),
      supabase.from('payments').select('*').eq('status', 'confirmed').gte('created_at', range.start).lte('created_at', range.end),
      supabase.from('expenses').select('*').gte('expense_date', range.start.slice(0, 10)).lte('expense_date', range.end.slice(0, 10)),
    ]);
    const ordData = ordRes.data || [];
    setOrders(ordData);
    setPayments(payRes.data || []);
    setExpenses(expRes.data || []);
    if (ordData.length) {
      const { data: oi } = await supabase.from('order_items').select('*').in('order_id', ordData.map((o) => o.id));
      setItems(oi || []);
    } else {
      setItems([]);
    }
    setLoading(false);
  }, [range.start, range.end]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const analysis = useMemo(() => {
    const valid = orders.filter((o) => !['cancelled', 'rejected'].includes(o.order_status));
    const cancelled = orders.filter((o) => ['cancelled', 'rejected'].includes(o.order_status));
    const validIds = new Set(valid.map((o) => o.id));

    const grossSales = valid.reduce((s, o) => s + Number(o.subtotal_paise) + Number(o.parcel_paise) + Number(o.tax_paise), 0);
    const totalDiscounts = valid.reduce((s, o) => s + Number(o.discount_paise), 0);
    const totalTaxes = valid.reduce((s, o) => s + Number(o.tax_paise), 0);
    const netSales = valid.reduce((s, o) => s + Number(o.total_paise), 0);
    const netExTax = Math.max(0, netSales - totalTaxes);
    const actualCollections = payments.reduce((s, p) => s + Number(p.amount_paise), 0);

    // Avoid double-counting ingredient purchases as both COGS and Operating Expenses
    const operatingExpenses = expenses
      .filter((e) => !['Ingredients', 'Raw materials'].includes(e.category))
      .reduce((s, e) => s + Number(e.amount_paise), 0);

    const validItems = items.filter((i) => validIds.has(i.order_id));
    const allHaveCost = validItems.length > 0 && validItems.every((i) => i.cost_price_paise !== null);
    const totalCogs = validItems.reduce((s, i) => s + Number(i.cost_price_paise || 0) * Number(i.quantity), 0);
    const grossProfit = allHaveCost ? netExTax - totalCogs : null;
    const operatingProfit = grossProfit !== null ? grossProfit - operatingExpenses : null;

    // Product breakdown
    const prodMap = {};
    for (const it of validItems) {
      const k = it.item_name_snapshot;
      if (!prodMap[k]) prodMap[k] = { name: k, category: it.category_title_snapshot, qty: 0, revenue: 0, cogs: 0, hasCost: true };
      prodMap[k].qty += Number(it.quantity);
      prodMap[k].revenue += Number(it.line_total_paise);
      if (it.cost_price_paise === null) prodMap[k].hasCost = false;
      else prodMap[k].cogs += Number(it.cost_price_paise) * Number(it.quantity);
    }

    const products = Object.values(prodMap).map((p) => ({
      ...p,
      profit: p.hasCost ? p.revenue - p.cogs : null,
      margin: p.hasCost && p.revenue > 0 ? ((p.revenue - p.cogs) / p.revenue) * 100 : null,
    }));

    products.sort((a, b) => {
      if (sortBy === 'qty') return b.qty - a.qty;
      if (sortBy === 'profit') return (b.profit ?? -Infinity) - (a.profit ?? -Infinity);
      return b.revenue - a.revenue;
    });

    // Channel splits
    const dineIn = valid.filter((o) => o.order_type === 'dine_in').reduce((s, o) => s + Number(o.total_paise), 0);
    const takeaway = valid.filter((o) => o.order_type === 'takeaway').reduce((s, o) => s + Number(o.total_paise), 0);
    const online = valid.filter((o) => ['web', 'qr'].includes(o.source)).reduce((s, o) => s + Number(o.total_paise), 0);
    const counter = valid.filter((o) => o.source === 'pos').reduce((s, o) => s + Number(o.total_paise), 0);

    // Peak hour
    const hrs = {};
    for (const o of valid) {
      const h = new Intl.DateTimeFormat('en-GB', { timeZone: BUSINESS_TZ, hour: '2-digit', hour12: true }).format(new Date(o.created_at));
      hrs[h] = (hrs[h] || 0) + 1;
    }
    const peakHour = Object.entries(hrs).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

    return {
      grossSales,
      netSales,
      actualCollections,
      totalDiscounts,
      totalTaxes,
      operatingExpenses,
      totalCogs,
      grossProfit,
      operatingProfit,
      allHaveCost,
      cancellationRate: orders.length > 0 ? ((cancelled.length / orders.length) * 100).toFixed(1) : '0.0',
      aov: valid.length > 0 ? Math.round(netSales / valid.length) : 0,
      dineIn,
      takeaway,
      online,
      counter,
      peakHour,
      products,
    };
  }, [orders, items, payments, expenses, sortBy]);

  return (
    <div>
      <div className="adm-toolbar">
        <select className="adm-select" value={preset} onChange={(e) => setPreset(e.target.value)}>
          <option value="today">Today</option>
          <option value="yesterday">Yesterday</option>
          <option value="last7">Last 7 Days</option>
          <option value="last30">Last 30 Days</option>
          <option value="thisMonth">This Month</option>
          <option value="lastMonth">Last Month</option>
        </select>
        <button type="button" className="adm-btn" onClick={loadData}><RefreshCw size={15} /> Refresh</button>
      </div>

      {/* Separated Gross vs Net vs Collections */}
      <div className="adm-kpi-grid">
        <div className="adm-kpi-card"><span className="adm-kpi-label">Gross Sales</span><span className="adm-kpi-value">{formatINR(analysis.grossSales)}</span></div>
        <div className="adm-kpi-card"><span className="adm-kpi-label">Net Sales</span><span className="adm-kpi-value">{formatINR(analysis.netSales)}</span><span className="adm-kpi-sub">Discounts: {formatINR(analysis.totalDiscounts)}</span></div>
        <div className="adm-kpi-card"><span className="adm-kpi-label">Actual Collections</span><span className="adm-kpi-value" style={{ color: 'var(--adm-success)' }}>{formatINR(analysis.actualCollections)}</span></div>
        <div className="adm-kpi-card"><span className="adm-kpi-label">Avg Order Value</span><span className="adm-kpi-value">{formatINR(analysis.aov)}</span><span className="adm-kpi-sub">Peak Hour: {analysis.peakHour}</span></div>
        <div className="adm-kpi-card"><span className="adm-kpi-label">Cancellation Rate</span><span className="adm-kpi-value">{analysis.cancellationRate}%</span></div>
        <div className="adm-kpi-card"><span className="adm-kpi-label">Dine-In vs Takeaway</span><span className="adm-kpi-value" style={{ fontSize: '1rem' }}>{formatINR(analysis.dineIn)} / {formatINR(analysis.takeaway)}</span></div>
        <div className="adm-kpi-card"><span className="adm-kpi-label">Online/QR vs POS</span><span className="adm-kpi-value" style={{ fontSize: '1rem' }}>{formatINR(analysis.online)} / {formatINR(analysis.counter)}</span></div>
      </div>

      {canSeeProfit && (
        <div className="adm-card" style={{ marginBottom: 18 }}>
          <h3 className="adm-card-title" style={{ marginBottom: 10 }}>Profit Analysis</h3>
          {!analysis.allHaveCost ? (
            <div className="adm-alert warn" style={{ marginBottom: 0 }}>
              <strong>Cost Not Configured:</strong> Configure cost prices or ingredient recipes on all ordered menu items to view accurate Gross Profit and Operating Profit figures.
            </div>
          ) : (
            <div className="adm-kpi-grid" style={{ marginBottom: 0 }}>
              <div className="adm-kpi-card"><span className="adm-kpi-label">COGS</span><span className="adm-kpi-value">{formatINR(analysis.totalCogs)}</span></div>
              <div className="adm-kpi-card"><span className="adm-kpi-label">Gross Profit</span><span className="adm-kpi-value" style={{ color: 'var(--adm-success)' }}>{formatINR(analysis.grossProfit)}</span><span className="adm-kpi-sub">Net sales (ex-tax) − COGS</span></div>
              <div className="adm-kpi-card"><span className="adm-kpi-label">Operating Expenses</span><span className="adm-kpi-value">{formatINR(analysis.operatingExpenses)}</span><span className="adm-kpi-sub">Excludes raw material double-count</span></div>
              <div className="adm-kpi-card"><span className="adm-kpi-label">Est. Operating Profit</span><span className="adm-kpi-value">{formatINR(analysis.operatingProfit)}</span></div>
            </div>
          )}
        </div>
      )}

      <div className="adm-card" style={{ padding: 0 }}>
        <div className="adm-card-header" style={{ padding: '14px 18px', marginBottom: 0 }}>
          <h3 className="adm-card-title">Product Performance</h3>
          <select className="adm-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="revenue">Sort by Revenue</option>
            <option value="qty">Sort by Quantity Sold</option>
            {canSeeProfit && <option value="profit">Sort by Profit</option>}
          </select>
        </div>
        {loading ? (
          <div style={{ padding: 20 }}><div className="adm-skeleton" style={{ height: 40 }} /></div>
        ) : analysis.products.length === 0 ? (
          <div className="adm-empty"><p>No sales records in this date range.</p></div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Qty Sold</th>
                  <th>Revenue</th>
                  {canSeeProfit && <th>Profit</th>}
                  {canSeeProfit && <th>Margin</th>}
                </tr>
              </thead>
              <tbody>
                {analysis.products.map((p) => (
                  <tr key={p.name}>
                    <td><strong>{p.name}</strong></td>
                    <td>{p.category}</td>
                    <td>{p.qty}</td>
                    <td>{formatINR(p.revenue)}</td>
                    {canSeeProfit && <td>{p.profit !== null ? formatINR(p.profit) : <span style={{ color: 'var(--adm-muted)' }}>Cost Not Configured</span>}</td>}
                    {canSeeProfit && <td>{p.margin !== null ? `${p.margin.toFixed(1)}%` : '—'}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
