
// The portrait seen through an observatory scope: a degree dial, a reticle and the target's coordinates.
const C = 300;
const polar = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
};

const ticks = Array.from({ length: 180 }, (_, i) => {
  const deg = i * 2;
  const long = deg % 30 === 0;
  const mid = deg % 10 === 0;
  const [x1, y1] = polar(236, deg);
  const [x2, y2] = polar(long ? 256 : mid ? 249 : 243, deg);
  return `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
}).join("");

const labels = Array.from({ length: 12 }, (_, i) => {
  const [x, y] = polar(274, i * 30);
  return { x, y, t: String(i * 30).padStart(3, "0") };
});

export default function Scope() {
  return (
    <figure className="scope">
      <div className="scope-frame">
        <svg className="scope-art" viewBox="0 0 600 600" aria-hidden="true">
          <g className="scope-dial">
            <path d={ticks} />
            {labels.map((l) => (
              <text key={l.t} x={l.x} y={l.y} textAnchor="middle" dominantBaseline="middle">{l.t}</text>
            ))}
          </g>
          <circle className="scope-ring" cx={C} cy={C} r={214} />
          <circle className="scope-ring faint" cx={C} cy={C} r={290} />
          <path className="scope-cross" d="M0 300H70M530 300H600M300 0V70M300 530V600M300 82V96M300 504V518M82 300H96M504 300H518" />
          <path className="scope-corner" d="M8 40V8H40M560 8H592V40M592 560V592H560M40 592H8V560" />
          <circle className="scope-lock" cx={C} cy={C} r={226} pathLength={100} />
        </svg>
        <div className="portrait" data-portrait>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/portrait-960.webp" alt="K. M. Azizullah Tanim, smiling, in a navy blazer and white shirt" width={960} height={960} />
        </div>
        <p className="scope-tag tl">Target 001</p>
        <p className="scope-tag bl">23.81° N · 90.41° E</p>
        <p className="scope-tag br">Dhaka · UTC+6</p>
      </div>
    </figure>
  );
}
