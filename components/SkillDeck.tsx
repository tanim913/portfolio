import Link from "next/link";
import DeckRow from "./DeckRow";

// Skills as cards hanging from a wire, drifting past in two rows. Every card names the work that proves it.
type Skill = { name: string; kind: string; proof: string[]; href: string };

const ODOO: Skill[] = [
  { name: "Website and eCommerce", kind: "Odoo", proof: ["Branded merchandise", "Dealer network", "Curtain-track shop"], href: "/work/branded-merchandise-b2b-commerce" },
  { name: "Customer portals", kind: "Odoo", proof: ["Telehealth", "Retailer onboarding", "Vendor PIM"], href: "/work/telehealth-pharmacy-platform" },
  { name: "Pricing and quotation engines", kind: "Odoo", proof: ["Decoration pricing", "Quote carts", "Refill plans"], href: "/work/branded-merchandise-b2b-commerce" },
  { name: "Version migration 15 → 20", kind: "Odoo", proof: ["Telehealth 17 → 20", "Real estate 18 → 20", "Wholesale 15 → 16"], href: "/work/telehealth-pharmacy-platform" },
  { name: "Owl and Interactions", kind: "Odoo JS", proof: ["Odoo 20 migrations", "AI assistant UI", "Course modules"], href: "/work/real-estate-module-odoo20" },
  { name: "Labels and reports", kind: "QWeb · ZPL", proof: ["SSCC pallet labels", "Picking slips", "PDF and Excel reports"], href: "/work/book-publisher-warehouse" },
  { name: "Point of Sale and returns", kind: "Odoo", proof: ["Field-sales POS", "RMA and scrap"], href: "/work/wholesale-field-sales-rma" },
  { name: "Security and access rules", kind: "Odoo", proof: ["Museum hardening", "Portal ownership checks", "Secret clean-up"], href: "/work/museum-website-security-hardening" },
  { name: "Mail and notifications", kind: "Odoo", proof: ["Order routing", "Reliable checkout mail"], href: "/work/branded-merchandise-b2b-commerce" },
];

const STACK: Skill[] = [
  { name: "3D, WebGL and shaders", kind: "three.js · GLSL", proof: ["Kilnmate", "octanoia", "prisoners_dilemma woodcuts", "This site's starfield"], href: "/launches/kilnmate" },
  { name: "Rive and Lottie motion", kind: "Motion", proof: ["Kilnmate"], href: "/launches/kilnmate" },
  { name: "Next.js and React", kind: "Web", proof: ["treader", "octanoia"], href: "/launches/treader" },
  { name: "Supabase and Postgres RLS", kind: "Data", proof: ["Kilnmate", "treader", "Enough", "prisoners_dilemma"], href: "/launches/treader" },
  { name: "Flutter and Dart", kind: "Mobile", proof: ["emberwit", "tcode-mobile", "Enough"], href: "/launches/emberwit" },
  { name: "On-device AI", kind: "llama.cpp", proof: ["emberwit"], href: "/launches/emberwit" },
  { name: "LLM tool calling", kind: "AI", proof: ["AI inventory assistant", "odoo-migrate-to-20"], href: "/launches/odoo-migrate-to-20" },
  { name: "Web app security", kind: "Web", proof: ["treader hardening", "Kilnmate", "This site's pentest"], href: "/launches/treader" },
  { name: "Cryptography and real time", kind: "Web", proof: ["fairsix commit–reveal dice", "Kilnmate online play"], href: "/launches/fairsix" },
  { name: "Kotlin and Android", kind: "Mobile", proof: ["plain_launcher"], href: "/launches/plain-launcher" },
  { name: "Desktop apps", kind: "C# · Electron", proof: ["Keyboard Auto Toggle", "mdlens"], href: "/launches/mdlens" },
  { name: "Machine learning and vision", kind: "Python", proof: ["Chest X-ray paper", "Glass classification"], href: "/beyond/research" },
  { name: "Teaching and technical writing", kind: "People", proof: ["Odoo 19 course", "Lecture sheets", "HSC science"], href: "/beyond/odoo-course" },
];

function Row({ items, dir, label }: { items: Skill[]; dir: "l" | "r"; label: string }) {
  const card = (s: Skill, i: number, ghost = false) => (
    <li key={`${ghost ? "g" : "c"}${i}`} className="skill" style={{ ["--i" as string]: i }} aria-hidden={ghost || undefined}>
      <span className="skill-string" aria-hidden="true" />
      <Link href={s.href} className="skill-card" tabIndex={ghost ? -1 : undefined}>
        <span className="skill-name">{s.name}</span>
        <span className="skill-kind">{s.kind} · {s.proof.length} {s.proof.length === 1 ? "proof" : "proofs"}</span>
        <span className="skill-proof">{s.proof.join(" · ")}</span>
      </Link>
    </li>
  );
  return (
    <DeckRow dir={dir === "l" ? 1 : -1} label={label}>
      {items.map((s, i) => card(s, i))}
      {items.map((s, i) => card(s, i, true))}
    </DeckRow>
  );
}

export default function SkillDeck() {
  return (
    <div className="deck">
      <Row items={ODOO} dir="l" label="Odoo skills" />
      <Row items={STACK} dir="r" label="Full-stack, mobile, AI and teaching skills" />
    </div>
  );
}
