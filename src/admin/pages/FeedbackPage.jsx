import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Star, RefreshCw, Flag } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatISTDateTime } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

export default function FeedbackPage() {
  const { showToast } = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFeedback = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data } = await supabase.from('customer_feedback').select('*').order('created_at', { ascending: false }).limit(200);
    setRows(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadFeedback();
  }, [loadFeedback]);

  const stats = useMemo(() => {
    if (!rows.length) return { avg: 0, food: 0, service: 0, dist: [0, 0, 0, 0, 0] };
    const avg = rows.reduce((s, r) => s + r.overall_rating, 0) / rows.length;
    const food = rows.reduce((s, r) => s + r.food_rating, 0) / rows.length;
    const service = rows.reduce((s, r) => s + r.service_rating, 0) / rows.length;
    const dist = [5, 4, 3, 2, 1].map((n) => rows.filter((r) => r.overall_rating === n).length);
    return { avg, food, service, dist };
  }, [rows]);

  const toggleFlag = async (r) => {
    const { error } = await supabase.from('customer_feedback').update({ is_flagged: !r.is_flagged }).eq('id', r.id);
    if (error) showToast(error.message, 'error');
    else loadFeedback();
  };

  return (
    <div>
      <div className="adm-kpi-grid">
        <div className="adm-kpi-card"><span className="adm-kpi-label">Overall Avg Rating</span><span className="adm-kpi-value">{stats.avg.toFixed(1)} ★</span><span className="adm-kpi-sub">{rows.length} reviews</span></div>
        <div className="adm-kpi-card"><span className="adm-kpi-label">Food Quality</span><span className="adm-kpi-value">{stats.food.toFixed(1)} ★</span></div>
        <div className="adm-kpi-card"><span className="adm-kpi-label">Service Rating</span><span className="adm-kpi-value">{stats.service.toFixed(1)} ★</span></div>
      </div>

      <div className="adm-toolbar">
        <h3 className="adm-card-title">Recent Guest Feedback</h3>
        <button type="button" className="adm-btn" onClick={loadFeedback}><RefreshCw size={15} /> Refresh</button>
      </div>

      <div className="adm-card" style={{ padding: 0 }}>
        {loading ? <div style={{ padding: 20 }}><div className="adm-skeleton" style={{ height: 42 }} /></div> : rows.length === 0 ? (
          <div className="adm-empty"><Star size={32} style={{ margin: '0 auto 8px' }} /><h3>No feedback submitted yet</h3><p>Guests can submit feedback directly from the public menu footer.</p></div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead><tr><th>Date</th><th>Guest</th><th>Ratings (F/S/O)</th><th>Comments</th><th>Order #</th><th /></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{formatISTDateTime(r.created_at)}</td>
                    <td>{r.customer_name || 'Anonymous'}</td>
                    <td><strong>{r.food_rating} / {r.service_rating} / {r.overall_rating} ★</strong></td>
                    <td style={{ maxWidth: 320 }}>{r.comments || '—'}</td>
                    <td>{r.order_number || '—'}</td>
                    <td>
                      <button type="button" className={`adm-btn adm-btn-sm ${r.is_flagged ? 'adm-btn-danger' : ''}`} onClick={() => toggleFlag(r)}>
                        <Flag size={13} /> {r.is_flagged ? 'Flagged' : 'Flag'}
                      </button>
                    </td>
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
