import React, { useEffect, useState, useCallback } from 'react';
import QRCode from 'qrcode';
import { Save, RefreshCw, BellRing, Square, Upload, Trash2, Download, Star, MessageCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import {
  RINGTONE_OPTIONS,
  getRingtoneSettings,
  saveRingtoneSettings,
  saveCustomRingtone,
  clearCustomRingtone,
  playNewOrderAlarm,
  startOrderRingtone,
  stopOrderRingtone,
  unlockOrderAudio,
} from '../../lib/format';
import { useToast } from '../../context/ToastContext';

export default function SettingsPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [ringtone, setRingtone] = useState(() => getRingtoneSettings());
  const [reviewQrDataUrl, setReviewQrDataUrl] = useState('');

  useEffect(() => {
    const url = (form?.google_review_url || '').trim();
    if (!url) {
      setReviewQrDataUrl('');
      return;
    }
    let active = true;
    QRCode.toDataURL(url, { width: 220, margin: 2 })
      .then((dataUrl) => {
        if (active) setReviewQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (active) setReviewQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [form?.google_review_url]);

  const updateRingtone = (patch) => {
    saveRingtoneSettings(patch);
    setRingtone(getRingtoneSettings());
  };

  const handleUploadRingtone = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
      showToast('Please select a valid audio file (.mp3, .wav, .ogg).', 'error');
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      showToast('Ringtone file must be under 1.5 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        saveCustomRingtone(String(reader.result), file.name);
        setRingtone(getRingtoneSettings());
        showToast(`Custom ringtone "${file.name}" saved!`, 'success');
      } catch {
        showToast('Could not save ringtone in browser storage (file too large).', 'error');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleTestRingtone = async () => {
    stopOrderRingtone();
    await unlockOrderAudio();
    const { id, volume } = getRingtoneSettings();
    if (id === 'siren' || id === 'kitchen') {
      startOrderRingtone();
      window.setTimeout(() => stopOrderRingtone(), 2400);
    } else {
      playNewOrderAlarm();
    }
    showToast(`Testing ringtone (${Math.round(volume * 100)}% volume)`, 'info');
  };

  const loadSettings = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from('store_settings').select('*').eq('id', 1).maybeSingle();
    if (error) { showToast(error.message, 'error'); return; }
    setForm(data);
  }, [showToast]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const toggleInArray = (key, val) => {
    setForm((p) => {
      const arr = p[key] || [];
      return { ...p, [key]: arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val] };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const basePayload = {
      restaurant_name: form.restaurant_name,
      short_name: form.short_name,
      phone: form.phone,
      whatsapp_phone: form.whatsapp_phone,
      address: form.address,
      business_hours: form.business_hours,
      is_store_open: form.is_store_open,
      orders_paused: form.orders_paused,
      scheduled_ordering_enabled: form.scheduled_ordering_enabled,
      store_closed_message: form.store_closed_message,
      accepted_order_types: form.accepted_order_types,
      accepted_payment_methods: form.accepted_payment_methods,
      gst_enabled: form.gst_enabled,
      gst_percent: Number(form.gst_percent) || 0,
      gstin: form.gstin || null,
      prep_time_standard_mins: Number(form.prep_time_standard_mins) || 15,
      prep_time_pizza_mins: Number(form.prep_time_pizza_mins) || 20,
      inventory_deduction_stage: form.inventory_deduction_stage,
      receipt_footer: form.receipt_footer,
      sound_notifications_enabled: form.sound_notifications_enabled,
    };
    const hasGrowthCols =
      Object.prototype.hasOwnProperty.call(form, 'google_review_url') ||
      Object.prototype.hasOwnProperty.call(form, 'wa_reports_enabled');
    const payload = hasGrowthCols
      ? {
          ...basePayload,
          google_review_url: (form.google_review_url || '').trim() || null,
          wa_reports_enabled: Boolean(form.wa_reports_enabled),
          wa_report_phone: (form.wa_report_phone || '').trim() || null,
          wa_report_hour_ist: Math.min(23, Math.max(0, Number(form.wa_report_hour_ist ?? 22))),
        }
      : basePayload;
    const { error } = await supabase.from('store_settings').update(payload).eq('id', 1);
    setSaving(false);
    if (error) { showToast(error.message, 'error'); return; }
    showToast('Store settings saved & synced live!', 'success');
  };

  if (!form) {
    return <div className="adm-card"><div className="adm-skeleton" style={{ height: 220 }} /></div>;
  }

  return (
    <form className="adm-card" style={{ maxWidth: 820 }} onSubmit={handleSave}>
      <div className="adm-card-header">
        <h2 className="adm-card-title">Store &amp; Operational Settings</h2>
        <button type="button" className="adm-btn" onClick={loadSettings}><RefreshCw size={15} /> Reload</button>
      </div>

      {/* Live Store Open / Pause Toggles */}
      <div className="adm-settings-toggles">
        <div style={{ padding: 12, borderRadius: 12, border: '1px solid var(--adm-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div><strong>Store Open</strong><div style={{ fontSize: '0.75rem', color: 'var(--adm-muted)' }}>Blocks checkout when closed</div></div>
          <button type="button" className={`adm-switch ${form.is_store_open ? 'on' : ''}`} onClick={() => setForm({ ...form, is_store_open: !form.is_store_open })} />
        </div>
        <div style={{ padding: 12, borderRadius: 12, border: '1px solid var(--adm-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div><strong>Pause Incoming Orders</strong><div style={{ fontSize: '0.75rem', color: 'var(--adm-muted)' }}>Menu stays browsable</div></div>
          <button type="button" className={`adm-switch ${form.orders_paused ? 'on' : ''}`} onClick={() => setForm({ ...form, orders_paused: !form.orders_paused })} />
        </div>
        <div style={{ padding: 12, borderRadius: 12, border: '1px solid var(--adm-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div><strong>Enable GST</strong><div style={{ fontSize: '0.75rem', color: 'var(--adm-muted)' }}>Off until owner enables</div></div>
          <button type="button" className={`adm-switch ${form.gst_enabled ? 'on' : ''}`} onClick={() => setForm({ ...form, gst_enabled: !form.gst_enabled })} />
        </div>
      </div>

      <div className="adm-form-grid" style={{ marginBottom: 14 }}>
        <div className="adm-field"><label className="adm-label">Restaurant Name</label><input className="adm-input" value={form.restaurant_name} onChange={(e) => setForm({ ...form, restaurant_name: e.target.value })} /></div>
        <div className="adm-field"><label className="adm-label">Business Hours</label><input className="adm-input" value={form.business_hours} onChange={(e) => setForm({ ...form, business_hours: e.target.value })} /></div>
        <div className="adm-field"><label className="adm-label">Phone</label><input className="adm-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
        <div className="adm-field"><label className="adm-label">WhatsApp Phone</label><input className="adm-input" value={form.whatsapp_phone} onChange={(e) => setForm({ ...form, whatsapp_phone: e.target.value })} /></div>
        <div className="adm-field"><label className="adm-label">Standard Prep (mins)</label><input className="adm-input" type="number" min="1" value={form.prep_time_standard_mins} onChange={(e) => setForm({ ...form, prep_time_standard_mins: e.target.value })} /></div>
        <div className="adm-field"><label className="adm-label">Inventory Deduction Stage</label>
          <select className="adm-select" value={form.inventory_deduction_stage} onChange={(e) => setForm({ ...form, inventory_deduction_stage: e.target.value })}>
            <option value="accepted">When Order Accepted</option>
            <option value="preparing">When Preparation Starts</option>
          </select>
        </div>
        {form.gst_enabled && (
          <>
            <div className="adm-field"><label className="adm-label">GST Rate (%)</label><input className="adm-input" type="number" step="0.5" min="0" max="28" value={form.gst_percent} onChange={(e) => setForm({ ...form, gst_percent: e.target.value })} /></div>
            <div className="adm-field"><label className="adm-label">GSTIN (optional)</label><input className="adm-input" value={form.gstin || ''} onChange={(e) => setForm({ ...form, gstin: e.target.value })} /></div>
          </>
        )}
      </div>

      <div className="adm-field" style={{ marginBottom: 12 }}>
        <label className="adm-label">Address</label>
        <input className="adm-input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
      </div>

      <div className="adm-field" style={{ marginBottom: 12 }}>
        <label className="adm-label">Store Closed Message</label>
        <textarea className="adm-textarea" rows={2} value={form.store_closed_message} onChange={(e) => setForm({ ...form, store_closed_message: e.target.value })} />
      </div>

      <div className="adm-field" style={{ marginBottom: 14 }}>
        <label className="adm-label">Receipt Footer</label>
        <input className="adm-input" value={form.receipt_footer} onChange={(e) => setForm({ ...form, receipt_footer: e.target.value })} />
      </div>

      {/* Google Reviews & Automated WhatsApp Reports (requires 0008 migration) */}
      {(Object.prototype.hasOwnProperty.call(form, 'google_review_url') ||
        Object.prototype.hasOwnProperty.call(form, 'wa_reports_enabled')) && (
        <div style={{ marginBottom: 18, padding: 14, borderRadius: 12, border: '1px solid var(--adm-border)', background: 'var(--adm-surface-2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Star size={16} color="#D97706" />
            <strong style={{ fontSize: '0.9rem' }}>Google Review Link &amp; Daily WhatsApp Reports</strong>
          </div>
          <div className="adm-form-grid" style={{ marginBottom: 12 }}>
            <div className="adm-field">
              <label className="adm-label">Google Review URL (no incentives allowed)</label>
              <input
                className="adm-input"
                type="url"
                placeholder="https://g.page/r/..."
                value={form.google_review_url || ''}
                onChange={(e) => setForm({ ...form, google_review_url: e.target.value })}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <MessageCircle size={13} color="#16A34A" /> Report Recipient WhatsApp (with 91)
              </label>
              <input
                className="adm-input"
                placeholder="916305544902"
                value={form.wa_report_phone || ''}
                onChange={(e) => setForm({ ...form, wa_report_phone: e.target.value })}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Daily Report Hour (IST, 0–23)</label>
              <input
                className="adm-input"
                type="number"
                min="0"
                max="23"
                value={form.wa_report_hour_ist ?? 22}
                onChange={(e) => setForm({ ...form, wa_report_hour_ist: e.target.value })}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderRadius: 10, border: '1px solid var(--adm-border)', background: 'var(--adm-surface)' }}>
              <div>
                <strong style={{ fontSize: '0.84rem' }}>Auto Daily Report</strong>
                <div style={{ fontSize: '0.72rem', color: 'var(--adm-muted)' }}>Requires Meta Cloud API</div>
              </div>
              <button
                type="button"
                className={`adm-switch ${form.wa_reports_enabled ? 'on' : ''}`}
                onClick={() => setForm({ ...form, wa_reports_enabled: !form.wa_reports_enabled })}
              />
            </div>
          </div>
          {reviewQrDataUrl && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', paddingTop: 6 }}>
              <img
                src={reviewQrDataUrl}
                alt="Google Review QR"
                style={{ width: 92, height: 92, borderRadius: 10, border: '1px solid var(--adm-border)', background: '#fff' }}
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>Printable Google Review QR</div>
                <div style={{ fontSize: '0.74rem', color: 'var(--adm-muted)', marginBottom: 8 }}>
                  Place on tables or counter — customers review honestly without incentives.
                </div>
                <a
                  href={reviewQrDataUrl}
                  download="chillin-google-review-qr.png"
                  className="adm-btn adm-btn-sm"
                  style={{ textDecoration: 'none' }}
                >
                  <Download size={13} /> Download Review QR
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="adm-form-grid" style={{ marginBottom: 18 }}>
        <div>
          <label className="adm-label">Accepted Order Types</label>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: '0.86rem' }}>
            {['dine_in', 'takeaway', 'delivery'].map((t) => (
              <label key={t} style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                <input type="checkbox" checked={(form.accepted_order_types || []).includes(t)} onChange={() => toggleInArray('accepted_order_types', t)} /> {t}
              </label>
            ))}
          </div>
        </div>
        <div>
          <label className="adm-label">Accepted Payment Methods</label>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: '0.86rem' }}>
            {['cash', 'upi', 'card'].map((m) => (
              <label key={m} style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                <input type="checkbox" checked={(form.accepted_payment_methods || []).includes(m)} onChange={() => toggleInArray('accepted_payment_methods', m)} /> {m.toUpperCase()}
              </label>
            ))}
          </div>
        </div>
      </div>

      <button type="submit" disabled={saving} className="adm-btn adm-btn-primary">
        <Save size={16} /> {saving ? 'Saving...' : 'Save Settings'}
      </button>

      {/* Order Ringtone & Sound Alerts (Device-level) */}
      <div style={{ marginTop: 26, paddingTop: 20, borderTop: '1px solid var(--adm-border)' }}>
        <div className="adm-card-header" style={{ marginBottom: 12 }}>
          <h3 className="adm-card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BellRing size={18} color="var(--adm-primary)" />
            Order Ringtone &amp; Sound Alerts
          </h3>
          <span style={{ fontSize: '0.76rem', color: 'var(--adm-muted)' }}>Saved on this device</span>
        </div>

        <div className="adm-form-grid" style={{ marginBottom: 14 }}>
          <div className="adm-field">
            <label className="adm-label" htmlFor="ringtone-select">Choose Order Ringtone</label>
            <select
              id="ringtone-select"
              className="adm-select"
              value={ringtone.id}
              onChange={(e) => updateRingtone({ id: e.target.value })}
            >
              {RINGTONE_OPTIONS.map((opt) => (
                <option
                  key={opt.id}
                  value={opt.id}
                  disabled={opt.id === 'custom' && !ringtone.hasCustom}
                >
                  {opt.id === 'custom' && ringtone.customName
                    ? `Custom: ${ringtone.customName}`
                    : opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="ringtone-vol">
              Volume: {Math.round(ringtone.volume * 100)}%
            </label>
            <input
              id="ringtone-vol"
              type="range"
              min="0.2"
              max="1"
              step="0.05"
              value={ringtone.volume}
              onChange={(e) => updateRingtone({ volume: Number(e.target.value) })}
              style={{ width: '100%', accentColor: 'var(--adm-primary)', marginTop: 8 }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14, padding: 12, borderRadius: 12, border: '1px solid var(--adm-border)', background: 'var(--adm-surface-2)' }}>
          <div>
            <strong style={{ fontSize: '0.88rem' }}>Repeat Continuously Like Swiggy / Zomato</strong>
            <div style={{ fontSize: '0.75rem', color: 'var(--adm-muted)' }}>
              Keeps ringing until you tap Accept or Silence Ringtone.
            </div>
          </div>
          <button
            type="button"
            className={`adm-switch ${ringtone.loop ? 'on' : ''}`}
            onClick={() => updateRingtone({ loop: !ringtone.loop })}
            aria-label="Toggle continuous ringtone loop"
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <button type="button" className="adm-btn adm-btn-primary" onClick={handleTestRingtone}>
            <BellRing size={15} /> Test Ringtone
          </button>
          <button type="button" className="adm-btn" onClick={stopOrderRingtone}>
            <Square size={14} /> Stop
          </button>
          <label className="adm-btn" style={{ cursor: 'pointer' }}>
            <Upload size={15} /> Upload Custom Audio
            <input type="file" accept="audio/*" hidden onChange={handleUploadRingtone} />
          </label>
          {ringtone.hasCustom && (
            <button
              type="button"
              className="adm-btn adm-btn-danger"
              onClick={() => {
                clearCustomRingtone();
                setRingtone(getRingtoneSettings());
                showToast('Custom ringtone removed.', 'info');
              }}
            >
              <Trash2 size={14} /> Remove Custom
            </button>
          )}
          <a
            href="/sounds/chillin-order-ringtone.wav"
            download="chillin-order-ringtone.wav"
            className="adm-btn"
            style={{ textDecoration: 'none' }}
          >
            <Download size={15} /> Download .wav
          </a>
        </div>
      </div>
    </form>
  );
}
