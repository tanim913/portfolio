import { novel } from "@/app/registry";

// The hobby galaxy reads the owner's books straight from their public treader profile, so new books,
// new chapters and a "Completed" status appear without touching this site. Refreshed every 6 hours.
export const TREADER = "https://treader-ashy.vercel.app";
const HANDLE = "tanim913";
export const REVALIDATE = 21600;

export type Chapter = { n: number; title: string; minutes: number | null; audio: boolean };
export type Book = { slug: string; title: string; blurb: string; status: string; chapters: Chapter[] };

const decode = (s: string) =>
  s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ");

function lines(html: string) {
  return decode(html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, "\n"))
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

async function get(url: string) {
  const r = await fetch(url, { next: { revalidate: REVALIDATE } });
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.text();
}

// Parses a public book page: "<title> by <author> <N> chapters · <status> <blurb> … Contents 1 <title> [Has audio] 12 min …"
export function parseBook(slug: string, html: string): Book | null {
  const L = lines(html);
  const by = L.indexOf("by");
  const c = L.indexOf("Contents");
  if (by < 1 || c < 0) return null;
  const title = L[by - 1];
  const status = L.slice(by, by + 8).find((x) => /^(ongoing|completed|complete|finished)$/i.test(x)) ?? "";
  const statusAt = L.indexOf(status, by);
  const blurbLine = status ? L[statusAt + 1] : "";
  const blurb = blurbLine && !/^start reading$/i.test(blurbLine) ? blurbLine : "";
  const chapters: Chapter[] = [];
  for (let i = c + 1; i < L.length - 1; i++) {
    if (!/^\d+$/.test(L[i]) || L[i + 1] === "min") continue;
    const n = Number(L[i]);
    if (n !== chapters.length + 1) continue;
    const ch: Chapter = { n, title: L[i + 1], minutes: null, audio: false };
    for (let j = i + 2; j < Math.min(L.length, i + 6); j++) {
      if (L[j] === "Has audio") ch.audio = true;
      if (L[j] === "min" && /^\d+$/.test(L[j - 1])) ch.minutes = Number(L[j - 1]);
    }
    chapters.push(ch);
    i += 1;
  }
  return { slug, title, blurb, status, chapters };
}

const snapshot: Book = {
  slug: "without-papers",
  title: novel.title,
  blurb: novel.blurb,
  status: "Ongoing",
  chapters: novel.chapters.map(([title, minutes], i) => ({ n: i + 1, title, minutes, audio: true })),
};

export async function getBooks(): Promise<{ books: Book[]; live: boolean }> {
  try {
    const profile = await get(`${TREADER}/@${HANDLE}`);
    const slugs = [...new Set([...profile.matchAll(/href="\/b\/([a-z0-9-]+)"/g)].map((m) => m[1]))];
    const books = (await Promise.all(slugs.map(async (s) => parseBook(s, await get(`${TREADER}/b/${s}`))))).filter(
      (b): b is Book => !!b && b.chapters.length > 0,
    );
    return books.length ? { books, live: true } : { books: [snapshot], live: false };
  } catch {
    return { books: [snapshot], live: false };
  }
}
