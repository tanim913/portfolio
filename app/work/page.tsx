import type { Metadata } from "next";
import Door from "@/components/Door";
import DotMatrix from "@/components/DotMatrix";
import GalaxyHead from "@/components/GalaxyHead";
import TourButton from "@/components/TourButton";
import Trajectory from "@/components/Trajectory";
import { inGalaxy, pathOf } from "../registry";

export const metadata: Metadata = { title: "Office work · K. M. Azizullah Tanim" };

const WAYPOINTS = ["15", "16", "17", "18", "19", "20"];

export default function Work() {
  const office = inGalaxy("office");
  const at = (g: string) => office.filter((e) => e.group === g);
  const tele = office.find((e) => e.slug === "telehealth-pharmacy-platform")!;
  const origin = at("origin")[0];
  const more = at("more")[0];
  return (
    <div className="galaxy-page" data-section="odoo">
      <Trajectory />
      <GalaxyHead
        id="office"
        lede="I'm a software developer at Bista Solutions in Dhaka, working for foreign clients in healthcare, distribution, manufacturing and retail. Client code is private, so each system is named by what the business does. Every door opens the full story: the need, the flow, how it works and what it solved."
      />
      <div className="wrap">
        <p className="actions"><TourButton /></p>
        <section className="row first" data-reach aria-label="Launch">
          <span className="knot knot-start" data-knot="odoo" />
          <div className="doors doors-one"><Door href={pathOf(origin)} {...origin} galaxy="office" /></div>
        </section>
        {WAYPOINTS.map((v) => {
          const doors = at(v);
          const extra = v === "20" ? [{ ...tele, title: "Telehealth platform, migrated", meta: "Odoo 17 → 20 · 2026 · ran the migration", short: "The whole portal and website moved to Owl 3 and Interactions, tested side by side." }] : [];
          const all = [...extra, ...doors];
          return (
            <section key={v} id={`v${v}`} className="row station" data-reach aria-labelledby={`v${v}-h`}>
              <span className="knot knot-big" data-knot="odoo" />
              <div className="station-num">
                <DotMatrix value={v} cell={9} label={`Odoo ${v}`} />
                <p id={`v${v}-h`} className="meta">Odoo {v} · {all.length} {all.length === 1 ? "system" : "systems"}</p>
              </div>
              <div className="doors">
                {all.map((e) => <Door key={e.title} href={pathOf(e)} {...e} galaxy="office" group={e.group === "17" && e.title.includes("migrated") ? "20" : e.group} />)}
              </div>
            </section>
          );
        })}
        <section className="row first" data-reach aria-label="Smaller work">
          <span className="knot" data-knot="odoo" />
          <div className="doors doors-one"><Door href={pathOf(more)} {...more} galaxy="office" /></div>
        </section>
        <div className="row end-row"><span className="knot knot-tie" data-knot="odoo" /></div>
      </div>
    </div>
  );
}
