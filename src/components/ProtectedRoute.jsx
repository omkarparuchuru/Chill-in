import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ permission, children }) {
  const { loading, profile, hasPermission, isSupabaseConfigured, defaultRouteForRole } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="adm-login-page">
        <div className="adm-login-card" style={{ textAlign: 'center' }}>
          <p style={{ fontWeight: 600, color: '#241917' }}>Verifying staff session...</p>
        </div>
      </div>
    );
  }

  if (!isSupabaseConfigured || !profile) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (permission && !hasPermission(permission)) {
    return (
      <div className="adm-card" style={{ maxWidth: 520, margin: '48px auto', textAlign: 'center' }}>
        <ShieldAlert size={40} color="#EF4444" style={{ margin: '0 auto 12px' }} />
        <h2 style={{ fontFamily: 'Fredoka, sans-serif', marginBottom: 8 }}>Access Restricted</h2>
        <p style={{ color: 'var(--adm-text-2)', marginBottom: 16 }}>
          Your role (<strong>{profile.role_display_name || profile.role_key}</strong>) does not have permission to access this module.
        </p>
        <Link to={defaultRouteForRole} className="adm-btn adm-btn-primary" style={{ textDecoration: 'none' }}>
          Go to Permitted Workspace
        </Link>
      </div>
    );
  }

  return children;
}
