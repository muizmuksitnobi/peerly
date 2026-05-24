import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = supabaseUrl.length > 0 && supabaseAnonKey.length > 0;

// Singleton pattern — lazy initialization to avoid issues during SSR/build
let _supabaseInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!_supabaseInstance && isSupabaseConfigured) {
    _supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
  }
  return _supabaseInstance as SupabaseClient;
}

// For backward compatibility — exported as a getter-like object
// Components import { supabase } from './supabase' and use supabase.from(...) etc.
// We use a Proxy so it lazily initializes on first property access
export const supabase = isSupabaseConfigured
  ? new Proxy({} as SupabaseClient, {
      get(_target, prop) {
        const client = getSupabaseClient();
        return (client as Record<string | symbol, unknown>)[prop];
      },
    })
  : (null as unknown as SupabaseClient);
