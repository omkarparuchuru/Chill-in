import React, { useState } from 'react';
import { X, Star, Send } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useToast } from '../context/ToastContext';

function StarPicker({ label, value, onChange }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
      <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--bg-cocoa)' }}>{label}</span>
      <div style={{ display: 'flex', gap: 4 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            aria-label={`${label}: ${n} stars`}
            style={{ padding: 2 }}
          >
            <Star
              size={22}
              fill={n <= value ? '#F59E0B' : 'transparent'}
              color={n <= value ? '#F59E0B' : '#CBD5E1'}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function FeedbackModal({ isOpen, onClose, initialOrderNumber = '' }) {
  const { showToast } = useToast();
  const [foodRating, setFoodRating] = useState(5);
  const [serviceRating, setServiceRating] = useState(5);
  const [overallRating, setOverallRating] = useState(5);
  const [customerName, setCustomerName] = useState('');
  const [orderNumber, setOrderNumber] = useState(initialOrderNumber);
  const [comments, setComments] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured || !supabase) {
      showToast('Live feedback requires Supabase to be configured.', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await supabase.rpc('submit_customer_feedback', {
        p_food_rating: foodRating,
        p_service_rating: serviceRating,
        p_overall_rating: overallRating,
        p_comments: comments || null,
        p_customer_name: customerName || null,
        p_order_number: orderNumber || null,
      });
      if (error) throw error;
      showToast('Thank you for your feedback!', 'success');
      setComments('');
      onClose();
    } catch (err) {
      showToast(err?.message || 'Could not submit feedback.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Share Feedback">
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#FFFFFF',
          borderRadius: 22,
          padding: 24,
          width: '100%',
          maxWidth: 440,
          margin: 'auto',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.25rem', color: 'var(--bg-cocoa)' }}>
            Share Your Experience
          </h3>
          <button type="button" onClick={onClose} aria-label="Close feedback modal">
            <X size={20} color="var(--text-secondary)" />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <StarPicker label="Food Quality" value={foodRating} onChange={setFoodRating} />
          <StarPicker label="Service" value={serviceRating} onChange={setServiceRating} />
          <StarPicker label="Overall Experience" value={overallRating} onChange={setOverallRating} />

          <input
            type="text"
            placeholder="Your name (optional)"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            maxLength={80}
            style={{
              padding: '10px 12px',
              borderRadius: 12,
              border: '1.5px solid var(--border-soft)',
              fontFamily: 'inherit',
            }}
          />
          <input
            type="text"
            placeholder="Order number (optional, e.g. CHI-261219-0001)"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            maxLength={40}
            style={{
              padding: '10px 12px',
              borderRadius: 12,
              border: '1.5px solid var(--border-soft)',
              fontFamily: 'inherit',
            }}
          />
          <textarea
            rows={3}
            placeholder="Tell us what you loved or how we can improve..."
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            maxLength={1000}
            style={{
              padding: '10px 12px',
              borderRadius: 12,
              border: '1.5px solid var(--border-soft)',
              fontFamily: 'inherit',
              resize: 'vertical',
            }}
          />

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary"
            style={{ justifyContent: 'center', marginTop: 4 }}
          >
            <Send size={16} />
            <span>{submitting ? 'Submitting...' : 'Submit Feedback'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
