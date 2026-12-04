import { createClient, SupabaseClient, User } from '@supabase/supabase-js';

/**
 * SUPABASE CONNECTION CONFIG
 *
 * Option A (Recommended): Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your `.env` file.
 * Option B: Paste your Supabase Project URL and public Anon Key directly in the constants below.
 */
const fallbackUrl = typeof __FALLBACK_SUPABASE_URL__ !== 'undefined' ? __FALLBACK_SUPABASE_URL__ : '';
const fallbackKey = typeof __FALLBACK_SUPABASE_ANON_KEY__ !== 'undefined' ? __FALLBACK_SUPABASE_ANON_KEY__ : '';

export const SUPABASE_URL: string = (
  import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL ||
  fallbackUrl ||
  ''
)
  .trim()
  .replace(/\/+$/, '');
export const SUPABASE_ANON_KEY: string = (
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  fallbackKey ||
  ''
).trim();
export const SUPABASE_STORE_ID: string = import.meta.env.VITE_SUPABASE_STORE_ID?.trim() || 'default-store';

export const isSupabaseConfigured: boolean =
  /^https:\/\/.+\.supabase\.co$/i.test(SUPABASE_URL) && SUPABASE_ANON_KEY.length > 20;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

export interface AuthUserSummary {
  id: string;
  email: string;
  fullName: string;
  shopName: string;
}

export function mapSupabaseUser(user: User | null): AuthUserSummary | null {
  if (!user || !user.email) return null;
  const meta = (user.user_metadata || {}) as Record<string, unknown>;
  return {
    id: user.id,
    email: user.email,
    fullName: typeof meta.full_name === 'string' ? meta.full_name : '',
    shopName: typeof meta.shop_name === 'string' ? meta.shop_name : '',
  };
}

async function logAuthEvent(params: {
  userId?: string | null;
  email: string;
  eventType: 'login' | 'signup' | 'logout' | 'password_reset';
}): Promise<void> {
  if (!supabase || !params.email) return;
  try {
    await supabase.from('login_logs').insert({
      user_id: params.userId ?? null,
      email: params.email,
      event_type: params.eventType,
      user_agent: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 250) : '',
    });
  } catch {
    // Best-effort logging
  }
}

export async function upsertUserProfile(params: {
  id: string;
  email: string;
  fullName?: string;
  shopName?: string;
  phone?: string;
  role?: string;
  avatarInitials?: string;
  updateLastLogin?: boolean;
}): Promise<{ ok: boolean; error: string | null }> {
  if (!supabase) return { ok: false, error: 'Supabase is not configured.' };
  try {
    const payload: Record<string, unknown> = {
      id: params.id,
      email: params.email,
      updated_at: new Date().toISOString(),
    };
    if (params.fullName !== undefined) payload.full_name = params.fullName;
    if (params.shopName !== undefined) payload.shop_name = params.shopName;
    if (params.phone !== undefined) payload.phone = params.phone;
    if (params.role !== undefined) payload.role = params.role;
    if (params.avatarInitials !== undefined) payload.avatar_initials = params.avatarInitials;
    if (params.updateLastLogin) payload.last_login_at = new Date().toISOString();

    const { error } = await supabase.from('profiles').upsert(payload, { onConflict: 'id' });
    if (error) return { ok: false, error: error.message };
    return { ok: true, error: null };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to update profile.' };
  }
}

export async function signUpWithSupabase(params: {
  email: string;
  password: string;
  fullName: string;
  shopName: string;
  avatarInitials?: string;
}): Promise<{
  user: AuthUserSummary | null;
  hasSession: boolean;
  needsEmailConfirmation: boolean;
  error: string | null;
}> {
  if (!supabase) {
    return { user: null, hasSession: false, needsEmailConfirmation: false, error: 'Supabase is not configured.' };
  }
  try {
    const { data, error } = await supabase.auth.signUp({
      email: params.email.trim(),
      password: params.password,
      options: {
        data: {
          full_name: params.fullName.trim(),
          shop_name: params.shopName.trim(),
        },
        emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined,
      },
    });
    if (error) {
      return { user: null, hasSession: false, needsEmailConfirmation: false, error: error.message };
    }
    const mapped = mapSupabaseUser(data.user);
    const hasSession = Boolean(data.session);

    if (mapped) {
      await logAuthEvent({ userId: mapped.id, email: mapped.email, eventType: 'signup' });
      if (hasSession) {
        await upsertUserProfile({
          id: mapped.id,
          email: mapped.email,
          fullName: params.fullName.trim(),
          shopName: params.shopName.trim(),
          avatarInitials: params.avatarInitials,
          updateLastLogin: true,
        });
      }
    }

    return {
      user: mapped,
      hasSession,
      needsEmailConfirmation: Boolean(mapped && !hasSession),
      error: null,
    };
  } catch (err) {
    return {
      user: null,
      hasSession: false,
      needsEmailConfirmation: false,
      error: err instanceof Error ? err.message : 'Signup failed.',
    };
  }
}

export async function signInWithSupabase(params: {
  email: string;
  password: string;
}): Promise<{ user: AuthUserSummary | null; error: string | null }> {
  if (!supabase) {
    return { user: null, error: 'Supabase is not configured.' };
  }
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: params.email.trim(),
      password: params.password,
    });
    if (error) return { user: null, error: error.message };

    const mapped = mapSupabaseUser(data.user);
    if (mapped) {
      await logAuthEvent({ userId: mapped.id, email: mapped.email, eventType: 'login' });
      await upsertUserProfile({
        id: mapped.id,
        email: mapped.email,
        fullName: mapped.fullName || undefined,
        shopName: mapped.shopName || undefined,
        updateLastLogin: true,
      });
    }
    return { user: mapped, error: null };
  } catch (err) {
    return { user: null, error: err instanceof Error ? err.message : 'Login failed.' };
  }
}

export async function signOutFromSupabase(): Promise<void> {
  if (!supabase) return;
  try {
    const { data } = await supabase.auth.getUser();
    if (data.user?.email) {
      await logAuthEvent({ userId: data.user.id, email: data.user.email, eventType: 'logout' });
    }
    await supabase.auth.signOut();
  } catch {
    // ignore
  }
}

export async function sendPasswordResetSupabase(
  email: string
): Promise<{ ok: boolean; error: string | null }> {
  if (!supabase) return { ok: false, error: 'Supabase is not configured.' };
  try {
    const redirectTo = typeof window !== 'undefined' ? `${window.location.origin}/reset-password` : undefined;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
    if (error) return { ok: false, error: error.message };
    await logAuthEvent({ email: email.trim(), eventType: 'password_reset' });
    return { ok: true, error: null };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to send reset link.' };
  }
}

export async function updatePasswordSupabase(
  newPassword: string
): Promise<{ ok: boolean; error: string | null }> {
  if (!supabase) return { ok: false, error: 'Supabase is not configured.' };
  try {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { ok: false, error: error.message };
    return { ok: true, error: null };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to update password.' };
  }
}

export async function loadStoreFromSupabase<T>(storeId = SUPABASE_STORE_ID): Promise<{
  data: T | null;
  error: string | null;
}> {
  if (!supabase) {
    return { data: null, error: 'Supabase is not configured.' };
  }
  try {
    const { data, error } = await supabase
      .from('dukaan_stores')
      .select('state')
      .eq('id', storeId)
      .maybeSingle();

    if (error) return { data: null, error: error.message };
    return { data: (data?.state as T) ?? null, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Failed to load from Supabase.' };
  }
}

export async function saveStoreToSupabase<T>(
  state: T,
  storeId = SUPABASE_STORE_ID,
  meta?: { ownerId?: string | null; shopName?: string }
): Promise<{ ok: boolean; error: string | null }> {
  if (!supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }
  try {
    const row: Record<string, unknown> = {
      id: storeId,
      state,
      updated_at: new Date().toISOString(),
    };
    if (meta?.ownerId) row.owner_id = meta.ownerId;
    if (meta?.shopName !== undefined) row.shop_name = meta.shopName;

    const { error } = await supabase.from('dukaan_stores').upsert(row, { onConflict: 'id' });
    if (error) return { ok: false, error: error.message };
    return { ok: true, error: null };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to save to Supabase.' };
  }
}
