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

    let visible = false;
    let disposed = false;
    let cleanupWebGL: (() => void) | null = null;
    let cancelIdle: (() => void) | null = null;

    const initWebGL = () => {
      if (disposed || cleanupWebGL) return;
      const gl = canvas.getContext("webgl", {
        alpha: true,
        antialias: true,
        depth: false,
        premultipliedAlpha: true,
        preserveDrawingBuffer: true,
      });
      if (!gl) return;

      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      if (!vs || !fs) return;

      const program = gl.createProgram();
      if (!program) return;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW,
      );

      const position = gl.getAttribLocation(program, "aPosition");
      const uTime = gl.getUniformLocation(program, "uTime");
      const uHover = gl.getUniformLocation(program, "uHover");
      const uLight = gl.getUniformLocation(program, "uLight");
      const uSize = gl.getUniformLocation(program, "uSize");

      gl.useProgram(program);
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      let width = 1;
      let height = 1;
      const isCoarse = window.matchMedia("(pointer: coarse)").matches;
      const resize = () => {
        const r = canvas.getBoundingClientRect();
        const dpr = isCoarse ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
        width = Math.max(1, r.width);
        height = Math.max(1, r.height);
        canvas.width = Math.max(1, Math.round(width * dpr));
        canvas.height = Math.max(1, Math.round(height * dpr));
        gl.viewport(0, 0, canvas.width, canvas.height);
        scheduleFrame();
      };

      const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      const startedAt = performance.now();
      let hover = 0;
      let raf = 0;

      const scheduleFrame = () => {
        if (disposed || raf !== 0 || !visible || document.hidden) return;
        raf = requestAnimationFrame(render);
      };

      const render = (now: number) => {
        raf = 0;
        if (disposed || !visible || document.hidden) return;

        if (!isScrollBusy()) {
          hover += (hoverTargetRef.current - hover) * 0.12;
          if (Math.abs(hoverTargetRef.current - hover) < 0.005) {
            hover = hoverTargetRef.current;
          }
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.useProgram(program);
          gl.uniform1f(
            uTime,
            motionQuery.matches ? 2.4 : (now - startedAt) / 1000,
          );
          gl.uniform1f(uHover, hover);
          gl.uniform1f(uLight, variant === "cream" ? 1 : 0);
          gl.uniform2f(uSize, width, height);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }

        // Keep rendering continuously while hovering/focusing/settling; stop RAF completely at rest on mobile
        if (hoverTargetRef.current > 0 || hover > 0.005) {
          scheduleFrame();
        }
      };

      resize();
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvas);

      wakeRef.current = scheduleFrame;
      scheduleFrame();

      cleanupWebGL = () => {
        if (raf) cancelAnimationFrame(raf);
        resizeObserver.disconnect();
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      };
    };

    const scheduleInit = () => {
      cancelIdle?.();
      cancelIdle = onScrollSettled(initWebGL, 260);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? false;
        if (visible) {
          if (cleanupWebGL) wakeRef.current();
          else scheduleInit();
        }
      },
      { rootMargin: "100px" },
    );
    io.observe(host);

    const onVisibility = () => {
      if (!document.hidden && visible && cleanupWebGL) {
        wakeRef.current();
      }
    };
    const onWake = () => {
      visible = true;
      if (!cleanupWebGL) initWebGL();
      else wakeRef.current();
    };
    host.addEventListener("pointerenter", onWake, { passive: true });
    host.addEventListener("focus", onWake, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      disposed = true;
      cancelIdle?.();
      io.disconnect();
      host.removeEventListener("pointerenter", onWake);
      host.removeEventListener("focus", onWake);
      document.removeEventListener("visibilitychange", onVisibility);
      cleanupWebGL?.();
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
      {useWebGL ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full rounded-inherit"
        />
      ) : (
        <span className="star-portal-pill__sheen" aria-hidden="true" />
      )}
      <span
        data-magnetic-text
        className="relative z-10 inline-flex items-center gap-2 will-change-transform"
      >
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
      {...buttonProps}
    >
      {innerContent}
    </button>
  );
}
