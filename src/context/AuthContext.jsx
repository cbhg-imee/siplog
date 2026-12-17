import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [pendingEmail, setPendingEmail] = useState(null);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (alive) { setSession(data.session); setAuthLoading(false); }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);

  const value = useMemo(() => ({
    session,
    user: session?.user ?? null,
    authLoading,
    pendingEmail,
    clearPending: () => setPendingEmail(null),
    async signUp({ email, password, username }) {
      const { data, error } = await supabase.auth.signUp({
        email, password,
        options: { data: { username }, emailRedirectTo: window.location.origin },
      });
      if (error) throw error;
      // Supabase hides duplicate emails by returning a user with no identities.
      if (data.user && data.user.identities?.length === 0) throw new Error('An account with this email already exists. Try logging in.');
      if (data.user && !data.session) setPendingEmail(email); // email confirmation is on
    },
    async signIn({ email, password }) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    },
    async signOut() { await supabase.auth.signOut(); },
  }), [session, authLoading, pendingEmail]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}