import fs from "node:fs";
import path from "node:path";
import { Marked, type Token, type Tokens } from "marked";

export type Heading = { id: string; text: string; depth: number };
export type Module = { id: string; title: string; html: string };
export type Section = { id: string; title: string; html: string; modules: Module[] };
export type Doc = {
  h1: string;
  spec: { key: string; html: string }[];
  brief: string;
  sections: Section[];
  headings: Heading[];
};

const decode = (s: string) =>
  s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const plain = (html: string) => decode(html.replace(/<[^>]+>/g, ""));
const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";

// Renders one sanitised dossier into an organised file: a spec strip from the key/value table,
// a mission brief from the opening paragraphs, and sections whose ### features become module panels.
export function loadDoc(file: string): Doc {
  // bare "github.com/…", "tanim913.github.io/…" and "codeforces.com/…" in the notes become real links
  const raw = fs
    .readFileSync(path.join(process.cwd(), "content", file), "utf8")
    .replace(/(^|[\s(·|:])((?:github\.com|tanim913\.github\.io|codeforces\.com)\/[^\s)|,;`]+?)(?=[\s)|,;]|\.(?:\s|$)|$)/gm, "$1[$2](https://$2)");
  const marked = new Marked({
    gfm: true,
    renderer: {
      link(this: { parser: { parseInline: (t: Token[]) => string } }, t: Tokens.Link) {
        const text = this.parser.parseInline(t.tokens);
        const ext = /^https?:/.test(t.href);
        return `<a href="${t.href}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>${text}</a>`;
      },
      paragraph(this: { parser: { parseInline: (t: Token[]) => string } }, t: Tokens.Paragraph) {
        // "**Skills:** a · b · c" becomes a row of chips
        const m = t.text.match(/^\*\*(Skills[^*]*?):?\*\*:?\s*([\s\S]+)$/);
        if (m) {
          const chips = m[2].split(/\s+·\s+/).map((c) => `<li>${decode(c.trim())}</li>`).join("");
          return `<div class="chips"><p class="chips-k">${m[1].replace(/:$/, "")}</p><ul>${chips}</ul></div>`;
        }
        return `<p>${this.parser.parseInline(t.tokens)}</p>`;
      },
    },
  });
  const tokens = marked.lexer(raw);
  const html = (ts: Token[]) => marked.parser(ts as Parameters<typeof marked.parser>[0]);
  const inline = (text: string) => marked.parseInline(text) as string;

  let h1 = "";
  const spec: Doc["spec"] = [];
  const briefTokens: Token[] = [];
  const sections: Section[] = [];
  const headings: Heading[] = [];
  const seen = new Map<string, number>();
  const uid = (t: string) => {
    const id = slugify(t);
    const n = seen.get(id) ?? 0;
    seen.set(id, n + 1);
    return n ? `${id}-${n}` : id;
  };

  let sec: Section | null = null;
  let mod: Module | null = null;
  let secTokens: Token[] = [];
  let modTokens: Token[] = [];
  const flushMod = () => {
    if (mod && sec) {
      mod.html = html(modTokens);
      sec.modules.push(mod);
    }
    mod = null;
    modTokens = [];
  };
  const flushSec = () => {
    flushMod();
    if (sec) {
      sec.html = html(secTokens);
      sections.push(sec);
    }
    sec = null;
    secTokens = [];
  };

  for (const t of tokens) {
    if (t.type === "heading" && t.depth === 1) {
      h1 = plain(inline((t as Tokens.Heading).text));
      continue;
    }
    if (t.type === "table" && !spec.length && !sec) {
      const tb = t as Tokens.Table;
      if (tb.header.length === 2 && tb.header.every((h) => !h.text.trim())) {
        for (const row of tb.rows) spec.push({ key: plain(row[0].text), html: inline(row[1].text) });
        continue;
      }
    }
    if (t.type === "heading" && t.depth === 2) {
      flushSec();
      const title = inline((t as Tokens.Heading).text);
      sec = { id: uid(plain(title)), title, html: "", modules: [] };
      headings.push({ id: sec.id, text: plain(title), depth: 2 });
      continue;
    }
    if (t.type === "heading" && t.depth === 3 && sec) {
      flushMod();
      const title = inline((t as Tokens.Heading).text);
      mod = { id: uid(plain(title)), title, html: "" };
      headings.push({ id: mod.id, text: plain(title), depth: 3 });
      continue;
    }
    if (mod) modTokens.push(t);
    else if (sec) secTokens.push(t);
    else briefTokens.push(t);
  }
  flushSec();
  return { h1, spec, brief: html(briefTokens), sections, headings };
}
