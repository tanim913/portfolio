import type { Metadata } from "next";
import Constellation from "@/components/Constellation";
import Door from "@/components/Door";
import GalaxyHead from "@/components/GalaxyHead";
import { inGalaxy, pathOf } from "../registry";

export const metadata: Metadata = { title: "Personal work · K. M. Azizullah Tanim" };

export default function Launches() {
  const all = inGalaxy("personal");
  const groups = [...new Set(all.map((e) => e.group))];
  return (
    <div className="galaxy-page">
      <GalaxyHead id="personal" lede="Software I designed, built, tested and released on my own: the idea, the code, the release and the website. Each door opens how it works inside." />
      <div className="wrap">
        <Constellation />
        {groups.map((g) => (
          <section key={g} className="cluster" aria-labelledby={`c-${g}`}>
            <h2 id={`c-${g}`} className="cluster-h">{g}<span className="meta">{all.filter((e) => e.group === g).length} launches</span></h2>
            <div className="doors">
              {all.filter((e) => e.group === g).map((e) => <Door key={e.slug} href={pathOf(e)} {...e} galaxy={e.galaxy} />)}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
