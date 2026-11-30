import type { Metadata } from "next";
import Link from "next/link";
import Emblem from "@/components/Emblem";
import { galaxies } from "@/app/registry";
import { longDate, posts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Dev notes · K. M. Azizullah Tanim",
  description: "Notes from real work: the problems I met building Odoo client systems and my own apps, and how I solved them.",
};

export default function DevNotes() {
  const list = posts();
  const from = (o: string) => galaxies.find((g) => g.id === o)?.name ?? o;
  return (
    <article className="dossier wrap">
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Dev notes</span></nav>
      <header className="dossier-head">
        <span className="dossier-emblem" aria-hidden="true"><Emblem name="brackets" size={84} /></span>
        <div>
          <h1>Dev notes</h1>
          <p className="meta">{list.length ? `${list.length} ${list.length === 1 ? "post" : "posts"} · newest first` : "Log opens soon"}</p>
          <p className="lede">Notes from real work: problems I met building client systems and my own apps, how I worked through them, and what another developer can take from it.</p>
        </div>
      </header>
      {list.length === 0 ? (
        <p className="lede">The first posts are being written.</p>
      ) : (
        <ol className="log">
          {list.map((p) => (
            <li key={p.slug}>
              <Link href={`/writing/${p.slug}`} className="log-entry">
                <time className="meta" dateTime={p.date}>{longDate(p.date)}</time>
                <span className="log-main">
                  <span className="log-title">{p.title}</span>
                  <span className="log-sum">{p.summary}</span>
                </span>
                <span className="meta log-side">{from(p.origin)} · {p.minutes} min</span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}
