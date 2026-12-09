export type Project = {
  slug: string;
  title: string;
  tagline: string;
  role: string;
  stack: string[];
  problem: string;
  built: string;
  outcome: string;
  links: {
    live?: string;
    github?: string;
    repos?: { label: string; url: string }[];
  };
  images: string[];
  featured: boolean;
};

export const projects: Project[] = [
  {
    slug: "marketlens",
    title: "MarketLens",
    tagline:
      "A source-verified AI export-market intelligence system for small businesses and agricultural exporters.",
    role: "Full-stack & AI engineer (personal project)",
    stack: [
      "React 19",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Three.js",
      "Node.js",
      "Express",
      "Gemini API (Search Grounding)",
      "Zod",
      "jsPDF",
    ],
    problem:
      "Small businesses and agricultural exporters researching international buyers often get unverified AI summaries or generic filler — making it risky to act on demand, competitor, or customs claims.",
    built:
      "An end-to-end multi-agent research pipeline featuring corridor eligibility screening, 4-pillar research planning (demand, competitors, import requirements, buyer segments), parallel Gemini Search-grounded agents with live public-source fallback, SSRF-hardened server-side source verification that audits quotes and figures against fetched web pages, real-time SSE streaming, an interactive 3D Three.js globe UI, and strictly cited PDF brief exports.",
    outcome:
      "A citation-backed export research tool verified against a 10-corridor evaluation harness that separates confirmed evidence from explicit knowledge gaps instead of hallucinating.",
    links: {
      github: "https://github.com/simonmwangiwaweru/marketlens",
    },
    images: ["/assets/aistudio/Screenshot_2026-12-09_131643_bcecea72.png"],
    featured: true,
  },
  {
    slug: "kfs-inventory-scan",
    title: "KFS Inventory Scan",
    tagline:
      "Field inventory digitization and handwriting-verification system for Kenya Forestry Research Institute (KEFRI).",
    role: "Full-stack & mobile developer",
    stack: [
      "React",
      "TypeScript",
      "Vite",
      "Dexie.js (IndexedDB)",
      "PDF.js",
      "Gemini Vision API",
      "Node.js",
      "Express",
      "MongoDB",
      "AWS Textract",
      "Kotlin (Android)",
    ],
    problem:
      "KEFRI field teams record stumpage appraisal data (AGW-85-01 forms) on paper sheets in remote forest stations — manual transcription into spreadsheets is slow and prone to errors on messy handwriting.",
    built:
      "An offline-first web and Android scanning system that lets field officers photograph paper forms or load PDFs, extracts structured tree, species, DBH, and height rows server-side via Gemini Multimodal Vision (and an Express/AWS Textract API companion), flags low-confidence handwritten cells with ranked candidate predictions for side-by-side human review, stores records locally in IndexedDB, and exports clean Excel (.xlsx) sheets.",
    outcome:
      "Turns multi-page handwritten forestry appraisal sheets into auditable, Excel-ready datasets with human-in-the-loop verification built around real field connectivity constraints.",
    links: {
      live: "https://kfs-ocr.vercel.app",
      repos: [
        {
          label: "Web & Android (Gemini Vision)",
          url: "https://github.com/simonmwangiwaweru/kfs-ocr",
        },
        {
          label: "Server API (Textract)",
          url: "https://github.com/simonmwangiwaweru/kfs-inventory-scan",
        },
      ],
    },
    images: ["/assets/aistudio/Screenshot_2026-12-09_131722_f9e4b4c2.png"],
    featured: true,
  },
  {
    slug: "calm-online",
    title: "Calm Online (KaziFinance)",
    tagline:
      "An offline-first business and personal financial operating system with Firebase sync and Android APK support.",
    role: "Full-stack & mobile developer",
    stack: [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Firebase Firestore",
      "Gemini API",
      "PWA",
      "Capacitor (Android)",
    ],
    problem:
      "Freelancers and small operators with irregular cash flow often mix client job expenses, worker advances, and personal spending together — losing sight of true job profitability and weekly obligations.",
    built:
      "A dual-ledger financial OS separating personal and business accounts, complete with job costing, product sales, worker and contractor settlement tracking, a structured multi-step weekly closing ritual for reconciliation and profit distribution, real-time Firebase Firestore sync with offline-first PWA caching, and a pre-configured Capacitor Android build.",
    outcome:
      "Brings disciplined accounting workflows, offline reliability, and native Android packaging into one cohesive operational tool for solo operators and small teams.",
    links: {
      github: "https://github.com/simonmwangiwaweru/KEV-CALMONLINE",
    },
    images: [],
    featured: false,
  },
  {
    slug: "lantern-serviced-apartments",
    title: "Lantern Serviced Apartments",
    tagline:
      "A hospitality and executive boardroom showcase for serviced living on Chemilil Road, Parklands, Nairobi.",
    role: "Freelance full-stack developer",
    stack: [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Motion",
      "Express",
      "Gemini API",
      "Vercel",
    ],
    problem:
      "Lantern Serviced Apartments needed a refined digital presence capable of presenting furnished suites, an on-site dining atrium, and executive boardroom facilities with transparent rate comparisons.",
    built:
      "An editorial hospitality showcase featuring a global Room Only vs. Bed & Breakfast board-type toggle across suites, interactive suite and boardroom detail modals, a stay and booking estimator, a lightbox gallery, location mapping, and QR code sharing.",
    outcome:
      "A deployed hospitality site tailored to corporate and extended-stay guests in Nairobi, pairing editorial typography with practical booking estimation tools.",
    links: {
      live: "https://khadija-kuria.vercel.app",
      github: "https://github.com/simonmwangiwaweru/KHADIJA-KURIA",
    },
    images: ["/assets/aistudio/Screenshot_2026-12-09_132436_d5de7bf2.png"],
    featured: false,
  },
  {
    slug: "undignified-merch",
    title: "Undignified Merch",
    tagline:
      "An event fundraising storefront and sponsorship portal with WhatsApp checkout and Paybill giving.",
    role: "Freelance full-stack developer",
    stack: ["React", "TypeScript", "Vite", "CSS", "Vercel"],
    problem:
      "Redeemed Gospel Church Ruiru needed a fast merch storefront and sponsor portal to fundraise for Undignified Worship Night 2026 without payment gateway fees or complex account friction.",
    built:
      "An accessible black-and-gold storefront featuring an event hero with reduced-motion fallback, category filtering and search across hoodies, polos, tees, caps, and jute bags in KES, a bag drawer that sends pre-formatted orders straight to WhatsApp, one-tap Family Bank Paybill copy flows, and sponsor/vendor stall application forms.",
    outcome:
      "A zero-gateway ecommerce and fundraising experience built specifically around how local Kenyan buyers confirm orders via WhatsApp and pay via M-Pesa Paybill.",
    links: {
      live: "https://clothes-five-woad.vercel.app",
      github: "https://github.com/simonmwangiwaweru/UNDIGNIFIED-MERCH",
    },
    images: ["/assets/aistudio/Screenshot_2026-12-09_132516_799880fb.png"],
    featured: false,
  },
  {
    slug: "the-emporium",
    title: "The Emporium",
    tagline:
      "A lightweight ecommerce storefront for specialty teas, spices, and pantry goods across Kenya.",
    role: "Freelance full-stack developer",
    stack: ["HTML", "CSS", "JavaScript", "Node.js", "Express", "Vercel"],
    problem:
      "A Kenyan pantry and specialty goods brand needed a crisp, fast-loading storefront with countrywide delivery info, shopping cart flows, and simple catalog management.",
    built:
      "A multi-page storefront (shop catalog, cart, and inventory admin pages) served through a Node.js and Express app, showcasing curated teas, spices, and pantry products with interactive cart state and straightforward catalog management.",
    outcome:
      "A clean, fast-loading retail site built with minimal runtime overhead and practical product administration.",
    links: {
      live: "https://the-emporium-storefront.vercel.app",
      github: "https://github.com/simonmwangiwaweru/the-emporium-storefront",
    },
    images: ["/assets/aistudio/Screenshot_2026-12-09_132603_cc2bcc1a.png"],
    featured: false,
  },
  {
    slug: "ruiru-vampire",
    title: "The Ruiru Vampire — Field Guide",
    tagline:
      "An interactive satirical fan-lore field guide to the Kenyan 'Ruiru Vampire' internet legend.",
    role: "Frontend developer & designer (creative side project)",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Three.js", "Vercel"],
    problem:
      "Wanted to turn a viral local Kenyan internet meme into a polished, atmospheric interactive microsite rather than a disposable social thread.",
    built:
      "A dark-mode Next.js App Router experience featuring a custom scroll-linked pipe indicator, sightings log, meme carousel, survival guide, FAQ, and interactive 3D WebGL visual effects.",
    outcome:
      "A playful, fast-shipping editorial microsite demonstrating motion craft, dark-mode typography, and creative frontend storytelling.",
    links: {
      live: "https://ruiru-vampire.vercel.app",
      github: "https://github.com/simonmwangiwaweru/ruiru-vampire",
    },
    images: ["/assets/aistudio/Screenshot_2026-12-09_132644_4559f7bb.png"],
    featured: false,
  },
  {
    slug: "kazi-mtaani",
    title: "Kazi Mtaani",
    tagline:
      "Connecting Kenya's informal workers to jobs — even without a smartphone.",
    role: "Full-stack developer (final-year university project)",
    stack: [
      "Node.js",
      "Express",
      "MongoDB",
      "Africa's Talking (USSD)",
      "M-Pesa Daraja (escrow)",
      "Google OAuth",
    ],
    problem:
      "Many informal workers — fundis, cleaners, casual laborers — lack smartphones or reliable data, so app-only job platforms exclude the people who need them most.",
    built:
      "A marketplace where workers register and receive job offers via USSD on any phone, while clients post jobs through a web app with Google sign-in, job browsing, and worker/admin dashboards. M-Pesa escrow holds payment until work is confirmed complete, protecting both sides of the transaction. Documented in a full 76-page academic submission covering system design, implementation, and testing.",
    outcome:
      "A working end-to-end platform that proves smartphone-optional access, USSD integration, and mobile-money escrow can combine into one coherent product — genuinely hard integration work for a solo final-year build.",
    links: {
      live: "https://kazi-mtaani.onrender.com",
      github: "https://github.com/simonmwangiwaweru/kazi-mtaani",
    },
    images: ["/assets/aistudio/Screenshot_2026-12-09_132725_767d7ccd.png"],
    featured: true,
  },
  {
    slug: "simplesurvey",
    title: "SimpleSurvey",
    tagline: "Build, share, and collect survey responses across web and mobile.",
    role: "Full-stack developer (pre-interview task for Sky World Limited)",
    stack: [
      "Node.js",
      "Express",
      "MySQL",
      "React",
      "Vite",
      "Tailwind CSS",
      "React Native",
      "Expo",
    ],
    problem:
      "The brief called for a complete survey platform delivered under a tight timeline, spanning a backend API, a web client, and a mobile app — with documentation good enough to hand off to another team.",
    built:
      "A REST API (Node/Express/MySQL) backing a React web app for building and analyzing surveys, plus a React Native/Expo mobile app for collecting responses on the go. Delivered alongside technical documentation and a client handover document.",
    outcome:
      "A single end-to-end delivery spanning three surfaces — API, web, and mobile — completed to a professional handover standard, not just a working demo.",
    links: {
      live: "https://simple-survey-web-one.vercel.app",
      repos: [
        {
          label: "API",
          url: "https://github.com/simonmwangiwaweru/simple-survey-api",
        },
        {
          label: "Web",
          url: "https://github.com/simonmwangiwaweru/simple-survey-web",
        },
        {
          label: "Mobile",
          url: "https://github.com/simonmwangiwaweru/simple-survey-mobile",
        },
      ],
    },
    images: ["/assets/aistudio/Screenshot_2026-12-09_132757_908f93e8.png"],
    featured: false,
  },
  {
    slug: "this-is-margs",
    title: "This Is Margs",
    tagline:
      "A wellness brand's website and ecommerce storefront, built freelance from the ground up.",
    role: "Freelance full-stack developer",
    stack: [
      "Next.js",
      "TypeScript",
      "Supabase",
      "M-Pesa Daraja",
      "Tailwind CSS",
    ],
    problem:
      "A wellness brand client needed a website that matched their identity and could actually sell — not just a brochure site, but a real storefront with checkout and order management.",
    built:
      "A full site and storefront for the client: product shop and detail pages, a cart drawer, a checkout flow wired to M-Pesa Daraja for payment, Supabase for product/order data, and an admin area for managing the catalog. Rounded out with a newsletter signup and a WhatsApp contact button for customer support.",
    outcome:
      "A live, deployed client store that proves direct M-Pesa payment integration outside of an academic context, and adds Supabase/Postgres to the stack alongside the MySQL work elsewhere.",
    links: {
      live: "https://this-is-margs.vercel.app",
      github: "https://github.com/simonmwangiwaweru/this-is-margs",
    },
    images: ["/assets/aistudio/Screenshot_2026-12-09_132848_14c0a414.png"],
    featured: false,
  },
  {
    slug: "bave-studio",
    title: "Bave Studio",
    tagline:
      "A CMS-driven website for a Kenyan photography, videography, and live-streaming studio.",
    role: "Freelance full-stack developer",
    stack: ["Next.js", "TypeScript", "Sanity CMS", "Tailwind CSS", "Vercel"],
    problem:
      "A photography and videography studio needed a site that could show off three distinct services — photography, videography, and live streaming — and be kept up to date with new galleries and testimonials without ever calling a developer.",
    built:
      "A Next.js site backed by a Sanity CMS content model (galleries, testimonials, and a dedicated live-streaming case-study type) so the client can publish new work, reorder featured shoots, and manage their own bio and contact details entirely through a Sanity Studio login. Built with a cinematic hero, parallax and dark gallery layouts suited to photo/video work, a dark mode toggle, WhatsApp contact integration, and LocalBusiness structured data for local SEO. Delivered with a plain-English content guide so the client can run the site independently.",
    outcome:
      "A live client site where content ownership is fully handed off — the client publishes and reorders their own galleries and testimonials with no code involved — backed by a real content-management documentation handover, not just a working demo.",
    links: {
      live: "https://bave-studio-live.vercel.app",
      github: "https://github.com/simonmwangiwaweru/bave-studio-website",
    },
    images: ["/assets/aistudio/Screenshot_2026-12-09_132918_c2dcfeb8.png"],
    featured: true,
  },
  {
    slug: "water-tracker",
    title: "Water Debt Tracker",
    tagline:
      "An installable, offline-first PWA for tracking who owes what for water deliveries.",
    role: "Full-stack developer (personal/family project)",
    stack: ["Next.js", "TypeScript", "Supabase", "Dexie.js (IndexedDB)", "PWA"],
    problem:
      "A family water-delivery business was tracking customer credit from memory and paper — nobody could reliably answer who owed what, who logged a sale, or how much was outstanding overall.",
    built:
      "A shared web app, installable to a phone home screen, where any family member logs sales and payments and sees the same live picture of customer balances. Every entry is attributed to a family member without full user accounts. Writes land in local storage first (Dexie/IndexedDB) and sync to Supabase in the background, so logging a sale works even with no signal — a real constraint for deliveries in areas with patchy connectivity. Overdue balances are flagged automatically on the dashboard.",
    outcome:
      "A purpose-built tool solving a real operational problem for a real business, with deliberate trade-offs (no login, local-first writes, offline queueing) made for the actual constraints of the use case rather than by default.",
    links: {
      github: "https://github.com/simonmwangiwaweru/water-tracker",
    },
    images: [],
    featured: false,
  },
  {
    slug: "michael",
    title: "MICHAEL",
    tagline:
      "A goal-tracking mobile app with an AI coach that checks in on your progress.",
    role: "Full-stack developer (personal project)",
    stack: [
      "React Native",
      "Expo",
      "TypeScript",
      "Supabase",
      "OpenRouter (LLM)",
    ],
    problem:
      "Goal-tracking apps are usually just checklists — they don't push back, ask questions, or notice when you've gone quiet on a goal.",
    built:
      "A dark-themed Expo app for setting goals with deadlines and milestones, logging progress, and tracking productivity stats. Each goal has its own AI chat tab — backed by free-tier OpenRouter models — that acts as a coach, reviewing progress and prompting check-ins. Data is local-first (AsyncStorage) with Supabase sync and reminder notifications for goals gone quiet.",
    outcome:
      "A working mobile app that pairs habit-tracking with an actual conversational coach rather than static reminders — the clearest AI/LLM-integration project in the lineup.",
    links: {},
    images: [],
    featured: false,
  },
  {
    slug: "the-snicker-lab",
    title: "The Snicker Lab",
    tagline:
      "A vanilla JavaScript ecommerce site for selling sneakers — shop, cart, checkout, and admin, no framework.",
    role: "Full-stack developer (personal project)",
    stack: ["HTML", "CSS", "JavaScript", "Vercel"],
    problem:
      "Wanted to prove that ecommerce fundamentals — cart state, a multi-step checkout, product administration — hold up without leaning on a framework to paper over the details.",
    built:
      "A multi-page sneaker store: a shop listing, product detail pages, a cart, a checkout flow, and a lightweight admin page for managing inventory — all in plain HTML, CSS, and JavaScript, deployed on Vercel.",
    outcome:
      "A fast, dependency-free storefront that shows the fundamentals are solid, not just framework fluency.",
    links: {
      live: "https://the-snicker-lab.vercel.app",
      github: "https://github.com/simonmwangiwaweru/the-snicker-lab",
    },
    images: ["/assets/aistudio/Screenshot_2026-12-09_133013_4a96f334.png"],
    featured: false,
  },
];

export function getFeaturedProjects(): Project[] {
  return projects.filter((p) => p.featured);
}

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
