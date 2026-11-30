import { HEAD, SUPA } from "@/lib/supa";

// Called daily by the Vercel cron in vercel.json: one small read keeps the free Supabase project
// from pausing after a quiet week. Cached for an hour, so hammering this URL never reaches Supabase
// more than once an hour; the daily cron call finds it stale and refreshes it.
export const revalidate = 3600;

export async function GET() {
  const r = await fetch(`${SUPA}/site_content?select=key&limit=1`, { headers: HEAD, next: { revalidate: 3600 } }).catch(() => null);
  return Response.json({ ok: !!r?.ok }, { status: r?.ok ? 200 : 502 });
}
