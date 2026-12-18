import React, { useEffect, useState, useCallback } from 'react';
import QRCode from 'qrcode';
import { Plus, Download, RefreshCw, QrCode } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../context/ToastContext';

export default function TablesPage() {
  const { showToast } = useToast();
  const [tables, setTables] = useState([]);
  const [qrImages, setQrImages] = useState({});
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
  }, []);

  useEffect(() => {
    loadTables();
  }, [loadTables]);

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

  const downloadQr = (t) => {
    const img = qrImages[t.id];
    if (!img) return;
    const a = document.createElement('a');
    a.href = img;
    a.download = `chillin-table-${t.table_number}-qr.png`;
    a.click();
  };

  return (
    <div>
      <form className="adm-card" onSubmit={addTable} style={{ marginBottom: 16 }}>
        <div className="adm-toolbar" style={{ marginBottom: 0 }}>
          <div className="adm-toolbar-group">
            <input className="adm-input" placeholder="Table # (e.g. T1, 1)" required value={newNumber} onChange={(e) => setNewNumber(e.target.value)} style={{ width: 150 }} />
            <input className="adm-input" placeholder="Label (e.g. Window Booth)" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} style={{ width: 190 }} />
            <input className="adm-input" type="number" min="1" value={newSeats} onChange={(e) => setNewSeats(e.target.value)} style={{ width: 85 }} title="Seats" />
            <button type="submit" className="adm-btn adm-btn-primary"><Plus size={15} /> Add Table</button>
          </div>
          <button type="button" className="adm-btn" onClick={loadTables}><RefreshCw size={15} /> Refresh</button>
        </div>
      </form>

      {tables.length === 0 ? (
        <div className="adm-card adm-empty"><QrCode size={36} style={{ margin: '0 auto 8px' }} /><h3>No restaurant tables yet</h3><p>Add tables to generate printable QR codes for guest dine-in ordering.</p></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 14 }}>
          {tables.map((t) => (
            <div key={t.id} className="adm-card" style={{ textAlign: 'center', opacity: t.is_active ? 1 : 0.6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <strong style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.05rem' }}>Table {t.table_number}</strong>
                <button type="button" className={`adm-switch ${t.is_active ? 'on' : ''}`} onClick={() => toggleActive(t)} />
              </div>
              {qrImages[t.id] && (
                <img src={qrImages[t.id]} alt={`QR for Table ${t.table_number}`} style={{ width: 164, height: 164, margin: '0 auto 10px', borderRadius: 10, border: '1px solid var(--adm-border)' }} />
              )}
              <div style={{ fontSize: '0.78rem', color: 'var(--adm-muted)', marginBottom: 10 }}>
                {t.display_label} • {t.seating_capacity} seats
              </div>
              <button type="button" className="adm-btn adm-btn-sm" style={{ width: '100%' }} onClick={() => downloadQr(t)}>
                <Download size={14} /> Download QR PNG
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
