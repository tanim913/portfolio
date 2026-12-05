"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { usePathname, useRouter } from "next/navigation";

// The jump between galaxies: one short film per galaxy, built from layers that only move or fade
// (transform and opacity on HTML elements), so the browser can keep them running on the compositor
// while the next page is being built on the main thread.
//   office   two docking-bay doors slide shut; gates in the door's chamfer shape (Odoo 15 to 20)
//            stream through the port window between them; the doors open onto the new page
//   personal three apps (web, desktop, phone) rise as device frames, load and go live, then launch
//            upward into points of light as the new page opens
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

// personal: "ship it". Three apps (web, desktop, phone) rise out of the galaxy as hairline device
// frames, their screens load, each lights its red "live" dot, and on arrival they launch upward and
// shrink into points of light, joining the cluster. Small layers that only move, scale and fade.
const DEVICES = [
  { kind: "web", w: "58vmin", h: "38vmin", lines: [0.92, 0.55, 0.78, 0.4] },
  { kind: "desk", w: "50vmin", h: "33vmin", lines: [0.7, 0.9, 0.5, 0.65] },
  { kind: "phone", w: "22vmin", h: "44vmin", lines: [0.8, 0.6, 0.85, 0.5, 0.7] },
];

function Personal({ brief }: { brief: boolean }) {
  return (
    <>
      <div className="jl-sky" />
      {DEVICES.map((d, i) => (
        <div key={d.kind} className={`jl-dev jl-${d.kind}`} style={v({ "--i": i, "--w": d.w, "--h": d.h })}>
          <i className="jl-chrome" />
          {d.lines.map((l, j) => <i key={j} className="jl-line" style={v({ "--j": j, "--l": l })} />)}
          <b className="jl-live" />
        </div>
      ))}
      {!brief && <p className="jl-read">17 launches · web · desktop · mobile</p>}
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
