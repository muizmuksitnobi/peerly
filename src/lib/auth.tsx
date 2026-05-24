'use client';

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from './supabase';

interface AuthUser {
  id: string;
  email: string;
  name: string;
  initials: string;
  bio: string;
}

interface AuthContextType {
  user: AuthUser | null;
  supabaseUser: User | null;
  loading: boolean;
  mounted: boolean;
  signUp: (email: string, password: string, name: string) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  supabaseUser: null,
  loading: true,
  mounted: false,
  signUp: async () => ({ error: null }),
  signIn: async () => ({ error: null }),
  signOut: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

function getInitials(name: string): string {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

function buildAuthUser(sbUser: User, profileData?: { name?: string; bio?: string } | null): AuthUser {
  const name = profileData?.name || sbUser.email?.split('@')[0] || 'User';
  return {
    id: sbUser.id,
    email: sbUser.email || '',
    name,
    initials: getInitials(name),
    bio: profileData?.bio || '',
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<User | null>(null);
  // Always start with loading=true so server and client render the same thing
  const [loading, setLoading] = useState(true);
  // Track whether the component has mounted on the client
  const [mounted, setMounted] = useState(false);

  const fetchProfile = useCallback(async (sbUser: User) => {
    try {
      if (isSupabaseConfigured) {
        const { data } = await supabase
          .from('profiles')
          .select('name, bio')
          .eq('id', sbUser.id)
          .single();
        setUser(buildAuthUser(sbUser, data));
      } else {
        setUser(buildAuthUser(sbUser));
      }
    } catch {
      setUser(buildAuthUser(sbUser));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    // Mark as mounted — this effect only runs on the client
    setMounted(true);

    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setSupabaseUser(session.user);
        fetchProfile(session.user);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        setSupabaseUser(session.user);
        await fetchProfile(session.user);
      } else {
        setSupabaseUser(null);
        setUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchProfile]);

  const signUp = useCallback(async (email: string, password: string, name: string): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured) {
      const localUser: AuthUser = {
        id: `local-${Date.now()}`,
        email,
        name,
        initials: getInitials(name),
        bio: '',
      };
      setUser(localUser);
      setLoading(false);
      return { error: null };
    }

    const { error } = await supabase.auth.signUp({ email, password });
    if (error) return { error: error.message };

    // Create profile
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      await supabase.from('profiles').upsert({
        id: session.user.id,
        name,
        email,
        bio: '',
      });
    }

    return { error: null };
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured) {
      const localUser: AuthUser = {
        id: `local-${Date.now()}`,
        email,
        name: email.split('@')[0],
        initials: getInitials(email.split('@')[0]),
        bio: '',
      };
      setUser(localUser);
      setLoading(false);
      return { error: null };
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    return { error: null };
  }, []);

  const signOut = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setUser(null);
      return;
    }
    await supabase.auth.signOut();
  }, []);

  return (
    <AuthContext.Provider value={{ user, supabaseUser, loading, mounted, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
