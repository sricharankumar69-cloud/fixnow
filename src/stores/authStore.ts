import { create } from 'zustand';
import toast from 'react-hot-toast';
import { supabase, isDemo, isSupabaseConfigured } from '@/lib/supabase';
import type { Profile, UserRole } from '@/types/database';

export const DEMO_PROFILES: Record<UserRole, Profile> = {
  customer: {
    id: 'demo-customer-uuid-1',
    email: 'alex.customer@fixnow.in',
    full_name: 'Alex Johnson',
    phone: '+91 98765 43210',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    role: 'customer',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  technician: {
    id: 'demo-tech-uuid-1',
    email: 'rajesh.tech@fixnow.in',
    full_name: 'Rajesh Kumar',
    phone: '+91 98123 45678',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    role: 'technician',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  admin: {
    id: 'demo-admin-uuid-1',
    email: 'admin@fixnow.in',
    full_name: 'FixNow Operations Lead',
    phone: '+91 99000 11223',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    role: 'admin',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
};

interface AuthState {
  user: Profile | null;
  isLoading: boolean;
  recovering: boolean;
  isAuthenticated: boolean;
  initialize: () => () => void;
  signUp: (email: string, password: string, fullName: string, role: UserRole, phone?: string, application?: { bio: string; experience_years: number; service_radius_km: number }) => Promise<{ error: string | null; needsConfirmation?: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null; role?: UserRole; needsConfirmation?: boolean }>;
  loginAsDemo: (role: UserRole) => void;
  signOut: () => Promise<boolean>;
  updateProfile: (updates: Pick<Profile, 'full_name' | 'phone'>) => Promise<{ error: string | null }>;
}

const signedOut = { user: null, recovering: false, isAuthenticated: false, isLoading: false };
const unavailable = { error: 'Account services are unavailable. Please try again later.' };
const demoKey = 'fixnow_demo_user';
let sessionVersion = 0;

// Portal always resolves the signed-in user's actual role from their verified profile.
function confirmationOptions(role: 'customer' | 'technician') {
  return import.meta.env.MODE === 'staging' ? { emailRedirectTo: window.location.origin + '/' + role } : {};
}

function isRateLimited(error: { status?: number; code?: string }) {
  return error.status === 429 || error.code === 'over_email_send_rate_limit' || error.code === 'over_request_rate_limit';
}

export async function resendConfirmation(email: string, role: 'customer' | 'technician') {
  if (isDemo || !isSupabaseConfigured()) return unavailable;
  const { error } = await supabase.auth.resend({ type: 'signup', email: email.trim(), options: confirmationOptions(role) });
  if (!error) return { error: null };
  if (isRateLimited(error)) return { error: 'Email limit reached. Check your inbox or try again later.' };
  return { error: 'Unable to resend the confirmation email. Please try again later.' };
}

function validProfile(profile: Profile | null): profile is Profile {
  return !!profile && profile.is_active === true && typeof profile.id === 'string'
    && ['customer', 'technician', 'admin'].includes(profile.role);
}

async function verifiedProfile(id: string) {
  const { data, error } = await supabase.auth.getUser();
  if (error || data.user?.id !== id) return null;
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', id).single();
  return validProfile(profile) && profile.id === id ? profile : null;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  ...signedOut,
  isLoading: true,

  initialize: () => {
    if (isDemo) {
      try {
        const profile = JSON.parse(localStorage.getItem(demoKey) || 'null');
        if (validProfile(profile)) {
          set({ user: profile, isAuthenticated: true, isLoading: false });
          return () => {};
        }
      } catch {
        // Ignore unreadable demo state.
      }
    }
    localStorage.removeItem(demoKey);
    if (!isSupabaseConfigured()) {
      set(signedOut);
      return () => {};
    }

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const version = ++sessionVersion;
      if (!session) {
        set(signedOut);
        return;
      }
      const id = session.user.id;
      const recovering = event === 'PASSWORD_RECOVERY' || (get().user?.id === id && get().recovering);
      if (get().user?.id !== id) set({ ...signedOut, isLoading: true });
      // Finish the SDK callback before fetching the verified profile.
      setTimeout(async () => {
        if (sessionVersion !== version) return;
        const profile = await verifiedProfile(id).catch(() => null);
        if (sessionVersion === version) {
          set(profile ? { user: profile, recovering, isAuthenticated: true, isLoading: false } : signedOut);
        }
      }, 0);
    });
    return () => {
      sessionVersion++;
      data.subscription.unsubscribe();
    };
  },

  loginAsDemo: (role) => {
    if (!isDemo) return;
    const demoProfile = DEMO_PROFILES[role];
    localStorage.setItem(demoKey, JSON.stringify(demoProfile));
    set({ user: demoProfile, isAuthenticated: true });
  },

  signUp: async (email, password, fullName, role, phone, application) => {
    if (role !== 'customer' && role !== 'technician') return unavailable;
    if (!isDemo && !isSupabaseConfigured()) return unavailable;
    if (isDemo) {
      const newProfile: Profile = {
        id: `mock-user-${Date.now()}`,
        email,
        full_name: fullName,
        phone: phone || null,
        avatar_url: null,
        role,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      if (role === 'customer') {
        localStorage.setItem(demoKey, JSON.stringify(newProfile));
        set({ user: newProfile, isAuthenticated: true });
      }
      return { error: null };
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { ...application, full_name: fullName, role, phone },
        ...confirmationOptions(role),
      },
    });
    if (error && isRateLimited(error)) return { error: 'Too many requests. Check your inbox or try again later.' };
    if (error) return { error: 'Registration could not be completed. Check your details and try again.' };
    if (data.user) {
      return { error: null, needsConfirmation: !data.session };
    }
    return { error: 'Registration failed. Please try again.' };
  },

  signIn: async (email, password) => {
    if (!isDemo && !isSupabaseConfigured()) return unavailable;
    if (isDemo) {
      let role: UserRole = 'customer';
      if (email.includes('tech') || email.includes('technician')) role = 'technician';
      if (email.includes('admin')) role = 'admin';

      const demoProfile = {
        ...DEMO_PROFILES[role],
        email,
      };
      localStorage.setItem(demoKey, JSON.stringify(demoProfile));
      set({ user: demoProfile, isAuthenticated: true });
      return { error: null, role };
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error?.code === 'email_not_confirmed') return { error: null, needsConfirmation: true };
    if (error && isRateLimited(error)) return { error: 'Too many sign-in attempts. Please wait before trying again.' };
    if (error && (!error.status || error.status >= 500)) return { error: 'Unable to reach the sign-in service. Please try again later.' };
    if (error) return { error: 'Sign-in failed. Check your email and password or try again later.' };
    const version = ++sessionVersion;
    const profile = data.user ? await verifiedProfile(data.user.id).catch(() => null) : null;
    if (!profile || sessionVersion !== version) {
      if (sessionVersion === version) set(signedOut);
      return { error: 'Unable to verify this account. Please try again.' };
    }
    set({ user: profile, recovering: false, isAuthenticated: true, isLoading: false });
    return { error: null, role: profile.role };
  },

  signOut: async () => {
    sessionVersion++;
    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.auth.signOut({ scope: 'local' });
        if (error) {
          // Local SIGNED_OUT may already have fired before remote revocation failed.
          if (get().user) return false;
          toast.error('Signed out on this device. Server sign-out could not be confirmed.');
          return true;
        }
      } catch { return false; }
    }
    localStorage.removeItem(demoKey);
    set(signedOut);
    return true;
  },

  updateProfile: async ({ full_name, phone }) => {
    const user = get().user;
    if (!user || !full_name.trim()) return { error: 'Please enter a name while signed in.' };
    const updates = { full_name: full_name.trim(), phone: phone?.trim() || null };
    let updated = { ...user, ...updates, updated_at: new Date().toISOString() };
    if (isDemo) {
      localStorage.setItem(demoKey, JSON.stringify(updated));
    } else {
      if (!isSupabaseConfigured()) return unavailable;
      const { data, error } = await supabase.from('profiles').update(updates)
        .eq('id', user.id).select('*').single();
      if (error || !validProfile(data)) return unavailable;
      updated = data;
    }
    if (get().user?.id === user.id) set({ user: updated });
    return { error: null };
  },
}));
