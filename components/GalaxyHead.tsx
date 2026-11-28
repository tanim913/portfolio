import Link from "next/link";
import type { Galaxy } from "@/app/registry";
import { galaxies } from "@/app/registry";

// The top of a galaxy page: breadcrumb, name, line, and the anchor the WebGL galaxy is drawn into.
export default function GalaxyHead({ id, lede }: { id: Galaxy; lede: string }) {
  const g = galaxies.find((x) => x.id === id)!;
  return (
    <header className="ghead wrap">
      <div className="ghead-text">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">{g.name}</span></nav>
        <h1>{g.name}</h1>
        <p className="lede">{lede}</p>
        <p className="meta">{g.specialty}</p>
      </div>
      <div className="ghead-galaxy" data-galaxy={id} aria-hidden="true" />
    </header>
  );
}
