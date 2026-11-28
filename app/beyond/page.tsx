import type { Metadata } from "next";
import Door from "@/components/Door";
import GalaxyHead from "@/components/GalaxyHead";
import { inGalaxy, pathOf } from "../registry";

export const metadata: Metadata = { title: "Other work · K. M. Azizullah Tanim" };

export default function Beyond() {
  const all = inGalaxy("other");
  const groups = [...new Set(all.map((e) => e.group))];
  return (
    <div className="galaxy-page">
      <GalaxyHead id="other" lede="Teaching, a published research chapter, my degree and certificates, and the university projects where it started." />
      <div className="wrap">
        {groups.map((g) => (
          <section key={g} className="cluster" aria-labelledby={`c-${g}`}>
            <h2 id={`c-${g}`} className="cluster-h">{g}<span className="meta">{all.filter((e) => e.group === g).length} records</span></h2>
            <div className="doors">
              {all.filter((e) => e.group === g).map((e) => <Door key={e.slug} href={pathOf(e)} {...e} galaxy={e.galaxy} />)}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
