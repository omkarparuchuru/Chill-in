import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Lock, Mail, Eye, EyeOff, AlertTriangle, CheckCircle2, ArrowLeft, LogIn, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAdminPwa } from '../../hooks/useAdminPwa';
import '../admin.css';

export default function AdminLogin() {
  const { signIn, resetPassword, profile, defaultRouteForRole, isSupabaseConfigured, authError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [mode, setMode] = useState('login'); // 'login' | 'reset'
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [failCount, setFailCount] = useState(0);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const { canPromptInstall, isStandalone, promptInstall } = useAdminPwa();

  useEffect(() => {
    if (profile) {
      const target = location.state?.from?.pathname || defaultRouteForRole;
      navigate(target, { replace: true });
    }
  }, [profile, defaultRouteForRole, location.state, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!isSupabaseConfigured) {
      setError('Supabase environment variables are not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.');
      return;
    }

    if (Date.now() < cooldownUntil) {
      const secs = Math.ceil((cooldownUntil - Date.now()) / 1000);
      setError(`Too many failed attempts. Please wait ${secs}s before retrying.`);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'reset') {
        await resetPassword(email);
        setInfo('Password reset link sent to your email if the account exists.');
      } else {
        await signIn(email, password);
        setFailCount(0);
      }
    } catch (err) {
      const nextFails = failCount + 1;
      setFailCount(nextFails);
      if (mode === 'login' && nextFails >= 5) {
        setCooldownUntil(Date.now() + 30000);
        setFailCount(0);
      }
      setError(err?.message || 'Sign-in failed. Please verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="adm-login-page">
      <div className="adm-login-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <img
            src="/images/logo.jpg"
            alt="Chill-In Tenali"
            className="adm-login-logo"
          />
          <div>
            <h1 style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.35rem', color: '#241917', lineHeight: 1.1 }}>
              Chill-In Tenali
            </h1>
            <p style={{ fontSize: '0.8rem', color: '#685550', fontWeight: 600 }}>
              Private Staff &amp; Management Portal
            </p>
          </div>
        </div>

        {!isSupabaseConfigured && (
          <div className="adm-alert warn">
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Supabase Not Connected</strong>
              <p style={{ marginTop: 2 }}>
                Create a Supabase project, run the migrations in <code>supabase/migrations/</code>, and configure <code>.env</code> with <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>. See <code>SETUP_GUIDE.md</code>.
              </p>
            </div>
          </div>
        )}

        {(error || authError) && (
          <div className="adm-alert danger adm-login-error-shake">
            <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error || authError}</span>
          </div>
        )}

        {info && (
          <div className="adm-alert info" style={{ color: '#065F46', background: '#ECFDF5', borderColor: '#A7F3D0' }}>
            <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{info}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="adm-field">
            <label className="adm-label" htmlFor="staff-email" style={{ color: '#241917' }}>
              Staff Email
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#937F79' }} />
              <input
                id="staff-email"
                type="email"
                required
                autoComplete="email"
                placeholder="owner@chillintenali.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="adm-input"
                style={{ width: '100%', paddingLeft: 38, background: '#FFFBF8', color: '#241917', borderColor: '#E5D8CF' }}
              />
            </div>
          </div>

          {mode === 'login' && (
            <div className="adm-field">
              <label className="adm-label" htmlFor="staff-password" style={{ color: '#241917' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#937F79' }} />
                <input
                  id="staff-password"
                  type={showPwd ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="adm-input"
                  style={{ width: '100%', paddingLeft: 38, paddingRight: 38, background: '#FFFBF8', color: '#241917', borderColor: '#E5D8CF' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: '#685550' }}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="adm-login-submit"
          >
            {submitting ? (
              <>
                <Loader2 size={17} className="adm-spin" />
                <span>{mode === 'reset' ? 'Sending Reset Link...' : 'Signing In...'}</span>
              </>
            ) : (
              <>
                <LogIn size={17} />
                <span>{mode === 'reset' ? 'Send Password Reset Link' : 'Login to Dashboard'}</span>
              </>
            )}
          </button>
        </form>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, fontSize: '0.82rem' }}>
          {mode === 'login' ? (
            <button
              type="button"
              onClick={() => { setMode('reset'); setError(''); setInfo(''); }}
              style={{ color: '#E63965', fontWeight: 600 }}
            >
              Forgot password?
            </button>
          ) : (
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); setInfo(''); }}
              style={{ color: '#685550', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}
            >
              <ArrowLeft size={14} />
              Back to sign in
            </button>
          )}
          <span style={{ color: '#937F79' }}>Authorised staff only</span>
        </div>

        {!isStandalone && canPromptInstall && (
          <button
            type="button"
            onClick={promptInstall}
            className="adm-btn"
            style={{ width: '100%', marginTop: 14, justifyContent: 'center', borderColor: '#E5D8CF', color: '#241917', background: '#FFFBF8' }}
          >
            Install Chill-In Admin App
          </button>
        )}
      </div>
    </div>
  );
}
