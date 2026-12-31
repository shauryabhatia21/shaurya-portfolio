"use client";

import * as React from "react";
import { isScrollBusy } from "@/lib/scroll-activity";

type TraceSegment = {
  points: ReadonlyArray<readonly [number, number]>;
};

const PCB_TRACES: readonly TraceSegment[] = [
  {
    points: [
      [0.03, 0.18],
      [0.14, 0.18],
      [0.18, 0.25],
      [0.32, 0.25],
    ],
  },
  {
    points: [
      [0.97, 0.14],
      [0.83, 0.14],
      [0.78, 0.22],
      [0.64, 0.22],
    ],
  },
  {
    points: [
      [0.02, 0.62],
      [0.11, 0.62],
      [0.17, 0.54],
      [0.29, 0.54],
      [0.34, 0.61],
    ],
  },
  {
    points: [
      [0.98, 0.68],
      [0.86, 0.68],
      [0.8, 0.58],
      [0.67, 0.58],
    ],
  },
  {
    points: [
      [0.1, 0.88],
      [0.26, 0.88],
      [0.31, 0.8],
      [0.52, 0.8],
    ],
  },
  {
    points: [
      [0.58, 0.08],
      [0.63, 0.15],
      [0.79, 0.15],
    ],
  },
  {
    points: [
      [0.41, 0.91],
      [0.64, 0.91],
      [0.71, 0.82],
      [0.92, 0.82],
    ],
  },
];

type FloatingNode = {
  bx: number;
  by: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
};

const SEEDED_NODES: readonly FloatingNode[] = [
  { bx: 0.08, by: 0.28, vx: 0.009, vy: 0.006, r: 2.2, phase: 0.2 },
  { bx: 0.19, by: 0.12, vx: -0.007, vy: 0.008, r: 2.4, phase: 1.1 },
  { bx: 0.28, by: 0.42, vx: 0.006, vy: -0.007, r: 2.0, phase: 2.4 },
  { bx: 0.42, by: 0.16, vx: -0.008, vy: 0.005, r: 2.3, phase: 3.1 },
  { bx: 0.56, by: 0.29, vx: 0.007, vy: 0.007, r: 2.1, phase: 0.9 },
  { bx: 0.69, by: 0.11, vx: -0.006, vy: -0.008, r: 2.5, phase: 4.0 },
  { bx: 0.84, by: 0.34, vx: 0.008, vy: -0.006, r: 2.2, phase: 2.0 },
  { bx: 0.92, by: 0.48, vx: -0.009, vy: 0.005, r: 2.3, phase: 5.1 },
  { bx: 0.13, by: 0.72, vx: 0.007, vy: -0.007, r: 2.4, phase: 1.6 },
  { bx: 0.24, by: 0.79, vx: -0.006, vy: 0.008, r: 2.0, phase: 3.8 },
  { bx: 0.48, by: 0.72, vx: 0.008, vy: 0.006, r: 2.2, phase: 0.6 },
  { bx: 0.74, by: 0.76, vx: -0.007, vy: -0.006, r: 2.3, phase: 2.8 },
  { bx: 0.89, by: 0.84, vx: 0.006, vy: 0.007, r: 2.1, phase: 4.5 },
  { bx: 0.61, by: 0.46, vx: -0.005, vy: 0.009, r: 2.0, phase: 1.9 },
  { bx: 0.35, by: 0.33, vx: 0.006, vy: 0.007, r: 2.1, phase: 5.4 },
  { bx: 0.78, by: 0.49, vx: -0.008, vy: -0.005, r: 2.2, phase: 0.4 },
];

function pointAlongSegment(
  points: ReadonlyArray<readonly [number, number]>,
  t: number,
  w: number,
  h: number,
): [number, number] {
  const segCount = points.length - 1;
  const scaled = Math.max(0, Math.min(0.9999, t)) * segCount;
  const idx = Math.floor(scaled);
  const localT = scaled - idx;
  const [x1, y1] = points[idx];
  const [x2, y2] = points[idx + 1];
  return [
    (x1 + (x2 - x1) * localT) * w,
    (y1 + (y2 - y1) * localT) * h,
  ];
}

/**
 * Interactive AURELLO-matched PCB/constellation Canvas backdrop for #hero.
 * Automatically swaps ink palette on Cream/Burgundy toggle and pauses offscreen.
 */
export function HeroTechBackdrop() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return undefined;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = 1200;
    let height = 780;
    let dpr = 1;
    let isCream = document.documentElement.classList.contains("theme-cream");
    let visible = true;
    let raf = 0;
    let lastDrawMs = 0;
    const pointer = { x: -9999, y: -9999, active: false };
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    const traceLayer = document.createElement("canvas");
    const traceCtx = traceLayer.getContext("2d");

    const drawStaticTraces = () => {
      if (!traceCtx) return;
      traceLayer.width = Math.max(1, Math.round(width * dpr));
      traceLayer.height = Math.max(1, Math.round(height * dpr));
      traceCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      traceCtx.clearRect(0, 0, width, height);

      const traceStroke = isCream
        ? "rgba(115, 30, 23, 0.14)"
        : "rgba(255, 244, 216, 0.15)";
      const ringStroke = isCream
        ? "rgba(115, 30, 23, 0.22)"
        : "rgba(229, 169, 124, 0.26)";

      traceCtx.lineWidth = 1.2;
      for (const seg of PCB_TRACES) {
        traceCtx.strokeStyle = traceStroke;
        traceCtx.beginPath();
        seg.points.forEach(([px, py], i) => {
          const x = px * width;
          const y = py * height;
          if (i === 0) traceCtx.moveTo(x, y);
          else traceCtx.lineTo(x, y);
        });
        traceCtx.stroke();

        const [sx, sy] = seg.points[0];
        const [ex, ey] = seg.points[seg.points.length - 1];
        for (const [tx, ty] of [
          [sx * width, sy * height],
          [ex * width, ey * height],
        ]) {
          traceCtx.beginPath();
          traceCtx.arc(tx, ty, 3, 0, Math.PI * 2);
          traceCtx.strokeStyle = ringStroke;
          traceCtx.stroke();
        }
      }
    };

    const syncSize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(320, Math.round(rect.width));
      height = Math.max(320, Math.round(rect.height));
      dpr = isCoarse ? 1 : Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawStaticTraces();
    };

    const drawFrame = (sec: number) => {
      ctx.clearRect(0, 0, width, height);
      if (traceLayer.width > 0 && traceLayer.height > 0) {
        ctx.drawImage(traceLayer, 0, 0, width, height);
      }

      const meshStroke = isCream
        ? "rgba(115, 30, 23, 0.11)"
        : "rgba(255, 244, 216, 0.12)";
      const nodeFill = isCream
        ? "rgba(115, 30, 23, 0.26)"
        : "rgba(255, 244, 216, 0.28)";
      const pulseColor = "rgba(239, 85, 48, 0.85)";
      const pulseHalo = isCream
        ? "rgba(239, 85, 48, 0.22)"
        : "rgba(255, 244, 216, 0.22)";

      // 2. Signal telemetry pulses routing along PCB traces
      for (let i = 0; i < PCB_TRACES.length; i++) {
        const seg = PCB_TRACES[i];
        const progress = ((sec * (0.14 + (i % 3) * 0.04) + i * 0.31) % 1 + 1) % 1;
        const [px, py] = pointAlongSegment(seg.points, progress, width, height);

        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fillStyle = pulseHalo;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(px, py, 2.3, 0, Math.PI * 2);
        ctx.fillStyle = pulseColor;
        ctx.fill();
      }

      // 3. Gently drifting systems mesh nodes + proximity vector links
      const coords: Array<{ x: number; y: number; r: number }> = [];
      for (const n of SEEDED_NODES) {
        const x =
          (n.bx + Math.sin(sec * 0.45 + n.phase) * n.vx) * width;
        const y =
          (n.by + Math.cos(sec * 0.38 + n.phase) * n.vy) * height;
        coords.push({ x, y, r: n.r });
      }

      const maxLinkDist = Math.min(220, width * 0.22);
      ctx.lineWidth = 1;
      for (let i = 0; i < coords.length; i++) {
        const a = coords[i];
        for (let j = i + 1; j < coords.length; j++) {
          const b = coords[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < maxLinkDist * maxLinkDist) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = meshStroke;
            ctx.stroke();
          }
        }

        if (pointer.active) {
          const pdx = a.x - pointer.x;
          const pdy = a.y - pointer.y;
          const pDist = Math.hypot(pdx, pdy);
          if (pDist < 190) {
            const alpha = ((1 - pDist / 190) * 0.34).toFixed(2);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(239, 85, 48, ${alpha})`;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = nodeFill;
        ctx.fill();
      }
    };

    const startTime = performance.now();
    const frameIntervalMs = isCoarse ? 52 : 34;
    const loop = (now: number) => {
      if (!visible || document.hidden || reducedMotion) {
        raf = 0;
        return;
      }
      if (!isScrollBusy() && now - lastDrawMs >= frameIntervalMs) {
        lastDrawMs = now;
        drawFrame((now - startTime) * 0.001);
      }
      raf = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (!raf && visible && !document.hidden && !reducedMotion) {
        raf = window.requestAnimationFrame(loop);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = host.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onVisibility = () => {
      if (document.hidden && raf) {
        window.cancelAnimationFrame(raf);
        raf = 0;
      } else {
        startLoop();
      }
    };

    const ro = new ResizeObserver(() => {
      syncSize();
      drawFrame((performance.now() - startTime) * 0.001);
    });
    ro.observe(host);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) startLoop();
        else if (raf) {
          window.cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0.02 },
    );
    io.observe(host);

    const themeObserver = new MutationObserver(() => {
      isCream = document.documentElement.classList.contains("theme-cream");
      drawStaticTraces();
      drawFrame((performance.now() - startTime) * 0.001);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);

    syncSize();
    drawFrame(0);
    startLoop();

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      themeObserver.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

type BandVariant =
  | "about"
  | "stack"
  | "milestones"
  | "credentials"
  | "directory"
  | "contact";

/**
 * Lightweight static SVG engineering watermarks (circuit buses, logic pinouts,
 * isometric geometry, coordinate crosshairs) framed strictly along edges so
 * foreground typography stays 100% crisp with zero RAF scroll cost.
 */
export function TechBandBackdrop({ variant }: { variant: BandVariant }) {
  if (variant === "about") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-[0.14]"
      >
        <svg
          data-gsap-backdrop
          viewBox="0 0 1200 600"
          className="h-full w-full will-change-transform"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <path
            d="M1200 90 H940 L890 140 H770 M1160 155 H980 L945 190 H830"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="770" cy="140" r="4" stroke="currentColor" strokeWidth="1.5" className="animate-pulse motion-reduce:animate-none" />
          <circle cx="830" cy="190" r="4" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M1060 470 H920 L875 515 H720"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeDasharray="6 6"
          />
          <rect x="1030" y="425" width="44" height="28" rx="4" stroke="currentColor" strokeWidth="1.4" />
          <path d="M1044 439 h16 M1052 431 v16" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </div>
    );
  }

  if (variant === "stack") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-[0.14]"
      >
        <svg
          data-gsap-backdrop
          viewBox="0 0 1200 500"
          className="h-full w-full will-change-transform"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <path
            d="M0 110 H190 L240 60 H420 M0 150 H155 L205 100 H360"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M1200 320 H980 L920 260 H740"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="5 5"
          />
          <circle cx="420" cy="60" r="4" stroke="currentColor" strokeWidth="1.5" className="animate-pulse motion-reduce:animate-none" />
          <circle cx="740" cy="260" r="4.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>
    );
  }

  if (variant === "milestones") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-[0.15]"
      >
        <svg
          data-gsap-backdrop
          viewBox="0 0 1200 520"
          className="h-full w-full will-change-transform"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          {/* Clock-cycle square wave + RTL chip outline on lower left */}
          <path
            d="M40 430 H90 V390 H150 V430 H210 V390 H270 V430 H340"
            stroke="#ef5530"
            strokeWidth="1.8"
          />
          <rect x="44" y="54" width="68" height="44" rx="6" stroke="currentColor" strokeWidth="1.4" />
          <path
            d="M112 76 H240 L280 116 H410"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <circle cx="410" cy="116" r="4" stroke="#ef5530" strokeWidth="1.6" className="animate-pulse motion-reduce:animate-none" />
        </svg>
      </div>
    );
  }

  if (variant === "credentials") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-[0.13]"
      >
        <svg
          data-gsap-backdrop
          viewBox="0 0 1200 620"
          className="h-full w-full will-change-transform"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <circle cx="1095" cy="120" r="95" stroke="currentColor" strokeWidth="1.2" strokeDasharray="5 7" />
          <circle cx="1095" cy="120" r="64" stroke="#ef5530" strokeWidth="1.4" />
          <path
            d="M0 490 H150 L200 440 H360"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <circle cx="360" cy="440" r="4" stroke="#ef5530" strokeWidth="1.5" className="animate-pulse motion-reduce:animate-none" />
        </svg>
      </div>
    );
  }

  if (variant === "directory") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-[0.13]"
      >
        <svg
          data-gsap-backdrop
          viewBox="0 0 1200 900"
          className="h-full w-full will-change-transform"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          {/* Isometric wireframe cube (3D WebGL geometry nod) */}
          <g transform="translate(1030, 80)" stroke="currentColor" strokeWidth="1.5">
            <polygon points="60,0 112,30 112,90 60,120 8,90 8,30" />
            <path d="M8 30 L60 60 L112 30 M60 60 V120" />
          </g>
          <path
            d="M0 190 H110 L155 235 H310 M1200 720 H1020 L970 670 H810"
            stroke="#ef5530"
            strokeWidth="1.5"
            strokeDasharray="6 6"
          />
          <path d="M46 420 h16 M54 412 v16 M1140 420 h16 M1148 412 v16" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-[0.15]"
    >
      <svg
        data-gsap-backdrop
        viewBox="0 0 1200 700"
        className="h-full w-full will-change-transform"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <path
          d="M0 140 H180 L230 190 H410 M1200 220 H1010 L960 170 H780"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <circle cx="410" cy="190" r="4.5" stroke="#ef5530" strokeWidth="1.6" className="animate-pulse motion-reduce:animate-none" />
        <circle cx="780" cy="170" r="4.5" stroke="#ef5530" strokeWidth="1.6" />
        <circle cx="120" cy="590" r="110" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 8" />
        <circle cx="1090" cy="560" r="95" stroke="#ef5530" strokeWidth="1.2" strokeDasharray="4 8" />
      </svg>
    </div>
  );
}
