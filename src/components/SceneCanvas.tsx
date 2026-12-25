"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitalCoreRig } from "./OrbitalCoreRig";
import { usePortfolio } from "./PortfolioProvider";

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/** 2D canvas perspective fallback when WebGL is unavailable or context is lost. */
function PerspectiveFallbackCanvas({
  progressRef,
  pointerRef,
  motionOff,
}: {
  progressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number; inside: boolean }>;
  motionOff: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const small = window.innerWidth < 700;
    const pts = Array.from({ length: small ? 650 : 1700 }, () => {
      const a = Math.random() * Math.PI * 2;
      const r = 0.06 + Math.pow(Math.random(), 0.8) * 0.85;
      return { x: Math.cos(a) * r, y: Math.sin(a) * r, z: Math.random(), cyan: Math.random() > 0.5 };
    });

    let w = 0;
    let h = 0;
    let phase = 0;
    let last = 0;
    let raf = 0;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const draw = () => {
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      const p = progressRef.current;
      const mx = pointerRef.current.x;
      const my = pointerRef.current.y;
      const f = Math.min(w, h) * 0.5;

      // Subtle 2D orbital rings near the portrait in hero, fading into tunnel on scroll
      const coreAlpha = Math.max(0, 1 - Math.max(0, (p - 0.14) / 0.22));
      if (coreAlpha > 0.02) {
        const cx = w < 660 ? w * 0.5 : w * 0.72 + mx * 18;
        const cy = w < 660 ? h * 0.28 : h * 0.46 - my * 14;
        const scale = 1 + p * 2.2;
        ctx.save();
        ctx.globalAlpha = 0.28 * coreAlpha;
        ctx.strokeStyle = "#5ee7ff";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 130 * scale, 52 * scale, -0.3 + phase * 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#8f7dff";
        ctx.beginPath();
        ctx.ellipse(cx, cy, 108 * scale, 108 * scale * 0.62, 0.55 - phase * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Perspective star/particle tunnel
      for (let i = 0; i < pts.length; i++) {
        const q = pts[i];
        const z = 0.14 + (((q.z - p * 0.85 - phase) % 1) + 1) % 1;
        const x = w / 2 + (q.x + mx * 0.16) * (f / z);
        const y = h / 2 + (q.y + my * 0.12) * (f / z);
        const size = Math.min(3.5, 0.65 / z);
        if (x < 0 || x > w || y < 0 || y > h) continue;
        ctx.globalAlpha = Math.min(0.88, 0.18 + (1 - z) * 0.75);
        ctx.fillStyle = q.cyan ? "#5ee7ff" : "#8f7dff";
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (t: number) => {
      raf = 0;
      if (motionOff || document.hidden) return;
      if (t - last > 30) {
        phase += 0.0009;
        last = t;
        draw();
      }
      raf = requestAnimationFrame(loop);
    };

    const sync = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      draw();
      if (!motionOff && !document.hidden) raf = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [motionOff, progressRef, pointerRef]);

  return (
    <canvas
      ref={canvasRef}
      id="scene"
      data-renderer="perspective-fallback"
      aria-hidden="true"
      className="fixed inset-0 h-full w-full pointer-events-none"
    />
  );
}

export function SceneCanvas() {
  const { motionOff, toggleMotion, activeProject, progressRef, pointerRef } = usePortfolio();
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [isSmall, setIsSmall] = useState(false);

  useEffect(() => {
    setWebglReady(detectWebGLSupport());
    const mq = window.matchMedia("(max-width: 700px)");
    setIsSmall(mq.matches);
    const onResize = (e: MediaQueryListEvent) => setIsSmall(e.matches);
    mq.addEventListener("change", onResize);
    return () => mq.removeEventListener("change", onResize);
  }, []);

  const fallback = (
    <PerspectiveFallbackCanvas
      progressRef={progressRef}
      pointerRef={pointerRef}
      motionOff={motionOff}
    />
  );

  return (
    <>
      <div id="scene-root" aria-hidden="true">
        {webglReady === true ? (
          <SceneErrorBoundary fallback={fallback}>
            <Canvas
              id="scene"
              dpr={isSmall ? [1, 1.25] : [1, 1.75]}
              camera={{ fov: 60, near: 0.1, far: 300, position: [0, 0, 30] }}
              gl={{
                antialias: true,
                alpha: true,
                powerPreference: "high-performance",
              }}
              onCreated={({ gl }) => {
                gl.setClearColor(0x000000, 0);
                gl.domElement.dataset.renderer = "webgl";
                const sceneEl = document.getElementById("scene");
                if (sceneEl) {
                  sceneEl.dataset.renderer = "webgl";
                }
                gl.domElement.addEventListener(
                  "webglcontextlost",
                  (e) => {
                    e.preventDefault();
                    setWebglReady(false);
                  },
                  false
                );
              }}
              style={{ width: "100%", height: "100%", pointerEvents: "none" }}
            >
              <OrbitalCoreRig
                progressRef={progressRef}
                pointerRef={pointerRef}
                activeProject={activeProject}
                motionOff={motionOff}
                isSmall={isSmall}
              />
            </Canvas>
          </SceneErrorBoundary>
        ) : webglReady === false ? (
          fallback
        ) : null}
      </div>

      {/* Atmospheric vignette & film grain */}
      <div className="vignette" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />

      {/* Bottom scroll flight progress indicator */}
      <div className="progress-rail" aria-hidden="true">
        <i id="bar" />
      </div>

      {/* Persistent Pause / Resume Motion Control */}
      <button
        className="motion-control"
        id="motionControl"
        type="button"
        aria-pressed={motionOff}
        onClick={toggleMotion}
      >
        {motionOff ? "Resume motion" : "Pause motion"}
      </button>
    </>
  );
}
