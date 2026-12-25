"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EDUCATION, EXPERIENCE } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioProvider";

gsap.registerPlugin(ScrollTrigger);

export function TimelineSection() {
  const { motionOff } = usePortfolio();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (motionOff) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]", section).forEach((el) => {
        gsap.from(el, {
          opacity: 0.14,
          y: 36,
          duration: 0.95,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            toggleActions: "play none none none",
          },
        });
      });

      const fill = section.querySelector("#tlFill");
      const list = section.querySelector("#timeline");
      if (fill && list) {
        gsap.fromTo(
          fill,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: list,
              start: "top 72%",
              end: "bottom 72%",
              scrub: true,
            },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, [motionOff]);

  return (
    <section ref={sectionRef} className="scene" id="experience" aria-labelledby="exp-h">
      <div className="scene-head" data-reveal>
        <div className="scene-title-wrap">
          <span className="scene-idx" aria-hidden="true">
            02 /
          </span>
          <h2 className="title glow" id="exp-h">
            Experience
          </h2>
        </div>
        <span className="mono glow">Newest first</span>
      </div>

      <ol className="timeline" id="timeline">
        <span className="tl-line" aria-hidden="true" />
        <span className="tl-fill" id="tlFill" aria-hidden="true" />

        {EXPERIENCE.map((item) => (
          <li key={`${item.date}-${item.role}`} data-reveal>
            <p className="mono glow">{item.date}</p>
            <p className="role glow">{item.role}</p>
            <p className="org glow">{item.org}</p>
            <p className="d glow">{item.description}</p>
          </li>
        ))}
      </ol>

      <p className="edu glow" data-reveal>
        <strong>{EDUCATION.degree}</strong>, {EDUCATION.school}
      </p>
    </section>
  );
}
