"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { usePathname, useRouter } from "next/navigation";

// The jump between galaxies: one short film per galaxy, built from layers that only move or fade
// (transform and opacity on HTML elements), so the browser can keep them running on the compositor
// while the next page is being built on the main thread.
//   office   two docking-bay doors slide shut; gates in the door's chamfer shape (Odoo 15 to 20)
//            stream through the port window between them; the doors open onto the new page
//   personal a time tunnel: straight light flares rush out of a glowing core, clock-dial rings
//            twist toward you, the hands spin to a blur, and the light opens onto the new page
//   other    an eight-blade lens aperture twists shut, a scan line reads it, then it opens
//   hobby    a ruled page swings in on its spine, writes itself in ink, and turns away
//   notes    a source listing types itself and scrolls under a caret (the Dev notes header link)
// Each film covers the screen while the route changes behind it. Home entrances ([data-jump]) play it
// in full; header links ([data-jump][data-brief]) play it at double speed. Project doors (a.door) get
// only a short fade out; every page then rises in through app/template.tsx.

type Kind = "office" | "personal" | "other" | "hobby" | "notes";
type State = { kind: Kind; href: string; brief: boolean; x: number; y: number; out: boolean };

const KINDS: Kind[] = ["office", "personal", "other", "hobby", "notes"];
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const oct = (r: number) => {
  const c = r * 0.29;
  return `M${-r + c} ${-r}H${r - c}L${r} ${-r + c}V${r - c}L${r - c} ${r}H${-r + c}L${-r} ${r - c}V${-r + c}Z`;
};
const v = (o: Record<string, string | number>) => o as CSSProperties;

function Office({ brief }: { brief: boolean }) {
  return (
    <>
      <div className="jo-gates">
        {Array.from({ length: brief ? 4 : 6 }, (_, i) => (
          <div key={i} className={`jo-gate${i === 2 ? " hot" : ""}`} style={v({ "--i": i })}>
            <svg viewBox="-110 -110 220 220"><path d={oct(100)} /><text x={-60} y={-84}>ODOO {15 + i}</text></svg>
          </div>
        ))}
      </div>
      {(["l", "r"] as const).map((side) => (
        <div key={side} className={`jo-door ${side}`}>
          <i className="jo-edge up" />
          <svg className="jo-notch" viewBox="0 0 100 300" preserveAspectRatio="none"><path d="M100 0L0 150L100 300" /></svg>
          <i className="jo-edge dn" />
          <span className="jo-label">{side === "l" ? "Port /work" : "Odoo 15 → 20"}</span>
        </div>
      ))}
      <div className="jo-seam" />
      <div className="jo-lock"><i /><i /><i /><i /></div>
    </>
  );
}

// a clock face for the time tunnel: 60 ticks, longer every five
const DIAL = Array.from({ length: 60 }, (_, i) => {
  const a = (i / 60) * Math.PI * 2, r1 = 100, r2 = i % 5 ? 95 : 88;
  return `M${(Math.sin(a) * r1).toFixed(2)} ${(-Math.cos(a) * r1).toFixed(2)}L${(Math.sin(a) * r2).toFixed(2)} ${(-Math.cos(a) * r2).toFixed(2)}`;
}).join("");

// time-tunnel flares: per layer, a few straight radial streaks leaving the core. Each is drawn as a
// wide faint halo under a thin core with a bright head, so it reads as light leaving a soft flare
// behind it, without any blur filter (filters on big scaling layers are what made phones stutter).
const WARP = Array.from({ length: 4 }, (_, l) => {
  let cool = "", hot = "", heads = "";
  for (let i = 0; i < 12; i++) {
    const a = rnd(l * 100 + i) * Math.PI * 2, r = 6 + rnd(l * 100 + i + 50) * 34, len = 26 + rnd(l * 100 + i + 25) * 40;
    const pt = (t: number) => `${(Math.cos(a) * (r + len * t)).toFixed(1)} ${(Math.sin(a) * (r + len * t)).toFixed(1)}`;
    const seg = `M${pt(0)}L${pt(1)}`;
    if ((l * 12 + i) % 11 === 0) hot += seg; else cool += seg;
    heads += `M${pt(1)}l0.01 0`; // a round-capped dot: the flare's bright head
  }
  return { cool, hot, heads };
});

function Personal({ brief }: { brief: boolean }) {
  return (
    <>
      <div className="jt-walls" />
      <div className="jt-warp">
        {WARP.map((w, i) => (
          <div key={i} className="jt-warp-l" style={v({ "--i": i })}>
            <svg className="core" viewBox="-100 -100 200 200">
              <defs>
                <radialGradient id={`jt-c${i}`} gradientUnits="userSpaceOnUse" r={100}>
                  <stop offset="0.04" stopColor="currentColor" stopOpacity={0} />
                  <stop offset="0.45" stopColor="currentColor" stopOpacity={0.35} />
                  <stop offset="1" stopColor="currentColor" stopOpacity={1} />
                </radialGradient>
                <radialGradient id={`jt-h${i}`} gradientUnits="userSpaceOnUse" r={100}>
                  <stop offset="0.04" stopColor="var(--signal)" stopOpacity={0} />
                  <stop offset="1" stopColor="var(--signal)" stopOpacity={1} />
                </radialGradient>
              </defs>
              <path className="halo" d={w.cool} style={{ stroke: `url(#jt-c${i})` }} />
              <path d={w.cool} style={{ stroke: `url(#jt-c${i})` }} />
              <path d={w.hot} style={{ stroke: `url(#jt-h${i})` }} />
              <path className="head" d={w.heads} style={{ stroke: `url(#jt-c${i})` }} />
            </svg>
          </div>
        ))}
      </div>
      <div className="jt-rings">
        {Array.from({ length: brief ? 4 : 6 }, (_, i) => (
          <div key={i} className={`jt-ring${i === 3 ? " hot" : ""}`} style={v({ "--i": i, "--turn": `${i % 2 ? -1 : 1}` })}>
            <svg viewBox="-110 -110 220 220"><circle r={100} /><path d={DIAL} /></svg>
          </div>
        ))}
      </div>
      <div className="jt-core" />
      <div className="jt-clock"><i className="h" /><i className="m" /><b /></div>
      {!brief && <p className="jt-read">16 launches · time unwinding</p>}
      <div className="jt-flash" />
    </>
  );
}

function Other() {
  return (
    <>
      <div className="ji-iris">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="ji-arm" style={v({ "--i": i })}><div className="ji-blade"><i /></div></div>
        ))}
      </div>
      <div className="ji-reticle">
        <svg viewBox="-130 -130 260 260"><circle r={60} /><circle r={110} className="dash" /><path d="M-128 0H-80M80 0H128M0 -128V-80M0 80V128" /><circle r={4} cy={-110} className="dot" /></svg>
      </div>
      <div className="ji-scan" />
      <p className="ji-read">Scanning</p>
    </>
  );
}

function Hobby() {
  return (
    <div className="jh">
      <div className="jh-page">
        <svg viewBox="0 0 1000 620" preserveAspectRatio="xMinYMid meet">
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} className="jh-row" pathLength={1} style={v({ "--i": i })}
              d={`M130 ${110 + i * 52}${Array.from({ length: 6 }, (_, w) => `q${12 + rnd(i * 9 + w) * 10} ${-8 - rnd(w + i) * 6} ${30 + rnd(i * 7 + w) * 60} 0`).join("m12 0")}`} />
          ))}
        </svg>
        <i className="jh-nib" />
      </div>
    </div>
  );
}

// dev notes: a source listing types itself line by line and scrolls up under a caret, like a log
// being written; one line is the red "found it" moment. Every line is one div that only scales.
const LISTING = Array.from({ length: 26 }, (_, i) => ({ indent: [0, 1, 2, 2, 1, 2, 3, 1, 0, 1][i % 10], w: 0.22 + rnd(i * 3 + 7) * 0.5 }));

function Notes({ brief }: { brief: boolean }) {
  return (
    <div className="jn">
      <div className="jn-sheet">
        <div className="jn-list">
          {LISTING.map((l, i) => (
            <i key={i} className={i === 11 ? "hot" : undefined} style={v({ "--i": i, "--in": l.indent, "--w": l.w })} />
          ))}
        </div>
        <b className="jn-caret" />
      </div>
      {!brief && <p className="jn-read">Dev notes · written from real work</p>}
    </div>
  );
}

const ART: Record<Kind, (p: { brief: boolean }) => React.JSX.Element> = { office: Office, personal: Personal, other: Other, hobby: Hobby, notes: Notes };

export default function Jump() {
  const router = useRouter();
  const path = usePathname();
  const [s, setS] = useState<State | null>(null);
  const run = useRef<{ href: string; start: number; k: number; exiting: boolean } | null>(null);
  const timers = useRef<number[]>([]);

  const finish = useCallback(() => {
    const r = run.current;
    if (!r || r.exiting) return;
    r.exiting = true;
    const root = document.documentElement;
    root.classList.remove("jumping");
    delete root.dataset.jump;
    setS((p) => (p ? { ...p, out: true } : p));
    timers.current.push(window.setTimeout(() => {
      run.current = null;
      setS(null);
    }, 760 * r.k));
  }, []);

  // arrival: once the new route is on screen and the "in" half has played, uncover it
  useEffect(() => {
    document.documentElement.classList.remove("leaving");
    const r = run.current;
    if (!r || path !== r.href) return;
    const wait = Math.max(0, r.start + 950 * r.k - performance.now());
    timers.current.push(window.setTimeout(finish, wait));
  }, [path, finish]);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const onClick = (e: MouseEvent) => {
      if (reduce.matches || run.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      // a project door: a short fade out before the dossier rises in (no cover, no galaxy)
      const door = (e.target as Element | null)?.closest<HTMLAnchorElement>("a.door");
      const to = door?.getAttribute("href");
      if (door && to?.startsWith("/") && to !== location.pathname) {
        e.preventDefault();
        router.prefetch(to);
        document.documentElement.classList.add("leaving");
        timers.current.push(window.setTimeout(() => router.push(to), 180));
        timers.current.push(window.setTimeout(() => document.documentElement.classList.remove("leaving"), 3000));
        return;
      }
      const a = (e.target as Element | null)?.closest<HTMLAnchorElement>("a[data-jump]");
      const kind = a?.dataset.jump as Kind | undefined;
      const href = a?.getAttribute("href");
      if (!a || !kind || !KINDS.includes(kind) || !href || href === location.pathname) return;
      e.preventDefault(); // Next's <Link> skips its own navigation when the click is already handled
      const brief = a.hasAttribute("data-brief");
      const k = brief ? 0.5 : 1;
      const box = (a.querySelector("[data-galaxy]") ?? a).getBoundingClientRect();
      const x = box.left + box.width / 2, y = box.top + box.height / 2;
      const me = { href, start: performance.now(), k, exiting: false };
      run.current = me;
      router.prefetch(href);
      const root = document.documentElement;
      root.classList.add("jumping");
      root.dataset.jump = kind;
      setS({ kind, href, brief, x, y, out: false });
      timers.current.push(window.setTimeout(() => router.push(href), 480 * k));
      timers.current.push(window.setTimeout(() => run.current === me && finish(), 5000)); // never strand the visitor
    };
    document.addEventListener("click", onClick, true);
    const t = timers.current;
    return () => {
      document.removeEventListener("click", onClick, true);
      t.forEach(clearTimeout);
    };
  }, [router, finish]);

  if (!s) return null;
  const Art = ART[s.kind];
  return (
    <div className={`jump jump-${s.kind}${s.brief ? " brief" : ""}${s.out ? " out" : ""}`} style={v({ "--x": `${s.x}px`, "--y": `${s.y}px` })} aria-hidden="true">
      <Art brief={s.brief} />
    </div>
  );
}
