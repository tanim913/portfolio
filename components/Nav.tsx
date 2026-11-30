"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { galaxies } from "@/app/registry";
import ThemeToggle from "./ThemeToggle";

export default function Nav() {
  const path = usePathname();
  return (
    <header className="top">
      <Link className="brand" href="/">Azizullah Tanim</Link>
      <nav aria-label="Galaxies">
        <ul>
          {galaxies.map((g) => (
            <li key={g.id}>
              <Link href={g.path} data-jump={g.id} data-brief aria-current={path.startsWith(g.path) ? "page" : undefined}>
                {g.name.split(" ")[0]}
                {g.name.includes(" ") && <span className="nav-tail">{g.name.split(" ").slice(1).join(" ")}</span>}
              </Link>
            </li>
          ))}
          <li><Link href="/writing" aria-current={path.startsWith("/writing") ? "page" : undefined}>Writing</Link></li>
        </ul>
      </nav>
      <div className="top-act">
        <ThemeToggle />
        <Link className="btn btn-small" href="/contact">Contact</Link>
      </div>
    </header>
  );
}
