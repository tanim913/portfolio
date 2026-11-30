---
title: Text you can read but can't copy, using a scrambled font
date: 2026-11-30
summary: How treader keeps chapter text out of the page source and the clipboard with a letter shuffle and a matching font, and the limits of that protection.
tags: Next.js, fonts, fontTools, Supabase, web security
origin: personal
project: treader
---

[treader](https://github.com/tanim913/treader) is a site where writers publish books chapter by chapter. Writers asked one thing early on: can people just copy my chapters and post them somewhere else? On a normal website the answer is yes. The text is in the HTML, select-all works, and a scraper can read the page in a second.

I wanted a reader to see clean, normal text while the page source, the network response and the clipboard only ever held gibberish. The trick that made it work is old typography: a font decides what each character looks like, so a font can draw one letter as another.

## Shuffle the letters on the server, unshuffle them in the font

The server never sends the real text. Before a chapter leaves the server, every letter is swapped using a substitution key, a shuffled alphabet. Each class is shuffled within itself, lowercase among lowercase, uppercase among uppercase and digits among digits, so capitals and numbers still behave like capitals and numbers. Spaces and punctuation stay as they are, so lines break and wrap where they should.

The scrambling code is short. From [`src/lib/cipher/index.ts`](https://github.com/tanim913/treader/blob/main/src/lib/cipher/index.ts):

```ts
const scramble = (t: string, m: Map<string, string>) => {
  let out = "";
  for (const ch of t) out += m.get(ch) ?? ch;
  return out;
};

export function scrambleBlocks(blocks: Block[], k: number): Block[] {
  const m = tables[k];
  return blocks.map((b) => (b.type === "p" ? { type: "p", runs: b.runs.map((r) => ({ ...r, t: scramble(r.t, m) })) } : b));
}
```

The browser then needs a font that draws each scrambled letter as the real one. A font file has a character map, the cmap table, which links each character code to a glyph, the drawn shape. If the key turns `e` into `q`, I edit the cmap so that code `q` points at the glyph for `e`. The page holds `q`, and the reader sees `e`.

I build these fonts with a Python script using fontTools, from two open-licensed typefaces: Literata for serif reading and Atkinson Hyperlegible for sans. From [`scripts/make_cipher_fonts.py`](https://github.com/tanim913/treader/blob/main/scripts/make_cipher_fonts.py):

```python
# Read the real mapping once: the cmap subtables can share one dict,
# and editing them one by one would apply the shuffle twice.
base = dict(font.getBestCmap())
remapped = dict(base)
for real, written in enc.items():
    if ord(real) in base:
        remapped[ord(written)] = base[ord(real)]
for table in font["cmap"].tables:
    if table.isUnicode():
        table.cmap = dict(remapped)
```

The comment in there records the one bug that cost me time. A font usually has several cmap subtables, and they can share the same dictionary in memory. Editing them one at a time applied the shuffle twice, and the "fixed" font drew a second layer of gibberish. Reading the mapping once and assigning a fresh copy to every table fixed it.

## Eight keys and 64 font files

One key would be easy to work out from enough text, so there are eight. The script makes, for every key, the two typefaces in four styles each (regular, italic, bold and bold italic). That's eight font files per key and 64 in total, all `woff2`.

Each time someone opens a chapter, the server picks one of the eight keys at random. The same chapter arrives as different gibberish on different loads, and a scraper can't simply save one page and decode the rest with it.

## Keeping the text out of the page source

Scrambling only helps if the real text never reaches the browser some other way. Chapter pages don't render the text into the HTML. The reader component fetches it from an API route after the page loads. That route:

- checks through row-level security in Supabase that this visitor may read the chapter, either because it's published or because it's their own draft;
- picks the key, scrambles the blocks and returns them with `Cache-Control: private, no-store` and `X-Robots-Tag: noindex`;
- refuses more than 40 chapters a minute from one address. This is a rough per-instance limit, but it slows down bulk downloading.

The browser loads the fonts for the chosen key with the `FontFace` API and `font-display: block`. With the default behaviour, the browser shows the text in a fallback font while the custom one downloads, and the reader would briefly see the scrambled letters. `block` keeps the text invisible until the right font is ready.

## Bookmarks need their key too

Readers can select a passage and save it as a bookmark with a note. A saved quote is text, so it has the same problem: stored in plain form, it would turn into a copy route. treader saves the quote scrambled, together with the number of the key it was scrambled with, so the bookmark list can load the matching font and draw it correctly later.

## What this does not protect

Writers deserve an honest answer, so treader's product notes say plainly what the system can't do, and so will I.

- Screenshots: anything a person can read on screen, a screenshot can capture, and text recognition can turn it back into text. No website can stop this. treader adds a watermark with the signed-in reader's name, or a code for guests, so a leaked screenshot can be traced back.
- A determined developer: the font has to contain the mapping in order to draw the text. Anyone who opens a font file with fontTools can read its cmap and rebuild the key. The keys file is also in the public repository, because the project is open source. That's fine for what this is for: it stops select-and-copy, browser extensions that grab page text, and casual scrapers. It is not encryption, and I don't call it that.
- Accessibility tools: a screen reader reads the characters in the page, which are scrambled. That's a real cost of the approach, and anyone adopting it should weigh it against their audience.

Native text selection is off in the reader, and copy and right-click are blocked as extra speed bumps. These are easy to get around, so they only back up the font trick and don't replace it.

## What I'd tell another developer

- A font is a lookup table from character codes to shapes. Editing the cmap with fontTools takes a few lines, and it lets you separate what a page contains from what a person sees.
- If text must not sit in the HTML, fetch it after load from a route that checks access, and send it with `no-store`.
- Use `font-display: block` for any font that changes meaning, not only appearance. Otherwise the fallback shows the raw text.
- Write the limits down next to the feature. "Hard to copy" is a promise you can keep; "can't be copied" is not.
