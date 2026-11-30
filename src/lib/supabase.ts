import { createClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
const forceDemo = import.meta.env.VITE_DEMO_MODE === 'true';

const isPlaceholderValue = (val: string) => {
  if (!val) return true;
  const lower = val.toLowerCase();
  return (
    lower.includes('placeholder') ||
    lower.includes('your-project') ||
    lower.includes('your-supabase') ||
    lower.includes('yourkeyid')
  );
};

export const isSupabaseConfigured = () => {
  if (forceDemo) return false;
  return (
    rawUrl.startsWith('https://') &&
    !isPlaceholderValue(rawUrl) &&
    !isPlaceholderValue(rawKey)
  );
};

const supabaseUrl = isSupabaseConfigured() ? rawUrl : 'https://placeholder.supabase.co';
const supabaseAnonKey = isSupabaseConfigured() ? rawKey : 'placeholder-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: isSupabaseConfigured(),
    persistSession: isSupabaseConfigured(),
    detectSessionInUrl: isSupabaseConfigured(),
  },
});
