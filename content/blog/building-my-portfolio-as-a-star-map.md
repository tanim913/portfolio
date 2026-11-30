---
title: Building my portfolio as a star map
date: 2026-11-30
summary: Four decisions behind this site: verified facts before design, animations the GPU can carry, a database with no server of mine, and security tested by attacking it.
tags: Next.js, three.js, Supabase, CSS animation, web security
origin: personal
---

I built this site at the end of November 2026, in [Next.js 16 and three.js](https://github.com/tanim913/portfolio), deployed on Vercel. The brief I gave myself was short: a recruiter or tech lead should understand in a minute what I build, how deep my Odoo work goes, and whether I can ship software on my own. Everything else had to serve that.

Four decisions shaped it, and each one taught me something.

## Facts first, design second

Before any design, I collected the content. For office work that meant my own commits across the client repositories I've worked on, read feature by feature: what the client needed, how the code does it, what problem it solved. For personal projects it meant reading each repository again, not my memory of it.

Client work brings a constraint a personal site usually doesn't have. I can't name clients, their domains, their repositories, ticket numbers or the colleagues I worked with. So every client project is described by industry, region and what I built, like "a US telehealth and online pharmacy platform" or "a book publisher's warehouse". The mapping from real names to those descriptions stays in a private file that never ships.

A rule like that is easy to break by accident, so it's enforced in code. A small script copies the verified notes into the site's content folder and checks them against a list of every private name. If one slips through, the script fails and the content never reaches the site. Blog posts go through a similar check before they're published.

Getting the facts first made the design easier. I knew exactly how many projects each section held and what each one needed to say before I drew a single screen.

## A star map, with one colour that means something

The work falls into four groups: client work at Bista Solutions, apps I built and released myself, teaching and research, and writing as a hobby. I drew them as four galaxies on a star map. A WebGL starfield made with three.js sits behind every page, and each project is a docking port in its galaxy.

Everything on top of the starfield is drawn like an instrument: hairline rings, targeting brackets and small monospaced readouts. The palette is near-black space, three greys of ink and one red. Red is used only for what is live, current or moving: the active link, a focus outline, the moving part of an icon. Because it appears nowhere else, a visitor learns to read it without being told.

The light theme was a test of that system. Instead of inverting colours, it redraws the same map as ink on blue-silver paper. Because every colour on the site is a named token, switching themes is a change of tokens, not a second stylesheet. The switch itself grows the new theme out of the toggle button in a circle, using the View Transitions API where the browser supports it.

## Motion that the GPU can carry

Moving between galaxies plays a short film: docking doors for office work, a lens aperture for the research and teaching side, a page turning for the hobby. Each film covers the screen while Next.js builds the next page behind it.

Those two jobs compete. Building a page is work for the main thread, and any animation that also needs the main thread will stutter while it happens. So every film follows one rule, written at the top of the component:

```ts
// The jump between galaxies: one short film per galaxy, built from layers that only move or fade
// (transform and opacity on HTML elements), so the browser can keep them running on the compositor
// while the next page is being built on the main thread.
```

Transform and opacity can be animated by the compositor, the part of the browser that assembles layers on the GPU, without asking the main thread for anything. Width, height, filters on big layers and SVG redraws can't.

I learned how much that matters from the film I got wrong. My first animation for personal projects was a time tunnel: light flares rushing out of a core, with clock rings spinning toward you. It looked good on my desktop and stuttered on phones. When I counted, it moved about 22 full-screen layers, six of them under a blur filter. Its loops also doubled in speed when played from the header, with one clock hand turning every 80 milliseconds, which reads as stutter even when frames aren't dropped.

I first slimmed it down, then replaced it with something that fits the section better. Three device frames, a browser window, a desktop window and a phone, rise up, load their screens, light a red "live" dot and launch upward into points of light. It's about 20 small elements that only move and fade. Since then I count the layers in an animation, and the area they cover, before I judge it by how it looks on my own machine.

## A database with no server of mine

The site is mostly static, but a few things are live: a contact form, a guestbook where notes appear after I approve them, view counts on each page, and a line in the footer I can edit without a deploy. They run on Supabase's free plan.

There's no server code of mine between the browser and the database. The site uses only Supabase's publishable key, which is designed to be public. That means the database itself must enforce every rule, through Postgres row-level security and grants.

One surprise: new Supabase projects give the public role no table rights at all, so row-level security alone did nothing until I added grants. I made those grants as narrow as possible, down to the column:

```sql
grant insert (name, email, body) on public.messages to anon;
grant insert (name, body) on public.signals to anon;
```

Because the guestbook grant lists only `name` and `body`, a visitor can't even send the `approved` column. They can't approve their own note no matter what request they craft. A test script checks these rules against the live database with the same public key a visitor has, without writing any data.

I also have a small dashboard. Sign-in is a one-time link emailed to my address, and the database rule for "owner" is pinned to my account's ID as well as my email. New sign-ups are switched off, so nobody else can get a session at all.

## Attacking it before anyone else did

Before calling it finished, I spent a session attacking my own site. Nothing could leak private data, but I found ways to break things. The worst was simple. The spam limit on the contact form was one shared limit of 20 an hour, so one person sending 20 junk messages would block every real visitor for the hour. The view counter had a similar weakness: anyone could fill it with made-up page paths until real pages stopped being counted.

Fixing both meant telling visitors apart without trusting anything they send. The common `X-Forwarded-For` header is easy to fake, and I checked: a forged value came straight through. Supabase sits behind Cloudflare, though, and Cloudflare sets `cf-connecting-ip` itself and rejects requests that try to supply their own. So the limits now key on a salted hash of that header:

```sql
coalesce(current_setting('request.headers', true)::json ->> 'cf-connecting-ip', 'unknown')
```

Only the hash is stored, never the address, and the salt sits in a schema the public API can't reach. Each visitor can send three messages an hour, count a page once every six hours, and add at most five new paths a day. The same pass added headers that stop other sites from framing my pages, so nobody can trick me into clicking a button in my own dashboard.

## What I'd tell another developer building a portfolio

- Collect and verify the content before you design anything. If you can't name clients, enforce that with a check that fails, not with care.
- Give your colours jobs. One accent that only marks what is live does more than five that decorate.
- Build animations from transform and opacity, count the layers, and test on a phone, not only on your desktop.
- If the browser talks to your database directly, make the database the security boundary: narrow grants, row-level security, and a test that attacks it with the public key.
- Before you share the link, try to break your own site the way a bored stranger would.
