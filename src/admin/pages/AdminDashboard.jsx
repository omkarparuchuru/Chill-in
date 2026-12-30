import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  IndianRupee,
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  Wallet,
  AlertTriangle,
  TrendingUp,
  RefreshCw,
  Gift,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatINR, formatINRCompact, getDateRangeIST, BUSINESS_TZ } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';

const PIE_COLORS = ['#10B981', '#E63965', '#3B82F6', '#F59E0B'];

export default function AdminDashboard() {
  const { hasPermission } = useAuth();
  const canSeeProfit = hasPermission('profit');

  const [preset, setPreset] = useState('today');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const [orders, setOrders] = useState([]);
  const [orderItems, setOrderItems] = useState([]);
  const [payments, setPayments] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [recentMembers, setRecentMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const range = useMemo(() => getDateRangeIST(preset, customStart, customEnd), [preset, customStart, customEnd]);

  const loadData = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    setError('');
    try {
      const startDate = range.start.slice(0, 10);
      const endDate = range.end.slice(0, 10);

      const [ordRes, payRes, expRes, invRes] = await Promise.all([
        supabase
          .from('orders')
          .select('*')
          .gte('created_at', range.start)
          .lte('created_at', range.end)
          .order('created_at', { ascending: true }),
        supabase
          .from('payments')
          .select('*')
          .eq('status', 'confirmed')
          .gte('created_at', range.start)
          .lte('created_at', range.end),
        supabase
          .from('expenses')
          .select('*')
          .gte('expense_date', startDate)
          .lte('expense_date', endDate),
        supabase.from('inventory_items').select('id, name, available_qty, min_stock_qty, unit').eq('is_active', true),
      ]);

      if (ordRes.error) throw ordRes.error;
      const ordRows = ordRes.data || [];
      setOrders(ordRows);
      setPayments(payRes.data || []);
      setExpenses(expRes.data || []);
      setLowStockItems((invRes.data || []).filter((i) => Number(i.available_qty) <= Number(i.min_stock_qty)));

      if (ordRows.length > 0) {
        const { data: oiData } = await supabase
          .from('order_items')
          .select('*')
          .in('order_id', ordRows.map((o) => o.id));
        setOrderItems(oiData || []);
      } else {
        setOrderItems([]);
      }

      try {
        const { data: memData } = await supabase
          .from('customer_memberships')
          .select('id, member_code, full_name, phone, stamps_balance, lifetime_stamps, referral_codes(code)')
          .order('updated_at', { ascending: false })
          .limit(6);
        setRecentMembers(memData || []);
      } catch {
        setRecentMembers([]);
      }
    } catch (err) {
      setError(err?.message || 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  }, [range.start, range.end]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!supabase) return;
    const ch = supabase
      .channel('admin-dashboard-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, loadData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payments' }, loadData)
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [loadData]);

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => !['cancelled', 'rejected'].includes(o.order_status));
    const validIds = new Set(validOrders.map((o) => o.id));

    const totalSales = validOrders.reduce((s, o) => s + Number(o.total_paise || 0), 0);
    const totalTax = validOrders.reduce((s, o) => s + Number(o.tax_paise || 0), 0);
    const pendingAmt = validOrders.reduce((s, o) => s + Math.max(0, Number(o.total_paise || 0) - Number(o.paid_paise || 0)), 0);

    const cash = payments.filter((p) => p.method === 'cash').reduce((s, p) => s + Number(p.amount_paise || 0), 0);
    const upi = payments.filter((p) => p.method === 'upi').reduce((s, p) => s + Number(p.amount_paise || 0), 0);
    const card = payments.filter((p) => p.method === 'card').reduce((s, p) => s + Number(p.amount_paise || 0), 0);
    const online = payments.filter((p) => p.method === 'online').reduce((s, p) => s + Number(p.amount_paise || 0), 0);
    const actualCollection = cash + upi + card + online;

    const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount_paise || 0), 0);
    const validItems = orderItems.filter((oi) => validIds.has(oi.order_id));
    const itemsWithCost = validItems.filter((oi) => oi.cost_price_paise !== null && oi.cost_price_paise !== undefined);
    const hasAllCosts = validItems.length > 0 && itemsWithCost.length === validItems.length;
    const totalCogs = itemsWithCost.reduce((s, oi) => s + Number(oi.cost_price_paise) * Number(oi.quantity), 0);
    const netExTax = Math.max(0, totalSales - totalTax);
    const grossProfit = hasAllCosts ? netExTax - totalCogs : null;

    const avgOrderVal = validOrders.length > 0 ? Math.round(totalSales / validOrders.length) : 0;

    // Hourly sales chart
    const hourBuckets = Array.from({ length: 24 }, (_, h) => ({
      hour: `${String(h).padStart(2, '0')}:00`,
      sales: 0,
      orders: 0,
    }));
    const dailyMap = {};
    for (const o of validOrders) {
      const hr = Number(new Intl.DateTimeFormat('en-GB', { timeZone: BUSINESS_TZ, hour: '2-digit', hour12: false }).format(new Date(o.created_at)));
      if (hourBuckets[hr]) {
        hourBuckets[hr].sales += Number(o.total_paise) / 100;
        hourBuckets[hr].orders += 1;
      }
      const day = new Intl.DateTimeFormat('en-CA', { timeZone: BUSINESS_TZ, month: 'short', day: '2-digit' }).format(new Date(o.created_at));
      if (!dailyMap[day]) dailyMap[day] = { day, sales: 0, orders: 0 };
      dailyMap[day].sales += Number(o.total_paise) / 100;
      dailyMap[day].orders += 1;
    }

    // Category sales & product ranking
    const catMap = {};
    const prodMap = {};
    for (const it of validItems) {
      const cat = it.category_title_snapshot || 'Other';
      catMap[cat] = (catMap[cat] || 0) + Number(it.line_total_paise) / 100;
      if (!prodMap[it.item_name_snapshot]) prodMap[it.item_name_snapshot] = { name: it.item_name_snapshot, qty: 0, revenue: 0 };
      prodMap[it.item_name_snapshot].qty += Number(it.quantity);
      prodMap[it.item_name_snapshot].revenue += Number(it.line_total_paise);
    }

    const catChart = Object.entries(catMap)
      .map(([name, revenue]) => ({ name, revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8);

    const bestSelling = Object.values(prodMap).sort((a, b) => b.qty - a.qty).slice(0, 6);
    const leastSelling = Object.values(prodMap).sort((a, b) => a.qty - b.qty).slice(0, 6);

    const paymentPie = [
      { name: 'Cash', value: cash / 100 },
      { name: 'UPI', value: upi / 100 },
      { name: 'Card', value: card / 100 },
      { name: 'Online', value: online / 100 },
    ].filter((x) => x.value > 0);

    return {
      totalSales,
      actualCollection,
      totalOrders: orders.length,
      pendingOrders: orders.filter((o) => o.order_status === 'new').length,
      preparingOrders: orders.filter((o) => ['accepted', 'preparing'].includes(o.order_status)).length,
      completedOrders: orders.filter((o) => o.order_status === 'completed').length,
      cancelledOrders: orders.filter((o) => ['cancelled', 'rejected'].includes(o.order_status)).length,
      pendingAmt,
      cash,
      upi,
      card,
      totalExpenses,
      grossProfit,
      avgOrderVal,
      hourlyChart: hourBuckets.filter((h, idx) => (idx >= 9 && idx <= 23) || h.orders > 0),
      dailyChart: Object.values(dailyMap),
      catChart,
      paymentPie,
      bestSelling,
      leastSelling,
    };
  }, [orders, orderItems, payments, expenses]);

  return (
    <div>
      <div className="adm-toolbar">
        <div className="adm-toolbar-group">
          <select className="adm-select" value={preset} onChange={(e) => setPreset(e.target.value)}>
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="last7">Last 7 Days</option>
            <option value="last30">Last 30 Days</option>
            <option value="thisMonth">This Month</option>
            <option value="lastMonth">Last Month</option>
            <option value="custom">Custom Range</option>
          </select>
          {preset === 'custom' && (
            <>
              <input type="date" className="adm-input" value={customStart} onChange={(e) => setCustomStart(e.target.value)} />
              <input type="date" className="adm-input" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} />
            </>
          )}
          <span style={{ fontSize: '0.82rem', color: 'var(--adm-muted)' }}>Showing: {range.label} (IST)</span>
        </div>
        <button type="button" className="adm-btn" onClick={loadData}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error && <div className="adm-alert danger">{error}</div>}

      {loading ? (
        <div className="adm-kpi-grid">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="adm-skeleton" style={{ height: 96 }} />)}
        </div>
      ) : (
        <>
          <div className="adm-kpi-grid">
            <div className="adm-kpi-card">
              <div className="adm-kpi-top"><span className="adm-kpi-label">Total Sales</span><div className="adm-kpi-icon"><IndianRupee size={15} /></div></div>
              <span className="adm-kpi-value">{formatINR(metrics.totalSales)}</span>
              <span className="adm-kpi-sub">Avg Order: {formatINR(metrics.avgOrderVal)}</span>
            </div>
            <div className="adm-kpi-card">
              <div className="adm-kpi-top"><span className="adm-kpi-label">Actual Collection</span><div className="adm-kpi-icon" style={{ background: 'var(--adm-success-soft)', color: 'var(--adm-success)' }}><Wallet size={15} /></div></div>
              <span className="adm-kpi-value" style={{ color: 'var(--adm-success)' }}>{formatINR(metrics.actualCollection)}</span>
              <span className="adm-kpi-sub">Pending: {formatINR(metrics.pendingAmt)}</span>
            </div>
            <div className="adm-kpi-card">
              <div className="adm-kpi-top"><span className="adm-kpi-label">Total Orders</span><div className="adm-kpi-icon"><ShoppingBag size={15} /></div></div>
              <span className="adm-kpi-value">{metrics.totalOrders}</span>
              <span className="adm-kpi-sub">Completed: {metrics.completedOrders}</span>
            </div>
            <div className="adm-kpi-card">
              <div className="adm-kpi-top"><span className="adm-kpi-label">Pending / Preparing</span><div className="adm-kpi-icon" style={{ background: 'var(--adm-warn-soft)', color: '#D97706' }}><Clock size={15} /></div></div>
              <span className="adm-kpi-value">{metrics.pendingOrders} / {metrics.preparingOrders}</span>
              <span className="adm-kpi-sub">New / In Kitchen</span>
            </div>
            <div className="adm-kpi-card">
              <div className="adm-kpi-top"><span className="adm-kpi-label">Cancelled Orders</span><div className="adm-kpi-icon" style={{ background: 'var(--adm-danger-soft)', color: 'var(--adm-danger)' }}><XCircle size={15} /></div></div>
              <span className="adm-kpi-value">{metrics.cancelledOrders}</span>
            </div>
            <div className="adm-kpi-card">
              <span className="adm-kpi-label">Cash / UPI / Card</span>
              <span className="adm-kpi-value" style={{ fontSize: '1.05rem' }}>
                {formatINRCompact(metrics.cash)} / {formatINRCompact(metrics.upi)} / {formatINRCompact(metrics.card)}
              </span>
              <span className="adm-kpi-sub">Confirmed receipts</span>
            </div>
            <div className="adm-kpi-card">
              <div className="adm-kpi-top"><span className="adm-kpi-label">Expenses</span><div className="adm-kpi-icon"><TrendingUp size={15} /></div></div>
              <span className="adm-kpi-value">{formatINR(metrics.totalExpenses)}</span>
            </div>
            {canSeeProfit && (
              <div className="adm-kpi-card">
                <div className="adm-kpi-top"><span className="adm-kpi-label">Est. Gross Profit</span><div className="adm-kpi-icon"><CheckCircle2 size={15} /></div></div>
                <span className="adm-kpi-value" style={{ fontSize: metrics.grossProfit === null ? '1.02rem' : '1.48rem' }}>
                  {metrics.grossProfit === null ? 'Cost Not Configured' : formatINR(metrics.grossProfit)}
                </span>
              </div>
            )}
            <div className="adm-kpi-card">
              <div className="adm-kpi-top"><span className="adm-kpi-label">Low-Stock Alerts</span><div className="adm-kpi-icon" style={{ background: 'var(--adm-danger-soft)', color: 'var(--adm-danger)' }}><AlertTriangle size={15} /></div></div>
              <span className="adm-kpi-value">{lowStockItems.length}</span>
              <span className="adm-kpi-sub">{lowStockItems.length > 0 ? lowStockItems[0].name : 'All stocked'}</span>
            </div>
          </div>

          <div className="adm-charts-grid">
            <div className="adm-card">
              <h3 className="adm-card-title" style={{ marginBottom: 12 }}>
                {preset === 'today' || preset === 'yesterday' ? 'Hourly Sales (₹)' : 'Revenue Trend (₹)'}
              </h3>
              {(preset === 'today' || preset === 'yesterday' ? metrics.hourlyChart : metrics.dailyChart).length === 0 ? (
                <div className="adm-empty"><p>No sales recorded for this period yet.</p></div>
              ) : (
                <div className="adm-chart-box">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={preset === 'today' || preset === 'yesterday' ? metrics.hourlyChart : metrics.dailyChart}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--adm-border)" />
                      <XAxis dataKey={preset === 'today' || preset === 'yesterday' ? 'hour' : 'day'} fontSize={12} />
                      <YAxis fontSize={12} />
                      <Tooltip formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Sales']} />
                      <Area type="monotone" dataKey="sales" stroke="#E63965" fill="rgba(230,57,101,0.18)" strokeWidth={2.5} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="adm-card">
              <h3 className="adm-card-title" style={{ marginBottom: 12 }}>Payment Method Distribution</h3>
              {metrics.paymentPie.length === 0 ? (
                <div className="adm-empty"><p>No confirmed payments in this range.</p></div>
              ) : (
                <div className="adm-chart-box">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={metrics.paymentPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={86} label>
                        {metrics.paymentPie.map((entry, idx) => (
                          <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="adm-card">
              <h3 className="adm-card-title" style={{ marginBottom: 12 }}>Category-wise Sales (₹)</h3>
              {metrics.catChart.length === 0 ? (
                <div className="adm-empty"><p>No category sales data yet.</p></div>
              ) : (
                <div className="adm-chart-box">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={metrics.catChart} layout="vertical" margin={{ left: 10, right: 12 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--adm-border)" />
                      <XAxis type="number" fontSize={12} />
                      <YAxis dataKey="name" type="category" width={96} fontSize={11} />
                      <Tooltip formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} />
                      <Bar dataKey="revenue" fill="#241917" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="adm-card">
              <h3 className="adm-card-title" style={{ marginBottom: 12 }}>Best-Selling &amp; Least-Selling Items</h3>
              {metrics.bestSelling.length === 0 ? (
                <div className="adm-empty"><p>No orders recorded in this period yet.</p></div>
              ) : (
                <div className="adm-two-col" style={{ gap: 12 }}>
                  <div>
                    <div className="adm-label" style={{ color: 'var(--adm-success)' }}>Top Sellers</div>
                    {metrics.bestSelling.map((p) => (
                      <div key={p.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '5px 0', borderBottom: '1px solid var(--adm-border)', fontSize: '0.82rem' }}>
                        <span style={{ minWidth: 0, overflowWrap: 'break-word' }}>{p.name}</span>
                        <strong style={{ flexShrink: 0, whiteSpace: 'nowrap' }}>{p.qty} sold</strong>
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className="adm-label" style={{ color: 'var(--adm-muted)' }}>Slowest Movers</div>
                    {metrics.leastSelling.map((p) => (
                      <div key={p.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '5px 0', borderBottom: '1px solid var(--adm-border)', fontSize: '0.82rem' }}>
                        <span style={{ minWidth: 0, overflowWrap: 'break-word' }}>{p.name}</span>
                        <strong style={{ flexShrink: 0, whiteSpace: 'nowrap' }}>{p.qty} sold</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="adm-card" style={{ marginTop: 16 }}>
            <div className="adm-card-header" style={{ marginBottom: 10 }}>
              <h3 className="adm-card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ShoppingBag size={17} color="var(--adm-primary)" /> Live Table &amp; Takeaway Orders
              </h3>
              <Link to="/admin/orders" className="adm-btn adm-btn-sm" style={{ textDecoration: 'none' }}>
                Manage Live Orders →
              </Link>
            </div>
            {orders.filter((o) => !['completed', 'cancelled', 'rejected'].includes(o.order_status)).length === 0 ? (
              <p style={{ fontSize: '0.84rem', color: 'var(--adm-muted)', margin: 0 }}>
                No active open orders right now. New dine-in &amp; takeaway orders appear here in real time.
              </p>
            ) : (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead><tr><th>Order</th><th>Type / Table</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
                  <tbody>
                    {orders
                      .filter((o) => !['completed', 'cancelled', 'rejected'].includes(o.order_status))
                      .slice(0, 12)
                      .map((o) => (
                        <tr key={o.id}>
                          <td><strong>{o.order_number}</strong></td>
                          <td>
                            <span
                              className="adm-badge"
                              style={{
                                background: o.order_type === 'takeaway' ? '#EFF6FF' : '#FFF7ED',
                                color: o.order_type === 'takeaway' ? '#1E40AF' : '#9A3412',
                              }}
                            >
                              {o.order_type === 'takeaway'
                                ? 'Takeaway'
                                : o.table_number
                                  ? `Dine-In • Table ${o.table_number}`
                                  : 'Dine-In'}
                            </span>
                          </td>
                          <td>{o.customer_name || 'Guest'}{o.customer_phone ? ` • ${o.customer_phone}` : ''}</td>
                          <td><strong>{formatINR(o.total_paise)}</strong></td>
                          <td><span className="adm-badge info">{o.order_status}</span></td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="adm-card" style={{ marginTop: 16 }}>
            <div className="adm-card-header" style={{ marginBottom: 10 }}>
              <h3 className="adm-card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Gift size={17} color="var(--adm-primary)" /> Loyalty Members &amp; Stamps
              </h3>
              <Link to="/admin/customers" className="adm-btn adm-btn-sm" style={{ textDecoration: 'none' }}>
                Manage Stamps →
              </Link>
            </div>
            {recentMembers.length === 0 ? (
              <p style={{ fontSize: '0.84rem', color: 'var(--adm-muted)', margin: 0 }}>
                No loyalty members yet. Customers can create their stamp card at /rewards.
              </p>
            ) : (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead><tr><th>Member</th><th>Phone</th><th>Refer Code</th><th>Stamp Card</th></tr></thead>
                  <tbody>
                    {recentMembers.map((m) => {
                      const refCode = Array.isArray(m.referral_codes) ? m.referral_codes[0]?.code : m.referral_codes?.code;
                      const bal = Number(m.stamps_balance || 0);
                      return (
                        <tr key={m.id}>
                          <td><strong>{m.full_name}</strong><div style={{ fontSize: '0.72rem', color: 'var(--adm-muted)', fontFamily: 'monospace' }}>{m.member_code}</div></td>
                          <td>{m.phone || '—'}</td>
                          <td>{refCode ? <code style={{ fontSize: '0.75rem', color: 'var(--adm-primary)', fontWeight: 700 }}>{refCode}</code> : '—'}</td>
                          <td>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                              {Array.from({ length: 6 }).map((_, i) => (
                                <span
                                  key={i}
                                  style={{
                                    width: 9,
                                    height: 9,
                                    borderRadius: '50%',
                                    background: i < bal ? 'var(--adm-primary)' : 'var(--adm-border)',
                                    display: 'inline-block',
                                  }}
                                />
                              ))}
                              <strong style={{ marginLeft: 4, fontSize: '0.76rem' }}>{bal}/6</strong>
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
        </>
      )}
    </div>
  );
}
