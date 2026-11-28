"use client";

import { useEffect, useRef } from "react";

// Text that decodes from random glyphs into the real words, left to right. The real text is
// server-rendered, so without JavaScript (or with reduced motion) it simply reads as written.
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>-_+*";

export default function Decode({ text, delay = 0, duration = 1100 }: { text: string; delay?: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const start = performance.now() + delay;
    const tick = (t: number) => {
      const p = Math.max(0, Math.min(1, (t - start) / duration));
      const fixed = Math.floor(p * text.length);
      let out = text.slice(0, fixed);
      for (let i = fixed; i < text.length; i++) out += text[i] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      el.textContent = out;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // if frames are throttled (background tab), still end on the real text
    const done = setTimeout(() => {
      cancelAnimationFrame(raf);
      el.textContent = text;
    }, delay + duration + 400);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(done);
    };
  }, [text, delay, duration]);

  return (
    <span className="decode">
      <span className="sr">{text}</span>
      <span ref={ref} aria-hidden="true">{text}</span>
    </span>
  );
}
