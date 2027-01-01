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
      // First try to remember/restore an existing card matching BOTH name & mobile number
      try {
        const { data: existing } = await supabase.rpc('find_membership_by_phone', {
          p_full_name: cleanName,
          p_phone: phone.trim(),
        });
        if (existing?.ownership_token) {
          try {
            localStorage.setItem(TOKEN_KEY, existing.ownership_token);
          } catch {
            // ignore storage limits
          }
          setToken(existing.ownership_token);
          await loadMember(existing.ownership_token);
          showToast('Welcome back! Your existing stamp card is restored.', 'success');
          return;
        }
      } catch {
        // Fallback smoothly if 0015 migration isn't run yet
      }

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
    <div className="rewards-royal-page rw-page">
      <div className="rw-orb rw-orb-1" aria-hidden="true" />
      <div className="rw-orb rw-orb-2" aria-hidden="true" />
      <div className="rw-orb rw-orb-3" aria-hidden="true" />

      <div className="rw-container">
        <div className="rw-topbar">
          <Link to="/" className="rw-back">
            <ArrowLeft size={16} /> Back to Menu
          </Link>
          {token && (
            <button type="button" onClick={() => loadMember(token)} className="rw-refresh">
              <RefreshCw size={14} /> Refresh
            </button>
          )}
        </div>

        <div className="rw-header">
          <div className="rw-logo-ring">
            <img src="/images/logo.jpg" alt="Chill-In" className="rw-logo" />
          </div>
          <h1 className="rw-title">Chill-In Rewards</h1>
          <p className="rw-subtitle">
            Digital stamp card &amp; Refer &amp; Earn — no login required
          </p>
        </div>

        {error && (
          <div className="rw-error">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rw-sk-wrap" aria-label="Loading rewards card">
            <div className="rw-sk-card sk-shimmer-dark" />
            <div className="rw-sk-row">
              <div className="rw-sk-mini sk-shimmer-dark" />
              <div className="rw-sk-mini sk-shimmer-dark" />
            </div>
            <div className="rw-sk-panel sk-shimmer-dark" />
          </div>
        ) : member ? (
          <div className="rw-stack">
            {/* Clean Tab Bar */}
            <div className="rw-tabs" role="tablist">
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
                    role="tab"
                    aria-selected={on}
                    onClick={() => setTab(t.id)}
                    className={`rw-tab ${on ? 'active' : ''}`}
                  >
                    <Icon size={14} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {activeTab === 'card' && (
              <div className="rw-panel-anim">
                {/* Digital Loyalty Stamp Card (Midnight Blue & Champagne Gold with live foil shimmer!) */}
                <div className="rewards-stamp-card-hero rw-stamp-hero">
                  <div className="rw-foil-sweep" aria-hidden="true" />
                  <div className="rw-stamp-head">
                    <div>
                      <span className={`rw-status-badge ${member.program_active ? 'is-live' : ''}`}>
                        {member.program_active ? 'Active Member' : 'Preview — Pending Activation'}
                      </span>
                      <h2 className="rw-member-name">{member.full_name}</h2>
                      <div className="rw-member-id">
                        ID: {member.member_code}
                      </div>
                    </div>
                    {qrUrl && (
                      <div className="rw-qr-frame">
                        <img src={qrUrl} alt="Membership QR" />
                      </div>
                    )}
                  </div>

                  <div
                    className="rw-stamp-grid"
                    style={{ gridTemplateColumns: `repeat(${Math.min(member.stamps_required || 6, 6)}, 1fr)` }}
                  >
                    {Array.from({ length: member.stamps_required || 6 }).map((_, i) => {
                      const filled = i < (member.stamps_balance || 0);
                      return (
                        <div
                          key={i}
                          className={`rw-stamp-slot ${filled ? 'filled' : ''}`}
                          style={{ animationDelay: `${i * 75}ms` }}
                        >
                          {filled ? (
                            <Sparkles size={18} />
                          ) : (
                            <span>{i + 1}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="rw-stamp-meta">
                    <span>
                      <strong>{member.stamps_balance}</strong> / {member.stamps_required} stamps
                    </span>
                    <span>
                      {Math.max(0, (member.stamps_required || 6) - (member.stamps_balance || 0))} more visit(s) to unlock
                    </span>
                  </div>
                  <div className="rw-stamp-rule">
                    Reward: {member.reward_title || 'Free Sizzling Brownie'} &bull; Min order: {formatINR(member.min_order_paise || 50000)}
                  </div>
                </div>

                {/* Compact Wallet Status Row */}
                <div className="rw-wallet-grid">
                  <div className="rw-wallet-card">
                    <Wallet size={18} />
                    <strong>Google Wallet</strong>
                    <span>Setup pending</span>
                  </div>
                  <div className="rw-wallet-card">
                    <Wallet size={18} />
                    <strong>Apple Wallet</strong>
                    <span>Setup pending</span>
                  </div>
                </div>

                {/* Stamp History */}
                <div className="rw-card">
                  <h3 className="rw-card-title">
                    <Clock size={16} /> Recent Stamp Activity
                  </h3>
                  {(member.transactions || []).length === 0 ? (
                    <p className="rw-muted">
                      No stamp transactions yet. Show your Member ID or QR at checkout on qualifying orders!
                    </p>
                  ) : (
                    member.transactions.map((tx) => (
                      <div key={tx.id} className="rw-tx-row">
                        <span>{tx.reason || tx.tx_type}</span>
                        <strong className={tx.stamps_delta >= 0 ? 'pos' : 'neg'}>
                          {tx.stamps_delta > 0 ? `+${tx.stamps_delta}` : tx.stamps_delta}
                        </strong>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === 'refer' && (
              <div className="rw-card rw-panel-anim">
                <h3 className="rw-card-title">
                  <Gift size={19} /> Chill-In Refer &amp; Earn
                </h3>
                <p className="rw-muted" style={{ marginBottom: 14 }}>
                  Share your code or referral link with friends. Successful referrals: <strong style={{ color: '#FFFFFF' }}>{member.successful_referrals || 0}</strong>
                </p>
                {member.referral_code ? (
                  <>
                    <div className="rw-ref-box">
                      <div>
                        <div className="rw-ref-label">Your Referral Code</div>
                        <code className="rw-ref-code">{member.referral_code}</code>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(member.referral_code);
                          showToast('Referral code copied!', 'success');
                        }}
                        className="rw-copy-btn"
                      >
                        <Copy size={14} /> Copy
                      </button>
                    </div>
                    <div className="rw-btn-stack">
                      <button
                        type="button"
                        onClick={shareReferral}
                        className="rw-wa-btn"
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
                        className="rw-secondary-btn"
                      >
                        Copy Full Referral Link
                      </button>
                    </div>
                  </>
                ) : (
                  <p className="rw-muted">
                    Your referral code will appear here once generated.
                  </p>
                )}
              </div>
            )}

            {activeTab === 'coupons' && (
              <div className="rw-card rw-panel-anim">
                <h3 className="rw-card-title">
                  <Ticket size={19} /> My Rewards &amp; Coupons
                </h3>
                {(member.rewards || []).length === 0 ? (
                  <div className="rw-empty">
                    <Ticket size={32} />
                    <p>No unlocked rewards yet. Collect stamps on qualifying paid orders to unlock rewards!</p>
                  </div>
                ) : (
                  <div className="rw-stack-sm">
                    {member.rewards.map((r) => (
                      <div key={r.id} className={`rw-reward-row ${r.status === 'available' ? 'avail' : ''}`}>
                        <div>
                          <strong>{r.title}</strong>
                          <div className="rw-reward-meta">
                            Code: <code>{r.reward_code}</code> &bull; Exp: {formatISTDate(r.expires_at)}
                          </div>
                        </div>
                        <span className={`rw-reward-pill ${r.status === 'available' ? 'avail' : ''}`}>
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
          <form onSubmit={handleJoin} className="rw-card rw-form rw-panel-anim">
            <div>
              <h2 className="rw-card-title" style={{ fontSize: '1.22rem', marginBottom: 4 }}>
                Create Your Digital Stamp Card
              </h2>
              <p className="rw-muted">
                All fields below are required to activate your card and referral code.
              </p>
            </div>

            <div className="rw-field">
              <label htmlFor="rw-name">Full Name *</label>
              <input
                id="rw-name"
                className="rw-input"
                placeholder="Enter your full name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div className="rw-field">
              <label htmlFor="rw-phone">WhatsApp Number *</label>
              <input
                id="rw-phone"
                className="rw-input"
                placeholder="10-digit WhatsApp number"
                type="tel"
                inputMode="tel"
                maxLength={13}
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="rw-consent-box">
              <label className="rw-check">
                <input type="checkbox" required checked={orderConsent} onChange={(e) => setOrderConsent(e.target.checked)} />
                <span>Receive order status updates for my orders. <strong>*</strong></span>
              </label>
              <label className="rw-check">
                <input type="checkbox" required checked={marketingConsent} onChange={(e) => setMarketingConsent(e.target.checked)} />
                <span>Receive Chill-In offers, new launches &amp; reward reminders. <strong>*</strong></span>
              </label>
            </div>

            <button type="submit" disabled={joining} className="rw-primary-btn">
              <CheckCircle2 size={16} />
              <span>{joining ? 'Creating Card...' : 'Create Digital Rewards Card'}</span>
            </button>
            <div className="rw-safe-note">
              <ShieldCheck size={14} /> Ordering from the menu works without joining Rewards.
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
