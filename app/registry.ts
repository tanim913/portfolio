// Every page of the site. Each entry is a door in a galaxy and a dossier page built from its sanitised
// Markdown in /content (see .impeccable/assets/sync_content.py, which also runs the client-name leak check).

export type Galaxy = "office" | "personal" | "other" | "hobby";

export type Entry = {
  slug: string;
  galaxy: Exclude<Galaxy, "hobby">;
  file?: string; // Markdown under /content; absent for custom pages
  href?: string; // overrides the dossier link
  title: string;
  meta: string;
  short: string;
  emblem: string;
  group: string; // waypoint or cluster inside the galaxy
  featured?: boolean;
};

export const galaxies: { id: Galaxy; path: string; name: string; tagline: string; specialty: string }[] = [
  { id: "office", path: "/work", name: "Office work", tagline: "Client systems on every Odoo version from 15 to 20.", specialty: "Barred spiral · 13 systems" },
  { id: "personal", path: "/launches", name: "Personal work", tagline: "Apps I designed, built and released myself.", specialty: "Open clusters · 17 launches" },
  { id: "other", path: "/beyond", name: "Other work", tagline: "Teaching, research, education and where it began.", specialty: "Lenticular · 9 records" },
  { id: "hobby", path: "/hobby", name: "Hobby", tagline: "I write as a hobby.", specialty: "Nebula · writing" },
];

export const entries: Entry[] = [
  // ——— office: grouped by Odoo version (the trajectory's waypoints)
  { slug: "blood-donor", galaxy: "office", file: "personal/blood-donor-odoo.md", group: "origin", emblem: "drop", title: "Blood donor management", meta: "Odoo · trainee assessment · 2022", short: "My first Odoo module, built for the assessment at the end of my traineeship." },
  { slug: "wholesale-field-sales-rma", galaxy: "office", file: "office/wholesale-field-sales-rma.md", group: "15", emblem: "receipt", title: "Import and wholesale distributor", meta: "Odoo 15 → 16 · 2023–24", short: "An upgrade to Odoo 16, a Point of Sale for field reps, and returns management." },
  { slug: "book-publisher-warehouse", galaxy: "office", file: "office/book-publisher-warehouse.md", group: "16", emblem: "barcode", title: "Book publisher's warehouse", meta: "Odoo 16 · 2023", short: "ZPL and PDF shipping labels with SSCC numbers, picking by packaging, print-job costing.", featured: true },
  { slug: "lifting-equipment-ecommerce", galaxy: "office", file: "office/lifting-equipment-ecommerce.md", group: "16", emblem: "hook", title: "Lifting-equipment supplier, UK", meta: "Odoo 16 · 2025 · theme", short: "A storefront theme with service pages and an out-of-stock notification flow." },
  { slug: "tools-distributor-dealer-commerce", galaxy: "office", file: "office/tools-distributor-dealer-commerce.md", group: "17", emblem: "bulk", title: "Power-tools dealer network", meta: "Odoo 17 · 2024 · main website developer", short: "Dealer onboarding into CRM, bulk ordering from files, draft orders and multi-invoice payment.", featured: true },
  { slug: "telehealth-pharmacy-platform", galaxy: "office", file: "office/telehealth-pharmacy-platform.md", group: "17", emblem: "pulse", title: "US telehealth and online pharmacy", meta: "Odoo 17 → 20 · 2024–26", short: "A patient portal for prescriptions, refills and video visits, then the migration to Odoo 20.", featured: true },
  { slug: "museum-website-security-hardening", galaxy: "office", file: "office/museum-website-security-hardening.md", group: "17", emblem: "shield", title: "Museum website, US", meta: "Odoo 17 · 2026 · hardening", short: "Stopped bot spam, moved to reCAPTCHA v3 and closed open portal routes." },
  { slug: "branded-merchandise-b2b-commerce", galaxy: "office", file: "office/branded-merchandise-b2b-commerce.md", group: "18", emblem: "tag", title: "Custom-branded merchandise, B2B", meta: "Odoo 18 · 2025–26 · main developer", short: "A quote cart beside the shop cart, a decoration configurator and its pricing engine.", featured: true },
  { slug: "retailer-onboarding-portal", galaxy: "office", file: "office/retailer-onboarding-portal.md", group: "18", emblem: "key", title: "Retailer onboarding portal", meta: "Odoo 18 · 2025", short: "A public application that maps to price lists, and qualification through a token link." },
  { slug: "curtain-track-systems-website", galaxy: "office", file: "office/curtain-track-systems-website.md", group: "19", emblem: "rail", title: "Curtain-track manufacturer", meta: "Odoo 19 · 2026 · main developer", short: "A custom theme, a quote-request shop for trade customers, wishlists and a form builder.", featured: true },
  { slug: "vendor-product-information-portal", galaxy: "office", file: "office/vendor-product-information-portal.md", group: "19", emblem: "variants", title: "Retail product-information portal", meta: "Odoo 19 · 2026", short: "Vendors enter products and variants; a reviewer approves them before they go on sale." },
  { slug: "real-estate-module-odoo20", galaxy: "office", file: "office/real-estate-module-odoo20.md", group: "20", emblem: "pin", title: "Real-estate module", meta: "Odoo 18 → 20 · 2026 · migrated alone", short: "Moved phase by phase to Owl 3 and Interactions, with access rights redesigned." },
  { slug: "early-and-smaller-work", galaxy: "office", file: "office/early-and-smaller-work.md", group: "more", emblem: "spark", title: "First assignments and smaller work", meta: "Odoo 15–20 · 2023–26", short: "Cost analysis, seller reports, permission rules, forced login and other short jobs." },

  // ——— personal: open clusters
  { slug: "kilnmate", galaxy: "personal", file: "personal/kilnmate.md", group: "Web", emblem: "knight", featured: true, title: "Kilnmate", meta: "three.js · GLSL · Supabase", short: "Online chess on a ceramic 3D board: rated games, bots, tournaments, and a server nobody can cheat." },
  { slug: "treader", galaxy: "personal", file: "personal/treader.md", group: "Web", emblem: "book", featured: true, title: "treader", meta: "Next.js · Supabase", short: "A book-publishing site where users publish their writing chapter by chapter, with copy-proof text." },
  { slug: "fairsix", galaxy: "personal", file: "personal/fairsix.md", group: "Web", emblem: "die", featured: true, title: "fairsix", meta: "JavaScript · Firebase", short: "Online Ludo with dice nobody can rig, from commit–reveal hash chains." },
  { slug: "prisoners-dilemma", galaxy: "personal", file: "personal/prisoners-dilemma.md", group: "Web", emblem: "duel", title: "prisoners_dilemma", meta: "JavaScript · Supabase", short: "The repeated prisoner's dilemma against 25 classic strategies." },
  { slug: "octanoia", galaxy: "personal", file: "personal/octanoia.md", group: "Web", emblem: "octa", title: "octanoia", meta: "React · three.js · Supabase", short: "A personality test that shows which answers produced each score." },
  { slug: "shadowlatch", galaxy: "personal", file: "personal/shadowlatch.md", group: "Web", emblem: "latch", title: "shadowlatch", meta: "JavaScript · Firestore", short: "Throwaway rooms for moving text between devices." },
  { slug: "emberwit", galaxy: "personal", file: "personal/emberwit.md", group: "Mobile", emblem: "ember", featured: true, title: "emberwit", meta: "Flutter · llama.cpp", short: "An offline AI assistant in English and Bengali that runs models on the phone." },
  { slug: "tcode-mobile", galaxy: "personal", file: "personal/tcode-mobile.md", group: "Mobile", emblem: "code", featured: true, title: "tcode-mobile", meta: "Flutter · WebAssembly", short: "A touch-first code editor that runs code offline and opens pull requests." },
  { slug: "enough", galaxy: "personal", file: "personal/bluecoins-enough.md", group: "Mobile", emblem: "coins", title: "Enough", meta: "Flutter · Drift · Supabase", short: "Money tracking with one number a day." },
  { slug: "plain-launcher", galaxy: "personal", file: "personal/plain-launcher.md", group: "Mobile", emblem: "grid", title: "plain_launcher", meta: "Kotlin", short: "An ad-free Android home screen with a steps page." },
  { slug: "odoo-migrate-to-20", galaxy: "personal", file: "personal/odoo-migrate-to-20.md", group: "AI & tools", emblem: "upgrade", featured: true, title: "odoo-migrate-to-20", meta: "Python · agent skill", short: "Migrates Odoo 14–19 modules to 20, then proves they run in a real browser." },
  { slug: "odoo-ai-inventory-assistant", galaxy: "personal", href: "/beyond/odoo-course", group: "AI & tools", emblem: "crate", featured: true, title: "odoo-ai-inventory-assistant", meta: "Odoo 19 · Owl · open LLMs", short: "Plain-English inventory questions; the model picks the tool and never sees the data." },
  { slug: "kokoro-tts-skill", galaxy: "personal", file: "personal/kokoro-tts-skill.md", group: "AI & tools", emblem: "wave", title: "kokoro-tts-skill", meta: "Python · Kokoro-82M", short: "Natural text-to-speech for coding agents on a free cloud GPU." },
  { slug: "yt-research-scraper", galaxy: "personal", file: "personal/yt-research-scraper.md", group: "AI & tools", emblem: "play", title: "yt-research-scraper", meta: "Node.js · YouTube API", short: "Comment datasets under rules a research paper can report." },
  { slug: "mdlens", galaxy: "personal", file: "personal/mdlens.md", group: "AI & tools", emblem: "lens", title: "mdlens", meta: "Electron", short: "Opens Markdown files already rendered." },
  { slug: "laptop-keyboard-auto-toggle", galaxy: "personal", file: "personal/laptop-keyboard-auto-toggle.md", group: "AI & tools", emblem: "keys", title: "Laptop Keyboard Auto Toggle", meta: "C# / .NET · Python", short: "Turns off a faulty laptop keyboard when an external one connects." },
  { slug: "ai-sales-lead-agent", galaxy: "personal", file: "personal/ai-sales-lead-agent-contribution.md", group: "AI & tools", emblem: "radar", title: "AI sales-lead agent (contribution)", meta: "Python · fork", short: "Rebuilt a lead-discovery pipeline so it finds real businesses." },

  // ——— other work
  { slug: "odoo-course", galaxy: "other", file: "personal/odoo-lessons-teaching.md", group: "Teaching", emblem: "slides", featured: true, title: "Odoo 19 course and AI workshop", meta: "Ntech Academy · since Aug 2026", short: "A course I designed and teach, and a workshop on putting an LLM inside Odoo." },
  { slug: "teaching", galaxy: "other", file: "other/teaching-page.md", group: "Teaching", emblem: "board", title: "Teaching", meta: "Since Jul 2021", short: "The Ntech Academy course, the AI workshop, and HSC science students since 2021." },
  { slug: "research", galaxy: "other", file: "other/research-paper.md", group: "Research and education", emblem: "xray", featured: true, title: "Deep learning on chest X-rays", meta: "Springer · 2023 · co-author", short: "A CNN ensemble at 90.76% accuracy, and U-Net lung segmentation." },
  { slug: "education", galaxy: "other", group: "Research and education", emblem: "cap", title: "Education and certificates", meta: "AUST · 2017–2022", short: "B.Sc. in CSE (CGPA 3.013), HSC and SSC, and the certificates." },
  { slug: "valar-morghulis", galaxy: "other", file: "personal/valar-morghulis-game.md", group: "University", emblem: "joystick", title: "Valar Morghulis", meta: "C · OpenGL · 2018 / 2026", short: "A 2D arcade game, rebuilt with installers for Windows and Linux." },
  { slug: "glass-type-classification", galaxy: "other", file: "personal/glass-type-classification.md", group: "University", emblem: "prism", title: "Glass type classification", meta: "Python · scikit-learn", short: "Six machine-learning models compared on forensic glass data." },
  { slug: "rain-prediction", galaxy: "other", file: "personal/rain-prediction-distributed-db.md", group: "University", emblem: "rain", title: "Rain prediction on a distributed database", meta: "Oracle PL/SQL", short: "Naive Bayes across two linked database sites." },
  { slug: "mudi", galaxy: "other", file: "personal/mudi-ecommerce-aspnet.md", group: "University", emblem: "bag", title: "Mudi", meta: "ASP.NET Core · with a classmate", short: "A layered ASP.NET Core shop." },
  { slug: "competitive-programming", galaxy: "other", file: "personal/online-judge-solves.md", group: "University", emblem: "brackets", title: "Competitive programming", meta: "C++ · Codeforces tanim913", short: "About 170 problems solved across seven online judges." },
];

export const CV = "/cv/K-M-Azizullah-Tanim-CV.pdf";

export const pathOf = (e: Entry) => e.href ?? `${galaxies.find((g) => g.id === e.galaxy)!.path}/${e.slug}`;
export const inGalaxy = (g: Galaxy) => entries.filter((e) => e.galaxy === g);
export const pageEntries = (g: Galaxy) => inGalaxy(g).filter((e) => !e.href);

export const novel = {
  title: "Without Papers",
  url: "https://treader-ashy.vercel.app/b/without-papers",
  profile: "https://treader-ashy.vercel.app/@tanim913",
  blurb:
    "A man raised by parents who could only love him as an investment finds a woman who will stay with him without marrying him, and over the years both learn that refusing to own each other may also mean they cannot keep each other.",
  // chapter list as published on treader (checked 2026-11-28); every chapter has audio narration
  chapters: [
    ["Two Leases", 12], ["The Electricity Bill", 10], ["Twice Daily After Food", 12], ["What Kabir Sir Said", 11], ["I Got You", 12],
    ["Twelve Taka", 9], ["The Eye Doctor", 13], ["The Table", 13], ["The Biodata", 11], ["First Division", 10],
    ["Mr. Haque's Offer", 13], ["Cousins", 10], ["Eight Hundred Taka", 11], ["Marks on the Fridge", 12], ["Dispensing", 11],
    ["The Education Trust", 12], ["Results", 14], ["The Shelf", 14], ["Mymensingh", 11], ["The Room at Fazlul Huq", 12],
    ["Husband's Name", 13], ["Four Minutes", 8], ["Allowed to Come In", 15], ["The Phone", 12], ["You Are Afraid", 11],
    ["A Colleague", 12], ["The Kazi", 12],
  ] as [string, number][],
};

// Self-check: slugs unique, every file-backed entry has a file, counts match the galaxy labels.
{
  const slugs = entries.map((e) => `${e.galaxy}/${e.slug}`);
  if (new Set(slugs).size !== slugs.length) throw new Error("registry: duplicate slug");
  if (entries.some((e) => !e.file && !e.href && e.slug !== "education")) throw new Error("registry: entry without content");
  if (novel.chapters.length !== 27) throw new Error("registry: chapter count");
}
