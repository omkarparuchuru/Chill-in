import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Upload,
  Search,
  Image as ImageIcon,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import MANIFEST from '../../data/imagePipelineManifest.json';

const CHECKER_BG = {
  backgroundImage:
    'linear-gradient(45deg, rgba(148,163,184,0.22) 25%, transparent 25%), linear-gradient(-45deg, rgba(148,163,184,0.22) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(148,163,184,0.22) 75%), linear-gradient(-45deg, transparent 75%, rgba(148,163,184,0.22) 75%)',
  backgroundSize: '12px 12px',
  backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0',
};

export default function AdminImageManager({ items = [], categories = [], onRefresh }) {
  const { role } = useAuth();
  const { showToast } = useToast();
  const canEdit = role === 'owner' || role === 'manager';

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [busyId, setBusyId] = useState('');

  // Index live DB rows strictly by unique menu_item.id
  const liveById = useMemo(() => {
    const map = new Map();
    for (const row of items) map.set(row.id, row);
    return map;
  }, [items]);

  const rows = useMemo(() => {
    return MANIFEST.map((m) => ({
      ...m,
      liveImageUrl: liveById.get(m.id)?.image_url || m.oldImageUrl,
    }));
  }, [liveById]);

  const counts = useMemo(() => {
    let sharp = 0;
    let medium = 0;
    let replace = 0;
    for (const r of rows) {
      if (r.qualityStatus === 'sharp') sharp++;
      else if (r.qualityStatus === 'medium') medium++;
      else replace++;
    }
    return { total: rows.length, sharp, medium, replace };
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (catFilter !== 'all' && r.categoryId !== catFilter) return false;
      if (statusFilter !== 'all' && r.qualityStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q) ||
        r.categoryTitle.toLowerCase().includes(q)
      );
    });
  }, [rows, catFilter, statusFilter, search]);

  const updateImageUrl = async (itemId, nextUrl, label) => {
    if (!canEdit || !supabase) return;
    setBusyId(itemId);
    try {
      const { error } = await supabase
        .from('menu_items')
        .update({ image_url: nextUrl })
        .eq('id', itemId);
      if (error) throw error;
      showToast(`${label} saved for ${itemId}`, 'success');
      if (onRefresh) await onRefresh();
    } catch (err) {
      showToast(err?.message || 'Failed to update image URL.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleUpload = async (itemId, file) => {
    if (!file || !canEdit || !supabase) return;
    setBusyId(itemId);
    try {
      const ext = (file.name.split('.').pop() || 'png').toLowerCase();
      const storagePath = `items/${itemId}-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('menu-images')
        .upload(storagePath, file, { upsert: true, contentType: file.type });
      if (upErr) throw upErr;
      const { data: pub } = supabase.storage.from('menu-images').getPublicUrl(storagePath);
      if (!pub?.publicUrl) throw new Error('Could not resolve public Storage URL.');
      await updateImageUrl(itemId, pub.publicUrl, 'Uploaded original photo');
    } catch (err) {
      showToast(err?.message || 'Upload failed.', 'error');
      setBusyId('');
    }
  };

  if (!canEdit) {
    return (
      <div className="adm-alert warn">
        Image Manager is restricted to Owner and Manager accounts.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="adm-alert info" style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
        <Sparkles size={16} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>ID-Keyed Image Pipeline Manager</strong> — Every image is matched strictly by unique Supabase{' '}
          <code>menu_item.id</code>. AI image generation runs server-side only (no provider keys are ever exposed in{' '}
          <code>VITE_</code>). Originals remain backed up in <code>public/images/originals-backup/</code>.
        </div>
      </div>

      {/* KPI Summary */}
      <div className="adm-kpi-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))' }}>
        <div className="adm-kpi">
          <span className="adm-kpi-label">Total Items</span>
          <strong className="adm-kpi-value">{counts.total}</strong>
        </div>
        <div className="adm-kpi">
          <span className="adm-kpi-label">Sharp (800px+)</span>
          <strong className="adm-kpi-value" style={{ color: 'var(--adm-success)' }}>{counts.sharp}</strong>
        </div>
        <div className="adm-kpi">
          <span className="adm-kpi-label">Medium (450–799px)</span>
          <strong className="adm-kpi-value">{counts.medium}</strong>
        </div>
        <div className="adm-kpi">
          <span className="adm-kpi-label">Needs Replacement</span>
          <strong className="adm-kpi-value" style={{ color: 'var(--adm-danger)' }}>{counts.replace}</strong>
        </div>
      </div>

      {/* Filters */}
      <div className="adm-toolbar">
        <div className="adm-toolbar-group" style={{ flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 11, opacity: 0.6 }} />
            <input
              className="adm-input"
              style={{ paddingLeft: 32, minWidth: 220 }}
              placeholder="Search name or menu_item.id…"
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
            <option value="all">All Quality Statuses</option>
            <option value="needs_replacement">Needs Replacement ({counts.replace})</option>
            <option value="medium">Medium ({counts.medium})</option>
            <option value="sharp">Sharp ({counts.sharp})</option>
          </select>
        </div>
        <span style={{ fontSize: '0.82rem', color: 'var(--adm-text-2)' }}>
          Showing <strong>{filtered.length}</strong> of {rows.length}
        </span>
      </div>

      {/* Table */}
      <div className="adm-card" style={{ padding: 0 }}>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Product / ID</th>
                <th>Category</th>
                <th>Current DB</th>
                <th>3D Cutout</th>
                <th>Dimensions</th>
                <th>Quality</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const busy = busyId === r.id;
                const isCutoutActive = String(r.liveImageUrl || '').includes('/cutouts/');
                return (
                  <tr key={r.id}>
                    <td>
                      <strong style={{ display: 'block' }}>{r.name}</strong>
                      <code style={{ fontSize: '0.72rem', opacity: 0.72 }}>{r.id}</code>
                    </td>
                    <td>{r.categoryTitle}</td>
                    <td>
                      <img
                        src={r.liveImageUrl}
                        alt={r.name}
                        loading="lazy"
                        style={{ width: 52, height: 52, objectFit: 'contain', borderRadius: 10, background: 'rgba(148,163,184,0.12)' }}
                      />
                    </td>
                    <td>
                      {r.cutoutPath ? (
                        <div style={{ ...CHECKER_BG, width: 52, height: 52, borderRadius: 10, display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
                          <img
                            src={r.cutoutPath}
                            alt={`${r.name} cutout`}
                            loading="lazy"
                            style={{ width: 52, height: 52, objectFit: 'contain' }}
                          />
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.74rem', opacity: 0.6 }}>—</span>
                      )}
                    </td>
                    <td style={{ fontVariantNumeric: 'tabular-nums', fontSize: '0.8rem' }}>
                      {r.width > 0 ? `${r.width}×${r.height}` : 'Unknown'}
                      <div style={{ fontSize: '0.72rem', opacity: 0.7 }}>
                        {r.aspectRatio ? `${r.aspectRatio}× • ` : ''}{r.cutoutKB} KB
                      </div>
                    </td>
                    <td>
                      {r.qualityStatus === 'sharp' ? (
                        <span className="adm-badge success">Sharp</span>
                      ) : r.qualityStatus === 'medium' ? (
                        <span className="adm-badge info">Medium</span>
                      ) : (
                        <span className="adm-badge danger" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <AlertTriangle size={12} /> Replace
                        </span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {r.cutoutPath && !isCutoutActive && (
                          <button
                            type="button"
                            disabled={busy}
                            className="adm-btn adm-btn-sm adm-btn-primary"
                            onClick={() => updateImageUrl(r.id, r.cutoutPath, 'Cutout approved')}
                          >
                            <CheckCircle2 size={13} /> Approve Cutout
                          </button>
                        )}
                        <label className="adm-btn adm-btn-sm" style={{ cursor: busy ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Upload size={13} /> Upload
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            disabled={busy}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleUpload(r.id, file);
                              e.target.value = '';
                            }}
                          />
                        </label>
                        {r.liveImageUrl !== r.oldImageUrl && (
                          <button
                            type="button"
                            disabled={busy}
                            className="adm-btn adm-btn-sm"
                            onClick={() => updateImageUrl(r.id, r.oldImageUrl, 'Reverted to original')}
                          >
                            <RotateCcw size={13} /> Revert
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="adm-empty">
            <ImageIcon size={28} />
            <p>No menu items match the selected filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}
