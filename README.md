# K. M. Azizullah Tanim · portfolio

My personal portfolio: a software developer in Dhaka who ships client work on every Odoo version from 15 to 20,
and builds and releases his own web, mobile and AI apps.

The site is a star map. Four galaxies, each its own page, open into a page per project:

| Galaxy | Path | What is inside |
|---|---|---|
| Office work | `/work` | Client systems along the Odoo 15 → 20 trajectory. Client names are never shown; each system is named by what the business does. |
| Personal work | `/launches` | Apps I designed, built and released, charted as a constellation. |
| Other work | `/beyond` | Teaching, a Springer research chapter, education and certificates, university projects. |
| Hobby | `/hobby` | My books, listed live from my profile on [treader](https://treader-ashy.vercel.app). |

## How it is built

- **Next.js 16** (App Router, TypeScript), deployed on Vercel. Project pages are generated at build time from
  Markdown in `content/`; the hobby page refreshes from treader every six hours (ISR).
- **three.js** draws one persistent WebGL scene: a starfield the camera flies through, the portrait as about
  30,000 particles that gather into the scope, four procedural galaxies, and a warp between pages.
- **No UI framework.** All styles are in `app/globals.css`; doors, emblems, the dot-matrix numerals, the
  trajectory and the skill deck are hand-made SVG and canvas components in `components/`.
- **Accessible by default:** every animation respects `prefers-reduced-motion`, and all content is real,
  selectable HTML.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Licence

All rights reserved. See [LICENSE](LICENSE).
