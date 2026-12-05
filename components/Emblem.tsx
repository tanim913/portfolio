// Each door's emblem: a line drawing of what is behind it, plus one moving part (red) that comes
// alive on hover — a scanner beam over a barcode, a heartbeat on a pharmacy portal, a hook that swings.
// 48-unit grid, 1.5 stroke, drawn like an instrument readout.

type E = { d: string; m: string; a: "scan" | "pulse" | "swing" | "blink" | "spin" | "rise" | "bob" | "slide"; o?: string };

const E: Record<string, E> = {
  // office
  drop: { d: "M24 7C30 16 35 22 35 29A11 11 0 0 1 13 29C13 22 18 16 24 7Z", m: "M19 30A5 5 0 0 0 24 35", a: "bob" },
  receipt: { d: "M13 6H35V42L31 39L27 42L23 39L19 42L13 38ZM18 14H30M18 20H30M18 26H26", m: "M18 32H30", a: "rise" },
  barcode: { d: "M8 12V36M12 12V36M15 12V36M20 12V36M23 12V36M28 12V36M30 12V36M35 12V36M40 12V36M5 8V12H9M43 8V12H39M5 40V36H9M43 40V36H39", m: "M6 24H42", a: "scan" },
  hook: { d: "M24 4V12M18 12H30V16H18Z", m: "M24 16V26A6 6 0 1 1 18 32M24 26V28", a: "swing", o: "24px 16px" },
  bulk: { d: "M6 30H20V42H6ZM22 30H36V42H22ZM14 18H28V30H14ZM40 14V26M36 18L40 14L44 18", m: "M6 12H20V18", a: "rise" },
  pulse: { d: "M6 10H42V38H6ZM6 30H42", m: "M8 22H16L19 14L24 30L28 18L31 22H40", a: "pulse" },
  shield: { d: "M24 5L39 11V22C39 32 32 39 24 43C16 39 9 32 9 22V11Z", m: "M17 23L22 28L31 18", a: "pulse" },
  tag: { d: "M8 8H24L42 26L26 42L8 24ZM15 15A2 2 0 1 0 15.1 15", m: "M22 26L26 22M26 30L30 26", a: "swing", o: "15px 15px" },
  key: { d: "M18 24A8 8 0 1 1 18 23.9ZM26 24H42M36 24V30M41 24V28", m: "M14 24A2 2 0 1 0 14.1 24", a: "spin", o: "18px 24px" },
  rail: { d: "M4 12H44M8 12V16M40 12V16M10 16V40M38 16V40", m: "M16 10V16M16 16C16 26 20 34 12 40", a: "slide" },
  variants: { d: "M6 6H18V18H6ZM18 6H30V18H18ZM30 6H42V18H30ZM6 18H18V30H6ZM18 18H30V30H18ZM30 18H42V30H30ZM6 30H18V42H6ZM18 30H30V42H18ZM30 30H42V42H30Z", m: "M20 20H28V28H20Z", a: "blink" },
  pin: { d: "M8 40H40M14 34L24 30L34 34", m: "M24 30C24 30 34 20 34 14A10 10 0 0 0 14 14C14 20 24 30 24 30ZM24 11A3 3 0 1 0 24.1 11", a: "bob" },
  spark: { d: "M8 40L16 32M32 16L40 8M8 8L16 16M32 32L40 40", m: "M24 12L27 21L36 24L27 27L24 36L21 27L12 24L21 21Z", a: "spin", o: "24px 24px" },
  // personal
  book: { d: "M6 12Q15 7 24 12Q33 7 42 12V38Q33 33 24 38Q15 33 6 38ZM24 12V38", m: "M24 12Q31 9 38 12V34Q31 31 24 34", a: "swing", o: "24px 24px" },
  die: { d: "M8 8H40V40H8Z", m: "M16 16A1.5 1.5 0 1 0 16.1 16M24 24A1.5 1.5 0 1 0 24.1 24M32 32A1.5 1.5 0 1 0 32.1 32M32 16A1.5 1.5 0 1 0 32.1 16M16 32A1.5 1.5 0 1 0 16.1 32", a: "spin", o: "24px 24px" },
  duel: { d: "M6 24A9 9 0 1 0 24 24A9 9 0 1 0 6 24M24 24A9 9 0 1 0 42 24A9 9 0 1 0 24 24", m: "M15 24H33", a: "pulse" },
  knight: { d: "M12 42H36M15 37H33M17 37C17 30 21 27 23 23L15 25L13 21L22 11L25 6L28 11C34 14 35 24 32 37", m: "M24 15A1.2 1.2 0 1 0 24.1 15", a: "blink" },
  octa: { d: "M17 5H31L43 17V31L31 43H17L5 31V17Z", m: "M24 12L34 30H14Z", a: "spin", o: "24px 24px" },
  latch: { d: "M12 22H36V42H12Z", m: "M17 22V15A7 7 0 0 1 31 15V22", a: "rise" },
  ember: { d: "M24 5C26 14 36 18 35 29C34 37 29 42 24 42C18 42 13 37 13 30C13 23 18 20 20 14C21 19 23 21 25 21C26 16 25 10 24 5Z", m: "M24 30C26 33 26 36 24 38C22 36 22 33 24 30Z", a: "blink" },
  code: { d: "M15 5H33Q36 5 36 8V40Q36 43 33 43H15Q12 43 12 40V8Q12 5 15 5ZM20 17L16 22L20 27M28 17L32 22L28 27", m: "M23 33H25", a: "blink" },
  coins: { d: "M11 14A13 5 0 0 0 37 14A13 5 0 0 0 11 14V22A13 5 0 0 0 37 22V14M11 22V30A13 5 0 0 0 37 30V22", m: "M11 30V38A13 5 0 0 0 37 38V30", a: "rise" },
  grid: { d: "M8 8H20V20H8ZM28 8H40V20H28ZM8 28H20V40H8Z", m: "M28 28H40V40H28Z", a: "blink" },
  upgrade: { d: "M8 42H40M14 34H34", m: "M24 30V8M15 17L24 8L33 17", a: "rise" },
  crate: { d: "M8 17L24 9L40 17V35L24 43L8 35ZM8 17L24 25L40 17M24 25V43", m: "M38 4L39 7L42 8L39 9L38 12L37 9L34 8L37 7Z", a: "blink" },
  wave: { d: "M8 21V27M14 15V33M20 9V39", m: "M26 16V32M32 11V37M38 20V28", a: "pulse" },
  play: { d: "M6 10H42V38H6Z", m: "M20 17V31L32 24Z", a: "blink" },
  lens: { d: "M9 5H27L35 13V43H9ZM27 5V13H35M14 19H28M14 25H22", m: "M28 31A6 6 0 1 0 28.1 31M32 35L39 42", a: "slide" },
  keys: { d: "M5 14H43V36H5ZM10 20H13M17 20H20M24 20H27M31 20H34M10 26H13M17 26H31M35 26H38", m: "M14 31H34", a: "blink" },
  radar: { d: "M24 6A18 18 0 1 0 24.1 6M24 14A10 10 0 1 0 24.1 14", m: "M24 24L36 12", a: "spin", o: "24px 24px" },
  // other
  slides: { d: "M6 8H42V32H6ZM24 32V40M16 42H32", m: "M12 26L20 18L26 22L36 13", a: "pulse" },
  board: { d: "M6 8H42V34H6ZM14 40L18 34M34 40L30 34", m: "M12 16H26M12 22H32M12 28H20", a: "rise" },
  xray: { d: "M24 6V40M24 14Q16 12 12 18Q8 30 12 38Q18 40 22 34V16M24 14Q32 12 36 18Q40 30 36 38Q30 40 26 34V16", m: "M6 26H42", a: "scan" },
  cap: { d: "M4 18L24 10L44 18L24 26ZM12 22V32Q24 40 36 32V22", m: "M44 18V30", a: "swing", o: "44px 18px" },
  joystick: { d: "M8 30H40V40H8ZM18 30V26H30V30", m: "M24 26V12M24 8A4 4 0 1 0 24.1 8", a: "swing", o: "24px 26px" },
  prism: { d: "M24 8L40 38H8Z", m: "M2 28L18 26M30 24L46 18M30 26L46 26M30 28L46 34", a: "pulse" },
  rain: { d: "M14 26A8 8 0 0 1 16 10A10 10 0 0 1 34 12A7 7 0 0 1 34 26Z", m: "M16 32L14 38M24 32L22 38M32 32L30 38", a: "rise" },
  bag: { d: "M10 16H38L36 42H12ZM18 16V12A6 6 0 0 1 30 12V16", m: "M18 24H30", a: "blink" },
  brackets: { d: "M16 10L6 24L16 38M32 10L42 24L32 38", m: "M27 12L21 36", a: "spin", o: "24px 24px" },
  quill: { d: "M38 6C26 8 16 18 12 34L10 42", m: "M38 6C36 16 30 24 18 30M12 34H24", a: "swing", o: "10px 42px" },
};

export default function Emblem({ name, size = 56 }: { name: string; size?: number }) {
  const e = E[name] ?? E.spark;
  return (
    <svg className={`emblem a-${e.a}`} viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <path className="emblem-base" d={e.d} />
      <path className="emblem-move" d={e.m} style={e.o ? { transformOrigin: e.o } : undefined} pathLength={e.a === "pulse" ? 100 : undefined} />
    </svg>
  );
}

export const emblemNames = Object.keys(E);
