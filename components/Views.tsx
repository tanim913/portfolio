"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { HEAD, SUPA } from "@/lib/supa";

// A page's view count. Counts once per browser session per page, then only reads.
export default function Views({ sep = " · " }: { sep?: string }) {
  const path = usePathname();
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    let seen = false;
    try {
      seen = !!sessionStorage.getItem(`v:${path}`);
      sessionStorage.setItem(`v:${path}`, "1");
    } catch {}
    const req: Promise<unknown> = seen
      ? fetch(`${SUPA}/views?path=eq.${encodeURIComponent(path)}&select=n`, { headers: HEAD }).then((r) => r.json()).then((r) => r?.[0]?.n)
      : fetch(`${SUPA}/rpc/hit`, { method: "POST", headers: HEAD, body: JSON.stringify({ p: path }) }).then((r) => r.json());
    let live = true;
    req.then((v) => live && typeof v === "number" && v > 0 && setN(v)).catch(() => {});
    return () => { live = false; };
  }, [path]);
  if (!n) return null;
  return <span className="views">{sep}{n.toLocaleString("en")} {n === 1 ? "view" : "views"}</span>;
}
