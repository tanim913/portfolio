import Link from "next/link";
import Decode from "@/components/Decode";
import Scope from "@/components/Scope";
import Door from "@/components/Door";
import SkillDeck from "@/components/SkillDeck";
import JsonLd from "@/components/JsonLd";
import { SITE } from "@/lib/site";
import { CV, entries, galaxies, inGalaxy, pathOf } from "./registry";
import { person, tools } from "./content";

const SELECTED = ["branded-merchandise-b2b-commerce", "telehealth-pharmacy-platform", "tools-distributor-dealer-commerce", "treader", "emberwit", "odoo-migrate-to-20"];
const NOW = [
  { k: "In flight", t: "Moving a telehealth platform to Odoo 20", d: "Portal and website rewritten for Owl 3 and Interactions, tested side by side with the old system.", href: "/work/telehealth-pharmacy-platform" },
  { k: "In flight", t: "Teaching Odoo 19 at Ntech Academy", d: "A course I designed, from Python basics to Owl and reports, plus an AI-in-Odoo workshop.", href: "/beyond/odoo-course" },
  { k: "Docked", t: "Releasing my own apps", d: "Web, Android and desktop releases with public builds and sites, all open source.", href: "/launches" },
];

const IDENTITY = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE}/#person`,
      name: person.name,
      url: SITE,
      image: `${SITE}/img/portrait-960.webp`,
      jobTitle: "Software developer",
      description: "Odoo and full-stack developer in Dhaka, Bangladesh.",
      worksFor: { "@type": "Organization", name: "Bista Solutions" },
      address: { "@type": "PostalAddress", addressLocality: "Dhaka", addressCountry: "BD" },
      knowsAbout: ["Odoo", "Python", "Owl", "Next.js", "Flutter", "PostgreSQL"],
      sameAs: [person.github, person.linkedin],
    },
    { "@type": "WebSite", "@id": `${SITE}/#site`, url: SITE, name: person.name, inLanguage: "en", publisher: { "@id": `${SITE}/#person` } },
  ],
};

export default function Home() {
  return (
    <>
      <JsonLd data={IDENTITY} />
      <div className="preloader" aria-hidden="true">
        <ol className="boot">
          <li><span>Systems check</span><b>OK</b></li>
          <li><span>Odoo 15 → 20</span><b>OK</b></li>
          <li><span>Four galaxies</span><b>OK</b></li>
          <li><span>Navigation</span><b>Locked</b></li>
        </ol>
        <p className="pre-count" />
        <i className="pre-bar" />
      </div>

      <section className="hero wrap" aria-labelledby="name">
        <Scope />
        <div className="hero-copy">
          <h1 id="name" className="name">
            <span><Decode text="K. M. Azizullah" delay={1700} /></span> <span><Decode text="Tanim" delay={2000} duration={700} /></span>
          </h1>
          <p className="role">Software developer · Odoo and full stack</p>
          <p className="lede">
            I build the parts of Odoo that customers touch, and I have shipped client work on every version from 15 to
            20. Outside client work I design, build and release my own web, mobile and AI apps, I teach Odoo 19, and I
            write as a hobby.
          </p>
          <div className="actions">
            <a className="btn btn-primary" href="#galaxies">
              Choose a galaxy
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" className="arrow"><path d="M8 2V13M3.5 8.5L8 13L12.5 8.5" /></svg>
            </a>
            <a className="btn" href={CV} download>
              Download CV
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" className="arrow"><path d="M8 2V11M4 7.5L8 11.5L12 7.5M3 14H13" /></svg>
            </a>
            <a className="btn btn-quiet" href={`mailto:${person.email}`}>{person.email}</a>
          </div>
          <a className="fold-cue" href="#galaxies">Four galaxies below <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M8 2V13M3.5 8.5L8 13L12.5 8.5" /></svg></a>
          <dl className="facts">
            <div><dt>Since</dt><dd>Aug 2022</dd></div>
            <div><dt>Based in</dt><dd>Dhaka · UTC+6</dd></div>
            <div><dt>Odoo</dt><dd>Versions 15 to 20</dd></div>
            <div><dt>Also ships</dt><dd>Web, Android, desktop</dd></div>
          </dl>
        </div>
      </section>

      <section className="band wrap" aria-labelledby="sel-h">
        <div className="band-head">
          <h2 id="sel-h">Selected missions</h2>
          <p className="lede">Six systems worth opening first. Each door leads to the full story: the need, the flow and how it works.</p>
        </div>
        <div className="doors doors-home">
          {SELECTED.map((s) => entries.find((e) => e.slug === s)!).map((e) => (
            <Door key={e.slug} href={pathOf(e)} {...e} galaxy={e.galaxy} group={e.group} featured={false} />
          ))}
        </div>
      </section>

      <section className="band band-deck" aria-labelledby="deck-h">
        <div className="band-head wrap">
          <h2 id="deck-h">Skill deck</h2>
          <p className="lede">Every skill hangs on the work that proves it. Point at a card to stop it; click to open that work.</p>
        </div>
        <SkillDeck />
      </section>

      <section className="band wrap" aria-labelledby="now-h">
        <div className="band-head">
          <h2 id="now-h">Now in orbit</h2>
          <p className="lede">What I&apos;m working on this month.</p>
        </div>
        <ul className="now">
          {NOW.map((n) => (
            <li key={n.t}>
              <Link href={n.href} className="now-card">
                <span className="now-k"><i />{n.k}</span>
                <span className="now-t">{n.t}</span>
                <span className="now-d">{n.d}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="galaxies" className="galaxies wrap" aria-labelledby="gal-h">
        <h2 id="gal-h">Four galaxies. Pick one to enter.</h2>
        <ul className="gal-grid">
          {galaxies.map((g) => (
            <li key={g.id}>
              <Link href={g.path} className="gal" data-kind={g.id} data-jump={g.id}>
                <span className="gal-view" data-galaxy={g.id} aria-hidden="true" />
                <span className="gal-text">
                  <span className="gal-name">{g.name}</span>
                  <span className="meta">{g.specialty}</span>
                  <span className="gal-line">{g.tagline}</span>
                  {g.id !== "hobby" && (
                    <span className="gal-peek">{inGalaxy(g.id).slice(0, 4).map((e) => e.title).join(" · ")}</span>
                  )}
                  <span className="door-go">Enter the galaxy <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M3 8H13M9 4L13 8L9 12" /></svg></span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="band wrap" aria-labelledby="edu-h">
        <Link href="/beyond/education" className="now-card edu-card">
          <span className="now-k"><i />Education</span>
          <span id="edu-h" className="now-t">Education and certificates</span>
          <span className="now-d">B.Sc. in Computer Science and Engineering, AUST, 2017–2022 · CGPA 3.013 / 4. Degree, results and certificates inside.</span>
          <span className="door-go">Open <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M3 8H13M9 4L13 8L9 12" /></svg></span>
        </Link>
      </section>

      <section className="band wrap" aria-labelledby="inst-h">
        <div className="band-head">
          <h2 id="inst-h">Instruments</h2>
          <p className="lede">What I reach for, grouped the way I use it.</p>
        </div>
        <dl className="instruments">
          {tools.map((t, i) => (
            <div key={t.area} className="inst">
              <dt><span className="inst-n">{String(i + 1).padStart(2, "0")}</span>{t.area}</dt>
              <dd>{t.items}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="contact wrap" aria-labelledby="contact-h">
        <span className="knot knot-tie" />
        <h2 id="contact-h">Need assistance with Odoo or full‑stack development?</h2>
        <p className="lede">Email is the fastest way to reach me. LinkedIn and GitHub work too.</p>
        <a className="mail" href={`mailto:${person.email}`}>{person.email}</a>
        <p className="actions center">
          <a className="btn" href={CV} download>Download my CV (PDF)</a>
          <a className="btn" href={person.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a className="btn" href={person.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        </p>
      </section>
    </>
  );
}
