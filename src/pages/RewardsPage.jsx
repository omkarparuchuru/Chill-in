import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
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
  Copy,
  Ticket,
  Clock,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { formatINR, formatISTDate } from '../lib/format';
import { useToast } from '../context/ToastContext';

const TOKEN_KEY = 'chillin_member_token';

export default function RewardsPage() {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab =
    tabParam === 'refer' || tabParam === 'coupons' ? tabParam : 'card';
  const setTab = (t) => setSearchParams(t === 'card' ? {} : { tab: t }, { replace: true });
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
    const cleanName = fullName.trim();
    const digitsOnly = phone.replace(/\D/g, '');
    const validPhone =
      digitsOnly.length === 10 || (digitsOnly.length === 12 && digitsOnly.startsWith('91'));
    if (cleanName.length < 2) {
      showToast('Please enter your full name.', 'warning');
      return;
    }
    if (!validPhone) {
      showToast('Please enter a valid 10-digit WhatsApp number.', 'warning');
      return;
    }
    if (!orderConsent) {
      showToast('Please accept order status updates to continue.', 'warning');
      return;
    }
    if (!marketingConsent) {
      showToast('Please accept Chill-In offers & reward reminders to continue.', 'warning');
      return;
    }
    setJoining(true);
    setError('');
    try {
      const { data, error: err } = await supabase.rpc('create_guest_membership', {
        p_full_name: cleanName,
        p_phone: phone.trim(),
        p_order_updates_consent: true,
        p_marketing_consent: true,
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
            {/* Clean Tab Bar */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: 6,
                background: '#fff',
                padding: 5,
                borderRadius: 14,
                border: '1.5px solid var(--border-soft)',
              }}
            >
              {[
                { id: 'card', label: 'Stamp Card', icon: Sparkles },
                { id: 'refer', label: 'Refer & Earn', icon: Gift },
                { id: 'coupons', label: 'My Rewards', icon: Ticket },
              ].map((t) => {
                const Icon = t.icon;
                const on = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 5,
                      padding: '9px 6px',
                      borderRadius: 10,
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      background: on ? 'var(--accent-berry)' : 'transparent',
                      color: on ? '#fff' : 'var(--bg-cocoa)',
                      transition: 'background 0.15s, color 0.15s',
                    }}
                  >
                    <Icon size={14} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {activeTab === 'card' && (
              <>
                {/* Digital Loyalty Stamp Card */}
                <div
                  style={{
                    background: 'linear-gradient(135deg, #1F1412 0%, #3E221D 65%, #8B1E3F 140%)',
                    color: '#FFF6ED',
                    borderRadius: 22,
                    padding: 22,
                    boxShadow: '0 16px 36px rgba(36, 25, 23, 0.24)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
                    <div>
                      <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 999, background: member.program_active ? 'rgba(16,185,129,0.22)' : 'rgba(255,255,255,0.14)', fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.07em', fontWeight: 700 }}>
                        {member.program_active ? 'Active Member' : 'Preview — Pending Activation'}
                      </span>
                      <h2 style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.35rem', marginTop: 6 }}>
                        {member.full_name}
                      </h2>
                      <div style={{ fontSize: '0.78rem', opacity: 0.85, fontFamily: 'monospace' }}>
                        ID: {member.member_code}
                      </div>
                    </div>
                    {qrUrl && (
                      <img src={qrUrl} alt="Membership QR" style={{ width: 74, height: 74, borderRadius: 12, background: '#fff', padding: 4 }} />
                    )}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(member.stamps_required || 5, 6)}, 1fr)`, gap: 10, marginBottom: 16 }}>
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
                            background: filled ? '#8B1E3F' : 'rgba(255,255,255,0.12)',
                            border: filled ? '2px solid #FCE29C' : '2px dashed rgba(255,255,255,0.35)',
                          }}
                        >
                          {filled ? <Sparkles size={18} color="#FCE29C" /> : <span style={{ fontSize: '0.74rem', opacity: 0.65 }}>{i + 1}</span>}
                        </div>
                      );
                    })}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', flexWrap: 'wrap', gap: 6 }}>
                    <span>
                      <strong>{member.stamps_balance}</strong> / {member.stamps_required} stamps
                    </span>
                    <span>
                      {Math.max(0, (member.stamps_required || 5) - (member.stamps_balance || 0))} more visit(s) to unlock
                    </span>
                  </div>
                  <div style={{ fontSize: '0.74rem', opacity: 0.78, marginTop: 6 }}>
                    Reward: {member.reward_title || 'Free Sizzling Brownie'} • Min order: {formatINR(member.min_order_paise || 50000)}
                  </div>
                </div>

                {/* Compact Wallet Status Row */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div style={{ background: '#fff', border: '1.5px solid var(--border-soft)', borderRadius: 14, padding: 12, fontSize: '0.76rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <Wallet size={17} style={{ margin: '0 auto 4px' }} />
                    <strong style={{ display: 'block', color: 'var(--bg-cocoa)' }}>Google Wallet</strong>
                    <span>Setup pending</span>
                  </div>
                  <div style={{ background: '#fff', border: '1.5px solid var(--border-soft)', borderRadius: 14, padding: 12, fontSize: '0.76rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <Wallet size={17} style={{ margin: '0 auto 4px' }} />
                    <strong style={{ display: 'block', color: 'var(--bg-cocoa)' }}>Apple Wallet</strong>
                    <span>Setup pending</span>
                  </div>
                </div>

                {/* Stamp History */}
                <div style={{ background: '#fff', border: '1.5px solid var(--border-soft)', borderRadius: 18, padding: 18 }}>
                  <h3 style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.02rem', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Clock size={16} color="var(--accent-berry)" /> Recent Stamp Activity
                  </h3>
                  {(member.transactions || []).length === 0 ? (
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', margin: 0 }}>
                      No stamp transactions yet. Show your Member ID or QR at checkout on qualifying orders!
                    </p>
                  ) : (
                    member.transactions.map((tx) => (
                      <div key={tx.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-soft)', fontSize: '0.82rem' }}>
                        <span>{tx.reason || tx.tx_type}</span>
                        <strong style={{ color: tx.stamps_delta >= 0 ? '#059669' : '#DC2626' }}>
                          {tx.stamps_delta > 0 ? `+${tx.stamps_delta}` : tx.stamps_delta}
                        </strong>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}

            {activeTab === 'refer' && (
              <div style={{ background: '#fff', border: '1.5px solid var(--border-soft)', borderRadius: 20, padding: 20 }}>
                <h3 style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.15rem', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Gift size={19} color="var(--accent-berry)" /> Chill-In Refer &amp; Earn
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
                  Share your code or referral link with friends. Successful referrals: <strong>{member.successful_referrals || 0}</strong>
                </p>
                {member.referral_code ? (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-blush)', padding: '12px 16px', borderRadius: 14, marginBottom: 12, border: '1px dashed var(--accent-berry)' }}>
                      <div>
                        <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>Your Referral Code</div>
                        <code style={{ fontWeight: 800, fontSize: '1.18rem', color: 'var(--accent-berry)', letterSpacing: '0.04em' }}>
                          {member.referral_code}
                        </code>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(member.referral_code);
                          showToast('Referral code copied!', 'success');
                        }}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '7px 12px', borderRadius: 10, background: '#fff', border: '1px solid var(--border-soft)', fontSize: '0.8rem', fontWeight: 700, color: 'var(--bg-cocoa)' }}
                      >
                        <Copy size={14} /> Copy
                      </button>
                    </div>
                    <div style={{ display: 'grid', gap: 8 }}>
                      <button
                        type="button"
                        onClick={shareReferral}
                        className="btn-primary"
                        style={{ width: '100%', justifyContent: 'center', background: '#25D366', boxShadow: '0 8px 20px rgba(37,211,102,0.25)' }}
                      >
                        {navigator.share ? <Share2 size={16} /> : <MessageCircle size={16} />}
                        <span>Share via WhatsApp</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(referralShareUrl);
                          showToast('Referral link copied!', 'success');
                        }}
                        style={{ width: '100%', padding: '10px 14px', borderRadius: 999, border: '1.5px solid var(--border-soft)', background: '#fff', fontWeight: 700, fontSize: '0.85rem', color: 'var(--bg-cocoa)' }}
                      >
                        Copy Full Referral Link
                      </button>
                    </div>
                  </>
                ) : (
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    Your referral code will appear here once generated.
                  </p>
                )}
              </div>
            )}

            {activeTab === 'coupons' && (
              <div style={{ background: '#fff', border: '1.5px solid var(--border-soft)', borderRadius: 20, padding: 20 }}>
                <h3 style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.12rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Ticket size={19} color="var(--accent-berry)" /> My Rewards &amp; Coupons
                </h3>
                {(member.rewards || []).length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '20px 8px', color: 'var(--text-secondary)', fontSize: '0.86rem' }}>
                    <Ticket size={30} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
                    <p style={{ margin: 0 }}>No unlocked rewards yet. Collect stamps on qualifying paid orders to unlock rewards!</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {member.rewards.map((r) => (
                      <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 14, background: r.status === 'available' ? '#ECFDF5' : 'var(--bg-cream)', border: '1px solid var(--border-soft)' }}>
                        <div>
                          <strong style={{ fontSize: '0.9rem' }}>{r.title}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            Code: <code>{r.reward_code}</code> • Exp: {formatISTDate(r.expires_at)}
                          </div>
                        </div>
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', padding: '3px 8px', borderRadius: 999, background: r.status === 'available' ? '#D1FAE5' : '#E5E7EB', color: r.status === 'available' ? '#065F46' : '#4B5563' }}>
                          {r.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleJoin} style={{ background: '#fff', border: '1.5px solid var(--border-soft)', borderRadius: 22, padding: 24, display: 'flex', flexDirection: 'column', gap: 14, boxShadow: 'var(--shadow-sm)' }}>
            <div>
              <h2 style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.2rem', color: 'var(--bg-cocoa)', marginBottom: 4 }}>
                Create Your Digital Stamp Card
              </h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', margin: 0 }}>
                All fields below are required to activate your card and referral code.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <label htmlFor="rw-name" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--bg-cocoa)' }}>
                Full Name *
              </label>
              <input
                id="rw-name"
                className="search-input"
                style={{ paddingLeft: 14, borderRadius: 12 }}
                placeholder="Enter your full name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <label htmlFor="rw-phone" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--bg-cocoa)' }}>
                WhatsApp Number *
              </label>
              <input
                id="rw-phone"
                className="search-input"
                style={{ paddingLeft: 14, borderRadius: 12 }}
                placeholder="10-digit WhatsApp number"
                type="tel"
                inputMode="tel"
                maxLength={13}
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div style={{ background: 'var(--bg-cream)', border: '1px solid var(--border-soft)', borderRadius: 14, padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: 9, fontSize: '0.82rem', color: 'var(--bg-cocoa)', cursor: 'pointer' }}>
                <input type="checkbox" required checked={orderConsent} onChange={(e) => setOrderConsent(e.target.checked)} style={{ marginTop: 3, accentColor: 'var(--accent-berry)' }} />
                <span>Receive order status updates for my orders. <strong>*</strong></span>
              </label>
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: 9, fontSize: '0.82rem', color: 'var(--bg-cocoa)', cursor: 'pointer' }}>
                <input type="checkbox" required checked={marketingConsent} onChange={(e) => setMarketingConsent(e.target.checked)} style={{ marginTop: 3, accentColor: 'var(--accent-berry)' }} />
                <span>Receive Chill-In offers, new launches &amp; reward reminders. <strong>*</strong></span>
              </label>
            </div>

            <button type="submit" disabled={joining} className="btn-primary" style={{ justifyContent: 'center', marginTop: 2, padding: '12px 18px' }}>
              <CheckCircle2 size={16} />
              <span>{joining ? 'Creating Card...' : 'Create Digital Rewards Card'}</span>
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: 'var(--text-muted)', justifyContent: 'center' }}>
              <ShieldCheck size={14} /> Ordering from the menu works without joining Rewards.
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
