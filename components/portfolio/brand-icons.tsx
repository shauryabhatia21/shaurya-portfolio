"use client";

import * as React from "react";

export function GitHubIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

export function LinkedInIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

export function InstagramIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

export function TechLogoMark({
  id,
  className = "h-12 w-12",
}: {
  id: string;
  className?: string;
}) {
  switch (id) {
    case "python":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path
            d="M31.7 8c-11 0-10.3 4.8-10.3 4.8v5h10.6v1.5H17.2S10 18.5 10 30.2s6.3 11.3 6.3 11.3h3.8v-5.4s-.2-6.3 6.2-6.3h10.5s5.9.1 5.9-5.7V13.8S43.6 8 31.7 8zm-5.9 3.4a1.9 1.9 0 110 3.8 1.9 1.9 0 010-3.8z"
            fill="#3776AB"
          />
          <path
            d="M32.3 56c11 0 10.3-4.8 10.3-4.8v-5H32v-1.5h14.8S54 45.5 54 33.8s-6.3-11.3-6.3-11.3h-3.8v5.4s.2 6.3-6.2 6.3H27.2s-5.9-.1-5.9 5.7v10.3S20.4 56 32.3 56zm5.9-3.4a1.9 1.9 0 110-3.8 1.9 1.9 0 010 3.8z"
            fill="#FFD43B"
          />
        </svg>
      );
    case "cpp":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon
            points="32,6 54,19 54,45 32,58 10,45 10,19"
            fill="#00599C"
            stroke="#fff4d8"
            strokeOpacity="0.25"
            strokeWidth="1.5"
          />
          <path
            d="M32 20a12 12 0 100 24 11.9 11.9 0 009.8-5.1l-4.5-2.6A6.8 6.8 0 1132 25.2c2.3 0 4.3 1.1 5.5 2.8l4.5-2.6A11.9 11.9 0 0032 20z"
            fill="#FFFFFF"
          />
          <path
            d="M42 29.5h2.5V27h2v2.5H49v2h-2.5V34h-2v-2.5H42v-2zm8.5 0H53V27h2v2.5h2.5v2H55V34h-2v-2.5h-2.5v-2z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case "c":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon
            points="32,6 54,19 54,45 32,58 10,45 10,19"
            fill="#283593"
            stroke="#fff4d8"
            strokeOpacity="0.25"
            strokeWidth="1.5"
          />
          <path
            d="M32 18a14 14 0 100 28 13.8 13.8 0 0011.6-6.2l-5.6-3.2A7.5 7.5 0 1132 24.5c2.7 0 5.1 1.4 6.4 3.6l5.5-3.2A13.9 13.9 0 0032 18z"
            fill="#FFF4D8"
          />
        </svg>
      );
    case "sql":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="32" cy="16" rx="18" ry="7" fill="#F29111" />
          <path
            d="M14 16v12c0 3.9 8.1 7 18 7s18-3.1 18-7V16"
            fill="none"
            stroke="#00758F"
            strokeWidth="3.2"
          />
          <path
            d="M14 28v11c0 3.9 8.1 7 18 7s18-3.1 18-7V28"
            fill="#00758F"
            fillOpacity="0.88"
            stroke="#FFF4D8"
            strokeOpacity="0.4"
            strokeWidth="1.5"
          />
          <path
            d="M14 39v10c0 3.9 8.1 7 18 7s18-3.1 18-7V39"
            fill="#005E73"
          />
          <text
            x="32"
            y="45"
            textAnchor="middle"
            fill="#FFF4D8"
            fontSize="11"
            fontWeight="700"
            fontFamily="monospace"
          >
            SQL
          </text>
        </svg>
      );
    case "javascript":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="8" y="8" width="48" height="48" rx="8" fill="#F7DF1E" />
          <text
            x="47"
            y="49"
            textAnchor="end"
            fill="#160504"
            fontSize="24"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            JS
          </text>
        </svg>
      );
    case "typescript":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="8" y="8" width="48" height="48" rx="8" fill="#3178C6" />
          <text
            x="49"
            y="49"
            textAnchor="end"
            fill="#FFFFFF"
            fontSize="23"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            TS
          </text>
        </svg>
      );
    case "react":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="4.5" fill="#61DAFB" />
          <g className="react-orbit-group" fill="none" stroke="#61DAFB" strokeWidth="2.6">
            <ellipse cx="32" cy="32" rx="23" ry="9" />
            <ellipse cx="32" cy="32" rx="23" ry="9" transform="rotate(60 32 32)" />
            <ellipse cx="32" cy="32" rx="23" ry="9" transform="rotate(120 32 32)" />
          </g>
        </svg>
      );
    case "firebase":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M16 46L23 12l10 17-7 13z" fill="#FFA000" />
          <path d="M16 46l24-31 8 31-16 9z" fill="#F57C00" />
          <path d="M16 46l18-17 14 17-16 9z" fill="#FFCA28" />
        </svg>
      );
    case "threejs":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <g
            fill="none"
            stroke="#FFF4D8"
            strokeWidth="2.4"
            strokeLinejoin="round"
            style={{ transformOrigin: "32px 32px" }}
            className="transition-transform duration-300 group-hover:scale-105 group-hover:rotate-12"
          >
            <polygon points="12,12 52,22 22,52" />
            <polygon points="22,22 44,28 28,44" stroke="#EF5530" />
            <line x1="12" y1="12" x2="28" y2="44" />
            <line x1="52" y1="22" x2="22" y2="22" />
          </g>
        </svg>
      );
    case "html5":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="11,8 53,8 49,50 32,56 15,50" fill="#E34F26" />
          <polygon points="32,12 49,12 46,47 32,52" fill="#EF652A" />
          <path
            d="M20 19h24l-.8 6H26.4l.6 6.2h15.5l-1.4 14.2L32 48l-9.1-2.6-.6-6.8h5.5l.3 3.2 3.9 1.1 3.9-1.1.4-4.9H21.7L20 19z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case "css3":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="11,8 53,8 49,50 32,56 15,50" fill="#1572B6" />
          <polygon points="32,12 49,12 46,47 32,52" fill="#33A9DC" />
          <path
            d="M20 19h24l-.7 5.8H26.5l.5 5.4h15.6l-1.5 14.8L32 48l-9.1-2.7-.5-6.6h5.5l.3 3.1 3.8 1.1 3.9-1.1.5-5.6H21.5l-.6-5.8h15.4l.4-5.4H20.6L20 19z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case "nodejs":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon
            points="32,7 53,19.5 53,44.5 32,57 11,44.5 11,19.5"
            fill="#3C873A"
          />
          <text
            x="32"
            y="38"
            textAnchor="middle"
            fill="#FFF4D8"
            fontSize="16"
            fontWeight="800"
            fontFamily="monospace"
          >
            NODE
          </text>
        </svg>
      );
    case "verilog":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect
            x="16"
            y="16"
            width="32"
            height="32"
            rx="5"
            fill="#EF5530"
            stroke="#FFF4D8"
            strokeWidth="2"
          />
          <g className="rtl-chip-pin" stroke="#FFF4D8" strokeWidth="2.4" strokeLinecap="round">
            <line x1="24" y1="8" x2="24" y2="16" />
            <line x1="32" y1="8" x2="32" y2="16" />
            <line x1="40" y1="8" x2="40" y2="16" />
            <line x1="24" y1="48" x2="24" y2="56" />
            <line x1="32" y1="48" x2="32" y2="56" />
            <line x1="40" y1="48" x2="40" y2="56" />
            <line x1="8" y1="24" x2="16" y2="24" />
            <line x1="8" y1="32" x2="16" y2="32" />
            <line x1="8" y1="40" x2="16" y2="40" />
            <line x1="48" y1="24" x2="56" y2="24" />
            <line x1="48" y1="32" x2="56" y2="32" />
            <line x1="48" y1="40" x2="56" y2="40" />
          </g>
          <text
            x="32"
            y="36"
            textAnchor="middle"
            fill="#FFF4D8"
            fontSize="12"
            fontWeight="800"
            fontFamily="monospace"
          >
            RTL
          </text>
        </svg>
      );
    case "pandas":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="17" y="10" width="6" height="16" rx="1.5" fill="#FFF4D8" className="pandas-bar" />
          <rect x="17" y="34" width="6" height="20" rx="1.5" fill="#FFF4D8" className="pandas-bar" style={{ animationDelay: "120ms" }} />
          <rect x="29" y="10" width="6" height="44" rx="1.5" fill="#EF5530" className="pandas-bar" style={{ animationDelay: "220ms" }} />
          <rect x="41" y="18" width="6" height="16" rx="1.5" fill="#E5A97C" className="pandas-bar" style={{ animationDelay: "320ms" }} />
          <rect x="41" y="42" width="6" height="12" rx="1.5" fill="#FFF4D8" className="pandas-bar" style={{ animationDelay: "420ms" }} />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="10" y="10" width="44" height="44" rx="10" fill="#EF5530" />
          <circle cx="24" cy="22" r="4.5" fill="#FFF4D8" />
          <circle cx="24" cy="42" r="4.5" fill="#FFF4D8" />
          <circle cx="41" cy="32" r="4.5" fill="#FFF4D8" />
          <path
            d="M24 22v20M24 25c6 0 9 7 17 7"
            stroke="#FFF4D8"
            strokeWidth="3"
            fill="none"
          />
        </svg>
      );
  }
}

export const LIVE_PROJECT_PREVIEWS: Record<string, string> = {
  attendx: "/images/previews/attendx.jpg",
  velora: "/images/previews/velora.jpg",
  "lifeos-ai": "/images/previews/lifeos-ai.jpg",
  "loanemi-pro": "/images/previews/loanemi-pro.jpg",
  "braj-poshak": "/images/previews/braj-poshak.jpg",
  thelittlemade: "/images/previews/thelittlemade.png",
};

export function ProjectLivePreview({
  id,
  title,
  heightClass = "h-48 sm:h-52",
}: {
  id: string;
  title: string;
  heightClass?: string;
}) {
  const src = LIVE_PROJECT_PREVIEWS[id];
  const imgRef = React.useRef<HTMLImageElement>(null);
  const [status, setStatus] = React.useState<"loading" | "loaded" | "error">(
    "loading",
  );

  React.useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth > 0) {
      setStatus("loaded");
    }
  }, [src]);

  if (!src || status === "error") return <ProjectCardArt id={id} />;

  return (
    <div
      className={`group/img relative w-full overflow-hidden rounded-xl border border-[#fff4d8]/20 bg-[#120403] ${heightClass}`}
    >
      {/* Persistent skeleton layer that fades smoothly once the real screenshot paints */}
      <div
        aria-hidden="true"
        className={`skeleton-shimmer pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-3 transition-opacity duration-500 ease-out ${
          status === "loaded" ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="h-3 w-20 rounded-full bg-[#fff4d8]/12" />
          <span className="h-3 w-12 rounded-full bg-[#ef5530]/20" />
        </div>
        <div className="space-y-1.5">
          <span className="block h-3 w-3/4 rounded bg-[#fff4d8]/10" />
          <span className="block h-2.5 w-1/2 rounded bg-[#fff4d8]/10" />
        </div>
      </div>
      <img
        ref={imgRef}
        src={src}
        alt={`${title} live application interface preview`}
        loading="lazy"
        decoding="async"
        onLoad={() => setStatus("loaded")}
        onError={() => setStatus("error")}
        className={`relative z-0 h-full w-full object-cover object-top transition-all duration-500 ease-out group-hover/img:scale-105 ${
          status === "loaded"
            ? "scale-100 opacity-100"
            : "scale-[1.015] opacity-0"
        }`}
      />
      <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#120403]/70 via-transparent to-transparent transition-opacity duration-300 group-hover/img:opacity-90" />
      <span className="pointer-events-none absolute right-2.5 bottom-2.5 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#fff4d8]/30 bg-[#120403]/92 px-2.5 py-0.5 font-[family-name:var(--font-display)] text-[10px] font-semibold uppercase tracking-[0.06em] text-[#fff4d8] transition-all duration-300 group-hover/img:-translate-y-0.5 group-hover/img:border-[#ef5530]/75">
        <span className="h-1.5 w-1.5 rounded-full bg-[#ef5530] animate-pulse motion-reduce:animate-none" />
        <span>Live UI Snapshot</span>
      </span>
    </div>
  );
}

export function ProjectCardArt({ id }: { id: string }) {
  const cardH = "h-[78px] sm:h-28 p-2 sm:p-3";
  if (id === "attendx") {
    return (
      <div className={`relative ${cardH} w-full overflow-hidden rounded-xl border border-[#ef5530]/45 bg-[#220709]`}>
        <img
          src={LIVE_PROJECT_PREVIEWS.attendx}
          alt=""
          aria-hidden="true"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-22 saturate-90"
        />
        <div className="relative z-10 flex h-full flex-col justify-between font-mono text-[10px] text-[#fff4d8]">
          <div className="flex items-center justify-between gap-1">
            <span className="inline-flex items-center gap-1 rounded bg-[#ef5530] px-1.5 py-0.5 text-[9px] font-bold text-[#fff4d8]">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#fff4d8] opacity-85" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#fff4d8]" />
              </span>
              <span>FLAGSHIP #1</span>
            </span>
            <span className="text-[#e5a97c]">FIREBASE + AI</span>
          </div>
          <div className="space-y-1.5 rounded-lg border border-[#fff4d8]/20 bg-[#160504]/88 px-2.5 py-1.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[8px] text-[#e5a97c]">SAFE BUNK ENGINE</div>
                <div className="text-xs font-bold text-[#fff4d8]">84.2% SAFE · +14</div>
              </div>
              <span className="rounded bg-[#fff4d8] px-1.5 py-0.5 text-[8.5px] font-bold text-[#160504]">
                92 TESTS
              </span>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-[#fff4d8]/15">
              <div className="loan-bar-fill h-full w-[84.2%] rounded-full bg-[#ef5530]" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (id === "velora") {
    return (
      <div className={`relative ${cardH} w-full overflow-hidden rounded-xl border border-[#fff4d8]/15 bg-[#230906]`}>
        <img
          src={LIVE_PROJECT_PREVIEWS.velora}
          alt=""
          aria-hidden="true"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-20 saturate-75"
        />
        <svg
          viewBox="0 0 280 110"
          className="absolute inset-0 h-full w-full opacity-70"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <clipPath id="velora-road-clip">
              <polygon points="122,36 158,36 245,110 35,110" />
            </clipPath>
          </defs>
          <line x1="0" y1="36" x2="280" y2="36" stroke="#ef5530" strokeWidth="1" strokeDasharray="4 4" className="animate-pulse motion-reduce:animate-none" />
          <polygon points="122,36 158,36 245,110 35,110" fill="#731e17" />
          <g clipPath="url(#velora-road-clip)">
            <line
              x1="140"
              y1="22"
              x2="140"
              y2="124"
              stroke="#fff4d8"
              strokeWidth="2"
              strokeDasharray="7 7"
              className="velora-center-dash"
            />
          </g>
          <path d="M18 36 Q72 10 120 36" stroke="#e5a97c" strokeWidth="1.5" fill="none" className="velora-bridge-cable" />
          <path d="M162 36 Q210 14 264 36" stroke="#ef5530" strokeWidth="1.5" fill="none" className="velora-bridge-cable" />
        </svg>
        <div className="relative z-10 flex h-full flex-col justify-between font-mono text-[10px] text-[#fff4d8]">
          <div className="flex items-center justify-between">
            <span className="rounded bg-[#ef5530] px-1.5 py-0.5 text-[9px] font-bold">
              WEBGL 0.180
            </span>
            <span className="text-[#e5a97c]">18 ROADS</span>
          </div>
          <div className="flex items-end justify-between gap-1">
            <span className="text-sm font-bold tracking-tight text-[#fff4d8] sm:text-lg">
              120 HZ
            </span>
            <span className="text-[8px] text-[#fcecd3]/80 sm:text-[9px]">2,924 SAMPLES</span>
          </div>
        </div>
      </div>
    );
  }

  if (id === "lifeos-ai") {
    return (
      <div className={`relative ${cardH} w-full overflow-hidden rounded-xl border border-[#fff4d8]/15 bg-[#2a0b08]`}>
        <img
          src={LIVE_PROJECT_PREVIEWS["lifeos-ai"]}
          alt=""
          aria-hidden="true"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-20 saturate-75"
        />
        <div className="relative z-10 flex h-full flex-col justify-between font-mono text-[10px] text-[#fff4d8]">
          <div className="flex items-center justify-between">
            <span className="badge-glint rounded bg-[#e5a97c] px-1.5 py-0.5 text-[9px] font-bold text-[#160504]">
              GEMINI VISION
            </span>
            <span className="text-[#ef5530]">XSS-SAFE</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-center">
            <div className="lifeos-cell rounded-lg border border-[#fff4d8]/15 bg-[#160504]/80 py-1.5">
              <div className="text-[8px] text-[#e5a97c]">FOCUS</div>
              <div className="text-xs font-bold">25:00</div>
            </div>
            <div
              className="lifeos-cell rounded-lg border border-[#fff4d8]/15 bg-[#160504]/80 py-1.5"
              style={{ animationDelay: "260ms" }}
            >
              <div className="text-[8px] text-[#e5a97c]">STREAK</div>
              <div className="text-xs font-bold">7-DAY</div>
            </div>
            <div
              className="lifeos-cell rounded-lg border border-[#fff4d8]/15 bg-[#160504]/80 py-1.5"
              style={{ animationDelay: "520ms" }}
            >
              <div className="text-[8px] text-[#e5a97c]">INR ₹</div>
              <div className="text-xs font-bold">BUDGET</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (id === "loanemi-pro") {
    return (
      <div className={`relative ${cardH} w-full overflow-hidden rounded-xl border border-[#fff4d8]/15 bg-[#210907]`}>
        <img
          src={LIVE_PROJECT_PREVIEWS["loanemi-pro"]}
          alt=""
          aria-hidden="true"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-20 saturate-75"
        />
        <div className="relative z-10 flex h-full flex-col justify-between font-mono text-[10px] text-[#fff4d8]">
          <div className="flex items-center justify-between">
            <span className="rounded bg-[#fff4d8] px-1.5 py-0.5 text-[9px] font-bold text-[#160504]">
              REACT 19 + TS
            </span>
            <span className="text-[#e5a97c]">6 BANKS</span>
          </div>
          <div className="space-y-1.5">
            {[
              { name: "SBI", w: "68%" },
              { name: "HDFC", w: "80%" },
              { name: "ICICI", w: "86%" },
            ].map((b, idx) => (
              <div key={b.name} className="flex items-center gap-2">
                <span className="w-9 text-[9px] text-[#fcecd3]/80">{b.name}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#fff4d8]/15">
                  <div
                    className="loan-bar-fill h-full rounded-full bg-[#ef5530]"
                    style={{ width: b.w, animationDelay: `${idx * 110}ms` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (id === "braj-poshak") {
    return (
      <div className={`relative ${cardH} w-full overflow-hidden rounded-xl border border-[#fff4d8]/15 bg-[#2c0c08]`}>
        <img
          src={LIVE_PROJECT_PREVIEWS["braj-poshak"]}
          alt=""
          aria-hidden="true"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-20 saturate-75"
        />
        <div className="relative z-10 flex h-full flex-col justify-between font-mono text-[10px] text-[#fff4d8]">
          <div className="flex items-center justify-between">
            <span className="rounded bg-[#ef5530] px-1.5 py-0.5 text-[9px] font-bold">
              NEXT.JS 16 + FIREBASE
            </span>
            <span className="text-[#e5a97c]">LIVE STORE</span>
          </div>
          <div className="rounded-lg border border-[#fff4d8]/15 bg-[#160504]/85 p-2">
            <div className="flex items-center justify-between text-[9px] text-[#e5a97c]">
              <span>SEVA CUSTOMIZER</span>
              <span className="text-[#fff4d8]">WHATSAPP ORDER ✓</span>
            </div>
            <div className="mt-1 text-xs font-bold text-[#fff4d8]">
              Thakurji Poshak Atelier
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (id === "thelittlemade") {
    return (
      <div className={`relative ${cardH} w-full overflow-hidden rounded-xl border border-[#fff4d8]/15 bg-[#2d070c]`}>
        <img
          src={LIVE_PROJECT_PREVIEWS.thelittlemade}
          alt=""
          aria-hidden="true"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-22 saturate-75"
        />
        <div className="relative z-10 flex h-full flex-col justify-between font-mono text-[10px] text-[#fff4d8]">
          <div className="flex items-center justify-between">
            <span className="badge-glint rounded bg-[#ef5530] px-1.5 py-0.5 text-[9px] font-bold">
              CUSTOMER SITE
            </span>
            <span className="text-[#e5a97c]">NEXT.JS 16</span>
          </div>
          <div className="rounded-lg border border-[#fff4d8]/15 bg-[#160504]/85 p-2">
            <div className="flex items-center justify-between text-[9px] text-[#e5a97c]">
              <span>WHATSAPP + BLOB</span>
              <span className="text-[#fff4d8]">ADMIN ✓</span>
            </div>
            <div className="mt-1 text-xs font-bold text-[#fff4d8]">
              Avni Sharma · Crochet
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${cardH} w-full overflow-hidden rounded-xl border border-[#fff4d8]/15 bg-[#220906]`}>
      <div className="flex h-full flex-col justify-between font-mono text-[10px] text-[#fff4d8]">
        <div className="flex items-center justify-between">
          <span className="rounded bg-[#e5a97c] px-1.5 py-0.5 text-[9px] font-bold text-[#160504]">
            GITHUB REPO
          </span>
          <span className="text-[#ef5530]">OPEN SOURCE</span>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-[#fff4d8]/15 bg-[#160504]/80 px-2.5 py-2">
          <span className="truncate font-semibold text-[#fff4d8]">
            shauryabhatia21/{id}
          </span>
          <span className="text-[#e5a97c]">→</span>
        </div>
      </div>
    </div>
  );
}
