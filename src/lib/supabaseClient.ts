import { createClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * SUPABASE CONNECTION CONFIG
 *
 * Option A (Recommended): Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your `.env` file.
 * Option B: Paste your Supabase Project URL and public Anon Key directly in the two constants below.
 */
export const SUPABASE_URL: string = (
  import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL ||
  ''
).trim();
export const SUPABASE_ANON_KEY: string = (
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  ''
).trim();
export const SUPABASE_STORE_ID: string = import.meta.env.VITE_SUPABASE_STORE_ID?.trim() || 'default-store';

export const isSupabaseConfigured: boolean =
  /^https:\/\/.+\.supabase\.co$/i.test(SUPABASE_URL) && SUPABASE_ANON_KEY.length > 20;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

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
  storeId = SUPABASE_STORE_ID
): Promise<{ ok: boolean; error: string | null }> {
  if (!supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }
  try {
    const { error } = await supabase.from('dukaan_stores').upsert(
      {
        id: storeId,
        state,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) return { ok: false, error: error.message };
    return { ok: true, error: null };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to save to Supabase.' };
  }
}
