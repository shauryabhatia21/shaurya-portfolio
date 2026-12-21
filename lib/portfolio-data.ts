export type ProjectCategory =
  | "All"
  | "Live Web & 3D"
  | "AI & Data"
  | "Python & SQL"
  | "Games & CS Core";

export interface FeaturedProject {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  category: Exclude<ProjectCategory, "All">;
  tags: string[];
  summary: string;
  highlights: string[];
  stack: string[];
  liveUrl: string;
  repoUrl?: string;
  badge: string;
  cardMetric: string;
  locationOrScope: string;
  deepDive: {
    role: string;
    architecture: string;
    engineeringMetrics: string[];
    verification: string;
  };
}

export interface EngineeringRepo {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, "All">;
  repoUrl: string;
  stack: string[];
  summary: string;
  highlights: string[];
  isCompact?: boolean;
  deepDive: {
    role: string;
    architecture: string;
    engineeringMetrics: string[];
    verification: string;
  };
}

export interface LanguageLogoItem {
  id: string;
  name: string;
  category: string;
  projectsNote: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  issuerDetail?: string;
  issued: string;
  credentialLabel?: string;
  credentialId?: string;
  focus: string;
  proofUrl: string;
}

export interface EventItem {
  id: string;
  title: string;
  date: string;
  host: string;
  venue: string;
  roleOrTheme: string;
  highlights: string[];
  postUrl: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  tag: string;
  skills: string[];
}

export const IDENTITY = {
  name: "Shaurya Bhatia",
  shortName: "SHAURYA",
  heroWordmark: "SHAURYA BHATIA",
  heroSubword: "PORTFOLIO",
  headline:
    "B.Tech CSE Core ’30 @ Bennett University | Building Software Systems, Interactive Web/3D Apps, AI/Data Tools & Full-Stack Tech",
  location: "Noida / Greater Noida, Uttar Pradesh, India",
  availability: "Open to On-site & Hybrid internships / collaborations",
  targetGoal:
    "Preparing for competitive software engineering internships such as Google STEP while building practical, production-minded projects across software and computer architecture.",
  narrative:
    "First-year CSE builder passionate about turning ideas into working systems from scratch — bridging software engineering (Python, C, C++, JavaScript/TypeScript, SQL, OOP, DSA) with computer architecture and digital logic (RTL, Verilog, RISC-V basics).",
  email: "shauryabhatia177@gmail.com",
  github: "https://github.com/shauryabhatia21",
  githubHandle: "github.com/shauryabhatia21",
  linkedin: "https://www.linkedin.com/in/shaurya-bhatia-47a64a42b",
  instagram: "https://www.instagram.com/shxuryaa.xo?fqnt=MTVodHplcHl5bmc2bg==",
} as const;

export const HERO_STATS = [
  { value: "5", label: "Live Apps Shipped" },
  { value: "15", label: "GitHub Repositories" },
  { value: "4", label: "Verified Credentials" },
] as const;

export const EDUCATION = [
  {
    id: "bennett",
    institution: "Bennett University",
    department: "School of Computer Science Engineering and Technology",
    location: "Greater Noida, Uttar Pradesh",
    degree: "B.Tech in Computer Science and Engineering (Core)",
    period: "Aug 2026 – May 2030",
    status: "Batch ’30 · Current",
    highlights: [
      "Core focus on Data Structures & Algorithms, OOP, Python, C, C++, SQL, and Digital Design / RISC-V fundamentals.",
      "Active in Student Cabinet hackathon initiatives and first-semester end-to-end shipped web systems.",
    ],
  },
  {
    id: "mg-public",
    institution: "M.G Public School",
    department: "Senior Secondary Education",
    location: "Muzaffarnagar, Uttar Pradesh",
    degree: "Class 12th Boards, PCM (Physics, Chemistry, Mathematics)",
    period: "Completed 2026",
    status: "PCM Foundation",
    highlights: [
      "Built analytical and mathematical foundations alongside early Python programming certifications.",
    ],
  },
] as const;

export const LANGUAGE_LOGOS: LanguageLogoItem[] = [
  {
    id: "python",
    name: "Python",
    category: "Core · AI · SQL",
    projectsNote: "AI Akinator, SQL Suite, Pygame",
  },
  {
    id: "cpp",
    name: "C++",
    category: "DSA · Systems",
    projectsNote: "Competitive DSA & OOP",
  },
  {
    id: "c",
    name: "C",
    category: "Procedural · Memory",
    projectsNote: "c-programming-foundations",
  },
  {
    id: "sql",
    name: "SQL / MySQL",
    category: "Schemas · Queries",
    projectsNote: "Bank, Library & Student DBs",
  },
  {
    id: "javascript",
    name: "JavaScript",
    category: "ES6+ · Web Audio",
    projectsNote: "VELORA, LifeOS AI, Braj Poshak",
  },
  {
    id: "typescript",
    name: "TypeScript",
    category: "Strict Types",
    projectsNote: "Braj Poshak, LoanEMI Pro & Portfolio",
  },
  {
    id: "react",
    name: "React 19",
    category: "Frontend UI",
    projectsNote: "Braj Poshak & LoanEMI Pro",
  },
  {
    id: "threejs",
    name: "Three.js",
    category: "WebGL · 3D",
    projectsNote: "VELORA 120Hz Driving World",
  },
  {
    id: "html5",
    name: "HTML5",
    category: "Semantic Web",
    projectsNote: "Web Apps & UI Templates",
  },
  {
    id: "css3",
    name: "CSS3 / Tailwind",
    category: "Responsive UI",
    projectsNote: "Phone · Tablet · Desktop",
  },
  {
    id: "nodejs",
    name: "Node.js",
    category: "Backend · Tests",
    projectsNote: "VELORA Checks & Store APIs",
  },
  {
    id: "verilog",
    name: "Verilog RTL",
    category: "FSMs · RISC-V",
    projectsNote: "Maven Silicon MSUID 9921102864",
  },
  {
    id: "pandas",
    name: "Pandas & NumPy",
    category: "Data · EDA",
    projectsNote: "Matplotlib & Analytics",
  },
  {
    id: "git",
    name: "Git & Linux",
    category: "Tooling · CLI",
    projectsNote: "14 Public Repositories",
  },
];

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    id: "velora",
    title: "VELORA — 3D Open-Road Driving Game",
    shortTitle: "VELORA 3D",
    subtitle: "Browser WebGL Driving Simulator & Automated Verification Suite",
    category: "Live Web & 3D",
    tags: ["Live Web & 3D", "Games & CS Core"],
    badge: "3D WebGL Engine",
    cardMetric: "120 Hz · 2,924 Samples",
    locationOrScope: "Three.js 0.180 · ES Modules",
    summary:
      "Playable 3D coastal open-world driving game featuring 18 connected roads, 8 named destinations, 120 Hz physics substeps, and a Node-based automated verification suite.",
    highlights: [
      "18 connected roads & 8 landmarks: Sapphire Bay suspension bridge, Azure Galleria mall, Old Town, Skyline District, Azure Central elevated railway with moving 4-car metro, and Azure Airport with aircraft circuit.",
      "VXR GT coupe with 7-speed automatic transmission, RPM-synced synthesized Web Audio engine sound, Arcade/Sport/Simulation handling presets, RWD/FWD/AWD drivetrain tuning, ABS/traction assist, and 13-gate time trial.",
      "Automated Node verification scripts (checks.mjs, physics-check.mjs, steering-check.mjs, upgrade-check.mjs) validating 2,924 road samples, 85 UI elements, and proportional steering.",
    ],
    stack: [
      "JavaScript (ES Modules)",
      "Three.js 0.180.0",
      "WebGL",
      "Web Audio API",
      "Gamepad API",
      "HTML5 / CSS3",
      "Node.js Checks",
    ],
    liveUrl: "https://shauryabhatia21.github.io/velora/",
    repoUrl: "https://github.com/shauryabhatia21/velora",
    deepDive: {
      role: "Solo Creator & Physics/Verification Engineer",
      architecture:
        "Buildless ES Module architecture using Three.js 0.180.0 on WebGL, separating road spline sampling, 120 Hz fixed-timestep vehicle dynamics, procedural Web Audio synthesis, Gamepad input polling, and world-entity circuits.",
      engineeringMetrics: [
        "120 Hz deterministic physics substeps",
        "2,924 automated road geometry samples verified",
        "85 UI controls & proportional steering tested via Node",
        "7-speed automatic gearbox + RWD/FWD/AWD drivetrain modes",
      ],
      verification:
        "Verified via 4 standalone Node test scripts: checks.mjs, physics-check.mjs, steering-check.mjs, and upgrade-check.mjs.",
    },
  },
  {
    id: "lifeos-ai",
    title: "LifeOS AI — Personal Productivity Web Application",
    shortTitle: "LifeOS AI",
    subtitle: "Unified AI Workspace, Voice Tasks, Habit Streaks & INR Finance",
    category: "AI & Data",
    tags: ["AI & Data", "Live Web & 3D"],
    badge: "AI + Storage Layer",
    cardMetric: "Gemini Vision · XSS-Safe",
    locationOrScope: "Vanilla JS · Chart.js · Web Speech",
    summary:
      "All-in-one personal productivity web app integrating Pomodoro focus, Voice-to-Task, Habit Streaks, INR budgeting, Vision bill scanning, and an offline-capable AI Life Assistant.",
    highlights: [
      "Unified dashboard with Pomodoro timer, Web Speech Voice-to-Task manager, milestone Goals, 7-day Habit Streak tracker, INR Finance & Budget tracker, and Chart.js analytics.",
      "Smart AI Scanner for bills/notes powered by optional Google Gemini API / Gemini Vision key with built-in offline fallback.",
      "Shaurya's Core Ownership: Engineered the AI Assistant & Data Storage layer — localStorage persistence, demo initialization, XSS-safe input escaping, and priority/budget analysis.",
    ],
    stack: [
      "Vanilla JavaScript",
      "Chart.js",
      "Google Gemini / Vision API",
      "Web Speech API",
      "localStorage",
      "HTML5 / CSS3",
    ],
    liveUrl: "https://shauryabhatia21.github.io/lifeos-ai/",
    repoUrl: "https://github.com/shauryabhatia21/lifeos-ai",
    deepDive: {
      role: "Team Mini-Project Engineer — AI Assistant & Data Storage Layer",
      architecture:
        "Client-first modular JS state layer backed by browser localStorage with deterministic demo state seeding, strict HTML/XSS input sanitization, Chart.js metric aggregation, and optional Gemini / Gemini Vision multimodal inference.",
      engineeringMetrics: [
        "Zero-backend localStorage state schema with demo hydration",
        "XSS-safe escaping before DOM rendering across tasks & notes",
        "Data-driven priority & INR budget heuristic engine",
        "Optional Gemini API + offline fallback mode",
      ],
      verification:
        "Cross-checked persistence roundtrips, malformed input escaping, and offline fallback execution paths in browser sessions.",
    },
  },
  {
    id: "loanemi-pro",
    title: "LoanEMI Pro — Loan Approval & Indian Banking EMI Platform",
    shortTitle: "LoanEMI Pro",
    subtitle: "Client-Side FinTech Eligibility, Risk Scoring & Bank Comparison",
    category: "Live Web & 3D",
    tags: ["Live Web & 3D", "AI & Data"],
    badge: "React 19 + TS",
    cardMetric: "6 Indian Banks · 0 Tracking",
    locationOrScope: "React 19 · TypeScript · Vercel",
    summary:
      "Privacy-first Indian FinTech web platform calculating loan approval eligibility, monthly EMI schedules, risk profiles, and rate comparisons across major Indian banks.",
    highlights: [
      "Compares retail lending rates across SBI, HDFC, ICICI, Axis, PNB, and Bank of Baroda in real time.",
      "Computes amortization-aligned monthly EMI breakdowns, approval risk scoring, and affordability ratios purely client-side with zero data tracking.",
    ],
    stack: ["React 19", "TypeScript", "TailwindCSS", "Vercel"],
    liveUrl: "https://loan-approval-prediction-system-pi.vercel.app/",
    deepDive: {
      role: "Full-Stack Frontend & FinTech Modeling Developer",
      architecture:
        "Type-safe React 19 + TypeScript application deployed on Vercel executing deterministic EMI amortization and multi-factor risk heuristics entirely in-browser without server persistence.",
      engineeringMetrics: [
        "6 major Indian retail banks benchmarked (SBI, HDFC, ICICI, Axis, PNB, BoB)",
        "100% client-side calculation with zero personal data tracking",
        "Instant principal-vs-interest ratio & eligibility recalculation",
      ],
      verification:
        "Tested TypeScript type safety and boundary cases across tenure, principal, and interest rate edge inputs.",
    },
  },
  {
    id: "braj-poshak",
    title: "Braj Poshak by Shaurya Bhatia — Luxury Thakurji Storefront",
    shortTitle: "Braj Poshak",
    subtitle: "Mobile-First Boutique Atelier · Firebase Firestore & WhatsApp Checkout",
    category: "Live Web & 3D",
    tags: ["Live Web & 3D"],
    badge: "Live Commerce",
    cardMetric: "Firebase + WhatsApp",
    locationOrScope: "Next.js 16 · Firebase Firestore · Three.js",
    summary:
      "Full-stack mobile-first e-commerce atelier for handcrafted Thakurji poshaks, LED aarti attire, and shringar—powered by ThreeUI WebGL shaders, Firebase Firestore cloud media & catalog sync, direct WhatsApp ordering, and a hidden authenticated Admin Studio.",
    highlights: [
      "Dynamic catalog, 7 curated collections, promo coupons, customer reviews, and all 21 studio photos synced through Firebase Firestore REST + Cloud Media APIs.",
      "Interactive Hero Seva Customizer, ThreeUI WebGL shader CTAs, 60fps ambient devotional particles, and zero-gateway WhatsApp cart checkout.",
    ],
    stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "TailwindCSS v4",
      "Three.js",
      "Firebase",
    ],
    liveUrl: "https://braj-poshak-studio.vercel.app/",
    deepDive: {
      role: "Solo Designer & Full-Stack Developer",
      architecture:
        "Force-dynamic Next.js 16 App Router storefront backed by Google OAuth service-account Firestore REST APIs, client-compressed `/api/media/[id]` image delivery, HMAC-signed HttpOnly stealth Admin Vault, and WhatsApp deep-link order formatting.",
      engineeringMetrics: [
        "Dynamic SSR hydration + cache-busting `/api/store` auto-sync",
        "Interactive Thakurji Seva Customizer & promo coupon engine",
        "Stealth 5-tap Admin Vault for live prices, categories, coupons & photos",
      ],
      verification:
        "Verified via TypeScript check, automated Node unit & catalog integrity tests, HTTP route probes, and live Vercel deployment verification.",
    },
  },
];

export const CUSTOMER_WEBSITES: FeaturedProject[] = [
  {
    id: "thelittlemade",
    title: "thelittlemadee by Avni Sharma — Crochet E-Commerce Storefront",
    shortTitle: "thelittlemadee",
    subtitle: "Customer Website · Handcrafted Crochet Blooms & WhatsApp Commerce",
    category: "Live Web & 3D",
    tags: ["Live Web & 3D"],
    badge: "Customer Website",
    cardMetric: "WhatsApp Cart + Admin",
    locationOrScope: "Client Delivery · Next.js 16 + Vercel Blob",
    summary:
      "Production mobile-first e-commerce storefront designed and built for Avni Sharma's handcrafted crochet flower, bouquet, and gifting brand — featuring direct WhatsApp checkout, coupon validation, and a hidden authenticated admin studio.",
    highlights: [
      "Customer Website engineered mobile-first in Deep Crimson Burgundy (#790B13) & Warm Ivory Cream (#FFF0DC) with coquette animations, lightbox galleries, and instant search/filters.",
      "Zero-friction WhatsApp ordering (+91 89549 14949): both single-product Buy and full Cart Bag checkout format item photos, variants, quantities, gift notes, and promo discounts directly into WhatsApp.",
      "Stealth authenticated Admin Studio (5-tap footer unlock + HMAC HttpOnly cookie auth) backed by Vercel Blob for live phone photo uploads, price management, and coupon controls.",
    ],
    stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "TailwindCSS v4",
      "Framer Motion",
      "Vercel Blob",
    ],
    liveUrl: "https://thelittlemade.vercel.app",
    repoUrl: "https://github.com/shauryabhatia21/thelittlemade",
    deepDive: {
      role: "Solo Full-Stack Designer & Developer (Client Website)",
      architecture:
        "Next.js 16 App Router full-stack storefront with timing-safe HMAC-signed admin authentication, dual Vercel Blob + local filesystem persistence adapter, client-side mobile image compression, and WhatsApp deep-link order formatting.",
      engineeringMetrics: [
        "Delivered end-to-end as a custom client storefront for Avni Sharma",
        "Direct WhatsApp single-item & multi-item cart order payload generation",
        "Vercel Blob cloud storage for cross-device admin photo & catalog updates",
      ],
      verification:
        "Verified via automated Node unit tests (pricing, coupon math, WhatsApp links, auth signing), TypeScript typecheck, production build, and live Vercel API probes.",
    },
  },
  {
    id: "braj-poshak",
    title: "Braj Poshak by Shaurya Bhatia — Thakurji Poshak Atelier",
    shortTitle: "Braj Poshak",
    subtitle: "Customer Website · Firebase Firestore Storefront & WhatsApp Checkout",
    category: "Live Web & 3D",
    tags: ["Live Web & 3D"],
    badge: "Customer Website",
    cardMetric: "Firebase + WhatsApp",
    locationOrScope: "Client Delivery · Next.js 16 + Firebase",
    summary:
      "Luxury boutique web application built for Braj Poshak serving devotees across India with pure Katan silk, LED aarti poshaks, and shringar — featuring live coupons, customer reviews, Firebase media storage, and instant WhatsApp ordering.",
    highlights: [
      "Customer Website crafted mobile-first in Cosmic Latte & Deep Burgundy with ThreeUI WebGL shader controls and interactive Thakurji size customizer.",
      "Stealth 5-tap Admin Vault backed by Firebase Firestore REST + Cloud Media endpoints for live catalog prices, categories, coupons, and mobile photo uploads.",
    ],
    stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "TailwindCSS v4",
      "Three.js",
      "Firebase",
    ],
    liveUrl: "https://braj-poshak-studio.vercel.app/",
    deepDive: {
      role: "Solo Full-Stack Designer & Developer (Client Website)",
      architecture:
        "Next.js 16 App Router storefront with force-dynamic live catalog sync, Firebase Firestore REST persistence, strict default-deny Security Rules, HMAC-signed admin session auth, and formatted WhatsApp order URLs.",
      engineeringMetrics: [
        "All 21 curated photos & dynamic collections served via Firebase media pipeline",
        "Direct WhatsApp single-item & multi-item bag checkout with gift notes",
        "Zero-stale live price & category updates from Stealth Admin Studio",
      ],
      verification:
        "Verified via automated Node unit tests, TypeScript check, production build, HTTP API probes, and live Vercel deployment checks.",
    },
  },
];

export const ENGINEERING_REPOS: EngineeringRepo[] = [
  {
    id: "python-ai-akinator",
    title: "Python AI Akinator",
    category: "AI & Data",
    repoUrl: "https://github.com/shauryabhatia21/python-ai-akinator",
    stack: ["Python", "Decision Trees", "Tkinter GUI", "CLI", "JSON", "Unit Tests"],
    summary:
      "Interactive 20-Questions AI expert system using binary decision trees, heuristic traversal, dual Tkinter GUI + CLI modes, JSON knowledge base, and unit tests.",
    highlights: [
      "Binary decision tree inference engine with heuristic branch traversal",
      "Dynamic knowledge base persisted cleanly in JSON",
      "Includes both Tkinter desktop GUI and CLI interfaces plus unit tests",
    ],
    deepDive: {
      role: "Creator & Systems Designer",
      architecture:
        "Separates tree traversal logic and JSON knowledge serialization from UI presentation, enabling identical reasoning across CLI and Tkinter GUI frontends.",
      engineeringMetrics: [
        "20-Questions binary tree heuristic traversal",
        "Dual CLI & Tkinter GUI interfaces",
        "Unit-tested tree inference & persistence",
      ],
      verification: "Backed by Python unit tests validating traversal and knowledge updates.",
    },
  },
  {
    id: "python-sql-projects",
    title: "Python & SQL Enterprise Suite",
    category: "Python & SQL",
    repoUrl: "https://github.com/shauryabhatia21/python-sql-projects",
    stack: ["Python", "MySQL", "SQL", "Tkinter GUI", "Pandas", "NumPy", "Matplotlib", "CSV / Pickle"],
    summary:
      "Multi-module management suite covering Bank Management, Library Management (MySQL schemas & borrowing workflows), Student Information System, and EDA pipelines.",
    highlights: [
      "Normalized MySQL schemas with foreign keys and transaction workflows",
      "Student Information System pairing SQL storage with Tkinter GUI",
      "Data analysis modules using Pandas, NumPy, Matplotlib, and CSV/Pickle serialization",
    ],
    deepDive: {
      role: "Backend Schema & Application Engineer",
      architecture:
        "Modular collection of database-driven desktop/CLI tools combining relational MySQL schemas, file-based Pickle/CSV persistence, and scientific visualization.",
      engineeringMetrics: [
        "Bank, Library & Student Management systems",
        "MySQL schema design & borrowing workflows",
        "Pandas / NumPy / Matplotlib EDA notebooks & scripts",
      ],
      verification: "Verified schema CRUD invariants and report exports across modules.",
    },
  },
  {
    id: "python-retro-arcade-games",
    title: "Python Retro Arcade Games",
    category: "Games & CS Core",
    repoUrl: "https://github.com/shauryabhatia21/python-retro-arcade-games",
    stack: ["Python", "Pygame", "OOP", "2D Collision Physics", "Game Loops"],
    summary:
      "Collection of 2D arcade games built with Python & Pygame — Space Invaders, Commando Shooter, Top-Down Racing, and Tic-Tac-Toe.",
    highlights: [
      "Object-oriented entity & sprite hierarchy across 4 playable games",
      "Frame-paced game loops with hitbox collision detection & scoring states",
      "Clean separation of input handling, physics updates, and rendering",
    ],
    deepDive: {
      role: "Game Loop & OOP Architect",
      architecture:
        "Class-based Pygame architecture managing sprite lifecycles, bounding-box collision checks, projectile state pools, and score tracking.",
      engineeringMetrics: [
        "4 complete 2D arcade titles in one repository",
        "OOP collision mechanics & state machines",
        "Consistent 60 FPS target loop pacing",
      ],
      verification: "Playtested collision edge cases, restart flows, and input responsiveness.",
    },
  },
  {
    id: "python-oop-foundations",
    title: "python-oop-foundations",
    category: "Games & CS Core",
    isCompact: true,
    repoUrl: "https://github.com/shauryabhatia21/python-oop-foundations",
    stack: ["Python", "OOP", "Inheritance", "Exception Handling"],
    summary:
      "Deep-dive exercises in object-oriented design: inheritance hierarchies, inner classes, functional Python patterns, and defensive exception handling.",
    highlights: ["Inheritance & polymorphism patterns", "Inner classes & functional idioms"],
    deepDive: {
      role: "CS Foundations Author",
      architecture: "Focused Python modules isolating class composition, dunder methods, functional helpers, and custom exceptions.",
      engineeringMetrics: ["OOP pillars & inner class encapsulation", "Structured exception handling"],
      verification: "Executed module-level assertions and console runners.",
    },
  },
  {
    id: "python-data-structures",
    title: "python-data-structures",
    category: "Games & CS Core",
    isCompact: true,
    repoUrl: "https://github.com/shauryabhatia21/python-data-structures",
    stack: ["Python", "DSA", "Hash Maps", "In-Memory CRUD"],
    summary:
      "Core data structure implementations covering dynamic lists, hash-mapped dictionaries, immutable tuples, and in-memory CRUD engines.",
    highlights: ["Hash-mapped dictionary lookups", "In-memory CRUD operations"],
    deepDive: {
      role: "DSA Implementer",
      architecture: "Clean Python implementations demonstrating time/space tradeoffs across lists, tuples, sets, and dictionaries.",
      engineeringMetrics: ["O(1) average hash map indexing", "In-memory CRUD workflows"],
      verification: "Tested CRUD edge cases and data structural invariants.",
    },
  },
  {
    id: "c-programming-foundations",
    title: "c-programming-foundations",
    category: "Games & CS Core",
    isCompact: true,
    repoUrl: "https://github.com/shauryabhatia21/c-programming-foundations",
    stack: ["C", "Algorithms", "Procedural Logic", "Memory"],
    summary:
      "Procedural C programming modules covering low-level control structures, iterative/recursive algorithms, arrays, pointers, and classic problem solving.",
    highlights: ["Procedural C & algorithm drills", "Memory-conscious fundamentals"],
    deepDive: {
      role: "Systems & C Foundations Author",
      architecture: "Standalone C source programs compiled cleanly to verify algorithmic correctness and memory boundaries.",
      engineeringMetrics: ["Algorithmic problem sets in C", "Pointer & array fundamentals"],
      verification: "Compiled and tested standard input/output cases.",
    },
  },
  {
    id: "python-basic-programs",
    title: "python-basic-programs",
    category: "Python & SQL",
    isCompact: true,
    repoUrl: "https://github.com/shauryabhatia21/python-basic-programs",
    stack: ["Python", "Logic", "CLI Utilities"],
    summary:
      "Foundational Python programming repository building fluency in control flow, string manipulation, number theory drills, and modular functions.",
    highlights: ["Core syntax & mathematical drills", "Clean modular functions"],
    deepDive: {
      role: "Author",
      architecture: "Organized single-concept Python scripts for rapid algorithmic practice.",
      engineeringMetrics: ["Algorithmic warmups & numeric logic"],
      verification: "Verified across representative sample inputs.",
    },
  },
  {
    id: "html-projects",
    title: "html-projects",
    category: "Games & CS Core",
    isCompact: true,
    repoUrl: "https://github.com/shauryabhatia21/html-projects",
    stack: ["HTML5", "CSS3", "Semantic Web"],
    summary:
      "Early web layout engineering featuring an Instagram profile clone and semantic HTML5/CSS3 responsive templates.",
    highlights: ["Instagram profile UI clone", "Semantic HTML & CSS layout drills"],
    deepDive: {
      role: "Frontend Foundations Author",
      architecture: "Pure semantic HTML5 & CSS3 layouts structured with Flexbox and Grid.",
      engineeringMetrics: ["Pixel-aligned UI cloning", "Zero framework overhead"],
      verification: "Inspected across mobile and desktop widths.",
    },
  },
];

export const HACKATHONS_EVENTS: EventItem[] = [
  {
    id: "gdg-meghmanthan",
    title: "GDG #Meghmanthan 2026 — Cloud & DevOps Tech Meetup",
    date: "Dec 2026",
    host: "GDG Cloud New Delhi",
    venue: "Thoughtworks, Gurugram",
    roleOrTheme: "Cloud Architecture & DevOps Community Session",
    highlights: [
      "Explored real-world cloud architectures and production DevOps workflows with industry practitioners.",
      "Participated in fast-paced collaborative problem-solving and architecture brainstorming sessions.",
      "Networked with engineering mentors and builders across the Delhi-NCR ecosystem.",
    ],
    postUrl:
      "https://www.linkedin.com/feed/update/urn:li:activity:7535299459883302912/",
  },
  {
    id: "microsoft-hackathon",
    title: "Microsoft Hackathon 2026",
    date: "Oct 2026",
    host: "Student Cabinet, School of CSET, Bennett University",
    venue: "Bennett University, Greater Noida",
    roleOrTheme: "Team Member — Team Mind Mesh (Team Leader: Akash Singh) · Innovate | Build | Empower",
    highlights: [
      "Collaborated inside Team Mind Mesh under strict hackathon time constraints on an on-campus engineering sprint.",
      "Brainstormed system workflows, divided module responsibilities rapidly, and iterated live under mentorship.",
    ],
    postUrl:
      "https://www.linkedin.com/feed/update/urn:li:activity:7513525556190089216/",
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: "maven-silicon",
    title: "Digital Design - Hands On",
    issuer: "Maven Silicon",
    issuerDetail: "RISC-V Training Partner, Bangalore",
    issued: "Oct 29, 2026",
    credentialLabel: "MSUID",
    credentialId: "9921102864",
    focus:
      "Combinational & sequential logic, timing/clocking analysis, Mealy/Moore FSMs, Verilog RTL modeling, RISC-V & semiconductor fundamentals.",
    proofUrl:
      "https://github.com/shauryabhatia21/Certifications/blob/main/Digital-Design-Hands-On-Maven-Silicon/Certificate.pdf",
  },
  {
    id: "infosys-python",
    title: "Introduction to Python",
    issuer: "Infosys Springboard",
    issued: "Nov 23, 2026",
    focus:
      "Core Python syntax, structured programming, problem solving, and foundational software engineering practices.",
    proofUrl: "https://verify.onwingspan.com",
  },
  {
    id: "uiuc-sustainability",
    title: "Introduction to Sustainability",
    issuer: "University of Illinois Urbana-Champaign",
    issuerDetail: "Coursera",
    issued: "Nov 2026",
    credentialLabel: "Credential ID",
    credentialId: "C9SI6LAK5WSI",
    focus:
      "Systems thinking around energy, environmental constraints, and sustainable engineering decisions.",
    proofUrl:
      "https://www.coursera.org/account/accomplishments/records/C9SI6LAK5WSI",
  },
  {
    id: "it-skills-python",
    title: "Training in Python Programming — Grade A+ (>75%)",
    issuer: "Institute of Technology and Skills (IT SKILLS)",
    issuerDetail: "Muzaffarnagar · 2-month intensive program",
    issued: "Jul 30, 2026",
    credentialLabel: "Certificate No.",
    credentialId: "ITSMZN2026000019",
    focus:
      "Intensive 2-month hands-on Python training covering data structures, OOP, file handling, and application building.",
    proofUrl:
      "https://github.com/shauryabhatia21/shauryabhatia21/blob/main/certificates/python_certificate.png",
  },
];

export const ACHIEVEMENTS = [
  {
    id: "shipped-4-live",
    num: "1",
    metric: "4 Live + 14 Repos",
    title: "First-Semester Shipping Velocity",
    description:
      "Shipped 4 live deployed web applications (VELORA, LifeOS AI, LoanEMI Pro, Braj Poshak) alongside 14 public GitHub repositories in the very first semester of B.Tech CSE.",
  },
  {
    id: "verified-creds",
    num: "2",
    metric: "Grade A+ & RISC-V",
    title: "Software + Hardware Foundations",
    description:
      "Earned Grade A+ (>75%) in Intensive Python Programming (IT SKILLS) and completed RISC-V Partner RTL / Digital Design certification (Maven Silicon).",
  },
  {
    id: "ecosystem-active",
    num: "3",
    metric: "2 Major Events",
    title: "Active Tech Ecosystem Builder",
    description:
      "Collaborated at Microsoft Hackathon 2026 (Team Mind Mesh) and participated in GDG Cloud New Delhi #Meghmanthan 2026 at Thoughtworks Gurugram.",
  },
  {
    id: "velora-tests",
    num: "4",
    metric: "2,924 Samples",
    title: "Automated 3D Engine Verification",
    description:
      "Engineered an automated Node verification suite (physics, steering, upgrade, and 85 UI element checks) for a custom 3D WebGL browser driving engine (VELORA).",
  },
] as const;

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "languages",
    title: "Languages",
    tag: "01",
    skills: [
      "Python",
      "C",
      "C++",
      "JavaScript (ES6+)",
      "TypeScript",
      "SQL",
      "HTML5",
      "CSS3",
      "Verilog HDL (RTL basics)",
    ],
  },
  {
    id: "frontend-3d",
    title: "Frontend & 3D / Interactive Web",
    tag: "02",
    skills: [
      "React 19",
      "TailwindCSS",
      "Three.js / WebGL",
      "Chart.js",
      "Web Audio API",
      "Gamepad API",
      "Web Speech API",
    ],
  },
  {
    id: "backend-db",
    title: "Backend, Databases & Deployment",
    tag: "03",
    skills: [
      "Node.js",
      "MySQL Schema Design & Normalization",
      "Relational Databases",
      "localStorage",
      "Vercel",
      "GitHub Pages",
      "Cloud & DevOps fundamentals",
    ],
  },
  {
    id: "ai-data",
    title: "AI, Data & Scientific Computing",
    tag: "04",
    skills: [
      "Google Gemini API / Vision integration",
      "Decision Tree Expert Systems",
      "NumPy",
      "Pandas",
      "Matplotlib",
      "Exploratory Data Analysis (EDA)",
      "Applied Statistics",
    ],
  },
  {
    id: "cs-core",
    title: "CS Core, Desktop & Game Dev",
    tag: "05",
    skills: [
      "Data Structures & Algorithms",
      "OOP",
      "Pygame",
      "Tkinter GUI",
      "Automated Testing & Verification Scripts",
      "Digital Logic & FSMs / RISC-V Architecture",
    ],
  },
  {
    id: "tools",
    title: "Tools",
    tag: "06",
    skills: ["Git", "GitHub", "VS Code", "Linux", "Bash"],
  },
];

export const PROJECT_FILTERS: ProjectCategory[] = [
  "All",
  "Live Web & 3D",
  "AI & Data",
  "Python & SQL",
  "Games & CS Core",
];

export function filterFeaturedProjects(
  projects: FeaturedProject[],
  category: ProjectCategory,
): FeaturedProject[] {
  if (category === "All") return projects;
  return projects.filter(
    (p) => p.category === category || p.tags.includes(category),
  );
}

export function filterEngineeringRepos(
  repos: EngineeringRepo[],
  category: ProjectCategory,
): EngineeringRepo[] {
  if (category === "All") return repos;
  return repos.filter((r) => r.category === category);
}
