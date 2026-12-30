import React, { useEffect, useState, useCallback } from 'react';
import QRCode from 'qrcode';
import { Plus, Download, RefreshCw, QrCode, Bell, Receipt, CheckCircle2, Printer, ShoppingBag, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatISTDateTime } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

export default function TablesPage() {
  const { showToast } = useToast();
  const [tables, setTables] = useState([]);
  const [qrImages, setQrImages] = useState({});
  const [takeawayQr, setTakeawayQr] = useState('');
  const [sessions, setSessions] = useState([]);
  const [requests, setRequests] = useState([]);
  const [schemaReady, setSchemaReady] = useState(true);
  const [newNumber, setNewNumber] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [newSeats, setNewSeats] = useState(4);

  const loadTables = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase.from('restaurant_tables').select('*').order('table_number');
    const list = data || [];
    setTables(list);
    const urls = {};
    for (const t of list) {
      const targetUrl = `${window.location.origin}/?table=${t.table_token}`;
      urls[t.id] = await QRCode.toDataURL(targetUrl, { width: 280, margin: 2 });
    }
    setQrImages(urls);
    const twUrl = `${window.location.origin}/?mode=takeaway`;
    setTakeawayQr(await QRCode.toDataURL(twUrl, { width: 280, margin: 2 }));

    try {
      const [sessRes, reqRes] = await Promise.all([
        supabase
          .from('table_sessions')
          .select('id, table_id, status, opened_at, guest_count')
          .in('status', ['open', 'bill_requested'])
          .order('opened_at', { ascending: false }),
        supabase
          .from('table_service_requests')
          .select('id, table_id, table_number, request_type, note, status, created_at')
          .in('status', ['open', 'acknowledged'])
          .order('created_at', { ascending: false }),
      ]);
      if (sessRes.error || reqRes.error) {
        setSchemaReady(false);
      } else {
        setSchemaReady(true);
        setSessions(sessRes.data || []);
        setRequests(reqRes.data || []);
      }
    } catch {
      setSchemaReady(false);
    }
  }, []);

  useEffect(() => {
    loadTables();
  }, [loadTables]);

  const handleRequestAction = async (reqId, nextStatus) => {
    try {
      const payload =
        nextStatus === 'resolved'
          ? { status: 'resolved', handled_at: new Date().toISOString() }
          : { status: nextStatus, handled_at: new Date().toISOString() };
      const { error } = await supabase.from('table_service_requests').update(payload).eq('id', reqId);
      if (error) showToast(error.message, 'error');
      else {
        showToast(nextStatus === 'resolved' ? 'Service request resolved.' : 'Request acknowledged.', 'success');
        loadTables();
      }
    } catch (ex) {
      showToast(ex?.message || 'Failed to update request', 'error');
    }
  };

  const handleCloseSession = async (sessionId) => {
    try {
      const { error } = await supabase.rpc('close_table_session', { p_session_id: sessionId });
      if (error) showToast(error.message, 'error');
      else {
        showToast('Table session closed.', 'success');
        loadTables();
      }
    } catch (ex) {
      showToast(ex?.message || 'Failed to close session', 'error');
    }
  };

  const addTable = async (e) => {
    e.preventDefault();
    if (!newNumber.trim()) return;
    const { error } = await supabase.from('restaurant_tables').insert({
      table_number: newNumber.trim(),
      display_label: newLabel.trim() || `Table ${newNumber.trim()}`,
      seating_capacity: Number(newSeats) || 4,
    });
    if (error) { showToast(error.message, 'error'); return; }
    showToast(`Table ${newNumber.trim()} added with unique QR code!`, 'success');
    setNewNumber('');
    setNewLabel('');
    loadTables();
  };

  const toggleActive = async (t) => {
    const { error } = await supabase.from('restaurant_tables').update({ is_active: !t.is_active }).eq('id', t.id);
    if (error) showToast(error.message, 'error');
    else loadTables();
  };

  const deleteTable = async (t) => {
    if (!window.confirm(`Delete Table ${t.table_number} and its QR code?`)) return;
    const { error } = await supabase.from('restaurant_tables').delete().eq('id', t.id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    showToast(`Table ${t.table_number} deleted.`, 'info');
    loadTables();
  };

  const downloadQr = (t) => {
    const img = qrImages[t.id];
    if (!img) return;
    const a = document.createElement('a');
    a.href = img;
    a.download = `chillin-table-${t.table_number}-qr.png`;
    a.click();
  };

  const printQrCard = (title, subtitle, dataUrl) => {
    if (!dataUrl) return;
    const win = window.open('', '_blank', 'width=420,height=560');
    if (!win) return;
    win.document.write(`<!doctype html><html><head><title>${title}</title>
      <style>
        body{font-family:system-ui,sans-serif;text-align:center;padding:32px;color:#241917}
        .card{border:3px solid #E11D74;border-radius:20px;padding:24px;max-width:300px;margin:0 auto}
        img{width:220px;height:220px;display:block;margin:14px auto}
        h1{margin:0;font-size:22px;color:#E11D74}
        h2{margin:6px 0 0;font-size:18px}
        p{margin:6px 0 0;font-size:13px;color:#6B5B57}
      </style></head><body>
      <div class="card"><h1>Chill-In Tenali</h1><h2>${title}</h2><img src="${dataUrl}" /><p>${subtitle}</p></div>
      <script>window.onload=function(){window.print();}</script></body></html>`);
    win.document.close();
  };

  return (
    <div>
      {/* Dedicated Takeaway Counter QR Card */}
      <div className="adm-card" style={{ marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          {takeawayQr && (
            <img
              src={takeawayQr}
              alt="Takeaway Counter QR"
              style={{ width: 92, height: 92, borderRadius: 12, border: '1px solid var(--adm-border)', background: '#fff' }}
            />
          )}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '1rem' }}>
              <ShoppingBag size={17} color="#E11D74" /> Takeaway Counter QR
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--adm-muted)', marginTop: 2 }}>
              Scan opens <code>/?mode=takeaway</code> — auto-selects Takeaway, clears table number, applies parcel charges.
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="adm-btn adm-btn-sm"
            onClick={() => {
              const a = document.createElement('a');
              a.href = takeawayQr;
              a.download = 'chillin-takeaway-counter-qr.png';
              a.click();
            }}
          >
            <Download size={14} /> Download PNG
          </button>
          <button
            type="button"
            className="adm-btn adm-btn-sm adm-btn-primary"
            onClick={() => printQrCard('Takeaway Counter', 'Scan to order fresh takeaway & pickup at counter', takeawayQr)}
          >
            <Printer size={14} /> Print Takeaway QR
          </button>
        </div>
      </div>

      <form className="adm-card" onSubmit={addTable} style={{ marginBottom: 16 }}>
        <div className="adm-toolbar" style={{ marginBottom: 0 }}>
          <div className="adm-toolbar-group" style={{ flex: 1 }}>
            <input className="adm-input" placeholder="Table # (e.g. T1, 1)" required value={newNumber} onChange={(e) => setNewNumber(e.target.value)} style={{ flex: '1 1 130px', maxWidth: 180 }} />
            <input className="adm-input" placeholder="Label (e.g. Window Booth)" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} style={{ flex: '1 1 170px', maxWidth: 240 }} />
            <input className="adm-input" type="number" min="1" value={newSeats} onChange={(e) => setNewSeats(e.target.value)} style={{ width: 85 }} title="Seats" />
            <button type="submit" className="adm-btn adm-btn-primary"><Plus size={15} /> Add Table</button>
          </div>
          <button type="button" className="adm-btn" onClick={loadTables}><RefreshCw size={15} /> Refresh</button>
        </div>
      </form>

      {!schemaReady && (
        <div className="adm-card" style={{ marginBottom: 16, borderColor: '#FDE68A', background: '#FFFBEB', fontSize: '0.84rem', color: '#92400E' }}>
          Smart table sessions &amp; waiter/bill requests require running{' '}
          <code>supabase/migrations/0008_smart_tables_loyalty_referrals_crm.sql</code> in Supabase SQL Editor.
        </div>
      )}

      {schemaReady && requests.length > 0 && (
        <div className="adm-card" style={{ marginBottom: 16, borderColor: '#F59E0B' }}>
          <div className="adm-card-header" style={{ marginBottom: 10 }}>
            <h3 className="adm-card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bell size={17} color="#D97706" /> Live Table Requests ({requests.length})
            </h3>
          </div>
          <div style={{ display: 'grid', gap: 8 }}>
            {requests.map((r) => {
              const tbl = tables.find((t) => t.id === r.table_id);
              return (
                <div
                  key={r.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: '1px solid var(--adm-border)',
                    background: r.request_type === 'request_bill' ? '#ECFDF5' : '#FFFBEB',
                  }}
                >
                  <div>
                    <strong>
                      {tbl ? `Table ${tbl.table_number}` : `Table ${r.table_number || ''}`} •{' '}
                      {r.request_type === 'request_bill' ? 'Bill Requested' : 'Waiter Called'}
                    </strong>
                    <div style={{ fontSize: '0.76rem', color: 'var(--adm-muted)' }}>
                      {formatISTDateTime(r.created_at)}
                      {r.note ? ` • ${r.note}` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {r.status === 'open' && (
                      <button
                        type="button"
                        className="adm-btn adm-btn-sm"
                        onClick={() => handleRequestAction(r.id, 'acknowledged')}
                      >
                        Acknowledge
                      </button>
                    )}
                    <button
                      type="button"
                      className="adm-btn adm-btn-sm adm-btn-primary"
                      onClick={() => handleRequestAction(r.id, 'resolved')}
                    >
                      <CheckCircle2 size={14} /> Resolve
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tables.length === 0 ? (
        <div className="adm-card adm-empty"><QrCode size={36} style={{ margin: '0 auto 8px' }} /><h3>No restaurant tables yet</h3><p>Add tables to generate printable QR codes for guest dine-in ordering.</p></div>
      ) : (
        <div className="adm-tables-grid">
          {tables.map((t) => {
            const activeSession = sessions.find((s) => s.table_id === t.id);
            return (
              <div key={t.id} className="adm-card" style={{ textAlign: 'center', opacity: t.is_active ? 1 : 0.6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <strong style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.05rem' }}>
                    Table {t.table_number}
                  </strong>
                  <button type="button" className={`adm-switch ${t.is_active ? 'on' : ''}`} onClick={() => toggleActive(t)} />
                </div>
                {activeSession && (
                  <div
                    style={{
                      marginBottom: 8,
                      padding: '4px 8px',
                      borderRadius: 999,
                      fontSize: '0.73rem',
                      fontWeight: 700,
                      background: activeSession.status === 'bill_requested' ? '#FEE2E2' : '#D1FAE5',
                      color: activeSession.status === 'bill_requested' ? '#991B1B' : '#065F46',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <Receipt size={12} />
                    {activeSession.status === 'bill_requested' ? 'Bill Requested' : 'Occupied'}
                  </div>
                )}
                {qrImages[t.id] && (
                  <img src={qrImages[t.id]} alt={`QR for Table ${t.table_number}`} style={{ width: 164, height: 164, margin: '0 auto 10px', borderRadius: 10, border: '1px solid var(--adm-border)' }} />
                )}
                <div style={{ fontSize: '0.78rem', color: 'var(--adm-muted)', marginBottom: 10 }}>
                  {t.display_label} • {t.seating_capacity} seats
                </div>
                <div style={{ display: 'grid', gap: 6 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 6 }}>
                    <button type="button" className="adm-btn adm-btn-sm" onClick={() => downloadQr(t)}>
                      <Download size={14} /> PNG
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn-sm"
                      onClick={() =>
                        printQrCard(
                          `Table ${t.table_number}`,
                          `${t.display_label || 'Dine-In'} • Scan to order directly from your table`,
                          qrImages[t.id]
                        )
                      }
                    >
                      <Printer size={14} /> Print
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn-danger adm-btn-sm"
                      onClick={() => deleteTable(t)}
                      title={`Delete Table ${t.table_number}`}
                      aria-label={`Delete Table ${t.table_number}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  {activeSession && (
                    <button
                      type="button"
                      className="adm-btn adm-btn-sm"
                      style={{ width: '100%' }}
                      onClick={() => handleCloseSession(activeSession.id)}
                    >
                      Close Table Session
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
