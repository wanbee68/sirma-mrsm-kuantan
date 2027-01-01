import { SirmaState } from '../types';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL ||
  'https://eimxnjnsxtesewczmzug.supabase.co';
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_5iyiFy78KnUReBqcJ2RxSg_cxUwGSf6';

const TABLE_ENDPOINT = `${SUPABASE_URL}/rest/v1/sirma_mrsm_kuantan_state`;
const ROW_ID = 'prod-v4';

function buildHeaders(extra?: Record<string, string>): Record<string, string> {
  return {
    apikey: SUPABASE_PUBLISHABLE_KEY,
    'Content-Type': 'application/json',
    ...extra,
  };
}

export async function fetchCloudSirmaState(): Promise<{
  ok: boolean;
  state: Partial<SirmaState> | null;
}> {
  try {
    const res = await fetch(
      `${TABLE_ENDPOINT}?id=eq.${ROW_ID}&select=state,updated_at`,
      {
        method: 'GET',
        headers: buildHeaders(),
        cache: 'no-store',
      }
    );
    if (!res.ok) return { ok: false, state: null };
    const rows = (await res.json()) as Array<{
      state: Partial<SirmaState>;
      updated_at: string;
    }>;
    if (!Array.isArray(rows) || rows.length === 0) {
      return { ok: true, state: null };
    }
    return { ok: true, state: rows[0].state };
  } catch {
    return { ok: false, state: null };
  }
}

export async function saveCloudSirmaState(state: SirmaState): Promise<boolean> {
  try {
    const res = await fetch(`${TABLE_ENDPOINT}?on_conflict=id`, {
      method: 'POST',
      headers: buildHeaders({
        Prefer: 'resolution=merge-duplicates,return=minimal',
      }),
      body: JSON.stringify({
        id: ROW_ID,
        state,
        updated_at: new Date().toISOString(),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
