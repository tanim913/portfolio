import fs from "node:fs";
import path from "node:path";
import { Marked, type Token, type Tokens } from "marked";

// Writing: one Markdown file per post in content/blog, with a front-matter block:
//   title, date (YYYY-MM-DD), summary, tags (comma-separated), origin (office|personal|other),
//   project (optional registry slug the story comes from). Written and released by the blog-harness skill.
const DIR = path.join(process.cwd(), "content", "blog");
const ORIGINS = ["office", "personal", "other"] as const;
export type Origin = (typeof ORIGINS)[number];
export type Post = {
  slug: string; title: string; date: string; summary: string; tags: string[];
  origin: Origin; project?: string; minutes: number; html: string;
  headings: { id: string; text: string }[];
};

const slugify = (t: string) => t.toLowerCase().replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const plain = (h: string) =>
  h.replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

const marked = new Marked({
  gfm: true,
  renderer: {
    heading(this: { parser: { parseInline: (t: Token[]) => string } }, t: Tokens.Heading) {
      const html = this.parser.parseInline(t.tokens);
      return `<h${t.depth} id="${slugify(html)}">${html}</h${t.depth}>`;
    },
    link(this: { parser: { parseInline: (t: Token[]) => string } }, t: Tokens.Link) {
      const text = this.parser.parseInline(t.tokens);
      return /^https?:/.test(t.href) ? `<a href="${t.href}" target="_blank" rel="noopener noreferrer">${text}</a>` : `<a href="${t.href}">${text}</a>`;
    },
  },
});

function load(file: string): Post {
  const slug = file.replace(/\.md$/, "");
  const raw = fs.readFileSync(path.join(DIR, file), "utf8");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`content/blog/${file}: missing front matter`);
  const meta: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^"(.*)"$/, "$1");
  }
  const missing = ["title", "date", "summary", "origin"].filter((k) => !meta[k]);
  if (missing.length) throw new Error(`content/blog/${file}: missing ${missing.join(", ")}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date)) throw new Error(`content/blog/${file}: date must be YYYY-MM-DD`);
  if (!ORIGINS.includes(meta.origin as Origin)) throw new Error(`content/blog/${file}: origin must be ${ORIGINS.join("|")}`);
  const body = m[2];
  const html = marked.parse(body) as string;
  return {
    slug,
    title: meta.title,
    date: meta.date,
    summary: meta.summary,
    tags: (meta.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean),
    origin: meta.origin as Origin,
    project: meta.project || undefined,
    minutes: Math.max(1, Math.round(body.replace(/```[\s\S]*?```/g, " ").split(/\s+/).length / 220)),
    html,
    headings: [...html.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map((h) => ({ id: h[1], text: plain(h[2]) })),
  };
}

export function posts(): Post[] {
  if (!fs.existsSync(DIR)) return [];
  return fs.readdirSync(DIR).filter((f) => f.endsWith(".md")).map(load).sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export const longDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
