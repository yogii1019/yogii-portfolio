"use client";

import React, { useEffect, useState } from "react";
import { NAV_ITEMS, SITE } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioProvider";

export function HeaderNav() {
  const { scrollToHash, scrollToTop } = usePortfolio();
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
      if (window.scrollY < window.innerHeight * 0.4) {
        setActiveId("");
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = NAV_ITEMS.map((item) => item.href.slice(1));
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length || !("IntersectionObserver" in window)) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          setActiveId(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <header className={`top${scrolled ? " is-scrolled" : ""}`}>
      <a
        className="brand"
        href="#top"
        onClick={(e) => {
          e.preventDefault();
          scrollToTop();
        }}
      >
        <span className="brand-dot" aria-hidden="true" />
        <span>
          {SITE.brand}
          <b>.</b>
        </span>
      </a>

      <nav aria-label="Sections">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className={activeId === item.href ? "is-active" : undefined}
            onClick={(e) => {
              e.preventDefault();
              scrollToHash(item.href);
            }}
          >
            <span className="nav-idx" aria-hidden="true">
              {item.index}
            </span>
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
