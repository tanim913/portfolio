"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { galaxies } from "@/app/registry";

export default function Nav({ email }: { email: string }) {
  const path = usePathname();
  return (
    <header className="top">
      <Link className="brand" href="/">Azizullah Tanim</Link>
      <nav aria-label="Galaxies">
        <ul>
          {galaxies.map((g) => (
            <li key={g.id}>
              <Link href={g.path} aria-current={path.startsWith(g.path) ? "page" : undefined}>
                {g.name.split(" ")[0]}
                {g.name.includes(" ") && <span className="nav-tail">{g.name.split(" ").slice(1).join(" ")}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <a className="btn btn-small" href={`mailto:${email}`}>Email me</a>
    </header>
  );
}
