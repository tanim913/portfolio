import Link from "next/link";
import Emblem from "./Emblem";
import Views from "./Views";
import { galaxies, pathOf, type Entry, pageEntries } from "@/app/registry";
import { loadDoc } from "@/lib/md";

// One project's own page, organised like a mission file: spec strip, brief, sections whose features
// are module panels, skills as chips, and the doors either side.
export default function Dossier({ entry, lead }: { entry: Entry; lead?: React.ReactNode }) {
  const g = galaxies.find((x) => x.id === entry.galaxy)!;
  const doc = loadDoc(entry.file!);
  const list = pageEntries(entry.galaxy);
  const i = list.findIndex((e) => e.slug === entry.slug);
  const prev = list[(i - 1 + list.length) % list.length];
  const next = list[(i + 1) % list.length];
  const featureCount = doc.sections.reduce((n, s) => n + s.modules.length, 0);
  return (
    <article className="dossier wrap">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span>/</span><Link href={g.path}>{g.name}</Link><span>/</span><span aria-current="page">{entry.title}</span>
      </nav>
      <header className="dossier-head">
        <span className="dossier-emblem" aria-hidden="true">
          <svg className="dossier-dial" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" /><circle cx="50" cy="50" r="42" /><circle cx="50" cy="2" r="1.8" className="ring-dot" /></svg>
          <Emblem name={entry.emblem} size={84} />
        </span>
        <div>
          <h1>{entry.title}</h1>
          <p className="meta">{entry.meta}{featureCount ? ` · ${featureCount} modules documented` : ""}<Views /></p>
          <p className="lede">{doc.h1}</p>
        </div>
      </header>

      {doc.spec.length > 0 && (
        <dl className="spec">
          {doc.spec.map((s) => (
            <div key={s.key} className={s.html.length > 140 ? "spec-wide" : undefined}>
              <dt>{s.key}</dt>
              <dd dangerouslySetInnerHTML={{ __html: s.html }} />
            </div>
          ))}
        </dl>
      )}

      <div className="dossier-grid">
        {doc.headings.length > 2 && (
          <aside className="toc" aria-label="On this page">
            <p className="meta">On this page</p>
            <i className="toc-progress" aria-hidden="true" />
            <ol>
              {doc.headings.map((h) => (
                <li key={h.id} data-depth={h.depth}><a href={`#${h.id}`}>{h.text}</a></li>
              ))}
            </ol>
          </aside>
        )}
        <div className="dossier-body">
          {lead}
          {doc.brief.trim() && <div className="brief prose" dangerouslySetInnerHTML={{ __html: doc.brief }} />}
          {doc.sections.map((s) => (
            <section key={s.id} className="dsec" aria-labelledby={s.id}>
              <h2 id={s.id} dangerouslySetInnerHTML={{ __html: s.title }} />
              {s.html.trim() && <div className="prose" dangerouslySetInnerHTML={{ __html: s.html }} />}
              {s.modules.length > 0 && (
                <div className="modules">
                  {s.modules.map((m) => (
                    <section key={m.id} className="module" aria-labelledby={m.id}>
                      <h3 id={m.id} dangerouslySetInnerHTML={{ __html: m.title }} />
                      <div className="prose" dangerouslySetInnerHTML={{ __html: m.html }} />
                    </section>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      </div>
      <nav className="dossier-next" aria-label="More in this galaxy">
        <Link href={pathOf(prev)} className="hop"><span className="meta">Previous</span>{prev.title}</Link>
        <Link href={g.path} className="hop hop-mid"><span className="meta">Back to</span>{g.name}</Link>
        <Link href={pathOf(next)} className="hop hop-next"><span className="meta">Next</span>{next.title}</Link>
      </nav>
    </article>
  );
}
