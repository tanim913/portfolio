import Link from "next/link";
import Emblem from "./Emblem";

// A door into one project: a portal ring around the project's emblem, its meta and one line.
function hash(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

export default function Door({ href, title, meta, short, emblem, featured, external, galaxy = "office", group }: {
  href: string; title: string; meta: string; short: string; emblem: string; featured?: boolean; external?: boolean; galaxy?: string; group?: string;
}) {
  const code = galaxy === "office" && group && /^\d+$/.test(group) ? group : null; // the Odoo version, read out big
  // every port is built differently: ring count, an orbit's tilt and ellipse, tick marks, where the satellite sits
  const h = hash(title);
  const rings = 1 + (h % 3);
  const tilt = (h >>> 3) % 180;
  const squash = 0.35 + ((h >>> 9) % 40) / 100;
  const ticks = (h >>> 13) % 2 === 0;
  const sat = (h >>> 17) % 360;
  const port = `${h.toString(16).slice(-4).toUpperCase()}`;
  const body = (
    <>
      <span className="door-bg" aria-hidden="true" />
      <span className="door-id" aria-hidden="true">Port {port} · dock ready</span>
      <span className="door-mark" aria-hidden="true"><Emblem name={emblem} size={featured ? 220 : 170} /></span>
      {code && <span className="door-code" aria-hidden="true">{code}</span>}
      <span className="door-portal" aria-hidden="true">
        <svg className="door-ring" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="47" className="ring-a" />
          {rings > 1 && <circle cx="50" cy="50" r="41" className="ring-b" />}
          {rings > 2 && <ellipse cx="50" cy="50" rx="49" ry={49 * squash} className="ring-c" transform={`rotate(${tilt} 50 50)`} />}
          {ticks && <path className="ring-ticks" d="M50 0V6M50 94V100M0 50H6M94 50H100" />}
          <g style={{ transform: `rotate(${sat}deg)`, transformOrigin: "50px 50px" }}><circle cx="50" cy="3" r="2.2" className="ring-dot" /></g>
        </svg>
        <Emblem name={emblem} size={featured ? 50 : 42} />
      </span>
      <span className="door-text">
        <span className="door-title">{title}</span>
        <span className="door-meta">{meta}</span>
        <span className="door-line">{short}</span>
        <span className="door-go">{external ? "Open" : "Enter"} <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M3 8H13M9 4L13 8L9 12" /></svg></span>
      </span>
    </>
  );
  const cls = `door door-${galaxy}${featured ? " door-featured" : ""}`;
  return external ? (
    <a className={cls} href={href} target="_blank" rel="noopener noreferrer">{body}</a>
  ) : (
    <Link className={cls} href={href}>{body}</Link>
  );
}
