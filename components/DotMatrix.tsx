// Numerals on a 5x7 dot-matrix grid, like an instrument panel. Unlit dots stay faintly visible.

const GLYPHS: Record<string, string[]> = {
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
};

export default function DotMatrix({ value, cell = 8, label }: { value: string; cell?: number; label: string }) {
  const chars = value.split("").filter((c) => GLYPHS[c]);
  const w = (chars.length * 6 - 1) * cell;
  const h = 7 * cell;
  const r = cell * 0.36;
  const lit: [number, number][] = [];
  const dim: [number, number][] = [];
  chars.forEach((ch, i) =>
    GLYPHS[ch].forEach((row, y) =>
      row.split("").forEach((bit, x) => (bit === "1" ? lit : dim).push([(i * 6 + x + 0.5) * cell, (y + 0.5) * cell])),
    ),
  );
  return (
    <svg className="dots" viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-label={label}>
      <g className="dots-dim">{dim.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r * 0.45} />)}</g>
      <g className="dots-lit">
        {lit.map(([x, y], i) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} style={{ ["--d" as string]: `${i * 18}ms` }} />)}
      </g>
    </svg>
  );
}

for (const [k, rows] of Object.entries(GLYPHS)) {
  if (rows.length !== 7 || rows.some((r) => !/^[01]{5}$/.test(r))) throw new Error(`bad glyph ${k}`);
}
