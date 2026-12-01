import { create } from 'zustand';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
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
  isAuthenticated: boolean;
  initialize: () => Promise<void>;
  signUp: (email: string, password: string, fullName: string, role: UserRole, phone?: string) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null; role?: UserRole }>;
  loginAsDemo: (role: UserRole) => void;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<{ error: string | null }>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: false,
  isAuthenticated: false,

  initialize: async () => {
    // Check saved demo user or Supabase session
    const savedDemo = localStorage.getItem('fixnow_demo_user');
    if (savedDemo) {
      try {
        const parsed = JSON.parse(savedDemo) as Profile;
        set({ user: parsed, isAuthenticated: true, isLoading: false });
        return;
      } catch {
        localStorage.removeItem('fixnow_demo_user');
      }
    }

    if (!isSupabaseConfigured()) {
      set({ isLoading: false });
      return;
    }

    try {
      set({ isLoading: true });
      const sessionPromise = supabase.auth.getSession();
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Supabase session check timed out')), 3000)
      );
      const { data: { session } } = await Promise.race([sessionPromise, timeoutPromise]);
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        if (profile) {
          set({ user: profile, isAuthenticated: true, isLoading: false });
          return;
        }
      }
      set({ isLoading: false });
    } catch {
      set({ isLoading: false });
    }

    supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT') {
        set({ user: null, isAuthenticated: false });
      } else if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        if (profile) {
          set({ user: profile, isAuthenticated: true });
        }
      }
    });
  },

  loginAsDemo: (role: UserRole) => {
    const demoProfile = DEMO_PROFILES[role];
    localStorage.setItem('fixnow_demo_user', JSON.stringify(demoProfile));
    set({ user: demoProfile, isAuthenticated: true });
  },

  signUp: async (email, password, fullName, role, phone) => {
    if (!isSupabaseConfigured()) {
      // In demo/offline mode, mock successful registration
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
        localStorage.setItem('fixnow_demo_user', JSON.stringify(newProfile));
        set({ user: newProfile, isAuthenticated: true });
      }
      return { error: null };
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, role, phone } },
    });
    if (error) return { error: error.message };
    if (data.user) {
      return { error: null };
    }
    return { error: 'Registration failed. Please try again.' };
  },

  signIn: async (email, password) => {
    // If credentials match demo patterns or Supabase isn't connected
    if (!isSupabaseConfigured()) {
      let role: UserRole = 'customer';
      if (email.includes('tech') || email.includes('technician')) role = 'technician';
      if (email.includes('admin')) role = 'admin';

      const demoProfile = {
        ...DEMO_PROFILES[role],
        email,
      };
      localStorage.setItem('fixnow_demo_user', JSON.stringify(demoProfile));
      set({ user: demoProfile, isAuthenticated: true });
      return { error: null, role };
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    if (data.user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();
      if (profile) {
        set({ user: profile, isAuthenticated: true });
        return { error: null, role: profile.role };
      }
    }
    return { error: 'Login failed. Please try again.' };
  },

  signOut: async () => {
    localStorage.removeItem('fixnow_demo_user');
    if (isSupabaseConfigured()) {
      await supabase.auth.signOut();
    }
    set({ user: null, isAuthenticated: false });
  },

  updateProfile: async (updates) => {
    const user = get().user;
    if (!user) return { error: 'Not authenticated' };
    
    if (!isSupabaseConfigured()) {
      const updated = { ...user, ...updates, updated_at: new Date().toISOString() };
      localStorage.setItem('fixnow_demo_user', JSON.stringify(updated));
      set({ user: updated });
      return { error: null };
    }

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id);
    if (error) return { error: error.message };
    set({ user: { ...user, ...updates } });
    return { error: null };
  },
}));
