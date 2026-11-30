import { HEAD, SUPA } from "@/lib/supa";

// Called daily by the Vercel cron in vercel.json: one small read keeps the free Supabase project
// from pausing after a quiet week.
export const dynamic = "force-dynamic";

export async function GET() {
  const r = await fetch(`${SUPA}/site_content?select=key&limit=1`, { headers: HEAD, cache: "no-store" }).catch(() => null);
  return Response.json({ ok: !!r?.ok }, { status: r?.ok ? 200 : 502 });
}
