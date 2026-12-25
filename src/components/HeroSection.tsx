"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SITE } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioProvider";

gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
  const { motionOff, scrollToHash } = usePortfolio();
  const heroRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLElement>(null);
  const portraitFrameRef = useRef<HTMLDivElement>(null);
  const introPlayedRef = useRef(false);

  // Pointer parallax on desktop hero portrait
  useEffect(() => {
    const hero = heroRef.current;
    const portrait = portraitRef.current;
    if (!hero || !portrait) return;

    const reset = () => {
      portrait.style.setProperty("--portrait-x", "0px");
      portrait.style.setProperty("--portrait-y", "0px");
    };

    if (motionOff) {
      reset();
      return;
    }

    const onMove = (e: PointerEvent) => {
      if (
        e.pointerType !== "mouse" ||
        !window.matchMedia("(min-width: 661px) and (hover: hover)").matches
      ) {
        return;
      }
      const r = hero.getBoundingClientRect();
      portrait.style.setProperty("--portrait-x", `${((e.clientX - r.left) / r.width - 0.5) * 14}px`);
      portrait.style.setProperty("--portrait-y", `${((e.clientY - r.top) / r.height - 0.5) * 10}px`);
    };

    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerleave", reset);
    return () => {
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", reset);
    };
  }, [motionOff]);

  // GSAP character-split entrance (plays once) + scroll-scrubbed hero exit parallax
  useEffect(() => {
    if (motionOff) {
      introPlayedRef.current = true;
      return;
    }
    const hero = heroRef.current;
    if (!hero) return;

    const ctx = gsap.context(() => {
      if (!introPlayedRef.current) {
        introPlayedRef.current = true;
        const chars = hero.querySelectorAll(".ch");
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        tl.from(".hero-eyebrow", { opacity: 0, y: 12, duration: 0.7 }, 0)
          .from(
            chars,
            { opacity: 0, y: 36, filter: "blur(14px)", duration: 1.05, stagger: 0.05 },
            0.12
          )
          .from("#tagline", { opacity: 0, letterSpacing: "0.45em", duration: 1.2 }, 0.75)
          .from(
            ["#lede", "#status", ".hero-actions", ".cue"],
            {
              opacity: 0,
              y: 16,
              duration: 0.85,
              stagger: 0.1,
            },
            1.05
          );
      }

      // Scroll-scrubbed exit parallax as 100svh leaves view
      if (copyRef.current) {
        gsap.to(copyRef.current, {
          y: -58,
          opacity: 0.18,
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      if (portraitFrameRef.current) {
        gsap.to(portraitFrameRef.current, {
          y: 44,
          scale: 1.06,
          opacity: 0.2,
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }, hero);

    return () => ctx.revert();
  }, [motionOff]);

  const firstNameChars = "Yogeshwaran".split("");

  return (
    <section ref={heroRef} className="hero" aria-label="Introduction">
      <div ref={copyRef} className="hero-copy">
        <p className="mono glow hero-eyebrow">{SITE.roleBadge}</p>

        <h1 id="name" aria-label={SITE.fullName}>
          <span>
            {firstNameChars.map((ch, idx) => (
              <span key={idx} className="ch" aria-hidden="true">
                {ch}
              </span>
            ))}
          </span>
          <span className="v">
            <span className="ch" aria-hidden="true">
              V
            </span>
          </span>
        </h1>

        <p className="tagline glow" id="tagline">
          {SITE.taglineLeft}
          <span>/</span>
          {SITE.taglineRight}
        </p>

        <p className="lede glow" id="lede">
          {SITE.lede}
        </p>

        <p className="mono status glow" id="status">
          <i aria-hidden="true" /> {SITE.status}
        </p>

        <div className="hero-actions">
          <a
            className="btn"
            href="#work"
            onClick={(e) => {
              e.preventDefault();
              scrollToHash("#work");
            }}
          >
            Explore projects
          </a>
          <a className="btn secondary" href={SITE.cvHref} download>
            Download CV
          </a>
          <a
            className="btn secondary"
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              scrollToHash("#contact");
            }}
          >
            Contact
          </a>
        </div>

        <p className="mono cue glow">
          <i aria-hidden="true" /> Scroll to fly through
        </p>
      </div>

      <figure ref={portraitRef} className="hero-portrait">
        <div ref={portraitFrameRef} className="hero-portrait-frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={SITE.portraitSrc}
            alt={SITE.portraitAlt}
            width={1672}
            height={941}
            fetchPriority="high"
            decoding="async"
          />
        </div>
        <figcaption className="portrait-caption">
          <span>{SITE.brand}</span> {SITE.portraitCaption}
        </figcaption>
      </figure>
    </section>
  );
}
