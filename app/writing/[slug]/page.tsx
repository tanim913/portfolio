import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Views from "@/components/Views";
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
    ? { title: `${p.title} · K. M. Azizullah Tanim`, description: p.summary, openGraph: { title: p.title, description: p.summary, type: "article", publishedTime: p.date } }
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
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/writing">Writing</Link><span>/</span><span aria-current="page">{p.title}</span></nav>
      <header className="post-head">
        <p className="meta"><time dateTime={p.date}>{longDate(p.date)}</time> · {p.minutes} min read<Views /></p>
        <h1>{p.title}</h1>
        <p className="lede">{p.summary}</p>
        <p className="meta post-from">
          From {g?.name.toLowerCase() ?? p.origin}
          {project && <> · <Link href={pathOf(project)}>{project.title}</Link></>}
          {p.tags.length > 0 && <> · {p.tags.join(", ")}</>}
        </p>
      </header>
      <div className="prose post-body" dangerouslySetInnerHTML={{ __html: p.html }} />
      <nav className="dossier-next" aria-label="More writing">
        {newer ? <Link href={`/writing/${newer.slug}`} className="hop"><span className="meta">Newer</span>{newer.title}</Link> : <span />}
        <Link href="/writing" className="hop hop-mid"><span className="meta">Back to</span>Writing</Link>
        {older ? <Link href={`/writing/${older.slug}`} className="hop hop-next"><span className="meta">Older</span>{older.title}</Link> : <span />}
      </nav>
    </article>
  );
}
