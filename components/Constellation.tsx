import { inGalaxy, pathOf } from "@/app/registry";

// The apps I've released, charted as three constellations. Each star links to its entry below.

const CENTERS: [number, number][] = [
  [175, 170],
  [500, 360],
  [825, 170],
];
// a fixed star pattern per cluster (unit offsets), so labels never collide whatever the names are
const PATTERN: [number, number][] = [[0, 0], [-0.7, -0.55], [0.65, -0.75], [-0.75, 0.6], [0.7, 0.45], [-0.1, -1], [0.1, 1]];

export default function Constellation() {
  return (
    <svg className="const" viewBox="0 0 1000 540" role="img" aria-label="Map of my own projects, in three groups: web, mobile, and AI, desktop and tools">
      <g className="const-grid" aria-hidden="true">
        {[90, 180, 270].map((r) => (
          <ellipse key={r} cx={500} cy={270} rx={r * 1.9} ry={r * 0.95} />
        ))}
        <path d="M0 270H1000M500 0V540" />
      </g>
      {["Web", "Mobile", "AI & tools"].map((name, gi) => {
        const b = { id: name, title: name, projects: inGalaxy("personal").filter((e) => e.group === name) };
        const [cx, cy] = CENTERS[gi];
        const stars = b.projects.map((p, i) => ({ p, x: cx + PATTERN[i][0] * 95, y: cy + PATTERN[i][1] * 105 }));
        return (
          <g key={b.id} className="const-group">
            <path className="const-line" d={stars.map((s, i) => `${i ? "L" : "M"}${s.x.toFixed(1)} ${s.y.toFixed(1)}`).join("")} />
            {stars.map((s) => (
              <a key={s.p.title} href={pathOf(s.p)} className="const-star" data-featured={s.p.featured || undefined}>
                <title>{s.p.title}</title>
                {s.p.featured && <path className="const-flare" d={`M${s.x - 14} ${s.y}H${s.x + 14}M${s.x} ${s.y - 14}V${s.y + 14}`} />}
                <circle cx={s.x} cy={s.y} r={s.p.featured ? 5.5 : 3.4} />
                <circle className="const-hit" cx={s.x} cy={s.y} r={16} />
                <text className="const-label" x={s.x < cx ? s.x - 12 : s.x + 12} y={s.y - 10} textAnchor={s.x < cx ? "end" : "start"}>{s.p.title.replace(" (contribution)", "")}</text>
              </a>
            ))}
            <text className="const-name" x={cx} y={gi === 1 ? 520 : 34} textAnchor="middle">
              {b.title.toUpperCase()} · {String(b.projects.length).padStart(2, "0")}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
