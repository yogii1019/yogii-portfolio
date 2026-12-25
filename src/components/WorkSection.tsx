"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CORE_PROJECTS, NEXORA } from "@/data/portfolio";
import { NexoraDetailsPanel, NexoraPreview } from "./NexoraPreview";
import { usePortfolio } from "./PortfolioProvider";

gsap.registerPlugin(ScrollTrigger);

export function WorkSection() {
  const { motionOff, setActiveProject } = usePortfolio();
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
    <>
      <span id="projects" aria-hidden="true" />
      <section ref={sectionRef} className="scene" id="work" aria-labelledby="work-h">
        <div className="scene-head" data-reveal>
          <div className="scene-title-wrap">
            <span className="scene-idx" aria-hidden="true">
              01 /
            </span>
            <h2 className="title glow" id="work-h">
              Selected work
            </h2>
          </div>
          <span className="mono glow">Two applications &amp; one concept in development</span>
        </div>

        {CORE_PROJECTS.map((project) => (
          <article
            key={project.id}
            className="project"
            data-project={project.id}
            data-reveal
            onMouseEnter={() => setActiveProject(project.id)}
            onMouseLeave={() => setActiveProject("default")}
            onFocus={() => setActiveProject(project.id)}
            onBlur={() => setActiveProject("default")}
          >
            <div>
              <div className="project-index-line">
                <span className="project-num" aria-hidden="true">
                  {project.index}
                </span>
                <p className="mono glow">{project.eyebrow}</p>
              </div>
              <h3 className="glow">
                {project.titlePrefix}
                <em>{project.titleAccent}</em>
              </h3>
            </div>

            <div className="panel">
              <p className="lead">{project.lead}</p>
              <ul className="facts">
                {project.facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
              <ul className="tags" aria-label="Technologies">
                {project.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <div className="links">
                {project.links.map((link) => (
                  <a
                    key={link.href}
                    className="link"
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          </article>
        ))}

        {/* NEXORA flagship concept */}
        <article
          className="project nexora"
          data-project="nexora"
          data-reveal
          onMouseEnter={() => setActiveProject("nexora")}
          onMouseLeave={() => setActiveProject("default")}
          onFocus={() => setActiveProject("nexora")}
          onBlur={() => setActiveProject("default")}
        >
          <div>
            <div className="project-index-line">
              <span className="project-num" aria-hidden="true">
                {NEXORA.index}
              </span>
              <p className="mono glow">{NEXORA.eyebrow}</p>
            </div>
            <h3 className="glow">
              {NEXORA.titlePrefix}
              <em>{NEXORA.titleAccent}</em>
            </h3>
            <p className="nx-tagline glow">{NEXORA.tagline}</p>
            <p className="nx-status" role="status">
              <i aria-hidden="true" /> {NEXORA.status}
            </p>
            <NexoraPreview />
          </div>

          <NexoraDetailsPanel />
        </article>
      </section>
    </>
  );
}
