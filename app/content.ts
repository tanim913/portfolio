// Every fact here comes from my verified notes on each project.
// Client work is described by industry and what was built; client names never appear.

export type Thread = "odoo" | "web" | "mobile" | "tools" | "teach" | "research";

export const person = {
  name: "K. M. Azizullah Tanim",
  role: "Software developer, Dhaka",
  email: "tanim.aziz913@gmail.com",
  github: "https://github.com/tanim913",
  linkedin: "https://www.linkedin.com/in/azizullah-tanim-b41b9923b/",
};

export const threads: { id: Thread; label: string; href: string }[] = [
  { id: "odoo", label: "Odoo", href: "#odoo" },
  { id: "web", label: "Web", href: "#web" },
  { id: "mobile", label: "Mobile", href: "#mobile" },
  { id: "tools", label: "AI & tools", href: "#tools" },
  { id: "teach", label: "Teaching", href: "#teaching" },
  { id: "research", label: "Research", href: "#research" },
];

export type ClientProject = {
  title: string;
  meta: string;
  summary: string;
  points: string[];
};

export type Station = {
  version: string; // cross-stitched numeral
  id: string;
  weight: 1 | 2 | 3; // how much was built here; sets the numeral size
  projects: ClientProject[];
};

export const stations: Station[] = [
  {
    version: "15",
    id: "v15",
    weight: 1,
    projects: [
      {
        title: "Import and wholesale distributor",
        meta: "Odoo 15 → 16 · 2023–24",
        summary: "An upgrade from Odoo 15 to 16, plus a Point of Sale for sales reps who take orders at customer sites.",
        points: [
          "Ported the returns module and several Point of Sale add-ons from 15 to 16.",
          "A cut-down POS for reps: direct login, own customers only, costs and taxes hidden, live stock.",
          "Returns: scrap records created automatically on validation, invoices locked once a claim is approved.",
        ],
      },
    ],
  },
  {
    version: "16",
    id: "v16",
    weight: 2,
    projects: [
      {
        title: "Book publisher's warehouse",
        meta: "Odoo 16 · 2023 · warehouse and reporting team",
        summary: "Shipments to big marketplaces and carriers, each needing compliant pallet and carton labels.",
        points: [
          "Shipping labels as PDF and as ZPL for thermal printers, with SSCC numbers on pallets and cartons.",
          "Picking sorted by packaging level: single, carton, pallet.",
          "Print-job costing, projected against actual, with one-click purchase orders.",
        ],
      },
      {
        title: "Lifting-equipment supplier, UK",
        meta: "Odoo 16 · 2025 · theme developer",
        summary: "A new storefront with service pages for inspection work.",
        points: [
          "A custom theme built from website snippets, product pages and a product slider.",
          "A \"Get notified\" flow for out-of-stock products, responsive on phones.",
        ],
      },
    ],
  },
  {
    version: "17",
    id: "v17",
    weight: 3,
    projects: [
      {
        title: "Power-tools distributor's dealer network",
        meta: "Odoo 17 · 2024 · main website developer",
        summary: "Dealers apply, get approved, then reorder in bulk across more than one brand website.",
        points: [
          "A multi-step \"Become a dealer\" application that lands in CRM.",
          "Bulk ordering by model number or barcode, or by uploading a CSV, Excel, ODS or XML file.",
          "Saved draft orders, image and price-list downloads, and paying several invoices at once.",
        ],
      },
      {
        title: "US telehealth and online pharmacy",
        meta: "Odoo 17 · 2024–26 · website and portal developer",
        summary: "Patients book video visits and manage prescriptions online; a partner pharmacy fills and ships them.",
        points: [
          "A patient portal for prescriptions, refills and subscriptions, with automatic or on-demand refills.",
          "Cart rules for medical orders: locked quantities, required accessories added, no mixing of plans and products.",
          "Appointments and video visits, and products sold only in the patient's own state.",
        ],
      },
      {
        title: "Museum website, US",
        meta: "Odoo 17 · 2026 · hardening",
        summary: "Donation forms hit by bots, and portal routes that were too open.",
        points: [
          "Retired the abused public pages and moved to Odoo's built-in reCAPTCHA v3.",
          "Ownership checks on portal routes, and access rules limited to staff.",
        ],
      },
    ],
  },
  {
    version: "18",
    id: "v18",
    weight: 3,
    projects: [
      {
        title: "Custom-branded merchandise, B2B",
        meta: "Odoo 18 · 2025–26 · main developer of the website and portal",
        summary: "Every order carries a logo decoration whose price depends on quantity, method, colours, stitches, size and position.",
        points: [
          "A quote cart beside the shop cart, so buyers can ask for a price and buy stock items on one site.",
          "A decoration configurator with artwork upload and a pricing engine over each method's price matrix.",
          "Customer-only catalogues, B2B checkout, and portal accounts that switch between a group's companies.",
        ],
      },
      {
        title: "Retailer onboarding portal",
        meta: "Odoo 18 · 2025",
        summary: "A supplier that sells only to approved retailers.",
        points: [
          "A public application form that maps answers to customer groups and price lists.",
          "A qualification step through a secure, token-based link sent by staff.",
        ],
      },
    ],
  },
  {
    version: "19",
    id: "v19",
    weight: 2,
    projects: [
      {
        title: "Curtain-track manufacturer",
        meta: "Odoo 19 · 2026 · main developer",
        summary: "A new brand website, and a catalogue where trade customers request quotes instead of paying.",
        points: [
          "A custom theme with editable snippets, built for tablets and phones.",
          "A quote-request shop: no prices, line comments, a project step, then confirmation.",
          "Several wishlists per customer, a form builder and a catalogue import.",
        ],
      },
      {
        title: "Retail product-information portal",
        meta: "Odoo 19 · 2026",
        summary: "Vendors enter their own products; a reviewer approves them before they go on sale.",
        points: [
          "A variant grid that allows valid combinations only, staged image edits and review.",
          "Approved items are published as real products, with a spreadsheet bulk upload.",
        ],
      },
    ],
  },
  {
    version: "20",
    id: "v20",
    weight: 3,
    projects: [
      {
        title: "Telehealth platform, migrated",
        meta: "Odoo 17 → 20 · 2026 · ran the migration",
        summary: "The whole portal and website moved to Odoo 20 and tested side by side against the old system.",
        points: [
          "Backend widgets rewritten for Owl 3, website code rewritten as Interactions.",
          "Parity tests against the Odoo 17 system before the switch.",
        ],
      },
      {
        title: "Real-estate module",
        meta: "Odoo 18 → 20 · 2026 · migrated alone",
        summary: "Properties, a map view, to-dos and a website, moved phase by phase.",
        points: [
          "Access rights redesigned for Odoo 20, and a leaked API key removed from the code.",
          "The map widget rebuilt for Owl 3, and a migration report written.",
        ],
      },
    ],
  },
];

export type OwnProject = {
  name: string;
  line: string;
  stack: string;
  featured?: boolean;
  links: { label: string; href: string }[];
};

const gh = (repo: string) => ({ label: "Code", href: `https://github.com/tanim913/${repo}` });
const site = (repo: string, label = "Site") => ({ label, href: `https://tanim913.github.io/${repo}/` });

export const own: { id: Thread; anchor: string; title: string; intro: string; projects: OwnProject[] }[] = [
  {
    id: "web",
    anchor: "web",
    title: "Web",
    intro: "Sites and games that run in the browser, with real back ends and real security.",
    projects: [
      {
        name: "Kilnmate",
        line: "Online chess on a ceramic 3D board with hand-written shaders: rated games, nine Stockfish bots, game review, puzzles and tournaments. Moves, clocks and ratings are settled in the database, so the browser can't cheat.",
        stack: "three.js · GLSL · Rive · Lottie · Supabase",
        featured: true,
        links: [{ label: "Play", href: "https://kilnmate.pages.dev" }],
      },
      {
        name: "treader",
        line: "A book-publishing site where users publish their writing chapter by chapter. The text is scrambled on the server and only a matching custom font makes it readable, so copy-paste gives gibberish.",
        stack: "Next.js · Supabase · row-level security",
        featured: true,
        links: [{ label: "Live", href: "https://treader-ashy.vercel.app" }, gh("treader")],
      },
      {
        name: "fairsix",
        line: "Online Ludo with dice nobody can rig: every roll comes from commit–reveal hash chains that any player can check.",
        stack: "JavaScript · Firebase · Web Audio",
        featured: true,
        links: [site("fairsix", "Play"), gh("fairsix")],
      },
      {
        name: "prisoners_dilemma",
        line: "Play the repeated prisoner's dilemma against 25 classic strategies, or a friend online.",
        stack: "JavaScript · Supabase",
        links: [site("prisoners_dilemma", "Play"), gh("prisoners_dilemma")],
      },
      {
        name: "octanoia",
        line: "A personality test that shows which of your answers produced each score.",
        stack: "React · TypeScript · three.js · Supabase",
        links: [gh("octanoia")],
      },
      {
        name: "shadowlatch",
        line: "Throwaway rooms for moving text between devices, deleted an hour after the last message.",
        stack: "JavaScript · Firestore · strict CSP",
        links: [site("shadowlatch", "Live"), gh("shadowlatch")],
      },
    ],
  },
  {
    id: "mobile",
    anchor: "mobile",
    title: "Mobile",
    intro: "Android apps designed for touch, released with public builds.",
    projects: [
      {
        name: "emberwit",
        line: "An offline AI assistant in English and Bengali that runs language models on the phone itself, so it works with no data and no account.",
        stack: "Flutter · llama.cpp through FFI · encrypted SQLite",
        featured: true,
        links: [site("emberwit"), gh("emberwit")],
      },
      {
        name: "tcode-mobile",
        line: "A touch-first code editor that runs HTML, JavaScript and Python offline and opens GitHub pull requests from the phone.",
        stack: "Flutter · MicroPython in WebAssembly",
        featured: true,
        links: [site("tcode-mobile"), gh("tcode-mobile")],
      },
      {
        name: "Enough",
        line: "Money tracking with one number a day: what you have left. Everything else is worked out from it.",
        stack: "Flutter · Drift · optional Supabase sync",
        links: [gh("bluecoins")],
      },
      {
        name: "plain_launcher",
        line: "An ad-free Android home screen with widgets, folders and a steps page.",
        stack: "Kotlin · Health Connect",
        links: [site("plain_launcher"), gh("plain_launcher")],
      },
    ],
  },
  {
    id: "tools",
    anchor: "tools",
    title: "AI, desktop and tools",
    intro: "Tools that save real hours, including two that came straight out of my Odoo work.",
    projects: [
      {
        name: "odoo-migrate-to-20",
        line: "An agent skill that migrates Odoo 14–19 modules to 20, then installs them on a throwaway database and clicks through them in a real browser to prove they run.",
        stack: "Python · shell",
        featured: true,
        links: [gh("odoo-migrate-to-20")],
      },
      {
        name: "odoo-ai-inventory-assistant",
        line: "Ask Odoo 19 inventory questions in plain English. An open-source model only picks the tool; Odoo computes the answer under the user's own access rights.",
        stack: "Odoo 19 · Owl · open LLMs",
        featured: true,
        links: [gh("odoo-ai-inventory-assistant")],
      },
      {
        name: "kokoro-tts-skill",
        line: "Natural text-to-speech for AI coding agents, with open-source voices on a free cloud GPU.",
        stack: "Python · Kokoro-82M",
        links: [gh("kokoro-tts-skill")],
      },
      {
        name: "yt-research-scraper",
        line: "Builds YouTube comment datasets under rules a research paper can report.",
        stack: "Node.js · YouTube Data API",
        links: [site("yt-research-scraper"), gh("yt-research-scraper")],
      },
      {
        name: "mdlens",
        line: "A desktop viewer that opens Markdown files already rendered.",
        stack: "Electron",
        links: [site("mdlens"), gh("mdlens")],
      },
      {
        name: "Laptop Keyboard Auto Toggle",
        line: "Switches off a faulty laptop keyboard the moment an external one connects, on Windows and Linux.",
        stack: "C# / .NET · Python",
        links: [site("LaptopKeyboardAutoToggle"), gh("LaptopKeyboardAutoToggle")],
      },
    ],
  },
];

export const teaching = [
  {
    title: "Odoo 19 developer course, Ntech Academy",
    when: "Since Aug 2026 · instructor and course author",
    text: "I designed and teach the course: a lecture sheet for every module, from Python basics to Owl and PDF and Excel reports, and every topic built into one working Odoo module that grows from class to class.",
  },
  {
    title: "Workshop: AI in Odoo",
    when: "Ntech Academy · 2026",
    text: "A live workshop on adding an LLM to Odoo safely. The module from it is now open source: the model picks the tool and never sees business data.",
    href: "https://github.com/tanim913/odoo-ai-inventory-assistant",
  },
  {
    title: "Teacher for higher-secondary science students",
    when: "Since Jul 2021 · part-time",
    text: "Mathematics, physics, chemistry and ICT for HSC students.",
  },
];

export const paper = {
  title:
    "A Deep Learning Approach to Distinguish Normal Pneumonia and COVID-19 Pneumonia with Segmentation of Affected Areas of Chest X-Ray Images",
  venue: "Algorithms for Intelligent Systems, Springer, 2023",
  authors: "Chakraborty, Fahmida, Rahman, Tanim, Kalpoma",
  doi: "https://doi.org/10.1007/978-981-99-3485-0_24",
  text: "Three pretrained CNNs (DenseNet161, ResNet152 and VGG19) work as one ensemble to sort chest X-rays into four classes, with 90.76% accuracy. A U-Net with a ResNet50 backbone then maps the infected area of the lungs. This was my B.Sc. thesis work.",
};

export const education = [
  { what: "B.Sc. in Computer Science and Engineering", where: "Ahsanullah University of Science and Technology", when: "2017–2022", grade: "CGPA 3.013 / 4" },
  { what: "Higher Secondary Certificate", where: "Adamjee Cantonment College", when: "2016", grade: "GPA 5.00 / 5" },
  { what: "Secondary School Certificate", where: "Bangladesh Navy College", when: "2014", grade: "GPA 5.00 / 5" },
];

export const university = [
  { name: "Valar Morghulis", line: "A 2D arcade game in C and OpenGL from 2018, rebuilt in 2026 with installers for Windows and Linux.", href: "https://github.com/tanim913/Valar_Morghulis" },
  { name: "Glass type classification", line: "Six machine-learning models compared on forensic glass data.", href: "https://github.com/tanim913/glass-type-classification" },
  { name: "Rain prediction on a distributed database", line: "Naive Bayes written in Oracle PL/SQL across two linked database sites.", href: "https://github.com/tanim913/rain-prediction-using-dristributed-database-system" },
  { name: "Mudi", line: "An ASP.NET Core shop built with a classmate.", href: "https://github.com/rukaiyafahmida/Mudi" },
  { name: "Competitive programming", line: "About 170 problems solved across seven online judges (Codeforces: tanim913).", href: "https://github.com/tanim913/online-judge-solves" },
];

export const tools: { area: string; items: string }[] = [
  { area: "Odoo", items: "Versions 15–20, Community and Enterprise, Odoo.sh · ORM, QWeb, Owl · website, eCommerce and portal · CRM, Sales, Inventory, POS · version migration" },
  { area: "Web", items: "Python, JavaScript, TypeScript · React, Next.js, Preact · PostgreSQL, Supabase, Firebase · REST APIs" },
  { area: "3D and motion", items: "three.js and WebGL · GLSL shaders · Rive · Lottie" },
  { area: "Mobile", items: "Flutter and Dart · Kotlin" },
  { area: "Desktop", items: "C# and .NET · Electron · C and C++" },
  { area: "Data and AI", items: "scikit-learn · CNNs and U-Net · llama.cpp · LLM tool calling" },
  { area: "Daily", items: "Git, GitHub, GitLab · Linux · Vercel, Cloudflare Workers" },
];
