"use client";

import * as React from "react";
import { isScrollBusy, onScrollSettled } from "@/lib/scroll-activity";
import { cn } from "@/lib/utils";

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

// Raking light + twinkling star motes shader adapted from ThreeUI RakingLightPillButton
const FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uHover;
  uniform float uLight;
  uniform vec2 uSize;

  float hash21(vec2 p) {
    p = fract(p * vec2(443.897, 441.423));
    p += dot(p, p + 19.19);
    return fract(p.x * p.y);
  }

  float boxSD(vec2 p, vec2 b, float r) {
    vec2 d = abs(p) - b + r;
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r;
  }

  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    float radius = uSize.y * 0.5;
    float sd = boxSD(p, uSize * 0.5, radius);
    float mask = 1.0 - smoothstep(-1.2, 0.6, sd);
    if (mask < 0.004) discard;

    float t = uTime;
    vec2 q = p / uSize.y;
    float aspect = uSize.x / uSize.y;

    vec3 darkPlate = mix(vec3(0.06, 0.02, 0.02), vec3(0.22, 0.06, 0.05), vUv.y);
    vec3 lightPlate = mix(vec3(0.96, 0.90, 0.80), vec3(1.00, 0.96, 0.86), vUv.y);
    vec3 col = mix(darkPlate, lightPlate, uLight);

    float s = q.x + q.y * 1.15;
    float rays = pow(max(0.0, sin(s * 3.6 - t * 0.50)), 1.7) * 0.62
               + pow(max(0.0, sin(s * 8.1 + t * 0.29 + 1.3)), 2.2) * 0.38;
    float head = (fract(t * 0.14) * 2.4 - 1.2) * aspect * 0.5;
    rays *= 0.26 + 1.2 * exp(-pow((q.x - head) * 1.30, 2.0));
    vec3 rayInk = mix(vec3(0.96, 0.42, 0.22), vec3(0.94, 0.33, 0.19), uLight);
    col += rayInk * rays * (0.24 + 0.48 * uHover);

    float motes = 0.0;
    for (int i = 0; i < 2; i++) {
      float fi = float(i);
      vec2 g = q * (4.2 + fi * 2.4) + vec2(fi * 7.3, -t * (0.28 + fi * 0.16) + fi * 3.1);
      vec2 cell = floor(g);
      vec2 f = fract(g) - 0.5;
      float hs = hash21(cell + fi * 17.0);
      if (hs < 0.45) continue;
      vec2 offset = (vec2(hs, fract(hs * 31.7)) - 0.5) * 0.62;
      float twinkle = 0.30 + 0.70 * sin(t * (1.4 + hs * 2.2) + hs * 40.0);
      motes += smoothstep(0.20, 0.02, length(f - offset)) * max(twinkle, 0.0) * (0.35 + 0.65 * hs);
    }
    vec3 moteInk = mix(vec3(1.00, 0.96, 0.85), vec3(0.45, 0.12, 0.09), uLight);
    col += moteInk * motes * (0.38 + 0.62 * uHover);

    float alpha = mask * (0.92 + 0.08 * uHover);
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

interface BaseShaderButtonProps {
  children: React.ReactNode;
  variant?: "dark" | "cream";
  useWebGL?: boolean;
  className?: string;
}

type AnchorProps = BaseShaderButtonProps &
  React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

type ButtonElementProps = BaseShaderButtonProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

export type ShaderActionButtonProps = AnchorProps | ButtonElementProps;

export function ShaderActionButton(props: ShaderActionButtonProps) {
  const {
    children,
    variant = "dark",
    useWebGL = false,
    className,
    ...rest
  } = props;

  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const hostRef = React.useRef<HTMLElement>(null);
  const hoverTargetRef = React.useRef(0);
  const wakeRef = React.useRef<() => void>(() => {});

  React.useEffect(() => {
    if (!useWebGL) return undefined;
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return undefined;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    if (motionQuery.matches) return undefined;

    let gl: WebGLRenderingContext | null = null;
    let buffer: WebGLBuffer | null = null;
    let program: WebGLProgram | null = null;
    let vs: WebGLShader | null = null;
    let fs: WebGLShader | null = null;
    let uTime: WebGLUniformLocation | null = null;
    let uHover: WebGLUniformLocation | null = null;
    let uLight: WebGLUniformLocation | null = null;
    let uSize: WebGLUniformLocation | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;

    let width = 1;
    let height = 1;
    let visible = true;
    let disposed = false;
    const startedAt = performance.now();
    let hover = 0;
    let raf = 0;
    let cancelSettled: (() => void) | null = null;
    let lastDraw = 0;
    let markedReady = false;
    let initTimer = 0;

    const resize = () => {
      if (!gl) return;
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, r.width);
      height = Math.max(1, r.height);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const scheduleFrame = () => {
      if (disposed || !gl || raf !== 0 || !visible || document.hidden) return;
      raf = requestAnimationFrame(render);
    };

    const render = (now: number) => {
      raf = 0;
      if (disposed || !gl || !visible || document.hidden) return;

      if (markedReady && isScrollBusy() && hoverTargetRef.current <= 0.01) {
        cancelSettled?.();
        cancelSettled = onScrollSettled(scheduleFrame);
        return;
      }

      const isHovered = hoverTargetRef.current > 0.01 || hover > 0.01;
      const minStep = isHovered ? 16 : coarsePointer ? 120 : 48;
      if (markedReady && now - lastDraw < minStep) {
        scheduleFrame();
        return;
      }
      lastDraw = now;

      hover += (hoverTargetRef.current - hover) * 0.12;
      if (Math.abs(hover - hoverTargetRef.current) < 0.005) {
        hover = hoverTargetRef.current;
      }
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.uniform1f(uTime, (now - startedAt) / 1000);
      gl.uniform1f(uHover, hover);
      gl.uniform1f(uLight, variant === "cream" ? 1 : 0);
      gl.uniform2f(uSize, width, height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!markedReady) {
        markedReady = true;
        host.classList.add("bg-transparent");
      }

      if (isHovered) {
        scheduleFrame();
      }
    };

    const startGl = () => {
      if (disposed || gl) return;
      const ctx = canvas.getContext("webgl", {
        alpha: true,
        antialias: true,
        depth: false,
        premultipliedAlpha: true,
      });
      if (!ctx) return;
      const vShader = compileShader(ctx, ctx.VERTEX_SHADER, VERTEX_SHADER);
      const fShader = compileShader(ctx, ctx.FRAGMENT_SHADER, FRAGMENT_SHADER);
      if (!vShader || !fShader) return;
      const prog = ctx.createProgram();
      if (
        !prog ||
        (ctx.attachShader(prog, vShader),
        ctx.attachShader(prog, fShader),
        ctx.linkProgram(prog),
        !ctx.getProgramParameter(prog, ctx.LINK_STATUS))
      ) {
        return;
      }

      gl = ctx;
      vs = vShader;
      fs = fShader;
      program = prog;
      buffer = ctx.createBuffer();
      ctx.bindBuffer(ctx.ARRAY_BUFFER, buffer);
      ctx.bufferData(
        ctx.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        ctx.STATIC_DRAW,
      );

      const position = ctx.getAttribLocation(prog, "aPosition");
      uTime = ctx.getUniformLocation(prog, "uTime");
      uHover = ctx.getUniformLocation(prog, "uHover");
      uLight = ctx.getUniformLocation(prog, "uLight");
      uSize = ctx.getUniformLocation(prog, "uSize");

      ctx.useProgram(prog);
      ctx.enableVertexAttribArray(position);
      ctx.vertexAttribPointer(position, 2, ctx.FLOAT, false, 0, 0);
      ctx.enable(ctx.BLEND);
      ctx.blendFunc(ctx.ONE, ctx.ONE_MINUS_SRC_ALPHA);

      resize();
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvas);
      scheduleFrame();
    };

    wakeRef.current = () => {
      if (disposed) return;
      if (!gl) startGl();
      else scheduleFrame();
    };

    // Init WebGL immediately on hover/focus, or lazily after load & scroll settle so first-second scrolling is 100% stutter-free
    initTimer = window.setTimeout(() => {
      if (disposed || gl) return;
      if (isScrollBusy(800)) {
        cancelSettled = onScrollSettled(() => {
          if (!disposed && !gl) startGl();
        }, 800);
      } else {
        startGl();
      }
    }, 1600);

    io = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? true;
        if (visible && gl) {
          scheduleFrame();
        }
      },
      { rootMargin: "80px" },
    );
    io.observe(host);

    const onVisibility = () => {
      if (!document.hidden && visible && gl) {
        scheduleFrame();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      disposed = true;
      if (initTimer) window.clearTimeout(initTimer);
      if (raf) cancelAnimationFrame(raf);
      cancelSettled?.();
      document.removeEventListener("visibilitychange", onVisibility);
      io?.disconnect();
      resizeObserver?.disconnect();
      if (gl) {
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
      }
    };
  }, [useWebGL, variant]);

  const baseClasses = cn(
    "star-portal-pill group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full border font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.06em] transition-all duration-300 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ef5530]",
    variant === "cream"
      ? "star-portal-pill--cream border-[#fff4d8]/80 text-[#160504]"
      : "star-portal-pill--dark border-[#fff4d8]/30 text-[#fff4d8]",
    className,
  );

  const innerContent = (
    <>
      <span className="star-portal-pill__sheen" aria-hidden="true" />
      {useWebGL ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full rounded-inherit"
        />
      ) : null}
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
      </span>
    </>
  );

  if (typeof props.href === "string") {
    const {
      href,
      children: _c,
      variant: _v,
      useWebGL: _w,
      className: _cl,
      ...anchorProps
    } = props;
    return (
      <a
        ref={hostRef as React.RefObject<HTMLAnchorElement>}
        href={href}
        className={baseClasses}
        onPointerEnter={() => {
          hoverTargetRef.current = 1;
          wakeRef.current();
        }}
        onPointerLeave={() => {
          hoverTargetRef.current = 0;
        }}
        onFocus={() => {
          hoverTargetRef.current = 1;
          wakeRef.current();
        }}
        onBlur={() => {
          hoverTargetRef.current = 0;
        }}
        {...anchorProps}
      >
        {innerContent}
      </a>
    );
  }

  const {
    type = "button",
    children: _c,
    variant: _v,
    useWebGL: _w,
    className: _cl,
    ...buttonProps
  } = props;

  return (
    <button
      ref={hostRef as React.RefObject<HTMLButtonElement>}
      type={type}
      className={baseClasses}
      onPointerEnter={() => {
        hoverTargetRef.current = 1;
      }}
      onPointerLeave={() => {
        hoverTargetRef.current = 0;
      }}
      onFocus={() => {
        hoverTargetRef.current = 1;
      }}
      onBlur={() => {
        hoverTargetRef.current = 0;
      }}
      {...buttonProps}
    >
      {innerContent}
    </button>
  );
}
