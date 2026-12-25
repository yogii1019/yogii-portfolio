"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { ProjectAccentId } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger);

interface PortfolioContextValue {
  motionOff: boolean;
  toggleMotion: () => void;
  activeProject: ProjectAccentId;
  setActiveProject: (id: ProjectAccentId) => void;
  progressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number; inside: boolean }>;
  announcement: string;
  announce: (msg: string) => void;
  scrollToHash: (hash: string) => void;
  scrollToTop: () => void;
  refreshScroll: () => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error("usePortfolio must be used inside PortfolioProvider");
  return ctx;
}

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [motionOff, setMotionOff] = useState(false);
  const [activeProject, setActiveProject] = useState<ProjectAccentId>("default");
  const [announcement, setAnnouncement] = useState("");
  const [hasMounted, setHasMounted] = useState(false);

  const progressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0, inside: false });
  const lenisRef = useRef<Lenis | null>(null);

  const announce = useCallback((msg: string) => {
    setAnnouncement("");
    requestAnimationFrame(() => setAnnouncement(msg));
  }, []);

  // Sync reduced motion media query on mount & changes
  useEffect(() => {
    setHasMounted(true);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setMotionOff(mq.matches);
    const onChange = (e: MediaQueryListEvent) => {
      setMotionOff(e.matches);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Toggle body class `motion-off` and finalize in-flight GSAP tweens when paused
  useEffect(() => {
    if (!hasMounted) return;
    document.body.classList.toggle("motion-off", motionOff);
    if (motionOff) {
      ScrollTrigger.getAll().forEach((t) => {
        if (t.vars.id !== "progress-tracker") {
          // Leave scrub progress coherent without killing React-owned layout
          t.refresh();
        }
      });
      gsap.set("[data-reveal], .hero .ch, #tagline, #lede, #status, .hero .eyebrow, .hero-actions, .hero .cue", {
        clearProps: "opacity,transform,filter,letterSpacing",
        opacity: 1,
      });
      gsap.set(".hero-portrait-frame", { clearProps: "transform,opacity" });
      gsap.set("#tlFill", { scaleY: 1 });
    }
  }, [motionOff, hasMounted]);

  // Global scroll progress (0..1) + #bar scaleX update
  useEffect(() => {
    const bar = document.getElementById("bar");
    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progressRef.current = p;
      if (bar) {
        bar.style.transform = `scaleX(${p})`;
      }
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  // Global pointer tracking for 3D camera + orbital core parallax
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointerRef.current.x = e.clientX / window.innerWidth - 0.5;
      pointerRef.current.y = e.clientY / window.innerHeight - 0.5;
      pointerRef.current.inside = true;
    };
    const onPointerLeave = () => {
      pointerRef.current.inside = false;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  // Lenis smooth scrolling synchronized with GSAP ScrollTrigger
  useEffect(() => {
    if (!hasMounted) return;
    if (motionOff) {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
    });
    lenisRef.current = lenis;

    const onLenisScroll = () => {
      ScrollTrigger.update();
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progressRef.current = p;
      const bar = document.getElementById("bar");
      if (bar) {
        bar.style.transform = `scaleX(${p})`;
      }
    };
    lenis.on("scroll", onLenisScroll);

    const tickerCb = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCb);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerCb);
      lenis.off("scroll", onLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [motionOff, hasMounted]);

  const toggleMotion = useCallback(() => {
    setMotionOff((prev) => {
      const next = !prev;
      announce(next ? "Motion paused." : "Motion resumed.");
      return next;
    });
  }, [announce]);

  const scrollToHash = useCallback((hash: string) => {
    if (!hash || hash === "#top") {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 1.1 });
      } else {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
      return;
    }
    const target = document.querySelector(hash);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target as HTMLElement, { offset: -24, duration: 1.05 });
    } else {
      target.scrollIntoView({ behavior: "auto" });
    }
  }, []);

  const scrollToTop = useCallback(() => scrollToHash("#top"), [scrollToHash]);

  const refreshScroll = useCallback(() => {
    if (lenisRef.current) lenisRef.current.resize();
    ScrollTrigger.refresh();
  }, []);

  const value = useMemo<PortfolioContextValue>(
    () => ({
      motionOff,
      toggleMotion,
      activeProject,
      setActiveProject,
      progressRef,
      pointerRef,
      announcement,
      announce,
      scrollToHash,
      scrollToTop,
      refreshScroll,
    }),
    [
      motionOff,
      toggleMotion,
      activeProject,
      announcement,
      announce,
      scrollToHash,
      scrollToTop,
      refreshScroll,
    ]
  );

  return (
    <PortfolioContext.Provider value={value}>
      {children}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </PortfolioContext.Provider>
  );
}
