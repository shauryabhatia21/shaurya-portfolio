import "./register-ts.mjs";

import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  CUSTOMER_WEBSITES,
  EDUCATION,
  ENGINEERING_REPOS,
  FEATURED_PROJECTS,
  HACKATHONS_EVENTS,
  HERO_STATS,
  IDENTITY,
  LANGUAGE_LOGOS,
  PROJECT_FILTERS,
  SKILL_GROUPS,
  filterEngineeringRepos,
  filterFeaturedProjects,
} from "../lib/portfolio-data.ts";
import { shouldShowLaptopNotice } from "../lib/device-notice.ts";

const { computeModalOriginOffset } = await import("../lib/interaction-utils.ts");

const root = process.cwd();

function read(relPath) {
  return fs.readFileSync(path.join(root, relPath), "utf8");
}

const requiredFiles = [
  "components.json",
  "lib/utils.ts",
  "lib/portfolio-data.ts",
  "components/ui/badge.tsx",
  "components/ui/button.tsx",
  "components/ui/liquid-heart-button.tsx",
  "components/portfolio/directory-controls.tsx",
  "components/portfolio/portfolio-shell.tsx",
  "lib/interaction-utils.ts",
  "components/portfolio/navbar.tsx",
  "components/portfolio/brand-icons.tsx",
  "components/portfolio/hero-section.tsx",
  "components/portfolio/about-and-stack.tsx",
  "components/portfolio/events-certs-section.tsx",
  "components/portfolio/projects-section.tsx",
  "components/portfolio/project-modal.tsx",
  "components/portfolio/contact-footer.tsx",
  "components/portfolio/resume-modal.tsx",
  "components/portfolio/tech-backdrop.tsx",
  "components/portfolio/laptop-experience-notice.tsx",
  "lib/device-notice.ts",
  "public/images/shaurya-avatar.jpg",
  "public/images/previews/attendx.jpg",
  "public/images/previews/velora.jpg",
  "public/images/previews/lifeos-ai.jpg",
  "public/images/previews/loanemi-pro.jpg",
  "public/images/previews/braj-poshak.jpg",
  "public/images/previews/thelittlemade.png",
  "app/icon.png",
  "app/opengraph-image.png",
  "app/robots.ts",
  "app/sitemap.ts",
  "app/layout.tsx",
  "app/page.tsx",
  "app/globals.css",
];

for (const file of requiredFiles) {
  assert.ok(
    fs.existsSync(path.join(root, file)),
    `Missing required file: ${file}`,
  );
}

// Verify AURELLO palette & ARCA structural elements are wired
const globalsCss = read("app/globals.css");
assert.ok(globalsCss.includes("#731e17"), "Missing AURELLO burgundy hex");
assert.ok(globalsCss.includes("#ef5530"), "Missing AURELLO coral hex");
assert.ok(globalsCss.includes("#fff4d8"), "Missing AURELLO cream hex");
assert.ok(globalsCss.includes("#e5a97c"), "Missing AURELLO peach hex");
assert.ok(globalsCss.includes("slant-band-top"), "Missing ARCA slanted bands");
assert.ok(globalsCss.includes("tech-surface"), "Missing tech blueprint background surface");
assert.ok(globalsCss.includes("text-size-adjust: 100%"), "Missing mobile text-size-adjust lock");

const heroSrc = read("components/portfolio/hero-section.tsx");
assert.ok(heroSrc.includes("HeroTechBackdrop"), "Missing interactive HeroTechBackdrop");
assert.ok(heroSrc.includes("SHAURYA BHATIA"));
assert.ok(heroSrc.includes("PORTFOLIO"));
assert.ok(heroSrc.includes("perspective: \"1350px\""));
assert.ok(heroSrc.includes("md:flex-nowrap md:gap-2 lg:gap-4"), "Hero bottom CTA row must stay single-line on 980px phone viewport");

const stackSrc = read("components/portfolio/about-and-stack.tsx");
assert.ok(stackSrc.includes("LANGUAGE_LOGOS"));
assert.ok(stackSrc.includes("TechLogoMark"));
assert.ok(stackSrc.includes("md:grid-cols-12"), "About/Stack/Milestones must keep 12-col laptop split at md+ (980px phone)");

const eventsCertsSrc = read("components/portfolio/events-certs-section.tsx");
assert.ok(eventsCertsSrc.includes("md:grid-cols-4"), "Credentials must keep 4-column laptop row at md+ (980px phone)");
assert.ok(eventsCertsSrc.includes("md:grid-cols-2"), "Events must keep 2-column laptop row at md+ (980px phone)");

const projectsSrc = read("components/portfolio/projects-section.tsx");
assert.ok(projectsSrc.includes("md:grid-cols-3"), "Major repos & skills must keep 3-column laptop row at md+ (980px phone)");
assert.ok(projectsSrc.includes("md:grid-cols-5"), "CS foundations must keep 5-column laptop row at md+ (980px phone)");

const contactSrc = read("components/portfolio/contact-footer.tsx");
assert.ok(contactSrc.includes("md:grid-cols-12"), "Contact footer must keep 12-col laptop split at md+ (980px phone)");

// Verify exact ThreeUI AnimatedTopDock registered source files & SHA-256 hashes
const threeuiExpectedHashes = {
  "src/shaders/animated-top-dock/AnimatedTopDock.tsx":
    "50ddbba7ebc81565f42bd14dda34efb45e7b18c1aa47e97f196256ffedb4478f",
  "src/shaders/animated-top-dock/topDockController.ts":
    "506ab23d4d42cf1b5bc89131e7714586ee107381bb18d9b0302766e9a1dee2bd",
  "src/shaders/animated-top-dock/retroPixelField.ts":
    "54f0469be51dfce2da7ce37c952d42c583cc7996794bf96d1ea0b2bb35d94115",
  "src/shaders/animated-top-dock/glassParticleField.ts":
    "bc9f07ae6da33b28f82303ea937095806f8e3a2ab08bd1301ae8457aaf0c3464",
  "src/shaders/threeui.css":
    "efe4447139f1358dd8e9be68edf6fa46cbefbd1de423a4d6c439ca61d2c8eccf",
  "src/shaders/fonts/fragment-mono.woff2":
    "4f4dc27f4a770c0d02fde800daa836c8adc0d1e423b28da74baaf0d1cc3ab96c",
};

for (const [relPath, expectedHash] of Object.entries(threeuiExpectedHashes)) {
  const fullPath = path.join(root, relPath);
  assert.ok(fs.existsSync(fullPath), `Missing ThreeUI file: ${relPath}`);
  const actualHash = crypto
    .createHash("sha256")
    .update(fs.readFileSync(fullPath))
    .digest("hex");
  assert.equal(actualHash, expectedHash, `SHA-256 mismatch for ${relPath}`);
}

const navbarSrc = read("components/portfolio/navbar.tsx");
assert.ok(navbarSrc.includes("createTopDockController"));
assert.ok(navbarSrc.includes("proximity: 122"));
assert.ok(navbarSrc.includes("spring: 0.19"));
assert.ok(navbarSrc.includes("damping: 0.7"));
assert.ok(navbarSrc.includes("widthGrowth: 17"));
assert.ok(navbarSrc.includes("heightGrowth: 16"));
assert.ok(navbarSrc.includes("drop: 3.5"));

const portalFrameSrc = read("components/portfolio/star-portal-frame.tsx");
assert.ok(portalFrameSrc.includes("@designcodeio/threeui"));
assert.ok(portalFrameSrc.includes("ShaderButtons"));
assert.ok(portalFrameSrc.includes("shader-frame"));

const shaderBtnSrc = read("components/ui/shader-action-button.tsx");
assert.ok(shaderBtnSrc.includes("getContext(\"webgl\""));

const gsapLenisSrc = read("components/portfolio/smooth-scroll-gsap.tsx");
assert.ok(gsapLenisSrc.includes("ScrollTrigger"));
assert.ok(gsapLenisSrc.includes("Lenis"));
assert.ok(gsapLenisSrc.includes("data-gsap-marquee"));

const magneticSrc = read("components/ui/magnetic.tsx");
assert.ok(magneticSrc.includes("gsap.quickTo"));
assert.ok(magneticSrc.includes("data-magnetic-text"));

const controlsSrc = read("components/portfolio/directory-controls.tsx");
assert.ok(controlsSrc.includes("ElasticFilterTabs"));
assert.ok(controlsSrc.includes("ExpandableDirectorySearch"));

const heartSrc = read("components/ui/liquid-heart-button.tsx");
assert.ok(heartSrc.includes("liquid-heart-level"));
assert.ok(heartSrc.includes("liquid-heart-droplet"));

assert.ok(globalsCss.includes("toggle-knob-squash-right"));
assert.ok(globalsCss.includes("liquid-wave-shift"));
assert.ok(stackSrc.includes("handlePassPointerDown"));
assert.ok(contactSrc.includes("submitProgress"));
assert.deepEqual(computeModalOriginOffset(undefined), { x: 0, y: 18 });

assert.equal(IDENTITY.name, "Shaurya Bhatia");
assert.equal(IDENTITY.email, "shauryabhatia177@gmail.com");
assert.equal(HERO_STATS.length, 3);
assert.equal(EDUCATION.length, 2);
assert.equal(FEATURED_PROJECTS.length, 5);
assert.equal(FEATURED_PROJECTS[0]?.id, "attendx");
assert.equal(FEATURED_PROJECTS[0]?.isFlagship, true);
assert.equal(FEATURED_PROJECTS[1]?.id, "loanemi-pro");
assert.equal(FEATURED_PROJECTS[1]?.isTopProject, true);
assert.ok(projectsSrc.includes("FlagshipSpotlightCard"));
assert.ok(CUSTOMER_WEBSITES.length >= 2);
assert.ok(
  CUSTOMER_WEBSITES.some(
    (c) =>
      c.id === "thelittlemade" &&
      c.liveUrl === "https://thelittlemade.vercel.app" &&
      c.badge === "Customer Website",
  ),
);
assert.ok(read("components/portfolio/portfolio-shell.tsx").includes("CustomerWebsitesSection"));
assert.ok(heroSrc.includes("CUSTOMER_WEBSITES"));
assert.equal(ENGINEERING_REPOS.length, 8);
assert.equal(HACKATHONS_EVENTS.length, 2);
assert.equal(CERTIFICATIONS.length, 4);
assert.equal(ACHIEVEMENTS.length, 4);
assert.equal(SKILL_GROUPS.length, 6);

// Confirm Python, C++, C, SQL, TypeScript, Verilog logos and skills are present
assert.ok(LANGUAGE_LOGOS.some((l) => l.id === "python"));
assert.ok(LANGUAGE_LOGOS.some((l) => l.id === "cpp"));
assert.ok(LANGUAGE_LOGOS.some((l) => l.id === "sql"));
assert.ok(LANGUAGE_LOGOS.some((l) => l.id === "firebase"));
assert.ok(LANGUAGE_LOGOS.some((l) => l.id === "verilog"));
const languagesGroup = SKILL_GROUPS.find((g) => g.id === "languages");
assert.ok(languagesGroup?.skills.includes("C++"));
assert.ok(languagesGroup?.skills.includes("Python"));
assert.ok(languagesGroup?.skills.includes("SQL"));

assert.equal(
  filterFeaturedProjects(FEATURED_PROJECTS, "All").length,
  FEATURED_PROJECTS.length,
);
assert.equal(
  filterEngineeringRepos(ENGINEERING_REPOS, "All").length,
  ENGINEERING_REPOS.length,
);
for (const filter of PROJECT_FILTERS) {
  const fCount = filterFeaturedProjects(FEATURED_PROJECTS, filter).length;
  const rCount = filterEngineeringRepos(ENGINEERING_REPOS, filter).length;
  assert.ok(
    fCount + rCount > 0,
    `Category filter "${filter}" returned zero items`,
  );
}

assert.deepEqual(
  FEATURED_PROJECTS.map((p) => p.liveUrl),
  [
    "https://attendx-beta-rosy.vercel.app/",
    "https://loan-approval-prediction-system-pi.vercel.app/",
    "https://velora-liard-zeta.vercel.app/",
    "https://shauryabhatia21.github.io/lifeos-ai/",
    "https://braj-poshak-studio.vercel.app/",
  ],
);
const attendxFeatured = FEATURED_PROJECTS.find((p) => p.id === "attendx");
assert.equal(attendxFeatured?.repoUrl, undefined);
const brajFeatured = FEATURED_PROJECTS.find((p) => p.id === "braj-poshak");
const brajCustomer = CUSTOMER_WEBSITES.find((p) => p.id === "braj-poshak");
assert.equal(brajFeatured?.repoUrl, undefined);
assert.equal(brajCustomer?.repoUrl, undefined);
assert.equal(brajCustomer?.liveUrl, "https://braj-poshak-studio.vercel.app/");
assert.ok(projectsSrc.includes("Visit Website"));
assert.deepEqual(
  CERTIFICATIONS.map((c) => c.credentialId ?? c.proofUrl),
  [
    "9921102864",
    "https://verify.onwingspan.com",
    "C9SI6LAK5WSI",
    "ITSMZN2026000019",
  ],
);

assert.equal(
  IDENTITY.instagram,
  "https://www.instagram.com/shxuryaa.xo?fqnt=MTVodHplcHl5bmc2bg==",
);
assert.ok(heroSrc.includes("IDENTITY.instagram"));
assert.ok(stackSrc.includes("IDENTITY.instagram"));
assert.ok(read("components/portfolio/contact-footer.tsx").includes("IDENTITY.instagram"));

// Verify laptop experience popup triggers on phones/tablets/non-laptop views and stays off on laptops
assert.equal(
  shouldShowLaptopNotice({
    innerWidth: 980,
    isCoarsePrimary: true,
    hasFinePointer: false,
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)",
  }),
  true,
);
assert.equal(
  shouldShowLaptopNotice({
    innerWidth: 1180,
    isCoarsePrimary: true,
    hasFinePointer: false,
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15",
  }),
  true,
);
assert.equal(
  shouldShowLaptopNotice({
    innerWidth: 1440,
    isCoarsePrimary: false,
    hasFinePointer: true,
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0",
  }),
  false,
);
assert.equal(
  shouldShowLaptopNotice({
    innerWidth: 1280,
    isCoarsePrimary: false,
    hasFinePointer: true,
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Touch",
  }),
  false,
);

console.log("All ARCA + AURELLO portfolio structure, logos, filtering, and data integrity tests passed!");
