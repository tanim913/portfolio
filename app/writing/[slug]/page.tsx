import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Views from "@/components/Views";
import JsonLd from "@/components/JsonLd";
import { SITE, metaDescription } from "@/lib/site";
import { entries, galaxies, pathOf } from "@/app/registry";
import { longDate, posts } from "@/lib/blog";

export const dynamicParams = false;
export function generateStaticParams() {
  return posts().map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: PageProps<"/writing/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = posts().find((x) => x.slug === slug);
  return p
    ? { title: p.title, description: metaDescription(p.summary), openGraph: { title: p.title, description: metaDescription(p.summary), type: "article", publishedTime: p.date, images: [{ url: "/opengraph-image", width: 1200, height: 630 }], authors: ["K. M. Azizullah Tanim"] } }
    : { title: "Not found" };
}

export default async function Post({ params }: PageProps<"/writing/[slug]">) {
  const { slug } = await params;
  const list = posts();
  const i = list.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = list[i];
  const newer = list[i - 1];
  const older = list[i + 1];
  const g = galaxies.find((x) => x.id === p.origin);
  const project = p.project ? entries.find((e) => e.slug === p.project) : undefined;
  return (
    <article className="dossier wrap post">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: p.title,
        description: p.summary,
        datePublished: p.date,
        dateModified: p.date,
        keywords: p.tags.join(", "),
        url: `${SITE}/writing/${p.slug}`,
        mainEntityOfPage: `${SITE}/writing/${p.slug}`,
        inLanguage: "en",
        author: { "@type": "Person", name: "K. M. Azizullah Tanim", url: SITE },
      }} />
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/writing">Dev notes</Link><span>/</span><span aria-current="page">{p.title}</span></nav>
      <div className="post-grid">
        <aside className="post-rail" aria-label="About this post">
          <dl className="post-facts">
            <div><dt>Published</dt><dd><time dateTime={p.date}>{longDate(p.date)}</time></dd></div>
            <div><dt>Reading</dt><dd>{p.minutes} min<Views /></dd></div>
            <div><dt>From</dt><dd>{g?.name ?? p.origin}{project && <><br /><Link href={pathOf(project)}>{project.title}</Link></>}</dd></div>
            {p.tags.length > 0 && <div className="post-tags"><dt>Tags</dt><dd><ul>{p.tags.map((t) => <li key={t}>{t}</li>)}</ul></dd></div>}
          </dl>
          {p.headings.length > 1 && (
            <nav className="toc post-toc" aria-label="On this page">
              <p className="meta">On this page</p>
              <i className="toc-progress" aria-hidden="true" />
              <ol>{p.headings.map((h) => <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>)}</ol>
            </nav>
          )}
        </aside>
        <div className="post-main">
          <header className="post-head">
            <h1>{p.title}</h1>
            <p className="lede">{p.summary}</p>
          </header>
          <div className="prose post-body" dangerouslySetInnerHTML={{ __html: p.html }} />
        </div>
      </div>
      <nav className="dossier-next" aria-label="More dev notes">
        {newer ? <Link href={`/writing/${newer.slug}`} className="hop"><span className="meta">Newer</span>{newer.title}</Link> : <span />}
        <Link href="/writing" className="hop hop-mid"><span className="meta">Back to</span>Dev notes</Link>
        {older ? <Link href={`/writing/${older.slug}`} className="hop hop-next"><span className="meta">Older</span>{older.title}</Link> : <span />}
      </nav>
    </article>
  );
}
