import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  Gift,
  Share2,
  MessageCircle,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  Wallet,
  ShieldCheck,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { formatINR, formatISTDate } from '../lib/format';
import { useToast } from '../context/ToastContext';

const TOKEN_KEY = 'chillin_member_token';

export default function RewardsPage() {
  const { showToast } = useToast();
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [member, setMember] = useState(null);
  const [qrUrl, setQrUrl] = useState('');
  const [loading, setLoading] = useState(Boolean(token));
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');

  // Optional enrollment form
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [orderConsent, setOrderConsent] = useState(true);
  const [marketingConsent, setMarketingConsent] = useState(false);

  const loadMember = useCallback(async (tok) => {
    if (!tok || !isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data, error: err } = await supabase.rpc('get_membership_by_token', {
        p_ownership_token: tok,
      });
      if (err) throw err;
      if (!data) {
        setMember(null);
        setError('Membership card not found on this device. Join optionally below.');
        return;
      }
      setMember(data);
      const url = await QRCode.toDataURL(`chillin-member:${data.member_code}`, {
        width: 220,
        margin: 2,
      });
      setQrUrl(url);
    } catch (err) {
      setError(err?.message || 'Rewards are not set up on the database yet.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) loadMember(token);
  }, [token, loadMember]);

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      showToast('Please enter your name.', 'warning');
      return;
    }
    setJoining(true);
    setError('');
    try {
      const { data, error: err } = await supabase.rpc('create_guest_membership', {
        p_full_name: fullName.trim(),
        p_phone: phone.trim() || null,
        p_order_updates_consent: orderConsent,
        p_marketing_consent: marketingConsent,
      });
      if (err) throw err;
      if (data?.ownership_token) {
        try {
          localStorage.setItem(TOKEN_KEY, data.ownership_token);
        } catch {
          // ignore storage limits
        }
        setToken(data.ownership_token);
        await loadMember(data.ownership_token);
        showToast('Your Chill-In Rewards card is ready!', 'success');
      }
    } catch (err) {
      setError(err?.message || 'Could not create loyalty card right now.');
    } finally {
      setJoining(false);
    }
  };

  const referralShareUrl = member?.referral_code
    ? `${window.location.origin}/?ref=${encodeURIComponent(member.referral_code)}`
    : '';

  const shareReferral = async () => {
    if (!referralShareUrl) return;
    const text = `Craving fresh Ice Cream Rolls, Waffles & Cookies? Try Chill-In Tenali using my referral code ${member.referral_code}: ${referralShareUrl}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Chill-In Refer & Earn', text, url: referralShareUrl });
        return;
      } catch {
        // user cancelled share
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-cream)', padding: '22px 16px 80px' }}>
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, textDecoration: 'none', color: 'var(--bg-cocoa)', fontWeight: 700, fontSize: '0.9rem' }}>
            <ArrowLeft size={16} /> Back to Menu
          </Link>
          {token && (
            <button type="button" onClick={() => loadMember(token)} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.82rem', fontWeight: 600, color: 'var(--accent-berry)' }}>
              <RefreshCw size={14} /> Refresh
            </button>
          )}
        </div>

        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <img src="/images/logo.jpg" alt="Chill-In" style={{ width: 56, height: 56, borderRadius: 14, margin: '0 auto 8px', border: '1.5px solid var(--border-soft)' }} />
          <h1 style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.55rem', color: 'var(--bg-cocoa)' }}>
            Chill-In Rewards
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Optional digital stamp card &amp; Refer &amp; Earn — no login required
          </p>
        </div>

        {error && (
          <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#991B1B', padding: '10px 14px', borderRadius: 12, fontSize: '0.84rem', marginBottom: 14 }}>
            {error}
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-secondary)' }}>Loading your rewards card…</div>
        ) : member ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Digital Loyalty Stamp Card */}
            <div
              style={{
                background: 'linear-gradient(135deg, #241917 0%, #3E2622 65%, #E63965 140%)',
                color: '#FFF6ED',
                borderRadius: 22,
                padding: 20,
                boxShadow: '0 16px 36px rgba(36, 25, 23, 0.24)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
                <div>
                  <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.75 }}>
                    {member.program_active ? 'Active Member' : 'Preview — Program Pending Owner Activation'}
                  </span>
                  <h2 style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.3rem', marginTop: 2 }}>
                    {member.full_name}
                  </h2>
                  <div style={{ fontSize: '0.8rem', opacity: 0.85, fontFamily: 'monospace' }}>
                    ID: {member.member_code}
                  </div>
                </div>
                {qrUrl && (
                  <img src={qrUrl} alt="Membership QR" style={{ width: 72, height: 72, borderRadius: 10, background: '#fff', padding: 4 }} />
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(member.stamps_required || 5, 6)}, 1fr)`, gap: 8, marginBottom: 14 }}>
                {Array.from({ length: member.stamps_required || 5 }).map((_, i) => {
                  const filled = i < (member.stamps_balance || 0);
                  return (
                    <div
                      key={i}
                      style={{
                        aspectRatio: '1',
                        borderRadius: '50%',
                        display: 'grid',
                        placeItems: 'center',
                        background: filled ? '#E63965' : 'rgba(255,255,255,0.12)',
                        border: filled ? '2px solid #FCE29C' : '2px dashed rgba(255,255,255,0.35)',
                      }}
                    >
                      {filled ? <Sparkles size={18} color="#FCE29C" /> : <span style={{ fontSize: '0.72rem', opacity: 0.6 }}>{i + 1}</span>}
                    </div>
                  );
                })}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', flexWrap: 'wrap', gap: 6 }}>
                <span>
                  <strong>{member.stamps_balance}</strong> / {member.stamps_required} stamps
                </span>
                <span>
                  {Math.max(0, (member.stamps_required || 5) - (member.stamps_balance || 0))} more qualifying visit(s)
                </span>
              </div>
              <div style={{ fontSize: '0.74rem', opacity: 0.78, marginTop: 6 }}>
                Reward: {member.reward_title} • Min qualifying order: {formatINR(member.min_order_paise || 20000)}
              </div>
            </div>

            {/* Wallet Pass Status (honestly gated) */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div style={{ background: '#fff', border: '1.5px solid var(--border-soft)', borderRadius: 14, padding: 12, fontSize: '0.78rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                <Wallet size={18} style={{ margin: '0 auto 4px' }} />
                <strong style={{ display: 'block', color: 'var(--bg-cocoa)' }}>Google Wallet</strong>
                <span>Pending issuer setup</span>
              </div>
              <div style={{ background: '#fff', border: '1.5px solid var(--border-soft)', borderRadius: 14, padding: 12, fontSize: '0.78rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                <Wallet size={18} style={{ margin: '0 auto 4px' }} />
                <strong style={{ display: 'block', color: 'var(--bg-cocoa)' }}>Apple Wallet</strong>
                <span>Pending certificate setup</span>
              </div>
            </div>

            {/* Refer & Earn */}
            {member.referral_code && (
              <div style={{ background: '#fff', border: '1.5px solid var(--border-soft)', borderRadius: 18, padding: 18 }}>
                <h3 style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.08rem', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Gift size={18} color="var(--accent-berry)" /> Chill-In Refer &amp; Earn
                </h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
                  Share your unique code with friends! Successful referrals: <strong>{member.successful_referrals || 0}</strong>
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-blush)', padding: '10px 14px', borderRadius: 12, marginBottom: 12 }}>
                  <code style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--accent-berry)' }}>{member.referral_code}</code>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(member.referral_code);
                      showToast('Referral code copied!', 'success');
                    }}
                    style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--bg-cocoa)' }}
                  >
                    Copy
                  </button>
                </div>
                <button
                  type="button"
                  onClick={shareReferral}
                  className="btn-primary"
                  style={{ width: '100%', justifyContent: 'center', background: '#25D366', boxShadow: '0 8px 20px rgba(37,211,102,0.28)' }}
                >
                  {navigator.share ? <Share2 size={16} /> : <MessageCircle size={16} />}
                  <span>Share Referral Link</span>
                </button>
              </div>
            )}

            {/* Available Rewards */}
            <div style={{ background: '#fff', border: '1.5px solid var(--border-soft)', borderRadius: 18, padding: 18 }}>
              <h3 style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.05rem', marginBottom: 10 }}>My Rewards</h3>
              {(member.rewards || []).length === 0 ? (
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>No unlocked rewards yet. Earn stamps on qualifying paid orders!</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {member.rewards.map((r) => (
                    <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 10, borderRadius: 12, background: r.status === 'available' ? '#ECFDF5' : 'var(--bg-cream)', border: '1px solid var(--border-soft)' }}>
                      <div>
                        <strong style={{ fontSize: '0.88rem' }}>{r.title}</strong>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                          Code: <code>{r.reward_code}</code> • Exp: {formatISTDate(r.expires_at)}
                        </div>
                      </div>
                      <span style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: r.status === 'available' ? '#059669' : '#6B7280' }}>
                        {r.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Stamp Transaction History */}
            <div style={{ background: '#fff', border: '1.5px solid var(--border-soft)', borderRadius: 18, padding: 18 }}>
              <h3 style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.05rem', marginBottom: 10 }}>Stamp History</h3>
              {(member.transactions || []).length === 0 ? (
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>No stamp transactions yet.</p>
              ) : (
                member.transactions.map((tx) => (
                  <div key={tx.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border-soft)', fontSize: '0.82rem' }}>
                    <span>{tx.reason || tx.tx_type}</span>
                    <strong style={{ color: tx.stamps_delta >= 0 ? '#059669' : '#DC2626' }}>
                      {tx.stamps_delta > 0 ? `+${tx.stamps_delta}` : tx.stamps_delta}
                    </strong>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleJoin} style={{ background: '#fff', border: '1.5px solid var(--border-soft)', borderRadius: 20, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.15rem' }}>Get Your Free Digital Stamp Card</h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              No password or OTP required. Your private membership card stays secured by an unguessable token on this device.
            </p>
            <input
              className="search-input"
              style={{ paddingLeft: 14, borderRadius: 12 }}
              placeholder="Your Name *"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <input
              className="search-input"
              style={{ paddingLeft: 14, borderRadius: 12 }}
              placeholder="WhatsApp Number (optional)"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={orderConsent} onChange={(e) => setOrderConsent(e.target.checked)} style={{ marginTop: 3 }} />
              <span>Receive order status updates for my orders.</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={marketingConsent} onChange={(e) => setMarketingConsent(e.target.checked)} style={{ marginTop: 3 }} />
              <span>Receive optional Chill-In offers, new launches &amp; reward reminders.</span>
            </label>
            <button type="submit" disabled={joining} className="btn-primary" style={{ justifyContent: 'center', marginTop: 4 }}>
              <CheckCircle2 size={16} />
              <span>{joining ? 'Creating Card...' : 'Create Digital Rewards Card'}</span>
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.74rem', color: 'var(--text-muted)', justifyContent: 'center' }}>
              <ShieldCheck size={14} /> Ordering works without joining Rewards.
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
