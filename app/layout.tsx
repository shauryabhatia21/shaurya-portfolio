import type { Metadata, Viewport } from "next";
import "@fontsource/anton";
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/caveat";
import "@fontsource-variable/jetbrains-mono";
import { ClarityScript } from "@/components/portfolio/clarity-script";
import { PortfolioTracker } from "@/components/portfolio/portfolio-tracker";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://shauryabhatia.vercel.app",
  ),
  title: "Shaurya Bhatia — Portfolio | B.Tech CSE Core ’30 @ Bennett University",
  description:
    "Developer portfolio of Shaurya Bhatia (B.Tech CSE Core ’30 at Bennett University). Building end-to-end software systems, Three.js/WebGL 3D apps, AI/data tools, SQL suites, and Verilog/RISC-V CS foundations.",
  keywords: [
    "Shaurya Bhatia",
    "Shaurya Bhatia Portfolio",
    "Bennett University",
    "B.Tech CSE",
    "Google STEP",
    "Software Engineering Portfolio",
    "AttendX",
    "Firebase",
    "Gemini Vision AI",
    "Capacitor Android",
    "VELORA Three.js",
    "LifeOS AI",
    "LoanEMI Pro",
    "Braj Poshak",
    "Python",
    "C++",
    "SQL",
    "TypeScript",
    "Verilog RTL",
  ],
  authors: [{ name: "Shaurya Bhatia", url: "https://github.com/shauryabhatia21" }],
  openGraph: {
    title: "Shaurya Bhatia — Software Engineer & Builder Portfolio",
    description:
      "B.Tech CSE Core builder at Bennett University shipping AttendX (Firebase + Gemini AI + Android), 3D WebGL apps, FinTech calculators, and CS/RTL systems.",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Shaurya Bhatia Developer Portfolio — AURELLO Edition",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shaurya Bhatia — Developer Portfolio",
    description:
      "Building software systems, interactive 3D/web apps, AI/data tools, and hardware-aware CS foundations.",
    images: ["/opengraph-image.png"],
  },
};

export const viewport: Viewport = {
  width: 980,
  // Clear Next.js default initialScale=1 so phones shrink-to-fit the 980px desktop layout
  initialScale: undefined,
  themeColor: "#fff4d8",
};

const PERSON_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Shaurya Bhatia",
  jobTitle: "B.Tech CSE Core Student & Software Builder",
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: "Bennett University",
  },
  email: "mailto:shauryabhatia177@gmail.com",
  sameAs: [
    "https://github.com/shauryabhatia21",
    "https://www.linkedin.com/in/shaurya-bhatia-47a64a42b",
    "https://www.instagram.com/shxuryaa.xo?fqnt=MTVodHplcHl5bmc2bg==",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="theme-cream" suppressHydrationWarning>
      <body className="min-h-screen antialiased selection:bg-[#ef5530] selection:text-[#fff4d8]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_JSON_LD) }}
        />
        <ClarityScript />
        <PortfolioTracker />
        {children}
      </body>
    </html>
  );
}
