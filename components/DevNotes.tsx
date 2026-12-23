import Link from "next/link";
import Emblem from "@/components/Emblem";
import { galaxies } from "@/app/registry";
import { longDate, posts } from "@/lib/blog";

const PER_PAGE = 8;
export const pageCount = () => Math.max(1, Math.ceil(posts().length / PER_PAGE));
const href = (n: number) => (n === 1 ? "/writing" : `/writing/page/${n}`);

/** One page of the Dev notes list. Page 1 is /writing, the rest are /writing/page/N. */
export default function DevNotes({ page }: { page: number }) {
  const all = posts();
  const pages = pageCount();
  const list = all.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const from = (o: string) => galaxies.find((g) => g.id === o)?.name ?? o;
  return (
    <article className="dossier wrap">
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Dev notes</span></nav>
      <header className="dossier-head">
        <span className="dossier-emblem" aria-hidden="true"><Emblem name="brackets" size={84} /></span>
        <div>
          <h1>Dev notes</h1>
          <p className="meta">{all.length ? `${all.length} ${all.length === 1 ? "post" : "posts"} · newest first${pages > 1 ? ` · page ${page} of ${pages}` : ""}` : "Log opens soon"}</p>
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
      {pages > 1 && (
        <nav className="pager" aria-label="Dev notes pages">
          {page > 1 ? <Link href={href(page - 1)} rel="prev">Newer</Link> : <span />}
          <ol>
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <li key={n}><Link href={href(n)} aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined}>{n}</Link></li>
            ))}
          </ol>
          {page < pages ? <Link href={href(page + 1)} rel="next">Older</Link> : <span />}
        </nav>
      )}
    </article>
  );
}
