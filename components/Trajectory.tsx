"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type P = { x: number; y: number };
type Lenis = { scrollTo: (t: number, o?: object) => void; stop: () => void; start: () => void };

const PROBE_LINE = 0.62; // the probe flies at 62% of the viewport height
const LAUNCH = Date.UTC(2022, 7, 1); // first day at Bista Solutions, Aug 2022
const NAMES: Record<string, string> = {
  odoo: "Odoo 15-20",
  web: "Web",
  mobile: "Mobile",
  tools: "AI & tools",
  teach: "Teaching",
  research: "Research",
};

function elapsed() {
  const now = new Date();
  const start = new Date(LAUNCH);
  let m = (now.getUTCFullYear() - start.getUTCFullYear()) * 12 + now.getUTCMonth() - start.getUTCMonth();
  if (now.getUTCDate() < start.getUTCDate()) m--;
  const d = Math.floor((now.getTime() - Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + m, 1)) / 864e5);
  return `T+ ${Math.floor(m / 12)}Y ${String(m % 12).padStart(2, "0")}M ${String(d).padStart(2, "0")}D`;
}

// Routing: vertical, then a 45° jog, then vertical into the next waypoint. y never decreases,
// so the probe can find its place on the trajectory by height alone.
export function route(pts: P[]): string {
  if (!pts.length) return "";
  let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const dx = b.x - a.x;
    const dy = Math.max(0, b.y - a.y);
    if (Math.abs(dx) < 0.5) {
      d += `L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      continue;
    }
    // stay in the lane until just above the next waypoint, then turn: a short 45° jog and,
    // if the jump is wider than that, a level run (keeps the line out of the text it passes)
    const yEnd = Math.max(a.y, b.y - Math.min(28, dy));
    const diag = Math.min(Math.abs(dx), yEnd - a.y, 48);
    const y1 = yEnd - diag;
    const x1 = a.x + Math.sign(dx) * diag;
    d += `L${a.x.toFixed(1)} ${y1.toFixed(1)}L${x1.toFixed(1)} ${yEnd.toFixed(1)}`;
    if (Math.abs(dx) > diag) d += `L${b.x.toFixed(1)} ${yEnd.toFixed(1)}`;
    d += `L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  }
  return d;
}

function lengthAtY(path: SVGPathElement, total: number, y: number) {
  let lo = 0;
  let hi = total;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (path.getPointAtLength(mid).y < y) lo = mid;
    else hi = mid;
  }
  return lo;
}

export default function Trajectory() {
  const svgRef = useRef<SVGSVGElement>(null);
  const clipRef = useRef<SVGRectElement>(null);
  const probeRef = useRef<SVGGElement>(null);
  const last = useRef({ y: 0, t: 0, v: 0 });
  const trunkRef = useRef<SVGPathElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const geo = useRef({ top: 0, sew: [] as { el: Element; y: number }[], sections: [] as { id: string; top: number; bottom: number }[] });
  const [paths, setPaths] = useState<{ id: string; d: string }[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [touring, setTouring] = useState(false);

  const update = useCallback(() => {
    const svg = svgRef.current;
    const trunk = trunkRef.current;
    if (!svg || !trunk || !clipRef.current || !probeRef.current) return;
    const g = geo.current;
    // ?flown shows the whole trajectory as flown (for review captures and print).
    const y = location.search.includes("flown") ? Infinity : window.scrollY + innerHeight * PROBE_LINE - g.top;
    clipRef.current.setAttribute("height", String(Number.isFinite(y) ? Math.max(0, y) : size.h || 1e6));

    const total = trunk.getTotalLength();
    const L = lengthAtY(trunk, total, y);
    const p = trunk.getPointAtLength(L);
    const q = trunk.getPointAtLength(Math.min(total, L + 3));
    const deg = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI || 90;
    probeRef.current.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${deg.toFixed(1)})`);

    for (const s of g.sew) s.el.classList.toggle("is-reached", s.y < y);
    const sec = g.sections.find((s) => y >= s.top && y < s.bottom) ?? g.sections[0];
    const id = sec?.id ?? "odoo";
    document.querySelectorAll("[data-nav]").forEach((a) => {
      if ((a as HTMLElement).dataset.nav === id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    document.documentElement.style.setProperty("--sy", `${-window.scrollY}px`);

    const hud = hudRef.current;
    if (hud) {
      hud.toggleAttribute("data-on", window.scrollY > innerHeight * 0.55);
      const set = (k: string, v: string) => {
        const el = hud.querySelector(`[data-k="${k}"]`);
        if (el && el.textContent !== v) el.textContent = v;
      };
      const pad = (n: number, w = 4) => String(Math.max(0, Math.round(n))).padStart(w, "0");
      const now = performance.now();
      const dt = Math.max(16, now - last.current.t);
      const v = Math.abs(window.scrollY - last.current.y) / (dt / 1000);
      last.current = { y: window.scrollY, t: now, v: last.current.v * 0.8 + v * 0.2 };
      set("met", elapsed());
      set("alt", `${pad(p.y, 5)} PX`);
      set("vel", `${pad(last.current.v, 4)} PX/S`);
      set("wpt", NAMES[id]);
      set("pc", `${pad((L / total) * 100, 3)}%`);
    }
  }, [size.h]);

  const measure = useCallback(() => {
    const svg = svgRef.current;
    const host = svg?.parentElement;
    if (!svg || !host) return;
    const hr = host.getBoundingClientRect();
    const groups = new Map<string, P[]>();
    document.querySelectorAll<HTMLElement>("[data-knot]").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (!r.width && !r.height) return;
      const p = { x: r.left + r.width / 2 - hr.left, y: r.top + r.height / 2 - hr.top };
      for (const id of el.dataset.knot!.split(" ")) {
        if (!groups.has(id)) groups.set(id, []);
        groups.get(id)!.push(p);
      }
    });
    geo.current.top = hr.top + window.scrollY;
    geo.current.sew = [...document.querySelectorAll("[data-reach]")].map((el) => ({
      el,
      y: el.getBoundingClientRect().top - hr.top + 24,
    }));
    geo.current.sections = [...document.querySelectorAll<HTMLElement>("[data-section]")].map((el) => {
      const r = el.getBoundingClientRect();
      return { id: el.dataset.section!, top: r.top - hr.top, bottom: r.bottom - hr.top };
    });
    setSize({ w: host.scrollWidth, h: host.scrollHeight });
    setPaths([...groups].map(([id, pts]) => ({ id, d: route(pts) })));
  }, []);

  useEffect(() => {
    let raf = 0;
    const schedule = (fn: () => void) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(fn);
    };
    const onScroll = () => schedule(update);
    const ro = new ResizeObserver(() => schedule(measure));
    const host = svgRef.current?.parentElement;
    if (host) ro.observe(host);
    document.fonts?.ready.then(() => schedule(measure));
    measure();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, [measure, update]);

  useEffect(() => {
    update();
  }, [paths, update]);

  // Autopilot: an unattended tour that flies the whole page.
  const stop = useCallback(() => {
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    if (lenis) {
      lenis.scrollTo(window.scrollY, { immediate: true, force: true });
    }
    setTouring(false);
  }, []);
  const run = useCallback(() => {
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    const end = document.documentElement.scrollHeight - innerHeight;
    const dist = end - window.scrollY;
    if (dist < 40) return;
    setTouring(true);
    if (!lenis) {
      window.scrollTo({ top: end, behavior: "smooth" });
      return;
    }
    lenis.scrollTo(end, {
      duration: Math.min(60, Math.max(14, dist / 240)),
      easing: (t: number) => t,
      force: true,
      onComplete: () => setTouring(false),
    });
  }, []);

  useEffect(() => {
    const onTour = () => run();
    const interrupt = () => touring && stop();
    addEventListener("tour", onTour);
    addEventListener("wheel", interrupt, { passive: true });
    addEventListener("touchstart", interrupt, { passive: true });
    addEventListener("keydown", interrupt);
    return () => {
      removeEventListener("tour", onTour);
      removeEventListener("wheel", interrupt);
      removeEventListener("touchstart", interrupt);
      removeEventListener("keydown", interrupt);
    };
  }, [run, stop, touring]);

  const trunk = paths.find((p) => p.id === "odoo");
  return (
    <>
      <svg ref={svgRef} className="threads" width={size.w} height={size.h} viewBox={`0 0 ${size.w || 1} ${size.h || 1}`} aria-hidden="true">
        <defs>
          <clipPath id="sewn">
            <rect ref={clipRef} x={0} y={0} width={size.w} height={0} />
          </clipPath>
        </defs>
        <g className="planned">
          {paths.map((p) => (
            <path key={p.id} d={p.d} />
          ))}
        </g>
        <g clipPath="url(#sewn)">
          {paths.map((p) => (
            <path key={p.id} className={p.id === "odoo" ? "flown trunk" : "flown"} d={p.d} ref={p.id === "odoo" ? trunkRef : undefined} />
          ))}
          {trunk && <path className="pulse" d={trunk.d} pathLength={1000} />}
        </g>
        <g ref={probeRef} className="probe">
          <circle className="probe-ring" r={16} />
          <path className="probe-trail" d="M-46 0H-14" />
          <path className="probe-body" d="M9 0L-7 -6L-3 0L-7 6Z" />
          <circle className="probe-light" r={2.2} cx={-1} />
        </g>
      </svg>
      <aside className="hud" ref={hudRef} aria-label="Mission telemetry">
        <div className="hud-read" aria-hidden="true">
          <p><span>MET</span><output data-k="met">T+ 0Y 00M 00D</output></p>
          <p><span>ALT</span><output data-k="alt">00000 PX</output></p>
          <p><span>VEL</span><output data-k="vel">0000 PX/S</output></p>
          <p><span>WPT</span><output data-k="wpt">{NAMES.odoo}</output> <output data-k="pc">000%</output></p>
        </div>
        <button type="button" className="hud-run" aria-pressed={touring} onClick={touring ? stop : run}>
          <svg viewBox="0 0 16 16" width={14} height={14} aria-hidden="true">
            {touring ? <path d="M4 3H7V13H4ZM9 3H12V13H9Z" /> : <path d="M4 2.5L13 8L4 13.5Z" />}
          </svg>
          {touring ? "Abort autopilot" : "Autopilot"}
        </button>
      </aside>
      <div className="ruler" aria-hidden="true"><i /></div>
    </>
  );
}

// Self-check of the router: every vertex keeps y non-decreasing.
{
  const d = route([{ x: 0, y: 0 }, { x: 100, y: 300 }, { x: 40, y: 330 }, { x: 40, y: 600 }]);
  const ys = [...d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map((m) => Number(m[2]));
  if (ys.some((v, i) => i && v < ys[i - 1])) throw new Error("route: y decreased");
}
