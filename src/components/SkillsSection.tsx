"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SKILLS } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioProvider";

gsap.registerPlugin(ScrollTrigger);

export function SkillsSection() {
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
    }, section);

    return () => ctx.revert();
  }, [motionOff]);

  return (
    <section ref={sectionRef} className="scene" id="skills" aria-labelledby="skills-h">
      <div className="scene-head" data-reveal>
        <div className="scene-title-wrap">
          <span className="scene-idx" aria-hidden="true">
            03 /
          </span>
          <h2 className="title glow" id="skills-h">
            Skills
          </h2>
        </div>
        <span className="mono glow">Core stack &amp; tooling</span>
      </div>

      <dl className="skills" data-reveal>
        {SKILLS.map((group) => (
          <div key={group.category}>
            <dt>{group.category}</dt>
            <dd>{group.items}</dd>
            <div className="skill-pills" aria-hidden="true">
              {group.pills.map((pill) => (
                <span key={pill} className="skill-pill">
                  {pill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}
