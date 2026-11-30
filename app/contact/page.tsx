import type { Metadata } from "next";
import Link from "next/link";
import Emblem from "@/components/Emblem";
import Transmit from "@/components/Transmit";
import { person } from "@/app/content";
import { read, type Signal } from "@/lib/supa";

export const metadata: Metadata = {
  title: "Contact · K. M. Azizullah Tanim",
  description: "Send me a message about work, or leave a short signal in the guestbook.",
};
export const revalidate = 60; // approved signals appear within a minute

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function Contact() {
  const signals = await read<Signal[]>("signals?select=id,created_at,name,body&approved=eq.true&order=created_at.desc&limit=60", 60);
  return (
    <article className="dossier wrap">
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Contact</span></nav>
      <header className="dossier-head">
        <span className="dossier-emblem" aria-hidden="true"><Emblem name="radar" size={84} /></span>
        <div>
          <h1>Contact</h1>
          <p className="meta">Dhaka · UTC+6</p>
          <p className="lede">Write to me about a role, a project or an Odoo problem. You can also email me at <a href={`mailto:${person.email}`}>{person.email}</a>.</p>
        </div>
      </header>

      <div className="tx-grid">
        <section aria-labelledby="send">
          <h2 id="send" className="tx-h">Send a message</h2>
          <p className="tx-note">Only I can read it. I reply to the email you give.</p>
          <Transmit kind="message" />
        </section>

        <section aria-labelledby="signals">
          <h2 id="signals" className="tx-h">Signals</h2>
          <p className="tx-note">A guestbook. Leave a short note for me and the next visitor.</p>
          <Transmit kind="signal" />
          {signals === null ? (
            <p className="meta tx-empty">The guestbook could not be reached just now.</p>
          ) : signals.length === 0 ? (
            <p className="meta tx-empty">No signals yet. Yours could be the first.</p>
          ) : (
            <ol className="signals">
              {signals.map((s) => (
                <li key={s.id}>
                  <p>{s.body}</p>
                  <p className="meta">{s.name} · <time dateTime={s.created_at}>{day(s.created_at)}</time></p>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </article>
  );
}
