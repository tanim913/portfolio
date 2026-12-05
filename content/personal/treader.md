# treader: a reading and publishing site for serialised books

**Why I built it:** a place where writers publish their books chapter by chapter, somewhere it reads like a printed book and is hard to copy.

| | |
|---|---|
| Type | Hobby project, built and owned entirely by me |
| When | Nov 2026 |
| Stack | Next.js 16 (App Router, TypeScript, React 19), Supabase (Postgres, Google sign-in, row-level security, Storage), Tiptap editor, Vercel; Python scripts; Kokoro text-to-speech on a free cloud GPU |
| Live | https://treader-ashy.vercel.app |
| Code | github.com/tanim913/treader |

## What it does
- **Readers:** anyone can read without an account. Signing in with Google adds margin notes and bookmarks on selected text, reading progress across devices, follows, likes and comments. Reading settings follow the account, and a reading page is just paper and ink.
- **Writers:**
  - a writing dashboard: books → chapters → an editor that accepts pasted text, with preview, publish and scheduling;
  - cover uploads;
  - **EPUB import**, where the writer picks which chapters become drafts, confirms they hold the rights, and DRM-protected files are refused;
  - each book states whose writing it is: the writer's own, or someone else's shared with permission.
- **Profiles and community:** public profiles at `/@handle`, follows, likes on books and chapters, comments, reports, and a moderation page where I can hide content and ban accounts.
- **Audio:** writers choose book by book which chapters get narration. The chapters are narrated by an open-source TTS model in a notebook on a free cloud GPU, with two voices per chapter. Readers can ask for audio.

## Notable engineering
- **Protected text without false promises.** On the server, each chapter is scrambled with one of several secret letter-substitution keys. The browser gets a **custom font made for that key, which draws the scrambled letters as the real ones** (src/lib/cipher/index.ts, fonts built by scripts/make_cipher_fonts.py). As a result:
  - readable text is never in the page source;
  - copy-paste gives gibberish;
  - native selection is off, and a reader watermark traces leaks;
  - saved quotes keep their key, so bookmarks still render.

  The product says plainly that screenshots can't be blocked.
- **Security in the database:** row-level security on every table. Notes and progress are private per reader, drafts are visible only to their writer, and moderation is admin-only.
- **Security hardening (Dec 2026), found by attacking my own site:**
  - closed an open redirect after sign-in (`/login?next=/\evil.com`): the redirect check now rejects backslashes and control characters and compares the parsed origin;
  - a strict Content-Security-Policy (only the site, its Supabase project and Google avatars), no framing, nosniff, Referrer-Policy, Permissions-Policy and COOP; private pages are noindex; sign-out accepts same-origin requests only;
  - read counts can no longer be inflated: only the app's rate-limited read route records a read;
  - column-level insert grants, so a writer can't set fields that only admins or the database should set;
  - cover and avatar links limited to the site's own storage and Google, so an outside image can't log every reader's IP address;
  - size limits, per-account rate limits on writes, and a check that reading progress points at a chapter of that book;
  - who is an admin or banned is no longer readable through the API.
- **A deliberate visual system:** the "Bookcloth and Stamp" design (cloth-colored book boards, a gilt accent, pencil ticks and margin numerals, a 404 page in the same style) is written up in `DESIGN.md`. Positioning and audience are in `PRODUCT.md`.
- **Publishing pipeline:** scripts add chapters from my writing tool as drafts and publish them only after I approve.

**Skills shown:** full-stack TypeScript (Next.js App Router, React 19) · Postgres row-level security · OAuth sign-in · custom font generation · content protection · rich-text editing · product and design documentation · TTS pipeline
