"use client";

import { useEffect, useSyncExternalStore } from "react";

const COLOR = { dark: "#05070b", light: "#e3e8ef" } as const;
type Theme = keyof typeof COLOR;

const read = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");
const watch = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
};

// A phase dial: the lit half of the disc turns over when the theme flips.
// The new theme is revealed as a circle growing out of the button (View Transitions), or applied at once.
export default function ThemeToggle() {
  const theme = useSyncExternalStore(watch, read, () => null);
  useEffect(() => {
    if (theme) document.querySelector('meta[name="theme-color"]')?.setAttribute("content", COLOR[theme]);
  }, [theme]);

  const flip = (e: React.MouseEvent<HTMLButtonElement>) => {
    const root = document.documentElement;
    const next: Theme = root.dataset.theme === "light" ? "dark" : "light";
    const apply = () => {
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch {}
    };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) return apply();
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add("theme-flip");
    const vt = document.startViewTransition(apply);
    vt.ready.then(() =>
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 760, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" },
      ),
    );
    vt.finished.finally(() => root.classList.remove("theme-flip"));
  };

  const light = theme === "light";
  return (
    <button type="button" className="phase" onClick={flip} aria-pressed={light} aria-label="Light mode" title={light ? "Switch to dark" : "Switch to light"}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <circle className="phase-orbit" cx="12" cy="12" r="10.5" />
        <circle className="phase-disc" cx="12" cy="12" r="6" />
        <path className="phase-lit" d="M12 6a6 6 0 0 0 0 12Z" />
        <circle className="phase-sat" cx="12" cy="1.5" r="1.3" />
      </svg>
    </button>
  );
}
