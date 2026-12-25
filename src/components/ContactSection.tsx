"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SITE, SOCIALS } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioProvider";

gsap.registerPlugin(ScrollTrigger);

export function ContactSection() {
  const { motionOff, announce, scrollToTop } = usePortfolio();
  const sectionRef = useRef<HTMLElement>(null);
  const mailRef = useRef<HTMLAnchorElement>(null);
  const [copyNote, setCopyNote] = useState("");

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
            start: "top 92%",
            toggleActions: "play none none none",
          },
        });
      });
    }, section);

    return () => ctx.revert();
  }, [motionOff]);

  const selectMailFallback = () => {
    const mailEl = mailRef.current;
    if (!mailEl) return;
    const range = document.createRange();
    range.selectNodeContents(mailEl);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    const msg = "Press Ctrl+C or long-press to copy the selected address.";
    setCopyNote(msg);
    announce(msg);
  };

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(SITE.email);
        setCopyNote("Email copied.");
        announce("Email copied to clipboard.");
      } else {
        selectMailFallback();
      }
    } catch {
      selectMailFallback();
    }
  };

  return (
    <>
      <section ref={sectionRef} className="credits" id="contact" aria-labelledby="contact-h">
        <p className="mono glow">04 / Contact</p>
        <h2 id="contact-h" className="glow" data-reveal>
          Let&rsquo;s build
          <br />
          something.
        </h2>
        <p className="sub glow">
          I&rsquo;m looking for entry-level software engineering and backend roles in Chennai.
          Email is the fastest way to reach me.
        </p>

        <div className="mail-row">
          <a ref={mailRef} className="mail" id="mailText" href={`mailto:${SITE.email}`}>
            {SITE.email}
          </a>
          <button className="btn" type="button" id="copyBtn" onClick={handleCopy}>
            Copy email
          </button>
        </div>

        <p className="copied glow" id="copied" role="status" aria-live="polite">
          {copyNote}
        </p>

        <div className="social-hub" aria-labelledby="social-title" data-reveal>
          <h3 id="social-title">Find me online</h3>
          <div className="social-grid">
            {SOCIALS.map((social) => (
              <a
                key={social.name}
                className={`social-card${social.variant === "instagram" ? " instagram" : ""}`}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <strong>{social.name}</strong>
                <span className="handle">{social.handle}</span>
                <span className="social-note">{social.note}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="links" style={{ justifyContent: "center" }}>
          <a className="link" href={SITE.cvHref} download>
            Download CV
          </a>
        </div>
      </section>

      <footer>
        <span>{SITE.fullName}</span>
        <span>{SITE.location}</span>
        <a
          href="#top"
          id="toTop"
          onClick={(e) => {
            e.preventDefault();
            scrollToTop();
          }}
        >
          Back to top
        </a>
      </footer>
    </>
  );
}
