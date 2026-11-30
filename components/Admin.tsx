"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { createClient, type Session } from "@supabase/supabase-js";
import { PUBLIC_KEY, SUPA_URL } from "@/lib/supa";

// The owner's dashboard. Sign-in is an emailed link; the database rules (supabase/schema.sql,
// "Owner dashboard") give only the owner's address any rights, so this page holds no secrets.
const OWNER = "tanim.aziz913@gmail.com";
const sb = createClient(SUPA_URL, PUBLIC_KEY);

type Message = { id: number; created_at: string; name: string; email: string; body: string; read: boolean };
type SignalRow = { id: number; created_at: string; name: string; body: string; approved: boolean };
type View = { path: string; n: number };

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default function Admin() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (session === undefined) return <p className="meta">Checking sign-in…</p>;
  if (!session) return <SignIn />;
  if (session.user.email !== OWNER)
    return (
      <div className="adm-gate">
        <p className="lede">This account ({session.user.email}) has no access to the dashboard.</p>
        <button className="btn" onClick={() => sb.auth.signOut()}>Sign out</button>
      </div>
    );
  return <Dashboard email={session.user.email} />;
}

function SignIn() {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email")).trim().toLowerCase();
    setState("sending");
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: `${location.origin}/admin` } });
    if (error) {
      setError(/signups? not allowed|not found/i.test(error.message) ? "That address has no dashboard account." : error.message);
      setState("error");
    } else setState("sent");
  }
  if (state === "sent")
    return <p className="tx-done" role="status">Check your inbox. The sign-in link opens this page; it works once and expires within an hour.</p>;
  return (
    <form className="tx adm-signin" onSubmit={send}>
      <div className="tx-row tx-wide">
        <label htmlFor="adm-email">Email</label>
        <input id="adm-email" name="email" type="email" required autoComplete="email" />
      </div>
      <div className="tx-foot">
        <button className="btn btn-primary" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Email me a sign-in link"}</button>
      </div>
      {state === "error" && <p className="tx-error" role="alert">{error}</p>}
    </form>
  );
}

const fetchAll = () =>
  Promise.all([
    sb.from("messages").select("id,created_at,name,email,body,read").order("created_at", { ascending: false }),
    sb.from("signals").select("id,created_at,name,body,approved").order("created_at", { ascending: false }),
    sb.from("views").select("path,n").order("n", { ascending: false }),
    sb.from("site_content").select("value").eq("key", "now").maybeSingle(),
  ]);

function Dashboard({ email }: { email: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [signals, setSignals] = useState<SignalRow[]>([]);
  const [views, setViews] = useState<View[]>([]);
  const [now, setNow] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [problem, setProblem] = useState("");

  const apply = useCallback((r: Awaited<ReturnType<typeof fetchAll>>) => {
    const [m, s, v, c] = r;
    const err = m.error ?? s.error ?? v.error ?? c.error;
    setProblem(err ? `Could not load everything: ${err.message}` : "");
    setMessages((m.data as Message[]) ?? []);
    setSignals((s.data as SignalRow[]) ?? []);
    setViews((v.data as View[]) ?? []);
    setNow(c.data?.value ?? "");
    setLoaded(true);
  }, []);
  const load = useCallback(() => fetchAll().then(apply), [apply]);

  useEffect(() => {
    let live = true;
    fetchAll().then((r) => live && apply(r));
    return () => { live = false; };
  }, [apply]);

  // Every change goes to the database first; the list is reloaded from it, so the screen never lies.
  async function act(run: PromiseLike<{ error: { message: string } | null }>) {
    const { error } = await run;
    if (error) setProblem(error.message);
    await load();
  }

  const unread = messages.filter((m) => !m.read).length;
  const pending = signals.filter((s) => !s.approved).length;
  const total = views.reduce((n, v) => n + v.n, 0);

  return (
    <div className="adm">
      <div className="adm-bar">
        <p className="meta">Signed in as {email}</p>
        <div className="adm-actions">
          <button className="btn btn-small" onClick={load}>Refresh</button>
          <button className="btn btn-small" onClick={() => sb.auth.signOut()}>Sign out</button>
        </div>
      </div>
      {problem && <p className="tx-error" role="alert">{problem}</p>}

      <dl className="adm-stats">
        <div><dt>Unread messages</dt><dd>{unread}</dd></div>
        <div><dt>Signals waiting</dt><dd>{pending}</dd></div>
        <div><dt>Page views</dt><dd>{total.toLocaleString("en")}</dd></div>
      </dl>

      <section aria-labelledby="adm-msgs" className="adm-sec">
        <h2 id="adm-msgs" className="tx-h">Messages</h2>
        {loaded && messages.length === 0 && <p className="meta">No messages yet.</p>}
        <ol className="adm-list">
          {messages.map((m) => (
            <li key={m.id} className={m.read ? undefined : "adm-unread"}>
              <p className="meta">{m.read ? "" : "New · "}{when(m.created_at)}</p>
              <p className="adm-who">{m.name} · <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message on my portfolio")}`}>{m.email}</a></p>
              <p className="adm-body">{m.body}</p>
              <div className="adm-actions">
                <a className="btn btn-small btn-primary" href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message on my portfolio")}`}>Reply</a>
                <button className="btn btn-small" onClick={() => act(sb.from("messages").update({ read: !m.read }).eq("id", m.id))}>{m.read ? "Mark unread" : "Mark read"}</button>
                <Confirm label="Delete" onConfirm={() => act(sb.from("messages").delete().eq("id", m.id))} />
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="adm-sigs" className="adm-sec">
        <h2 id="adm-sigs" className="tx-h">Signals</h2>
        <p className="tx-note">Approved notes show on the Contact page within a minute.</p>
        {loaded && signals.length === 0 && <p className="meta">No signals yet.</p>}
        <ol className="adm-list">
          {[...signals].sort((a, b) => Number(a.approved) - Number(b.approved)).map((s) => (
            <li key={s.id} className={s.approved ? undefined : "adm-unread"}>
              <p className="meta">{s.approved ? "Shown on the site" : "Waiting for approval"} · {when(s.created_at)}</p>
              <p className="adm-who">{s.name}</p>
              <p className="adm-body">{s.body}</p>
              <div className="adm-actions">
                <button className={`btn btn-small${s.approved ? "" : " btn-primary"}`} onClick={() => act(sb.from("signals").update({ approved: !s.approved }).eq("id", s.id))}>{s.approved ? "Hide" : "Approve"}</button>
                <Confirm label="Delete" onConfirm={() => act(sb.from("signals").delete().eq("id", s.id))} />
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="adm-now" className="adm-sec">
        <h2 id="adm-now" className="tx-h">Now line</h2>
        <p className="tx-note">Shown in the footer of every page. The site picks up a change within five minutes.</p>
        <form className="tx" onSubmit={(e) => { e.preventDefault(); act(sb.from("site_content").update({ value: now.trim(), updated_at: new Date().toISOString() }).eq("key", "now")); }}>
          <div className="tx-row tx-wide">
            <label htmlFor="adm-now-text">Text</label>
            <textarea id="adm-now-text" rows={2} maxLength={200} required value={now} onChange={(e) => setNow(e.target.value)} />
          </div>
          <div className="tx-foot"><button className="btn btn-primary" type="submit">Save</button></div>
        </form>
      </section>

      <section aria-labelledby="adm-views" className="adm-sec">
        <h2 id="adm-views" className="tx-h">Views by page</h2>
        <p className="tx-note">Each visitor counts once per page every six hours. Only project pages and posts are counted; remove any row that is not a real page.</p>
        {loaded && views.length === 0 && <p className="meta">No views counted yet.</p>}
        {views.length > 0 && (
          <table className="adm-table">
            <thead><tr><th scope="col">Page</th><th scope="col">Views</th><th scope="col"><span className="sr-only">Remove</span></th></tr></thead>
            <tbody>
              {views.map((v) => (
                <tr key={v.path}>
                  <td><a href={v.path} target="_blank" rel="noopener">{v.path}</a></td>
                  <td>{v.n.toLocaleString("en")}</td>
                  <td className="adm-cell-act"><Confirm label="Remove" onConfirm={() => act(sb.from("views").delete().eq("path", v.path))} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

// Two-step delete without a browser dialog: the first click arms it, the second deletes.
function Confirm({ label, onConfirm }: { label: string; onConfirm: () => void }) {
  const [armed, setArmed] = useState(false);
  return armed ? (
    <>
      <button className="btn btn-small adm-danger" onClick={onConfirm}>Delete for good</button>
      <button className="btn btn-small btn-quiet" onClick={() => setArmed(false)}>Cancel</button>
    </>
  ) : (
    <button className="btn btn-small" onClick={() => setArmed(true)}>{label}</button>
  );
}
