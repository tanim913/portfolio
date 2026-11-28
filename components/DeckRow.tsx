"use client";

import { useEffect, useRef } from "react";

// One drifting row of the skill deck. Drifts on its own; grab it to slide left or right, with momentum.
// A drag never fires the card's link; a short tap still does.
export default function DeckRow({ dir, label, children }: { dir: 1 | -1; label: string; children: React.ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const r = row.current;
    const t = track.current;
    if (!r || !t) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const drift = reduce ? 0 : 28 * dir; // px per second
    let x = 0;
    let v = 0; // momentum after a throw
    let half = t.scrollWidth / 2;
    let drag: { id: number; startX: number; lastX: number; lastT: number; moved: number } | null = null;
    let hover = false;
    let raf = 0;
    let last = performance.now();

    const wrap = () => {
      if (half <= 0) return;
      while (x <= -half) x += half;
      while (x > 0) x -= half;
    };
    const tick = (now: number) => {
      const dt = Math.min(0.25, (now - last) / 1000); // steady speed even on slow frames; capped after a tab switch
      last = now;
      if (!drag) {
        x += v * dt + (hover ? 0 : -drift * dt);
        v *= Math.pow(0.04, dt); // momentum decays
        if (Math.abs(v) < 2) v = 0;
      }
      wrap();
      t.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      raf = requestAnimationFrame(tick);
    };

    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, startX: e.clientX, lastX: e.clientX, lastT: performance.now(), moved: 0 };
      v = 0;
    };
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.lastX;
      const now = performance.now();
      drag.moved += Math.abs(dx);
      if (drag.moved > 6 && !r.hasPointerCapture(e.pointerId)) {
        r.setPointerCapture(e.pointerId);
        r.classList.add("is-dragging");
      }
      x += dx;
      v = (dx / Math.max(1, now - drag.lastT)) * 1000;
      drag.lastX = e.clientX;
      drag.lastT = now;
    };
    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (drag.moved > 6) {
        // swallow the click that follows a drag
        const stop = (ev: Event) => { ev.preventDefault(); ev.stopPropagation(); };
        r.addEventListener("click", stop, { capture: true, once: true });
        setTimeout(() => r.removeEventListener("click", stop, { capture: true }), 0);
      }
      drag = null;
      r.classList.remove("is-dragging");
      v = Math.max(-2400, Math.min(2400, v));
    };
    const enter = () => (hover = true);
    const leave = () => (hover = false);
    const resize = () => (half = t.scrollWidth / 2);
    const noDragImg = (e: Event) => e.preventDefault();

    r.addEventListener("pointerdown", down);
    r.addEventListener("pointermove", move);
    r.addEventListener("pointerup", up);
    r.addEventListener("pointercancel", up);
    r.addEventListener("pointerenter", enter);
    r.addEventListener("pointerleave", leave);
    r.addEventListener("dragstart", noDragImg);
    addEventListener("resize", resize);
    document.fonts?.ready.then(resize);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      r.removeEventListener("pointerdown", down);
      r.removeEventListener("pointermove", move);
      r.removeEventListener("pointerup", up);
      r.removeEventListener("pointercancel", up);
      r.removeEventListener("pointerenter", enter);
      r.removeEventListener("pointerleave", leave);
      r.removeEventListener("dragstart", noDragImg);
      removeEventListener("resize", resize);
    };
  }, [dir]);

  return (
    <div ref={row} className="deck-row" role="region" aria-label={`${label}. Drag to slide.`}>
      <i className="deck-wire" aria-hidden="true" />
      <ul ref={track} className="deck-track">{children}</ul>
    </div>
  );
}
