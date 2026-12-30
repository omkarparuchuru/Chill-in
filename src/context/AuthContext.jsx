import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const AuthContext = createContext(null);

function getDefaultRoute(roleKey) {
  if (roleKey === 'kitchen') return '/admin/kitchen';
  if (roleKey === 'cashier') return '/admin/pos';
  return '/admin';
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [rolePermissions, setRolePermissions] = useState({});
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const loadStaffProfile = useCallback(async (userId) => {
    if (!supabase || !userId) {
      setProfile(null);
      setRolePermissions({});
      return null;
    }

    const { data, error } = await supabase
      .from('profiles')
      .select(
        'id, full_name, email, phone, role_key, custom_permissions, is_active, last_login_at, staff_roles(display_name, permissions)'
      )
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      setAuthError(error.message);
      setProfile(null);
      setRolePermissions({});
      return null;
    }

    if (!data || !data.is_active) {
      setAuthError(
        data && !data.is_active
          ? 'Your staff account is deactivated. Contact the owner.'
          : 'This account is not registered as authorized Chill-In staff.'
      );
      setProfile(null);
      setRolePermissions({});
      return null;
    }

    const basePerms = data.staff_roles?.permissions || {};
    const mergedPerms = { ...basePerms, ...(data.custom_permissions || {}) };
    const enrichedProfile = {
      ...data,
      role_display_name: data.staff_roles?.display_name || data.role_key,
    };
    setProfile(enrichedProfile);
    setRolePermissions(mergedPerms);
    setAuthError('');
    return enrichedProfile;
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    let loadedUserId = null;

    supabase.auth.getSession().then(async ({ data: { session: initialSession } }) => {
      if (!isMounted) return;
      setSession(initialSession);
      if (initialSession?.user?.id) {
        loadedUserId = initialSession.user.id;
        await loadStaffProfile(initialSession.user.id);
      }
      if (isMounted) setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      if (!isMounted) return;
      setSession(nextSession);

      if (event === 'SIGNED_OUT' || !nextSession?.user?.id) {
        loadedUserId = null;
        setProfile(null);
        setRolePermissions({});
        setLoading(false);
        return;
      }

      if (event === 'TOKEN_REFRESHED' && loadedUserId === nextSession.user.id) {
        return;
      }

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        if (loadedUserId !== nextSession.user.id || event === 'USER_UPDATED') {
          loadedUserId = nextSession.user.id;
          await loadStaffProfile(nextSession.user.id);
        }
        if (event === 'SIGNED_IN') {
          try {
            const { error: touchErr } = await supabase.rpc('touch_last_login');
            if (touchErr) console.error('touch_last_login RPC error:', touchErr.message);
          } catch (touchEx) {
            console.error('touch_last_login failed:', touchEx);
          }
        }
      }
      setLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [loadStaffProfile]);

  const signIn = async (email, password) => {
    if (!supabase) {
      throw new Error(
        'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.'
      );
    }
    setAuthError('');
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;

    const loaded = await loadStaffProfile(data.user.id);
    if (!loaded) {
      await supabase.auth.signOut();
      throw new Error('Unauthorized: this account is not an active Chill-In staff member.');
    }
    try {
      const { error: touchErr } = await supabase.rpc('touch_last_login');
      if (touchErr) console.error('touch_last_login RPC error:', touchErr.message);
    } catch (touchEx) {
      console.error('touch_last_login failed:', touchEx);
    }
    return loaded;
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setProfile(null);
    setRolePermissions({});
    setAuthError('');
  };

  const resetPassword = async (email) => {
    if (!supabase) {
      throw new Error('Supabase is not configured.');
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/admin/login`,
    });
    if (error) throw error;
  };

  const hasPermission = useCallback(
    (permKey) => {
      if (!profile) return false;
      if (profile.role_key === 'owner') return true;
      return Boolean(rolePermissions[permKey]);
    },
    [profile, rolePermissions]
  );

  const hasRole = useCallback(
    (allowedRoles) => {
      if (!profile) return false;
      if (!allowedRoles || allowedRoles.length === 0) return true;
      return allowedRoles.includes(profile.role_key);
    },
    [profile]
  );

  const role = profile?.role_key || null;
  const defaultRouteForRole = useMemo(() => getDefaultRoute(role), [role]);

  return (
    <AuthContext.Provider
      value={{
        isSupabaseConfigured,
        isConfigured: isSupabaseConfigured,
        session,
        profile,
        role,
        roleKey: role,
        roleName: profile?.role_display_name || '',
        defaultRouteForRole,
        rolePermissions,
        loading,
        authError,
        signIn,
        signOut,
        resetPassword,
        sendPasswordReset: resetPassword,
        hasPermission,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
