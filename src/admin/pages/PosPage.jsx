import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Printer,
  CheckCircle2,
  X,
  MessageCircle,
  ShoppingBag,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatINR, formatISTDateTime, formatOrderType, randomIdempotencyKey, buildPosOrderWhatsAppUrl, normalizeIndianPhone } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';

export default function PosPage() {
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [variantsByItem, setVariantsByItem] = useState({});
  const [addonsByItem, setAddonsByItem] = useState({});
  const [tables, setTables] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const [catFilter, setCatFilter] = useState('all');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 400);
  const [pickItem, setPickItem] = useState(null); // Variant/addon picker modal

  // Cart & order metadata
  const [cart, setCart] = useState([]);
  const [orderType, setOrderType] = useState(() =>
    searchParams.get('type') === 'takeaway' ? 'takeaway' : 'dine_in'
  ); // dine_in | takeaway
  const [tableNumber, setTableNumber] = useState(() => searchParams.get('table') || '');
  const [customerName, setCustomerName] = useState(() => searchParams.get('name') || '');
  const [customerPhone, setCustomerPhone] = useState(() => searchParams.get('phone') || '');
  const [notes, setNotes] = useState('');
  const [discountRupees, setDiscountRupees] = useState('');
  const [payMode, setPayMode] = useState('cash'); // cash | upi | pending
  const [idempotencyKey, setIdempotencyKey] = useState(() => randomIdempotencyKey('pos'));
  const [submitting, setSubmitting] = useState(false);
  const [lastBill, setLastBill] = useState(null);
  const [openTableOrders, setOpenTableOrders] = useState([]);
  const [occupiedByTable, setOccupiedByTable] = useState({});
  const [editingTableCustomer, setEditingTableCustomer] = useState(false);
  const [closingTable, setClosingTable] = useState(false);
  const [combinedReceipt, setCombinedReceipt] = useState(null);
  const [billDrawerOpen, setBillDrawerOpen] = useState(false);
  const [bagPulse, setBagPulse] = useState(0);
  const [autoWhatsApp, setAutoWhatsApp] = useState(() => localStorage.getItem('chillin-pos-auto-wa') === 'on');

  useEffect(() => {
    if (!billDrawerOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [billDrawerOpen]);

  const toggleAutoWhatsApp = () => {
    setAutoWhatsApp((prev) => {
      const next = !prev;
      localStorage.setItem('chillin-pos-auto-wa', next ? 'on' : 'off');
      return next;
    });
  };

  const loadCatalogue = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const [catRes, itemRes, varRes, addonRes, tabRes, setRes] = await Promise.all([
      supabase.from('categories').select('*').eq('is_archived', false).order('display_order'),
      supabase.from('menu_items').select('id, category_id, name, image_url, selling_price_paise, parcel_charge_paise, no_parcel, is_available, is_archived').eq('is_archived', false).order('display_order'),
      supabase.from('menu_variants').select('id, menu_item_id, label, price_paise, parcel_charge_paise, is_available, display_order').order('display_order'),
      supabase.from('menu_addons').select('*').eq('is_available', true).order('display_order'),
      supabase.from('restaurant_tables').select('*').eq('is_active', true).order('table_number'),
      supabase.from('public_store_settings').select('*').maybeSingle(),
    ]);

    setCategories(catRes.data || []);
    setItems(itemRes.data || []);
    setTables(tabRes.data || []);
    if (setRes.data) setSettings(setRes.data);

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
    setLoading(false);
  }, []);

  const loadOpenTableSummary = useCallback(async () => {
    if (!supabase) return;
    try {
      const { data } = await supabase
        .from('orders')
        .select('id, order_number, table_number, order_type, order_status, payment_status, subtotal_paise, parcel_paise, discount_paise, tax_paise, total_paise, customer_name, customer_phone, created_at, order_items(name, variant, quantity, line_total_paise)')
        .eq('order_type', 'dine_in')
        .not('order_status', 'in', '(completed,cancelled,rejected)')
        .not('table_number', 'is', null)
        .order('created_at', { ascending: true });
      const rows = data || [];
      const map = {};
      for (const r of rows) {
        const key = String(r.table_number).trim();
        if (!map[key]) map[key] = [];
        map[key].push(r);
      }
      setOccupiedByTable(map);
      if (tableNumber && map[String(tableNumber).trim()]) {
        setOpenTableOrders(map[String(tableNumber).trim()]);
      } else {
        setOpenTableOrders([]);
      }
    } catch {
      // ignore transient errors
    }
  }, [tableNumber]);

  useEffect(() => {
    loadCatalogue();
    loadOpenTableSummary();
  }, [loadCatalogue, loadOpenTableSummary]);

  // Realtime: whenever an order is completed/cancelled/inserted, immediately update T1-T10 empty/occupied badges!
  useEffect(() => {
    if (!supabase) return;
    const ch = supabase
      .channel('pos-open-tables-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, loadOpenTableSummary)
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [loadOpenTableSummary]);

  useEffect(() => {
    if (orderType === 'dine_in' && tableNumber) {
      const list = occupiedByTable[String(tableNumber).trim()] || [];
      setOpenTableOrders(list);
      // Auto-fill customer details from the active table so repeat orders don't re-ask!
      if (list.length > 0) {
        const latest = list[list.length - 1];
        if (!customerName.trim() && latest.customer_name) setCustomerName(latest.customer_name);
        if (!customerPhone.trim() && latest.customer_phone) setCustomerPhone(latest.customer_phone);
      }
    } else {
      setOpenTableOrders([]);
    }
  }, [orderType, tableNumber, occupiedByTable]);

  const catMap = useMemo(() => {
    const m = {};
    for (const c of categories) m[c.id] = c;
    return m;
  }, [categories]);

  const filteredItems = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return items.filter((i) => {
      if (catFilter !== 'all' && i.category_id !== catFilter) return false;
      if (!q) return true;
      return i.name.toLowerCase().includes(q);
    });
  }, [items, catFilter, debouncedSearch]);

  const PLAIN_WAFFLE_IDS = ['waffle-plain-dark', 'waffle-plain-milk', 'waffle-plain-white'];
  const WAFFLE_BASES = ['Vanilla', 'Chocolate'];
  const WAFFLE_DIPS = ['Dark Chocolate', 'Milk Chocolate', 'White Chocolate'];

  const addLineToCart = (item, variant, selectedAddOns = [], waffleSelection = null) => {
    if (variant.price_paise === null) {
      showToast('In-store packs have no online selling price configured.', 'warning');
      return;
    }
    const addonKey = selectedAddOns.map((a) => a.addon_key).sort().join(',');
    const waffleBaseStr = waffleSelection
      ? waffleSelection.dip
        ? `${waffleSelection.base} • ${waffleSelection.dip}`
        : waffleSelection.base
      : null;
    const key = `${item.id}::${variant.label}::${addonKey}::${waffleBaseStr || ''}`;
    const addonPaise = selectedAddOns.reduce((s, a) => s + Number(a.price_paise || 0), 0);
    const unitPaise = Number(variant.price_paise) + addonPaise;
    const cat = catMap[item.category_id];
    const parcelPaise = Number(variant.parcel_charge_paise ?? item.parcel_charge_paise ?? cat?.parcel_charge_paise ?? 0);

    setCart((prev) => {
      const existing = prev.find((p) => p.key === key);
      if (existing) return prev.map((p) => (p.key === key ? { ...p, qty: p.qty + 1 } : p));
      return [
        ...prev,
        {
          key,
          menu_item_id: item.id,
          name: item.name,
          variant_label: variant.label,
          waffle_base: waffleBaseStr,
          addon_keys: selectedAddOns.map((a) => a.addon_key),
          addon_names: selectedAddOns.map((a) => a.name),
          unit_paise: unitPaise,
          parcel_paise: item.no_parcel ? 0 : parcelPaise,
          no_parcel: Boolean(item.no_parcel),
          qty: 1,
        },
      ];
    });
    setPickItem(null);
    setBagPulse((p) => p + 1);
  };

  const handleTileClick = (item) => {
    const vars = variantsByItem[item.id] || [];
    const adds = addonsByItem[item.id] || [];
    const isWaffle = item.category_id === 'stick-waffles';
    const hasDip = isWaffle && !PLAIN_WAFFLE_IDS.includes(item.id) && !item.name.toLowerCase().startsWith('plain ');
    if (vars.length > 1 || adds.length > 0 || isWaffle) {
      setPickItem({
        item,
        variants: vars,
        addons: adds,
        selectedVar: vars[0],
        selectedAddOns: [],
        isWaffle,
        hasDip,
        waffleBase: WAFFLE_BASES[0],
        chocolateDip: hasDip ? WAFFLE_DIPS[0] : '',
      });
    } else if (vars[0]) {
      addLineToCart(item, vars[0], []);
    }
  };

  const totalQty = cart.reduce((s, c) => s + c.qty, 0);
  const subtotalPaise = cart.reduce((s, c) => s + c.unit_paise * c.qty, 0);
  const parcelPaise = orderType === 'takeaway' ? cart.reduce((s, c) => s + c.parcel_paise * c.qty, 0) : 0;
  const discountPaise = Math.min(subtotalPaise, Math.round(Number(discountRupees || 0) * 100));
  const gstEnabled = Boolean(settings?.gst_enabled && Number(settings?.gst_percent) > 0);
  const taxPaise = gstEnabled ? Math.round(Math.max(0, subtotalPaise - discountPaise) * (Number(settings.gst_percent) / 100)) : 0;
  const totalPaise = Math.max(0, subtotalPaise - discountPaise) + parcelPaise + taxPaise;

  const handleCreateOrder = async () => {
    if (!navigator.onLine) {
      showToast('You are offline. Reconnect to the internet before creating a bill.', 'error');
      return;
    }
    if (!cart.length) {
      showToast('Add items to the bill first.', 'warning');
      return;
    }
    const activeCustomer =
      orderType === 'dine_in' && openTableOrders.length > 0
        ? openTableOrders[openTableOrders.length - 1]
        : null;
    const cleanName = (customerName.trim() || activeCustomer?.customer_name || '').trim();
    const cleanPhone = (customerPhone.trim() || activeCustomer?.customer_phone || '').trim();
    const normalizedPhone = normalizeIndianPhone(cleanPhone);
    if (!cleanName) {
      showToast('Customer Name is required to create a POS bill.', 'error');
      return;
    }
    if (!normalizedPhone || normalizedPhone.length < 12) {
      showToast('Enter a valid 10-digit WhatsApp mobile number.', 'error');
      return;
    }
    if (orderType === 'dine_in' && !tableNumber) {
      showToast('Please select a Dine-In table (1–10).', 'error');
      return;
    }

    let payments = [];
    if (payMode === 'cash' || payMode === 'upi') {
      payments = [{ method: payMode, amount_paise: totalPaise }];
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase.rpc('create_pos_order', {
        p_items: cart.map((c) => ({
          menu_item_id: c.menu_item_id,
          variant_label: c.variant_label,
          quantity: c.qty,
          waffle_base: c.waffle_base || null,
          addon_keys: c.addon_keys,
        })),
        p_order_type: orderType,
        p_table_number: orderType === 'dine_in' ? (tableNumber || null) : null,
        p_customer_name: cleanName,
        p_customer_phone: cleanPhone,
        p_special_instructions: notes.trim() || null,
        p_manual_discount_paise: discountPaise,
        p_coupon_code: null,
        p_payments: payments,
        p_idempotency_key: idempotencyKey,
      });
      if (error) throw error;

      const billData = {
        ...data,
        items: [...cart],
        orderType,
        tableNumber: orderType === 'dine_in' ? tableNumber : '',
        customerName: cleanName,
        customerPhone: cleanPhone,
        subtotalPaise,
        parcelPaise,
        discountPaise,
        taxPaise,
        payMode,
        createdAt: new Date().toISOString(),
      };
      setLastBill(billData);
      setCart([]);
      setDiscountRupees('');
      setNotes('');
      // Keep customer details & table filled for Dine-In repeat orders until table is closed!
      if (orderType === 'takeaway') {
        setCustomerName('');
        setCustomerPhone('');
        setTableNumber('');
      }
      setIdempotencyKey(randomIdempotencyKey('pos'));
      showToast(`Order ${data.order_number} added${orderType === 'dine_in' && tableNumber ? ` to Table ${tableNumber}` : ''}!`, 'success');
      loadOpenTableSummary();

      if (autoWhatsApp && billData.customerPhone) {
        const waUrl = buildPosOrderWhatsAppUrl(billData, window.location.origin);
        if (waUrl) {
          window.open(waUrl, '_blank', 'noopener,noreferrer');
        }
      }
    } catch (err) {
      showToast(err?.message || 'Could not create POS order.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pos-grid">
      {/* Left: Catalogue */}
      <div>
        <div className="adm-toolbar">
          <div style={{ position: 'relative', flex: '1 1 180px', minWidth: 0 }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--adm-muted)' }} />
            <input
              className="adm-input"
              style={{ width: '100%', paddingLeft: 32 }}
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="adm-select" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="all">All Categories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="pos-items-grid">
            {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="adm-skeleton" style={{ height: 130 }} />)}
          </div>
        ) : (
          <div className="pos-items-grid">
            {filteredItems.map((item) => {
              const cat = catMap[item.category_id];
              const disabled = !item.is_available || cat?.is_paused || item.selling_price_paise === null;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleTileClick(item)}
                  className="pos-product-tile"
                >
                  <img src={item.image_url || '/images/logo.jpg'} alt={item.name} loading="lazy" />
                  <div className="pos-tile-body">
                    <strong>{item.name}</strong>
                    <span>
                      {disabled
                        ? !item.is_available || cat?.is_paused ? 'Sold Out' : 'In-Store'
                        : formatINR(item.selling_price_paise)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Mobile/Tablet Backdrop when Bill Drawer is open */}
      {billDrawerOpen && (
        <div
          className="pos-drawer-backdrop"
          onClick={() => setBillDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Right: Bill Panel (sticky sidebar on desktop, slide-up drawer on mobile/tablet) */}
      <aside className={`pos-cart-panel ${billDrawerOpen ? 'drawer-open' : ''}`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <h2 className="adm-card-title">Current Bill {totalQty > 0 ? `(${totalQty})` : ''}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {cart.length > 0 && (
              <button type="button" className="adm-btn adm-btn-sm" onClick={() => setCart([])}>
                <Trash2 size={13} /> Clear
              </button>
            )}
            <button
              type="button"
              className="adm-btn adm-btn-sm pos-drawer-close"
              onClick={() => setBillDrawerOpen(false)}
              aria-label="Close bill"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="adm-pos-order-types">
          {['dine_in', 'takeaway'].map((t) => (
            <button
              key={t}
              type="button"
              className={`adm-btn adm-btn-sm ${orderType === t ? 'adm-btn-primary' : ''}`}
              onClick={() => {
                setOrderType(t);
                // Keep customerName & customerPhone so the same Dine-In customer can also place a Takeaway order without re-typing!
              }}
            >
              {formatOrderType(t)}
            </button>
          ))}
        </div>

        {orderType === 'takeaway' && customerName.trim() && customerPhone.trim() && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              padding: '7px 10px',
              marginBottom: 8,
              borderRadius: 10,
              background: '#EFF6FF',
              border: '1px solid #BFDBFE',
              fontSize: '0.78rem',
              color: '#1E40AF',
            }}
          >
            <span>
              Takeaway for <strong>{customerName}</strong> • {customerPhone} (parcel applied)
            </span>
            <button
              type="button"
              onClick={() => {
                setCustomerName('');
                setCustomerPhone('');
                setTableNumber('');
              }}
              style={{ fontWeight: 700, textDecoration: 'underline', fontSize: '0.72rem', color: '#1E40AF' }}
            >
              New
            </button>
          </div>
        )}

        {orderType === 'dine_in' && (
          <div style={{ marginBottom: 10 }}>
            <label className="adm-label">Select Table (1–10) *</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'].map((num) => {
                const active = tableNumber === num;
                const occCount = (occupiedByTable[num] || []).length;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      setTableNumber(num);
                      setEditingTableCustomer(false);
                      const existing = occupiedByTable[num] || [];
                      if (existing.length > 0) {
                        const latest = existing[existing.length - 1];
                        setCustomerName(latest.customer_name || '');
                        setCustomerPhone(latest.customer_phone || '');
                      } else {
                        setCustomerName('');
                        setCustomerPhone('');
                      }
                    }}
                    className={`adm-btn adm-btn-sm ${active ? 'adm-btn-primary' : ''}`}
                    style={{
                      position: 'relative',
                      padding: '7px 2px',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      borderColor: !active && occCount > 0 ? '#EA580C' : undefined,
                      color: !active && occCount > 0 ? '#9A3412' : undefined,
                      background: !active && occCount > 0 ? '#FFF7ED' : undefined,
                    }}
                  >
                    T{num}
                    {occCount > 0 && (
                      <div style={{ fontSize: '0.58rem', lineHeight: 1, marginTop: 2, fontWeight: 700, opacity: 0.9 }}>
                        Reserved
                      </div>
                    )}
                    {occCount > 0 && (
                      <span
                        style={{
                          position: 'absolute',
                          top: -4,
                          right: -4,
                          minWidth: 15,
                          height: 15,
                          borderRadius: 999,
                          background: '#EA580C',
                          color: '#fff',
                          fontSize: '0.62rem',
                          display: 'grid',
                          placeItems: 'center',
                          padding: '0 3px',
                        }}
                      >
                        {occCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {tableNumber && openTableOrders.length > 0 && (
              <div
                style={{
                  marginTop: 8,
                  padding: 10,
                  borderRadius: 10,
                  border: '1px solid #FDBA74',
                  background: '#FFF7ED',
                  fontSize: '0.78rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <strong style={{ color: '#9A3412' }}>
                    Table {tableNumber} • {openTableOrders.length} Open Order(s)
                  </strong>
                  <strong style={{ color: '#9A3412' }}>
                    {formatINR(openTableOrders.reduce((s, o) => s + Number(o.total_paise || 0), 0))}
                  </strong>
                </div>
                <div style={{ maxHeight: 110, overflowY: 'auto', display: 'grid', gap: 4, marginBottom: 8 }}>
                  {openTableOrders.map((o, idx) => (
                    <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 6, color: '#7C2D12' }}>
                      <span>
                        <strong>#{idx + 1}</strong> {o.order_number} ({(o.order_items || []).reduce((s, x) => s + x.quantity, 0)} items)
                      </span>
                      <strong>{formatINR(o.total_paise)}</strong>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={closingTable}
                  onClick={async () => {
                    setClosingTable(true);
                    try {
                      const snapshot = {
                        tableNumber,
                        orders: [...openTableOrders],
                        combinedTotal: openTableOrders.reduce((s, o) => s + Number(o.total_paise || 0), 0),
                        closedAt: new Date().toISOString(),
                      };
                      const { error: err } = await supabase.rpc('complete_table_orders', {
                        p_table_number: tableNumber,
                      });
                      if (err) throw err;
                      setCombinedReceipt(snapshot);
                      showToast(`Table ${tableNumber} completed! Combined bill generated.`, 'success');
                      setTableNumber('');
                      setCustomerName('');
                      setCustomerPhone('');
                      loadOpenTableSummary();
                    } catch (err) {
                      showToast(err?.message || 'Run migration 0009 to enable one-click table close.', 'error');
                    } finally {
                      setClosingTable(false);
                    }
                  }}
                  className="adm-btn adm-btn-sm adm-btn-success"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <CheckCircle2 size={13} />
                  {closingTable ? 'Closing Table...' : `Generate Combined Bill & Close Table ${tableNumber}`}
                </button>
              </div>
            )}
          </div>
        )}

        <div style={{ maxHeight: 230, overflowY: 'auto', borderTop: '1px solid var(--adm-border)', borderBottom: '1px solid var(--adm-border)', padding: '8px 0', marginBottom: 10 }}>
          {cart.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--adm-muted)', padding: '24px 0', fontSize: '0.85rem' }}>
              Tap items on the left to build a bill.
            </p>
          ) : (
            cart.map((line) => (
              <div key={line.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '6px 0' }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>{line.name}</div>
                  <div style={{ fontSize: '0.73rem', color: 'var(--adm-muted)' }}>
                    {line.variant_label}
                    {line.addon_names.length ? ` • +${line.addon_names.join(', ')}` : ''}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  <button type="button" className="adm-btn adm-btn-sm" onClick={() => setCart((p) => p.map((x) => (x.key === line.key ? { ...x, qty: x.qty - 1 } : x)).filter((x) => x.qty > 0))}>
                    <Minus size={11} />
                  </button>
                  <strong style={{ fontSize: '0.84rem', minWidth: 16, textAlign: 'center' }}>{line.qty}</strong>
                  <button type="button" className="adm-btn adm-btn-sm" onClick={() => setCart((p) => p.map((x) => (x.key === line.key ? { ...x, qty: x.qty + 1 } : x)))}>
                    <Plus size={11} />
                  </button>
                  <strong style={{ minWidth: 50, textAlign: 'right', fontSize: '0.84rem' }}>{formatINR(line.unit_paise * line.qty)}</strong>
                </div>
              </div>
            ))
          )}
        </div>

        {orderType === 'dine_in' && tableNumber && openTableOrders.length > 0 && !editingTableCustomer ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              padding: '8px 10px',
              marginBottom: 8,
              borderRadius: 10,
              background: '#F0FDF4',
              border: '1px solid #BBF7D0',
              fontSize: '0.8rem',
            }}
          >
            <div style={{ color: '#166534' }}>
              <strong>{customerName || openTableOrders[openTableOrders.length - 1]?.customer_name || 'Guest'}</strong>
              {(customerPhone || openTableOrders[openTableOrders.length - 1]?.customer_phone)
                ? ` • ${customerPhone || openTableOrders[openTableOrders.length - 1]?.customer_phone}`
                : ''}
              <div style={{ fontSize: '0.7rem', color: '#15803D' }}>
                Linked to Table {tableNumber} — add items directly
              </div>
            </div>
            <button
              type="button"
              onClick={() => setEditingTableCustomer(true)}
              style={{ fontSize: '0.74rem', fontWeight: 700, color: '#166534', textDecoration: 'underline' }}
            >
              Change
            </button>
          </div>
        ) : (
          <div className="adm-pos-meta-grid">
            <div className="adm-field">
              <label className="adm-label">Customer Name *</label>
              <input
                className="adm-input"
                required
                placeholder="Enter customer name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">WhatsApp Number *</label>
              <input
                className="adm-input"
                required
                placeholder="10-digit mobile number"
                type="tel"
                inputMode="tel"
                maxLength={13}
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </div>
          </div>
        )}
        <div className="adm-pos-meta-grid">
          <input className="adm-input" placeholder="Discount (₹)" type="number" min="0" value={discountRupees} onChange={(e) => setDiscountRupees(e.target.value)} />
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: 'var(--adm-text-2)', cursor: 'pointer', paddingLeft: 4 }}>
            <input type="checkbox" checked={autoWhatsApp} onChange={toggleAutoWhatsApp} />
            Auto-send WhatsApp bill
          </label>
        </div>
        <input className="adm-input" style={{ width: '100%', marginBottom: 8 }} placeholder="Order notes / instructions" value={notes} onChange={(e) => setNotes(e.target.value)} />

        <div style={{ marginBottom: 10 }}>
          <label className="adm-label">Payment Mode</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
            {['cash', 'upi', 'pending'].map((m) => (
              <button
                key={m}
                type="button"
                className={`adm-btn adm-btn-sm ${payMode === m ? 'adm-btn-primary' : ''}`}
                style={{ padding: '7px 4px', fontSize: '0.76rem', textTransform: 'uppercase' }}
                onClick={() => setPayMode(m)}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.86rem', marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>{formatINR(subtotalPaise)}</span></div>
          {parcelPaise > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Parcel</span><span>{formatINR(parcelPaise)}</span></div>}
          {discountPaise > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--adm-success)' }}><span>Discount</span><span>−{formatINR(discountPaise)}</span></div>}
          {taxPaise > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>GST</span><span>{formatINR(taxPaise)}</span></div>}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.12rem', paddingTop: 6, borderTop: '1px dashed var(--adm-border)' }}>
            <span>Total</span><span>{formatINR(totalPaise)}</span>
          </div>
        </div>

        <button
          type="button"
          disabled={submitting || !cart.length}
          onClick={handleCreateOrder}
          className="adm-btn adm-btn-primary"
          style={{ width: '100%', padding: '12px 16px', fontSize: '0.95rem' }}
        >
          <CheckCircle2 size={17} />
          <span>
            {submitting
              ? 'Saving Order...'
              : orderType === 'dine_in' && tableNumber
                ? `Add Order to Table ${tableNumber} • ${formatINR(totalPaise)}`
                : `Create Bill • ${formatINR(totalPaise)}`}
          </span>
        </button>

        {combinedReceipt && (
          <div style={{ marginTop: 12, padding: 12, borderRadius: 12, border: '1.5px solid var(--adm-success)', background: '#ECFDF5', fontSize: '0.8rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <strong>Combined Bill — Table {combinedReceipt.tableNumber} (Dine-In)</strong>
              <button type="button" onClick={() => setCombinedReceipt(null)} aria-label="Dismiss"><X size={14} /></button>
            </div>
            <div style={{ display: 'grid', gap: 4, marginBottom: 8 }}>
              {combinedReceipt.orders.map((o, i) => (
                <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Order #{i + 1} ({o.order_number})</span>
                  <strong>{formatINR(o.total_paise)}</strong>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed #10B981', paddingTop: 5, fontWeight: 800, fontSize: '0.92rem' }}>
                <span>Grand Total</span>
                <span>{formatINR(combinedReceipt.combinedTotal)}</span>
              </div>
            </div>
            <button
              type="button"
              className="adm-btn adm-btn-sm adm-btn-primary"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => {
                const win = window.open('', '_blank', 'width=380,height=600');
                if (!win) return;
                const rowsHtml = combinedReceipt.orders
                  .map(
                    (o, i) =>
                      `<div style="margin-bottom:8px;border-bottom:1px dashed #ccc;padding-bottom:6px">
                        <strong>Order #${i + 1} • ${o.order_number}</strong> (${new Date(o.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })})<br/>
                        ${(o.order_items || []).map((it) => `${it.quantity}× ${it.name} (${it.variant}) — ₹${(it.line_total_paise / 100).toFixed(0)}`).join('<br/>')}
                        <div style="text-align:right;font-weight:700">Subtotal: ₹${(o.total_paise / 100).toFixed(0)}</div>
                      </div>`
                  )
                  .join('');
                win.document.write(`<!doctype html><html><head><title>Table ${combinedReceipt.tableNumber} Combined Bill</title>
                  <style>body{font-family:monospace;padding:18px;font-size:12px;color:#111}h2{margin:0;text-align:center}p{text-align:center;margin:4px 0 12px}</style></head>
                  <body><h2>CHILL-IN TENALI</h2><p>Dine-In • Table ${combinedReceipt.tableNumber} Combined Bill</p>${rowsHtml}
                  <div style="font-size:16px;font-weight:800;display:flex;justify-content:space-between;margin-top:8px"><span>GRAND TOTAL</span><span>₹${(combinedReceipt.combinedTotal / 100).toFixed(0)}</span></div>
                  <p style="margin-top:14px">Thank you for visiting Chill-In!</p>
                  <script>window.onload=function(){window.print();}</script></body></html>`);
                win.document.close();
              }}
            >
              <Printer size={13} /> Print Combined Bill
            </button>
          </div>
        )}

        {lastBill && (
          <div style={{ marginTop: 12, padding: 10, borderRadius: 10, background: 'var(--adm-success-soft)', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div style={{ fontSize: '0.82rem' }}>
                <strong>{lastBill.order_number}</strong> • {formatINR(lastBill.total_paise)}
                <div style={{ fontSize: '0.75rem', color: 'var(--adm-text-2)' }}>
                  {lastBill.customerName} • {lastBill.customerPhone} • {formatOrderType(lastBill.orderType)}
                  {lastBill.tableNumber ? ` • Table ${lastBill.tableNumber}` : ''}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {buildPosOrderWhatsAppUrl(lastBill, window.location.origin) && (
                  <a
                    href={buildPosOrderWhatsAppUrl(lastBill, window.location.origin)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="adm-btn adm-btn-sm adm-btn-success"
                    style={{ textDecoration: 'none', background: '#25D366', borderColor: '#25D366' }}
                  >
                    <MessageCircle size={13} /> WhatsApp
                  </a>
                )}
                <button type="button" className="adm-btn adm-btn-sm" onClick={() => window.print()}>
                  <Printer size={13} /> Print
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile/Tablet Floating Bag Button (always easy to tap without scrolling!) */}
      <button
        key={`pos-fab-${bagPulse}`}
        type="button"
        className={`pos-mobile-fab ${bagPulse > 0 ? 'is-popping' : ''} ${totalQty === 0 ? 'is-empty' : ''}`}
        onClick={() => setBillDrawerOpen(true)}
        aria-label={`Open current bill (${totalQty} items)`}
      >
        <ShoppingBag size={20} />
        <span>
          {totalQty > 0 ? `${totalQty} • ${formatINR(totalPaise)}` : 'Bill'}
        </span>
      </button>

      {/* Variant & Add-on Picker Modal */}
      {pickItem && (
        <div className="adm-modal-backdrop" onClick={() => setPickItem(null)}>
          <div className="adm-modal" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-header">
              <h3 className="adm-card-title">{pickItem.item.name}</h3>
              <button type="button" onClick={() => setPickItem(null)}><X size={18} /></button>
            </div>
            <div className="adm-modal-body">
              <div>
                <label className="adm-label">Select Variant</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {pickItem.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      className={`adm-btn ${pickItem.selectedVar?.id === v.id ? 'adm-btn-primary' : ''}`}
                      onClick={() => setPickItem((p) => ({ ...p, selectedVar: v, selectedAddOns: [] }))}
                    >
                      {v.label} ({formatINR(v.price_paise)})
                    </button>
                  ))}
                </div>
              </div>
              {pickItem.isWaffle && (
                <>
                  <div>
                    <label className="adm-label">Waffle Flavour</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {WAFFLE_BASES.map((b) => (
                        <button
                          key={b}
                          type="button"
                          className={`adm-btn adm-btn-sm ${pickItem.waffleBase === b ? 'adm-btn-primary' : ''}`}
                          onClick={() => setPickItem((p) => ({ ...p, waffleBase: b }))}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>
                  {pickItem.hasDip && (
                    <div>
                      <label className="adm-label">Chocolate Dip</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {WAFFLE_DIPS.map((d) => (
                          <button
                            key={d}
                            type="button"
                            className={`adm-btn adm-btn-sm ${pickItem.chocolateDip === d ? 'adm-btn-primary' : ''}`}
                            onClick={() => setPickItem((p) => ({ ...p, chocolateDip: d }))}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
              {pickItem.addons.filter((a) => !a.variant_id || a.variant_id === pickItem.selectedVar?.id).length > 0 && (
                <div>
                  <label className="adm-label">Add-Ons</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {pickItem.addons
                      .filter((a) => !a.variant_id || a.variant_id === pickItem.selectedVar?.id)
                      .map((a) => {
                        const active = pickItem.selectedAddOns.some((x) => x.id === a.id);
                        return (
                          <button
                            key={a.id}
                            type="button"
                            className={`adm-btn adm-btn-sm ${active ? 'adm-btn-success' : ''}`}
                            onClick={() =>
                              setPickItem((p) => ({
                                ...p,
                                selectedAddOns: active
                                  ? p.selectedAddOns.filter((x) => x.id !== a.id)
                                  : [...p.selectedAddOns, a],
                              }))
                            }
                          >
                            + {a.name} ({formatINR(a.price_paise)})
                          </button>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>
            <div className="adm-modal-footer">
              <button type="button" className="adm-btn" onClick={() => setPickItem(null)}>Cancel</button>
              <button
                type="button"
                className="adm-btn adm-btn-primary"
                onClick={() =>
                  addLineToCart(
                    pickItem.item,
                    pickItem.selectedVar,
                    pickItem.selectedAddOns,
                    pickItem.isWaffle
                      ? { base: pickItem.waffleBase, dip: pickItem.hasDip ? pickItem.chocolateDip : '' }
                      : null
                  )
                }
              >
                Add to Bill
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable POS Receipt */}
      {lastBill && (
        <div className="printable-area print-only">
          <div style={{ maxWidth: 300, margin: '0 auto', fontFamily: 'monospace', fontSize: 12 }}>
            <h2 style={{ textAlign: 'center' }}>Chill-In Ice Cream Rolls</h2>
            <p style={{ textAlign: 'center' }}>Tenali • 6305544902</p>
            <hr />
            <div>Bill: {lastBill.order_number}</div>
            <div>Type: {formatOrderType(lastBill.orderType)}</div>
            <div>Customer: {lastBill.customerName}</div>
            <div>Mobile / WA: {lastBill.customerPhone}</div>
            <div>Date: {formatISTDateTime(lastBill.createdAt)}</div>
            <hr />
            {lastBill.items.map((it) => (
              <div key={it.key} style={{ display: 'flex', justifyContent: 'space-between', margin: '3px 0' }}>
                <span>{it.qty}× {it.name} ({it.variant_label})</span>
                <span>{formatINR(it.unit_paise * it.qty)}</span>
              </div>
            ))}
            <hr />
            {lastBill.subtotalPaise !== undefined && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>{formatINR(lastBill.subtotalPaise)}</span></div>
            )}
            {lastBill.parcelPaise > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Parcel</span><span>{formatINR(lastBill.parcelPaise)}</span></div>
            )}
            {lastBill.discountPaise > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Discount</span><span>-{formatINR(lastBill.discountPaise)}</span></div>
            )}
            {lastBill.taxPaise > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>GST</span><span>{formatINR(lastBill.taxPaise)}</span></div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginTop: 4 }}>
              <span>TOTAL</span><span>{formatINR(lastBill.total_paise)}</span>
            </div>
            <div>Paid: {formatINR(lastBill.paid_paise)}</div>
            <p style={{ textAlign: 'center', marginTop: 10 }}>Thank you! Visit again.</p>
          </div>
        </div>
      )}
    </div>
  );
}
