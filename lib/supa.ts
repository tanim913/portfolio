// The portfolio's own Supabase project (free plan, Singapore). The publishable key is public by design:
// what a visitor may do (send, sign, count a view, read) is decided by the RLS rules in supabase/schema.sql.
export const SUPA = "https://rooqarrrmuuqkiuqhpsc.supabase.co/rest/v1";
export const HEAD = { apikey: "sb_publishable_m_PQgwm17KpNiG27gk0k4g_8po2v4PM", "Content-Type": "application/json" };

// Server-side read, cached for `revalidate` seconds. Returns null when Supabase is down or paused,
// so a page never fails because of it.
export async function read<T>(query: string, revalidate = 300): Promise<T | null> {
  try {
    const r = await fetch(`${SUPA}/${query}`, { headers: HEAD, next: { revalidate } });
    return r.ok ? ((await r.json()) as T) : null;
  } catch {
    return null;
  }
}

export type Signal = { id: number; created_at: string; name: string; body: string };

export async function siteText(key: string) {
  const rows = await read<{ value: string }[]>(`site_content?key=eq.${encodeURIComponent(key)}&select=value`);
  return rows?.[0]?.value ?? null;
}
