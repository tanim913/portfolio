"use client";

import { useState, type FormEvent } from "react";
import { HEAD, SUPA } from "@/lib/supa";

// The contact form ("message") and the guestbook form ("signal"). Both write straight to Supabase with
// the public key; RLS only lets them insert. A hidden "website" field catches simple bots.
type Kind = "message" | "signal";
const TABLE: Record<Kind, string> = { message: "messages", signal: "signals" };

export default function Transmit({ kind }: { kind: Kind }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    if (f.get("website")) return setState("sent"); // a bot filled the hidden field: pretend it worked
    const row: Record<string, string> = { name: String(f.get("name")).trim(), body: String(f.get("body")).trim() };
    if (kind === "message") row.email = String(f.get("email")).trim();
    setState("sending");
    try {
      const r = await fetch(`${SUPA}/${TABLE[kind]}`, { method: "POST", headers: { ...HEAD, Prefer: "return=minimal" }, body: JSON.stringify(row) });
      if (!r.ok) {
        const j = await r.json().catch(() => null);
        throw new Error(/too many/.test(j?.message ?? "") ? "Lots of messages arrived in the last hour. Please try again later, or email me." : "That didn't go through. Check the fields and try again, or email me.");
      }
      form.reset();
      setState("sent");
    } catch (err) {
      setError(err instanceof Error && !/fetch/i.test(err.message) ? err.message : "The connection failed. Please try again, or email me.");
      setState("error");
    }
  }

  if (state === "sent")
    return (
      <p className="tx-done" role="status">
        {kind === "message" ? "Message received. I'll reply to your email, usually within two days." : "Signal received. It will appear here once I've read it."}
      </p>
    );

  const id = (n: string) => `${kind}-${n}`;
  return (
    <form className="tx" onSubmit={send}>
      <div className="tx-row">
        <label htmlFor={id("name")}>Name</label>
        <input id={id("name")} name="name" required maxLength={kind === "message" ? 80 : 60} autoComplete="name" />
      </div>
      {kind === "message" && (
        <div className="tx-row">
          <label htmlFor={id("email")}>Email</label>
          <input id={id("email")} name="email" type="email" required maxLength={200} autoComplete="email" />
        </div>
      )}
      <div className="tx-row tx-wide">
        <label htmlFor={id("body")}>{kind === "message" ? "Message" : "Your note"}</label>
        <textarea id={id("body")} name="body" required minLength={kind === "message" ? 10 : 2} maxLength={kind === "message" ? 4000 : 280} rows={kind === "message" ? 6 : 3} />
      </div>
      <div className="tx-trap" aria-hidden="true">
        <label htmlFor={id("website")}>Website</label>
        <input id={id("website")} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="tx-foot">
        <button className="btn btn-primary" type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : kind === "message" ? "Send message" : "Leave a signal"}
        </button>
        {kind === "signal" && <span className="meta">Up to 280 characters · shown after I read it</span>}
      </div>
      {state === "error" && <p className="tx-error" role="alert">{error}</p>}
    </form>
  );
}
