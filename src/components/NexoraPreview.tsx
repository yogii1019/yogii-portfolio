"use client";

import React, { useRef } from "react";
import { NEXORA } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioProvider";

export function NexoraPreview() {
  const { motionOff, refreshScroll } = usePortfolio();
  const previewRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  const handlePreviewMove = (e: React.PointerEvent<HTMLElement>) => {
    if (motionOff || e.pointerType === "touch") return;
    const prev = previewRef.current;
    const frame = frameRef.current;
    if (!prev || !frame) return;
    const r = prev.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    frame.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
    frame.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
  };

  const handlePreviewLeave = () => {
    const frame = frameRef.current;
    if (!frame) return;
    frame.style.setProperty("--rx", "0deg");
    frame.style.setProperty("--ry", "0deg");
  };

  return (
    <figure
      ref={previewRef}
      className="nx-preview"
      id="nxPreview"
      onPointerMove={handlePreviewMove}
      onPointerLeave={handlePreviewLeave}
    >
      <div
        ref={frameRef}
        className="nx-frame"
        role="img"
        aria-label="Concept illustration of the NEXORA dashboard: a sidebar of modules, summary cards, a chart and an AI assistant prompt"
      >
        <div className="nx-bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span>nexora / dashboard</span>
        </div>
        <div className="nx-body" aria-hidden="true">
          <div className="nx-side">
            {NEXORA.sidebar.map((label, i) =>
              i === 0 ? <b key={label}>{label}</b> : <span key={label}>{label}</span>
            )}
          </div>
          <div className="nx-main">
            <div className="nx-row">
              {[0, 1, 2].map((card) => (
                <div key={card} className="nx-card">
                  <em />
                  <s />
                  <s className="w60" />
                </div>
              ))}
            </div>
            <div className="nx-chart">
              {NEXORA.chartHeights.map((height, i) => (
                <i key={i} style={{ height }} />
              ))}
            </div>
            <div className="nx-chat">
              <small>AI assistant &middot; concept</small>
              {NEXORA.promptText}
            </div>
          </div>
        </div>
      </div>
      <figcaption className="mono glow">Concept illustration &middot; not a screenshot</figcaption>
    </figure>
  );
}

export function NexoraDetailsPanel() {
  const { motionOff, refreshScroll } = usePortfolio();

  const handleGlow = (e: React.PointerEvent<HTMLElement>) => {
    if (motionOff) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <div className="panel" onPointerMove={handleGlow}>
      <p className="lead">{NEXORA.lead}</p>
      <p className="nx-sub">{NEXORA.sub}</p>

      <details
        className="nx-details"
        onToggle={(e) => {
          if (e.currentTarget.open) {
            requestAnimationFrame(() => refreshScroll());
          }
        }}
      >
        <summary>Explore planned features &amp; technology stack</summary>
        <div className="nx-details-body">
          <h4 className="nx-h">Planned core features</h4>
          <ul className="nx-modules">
            {NEXORA.modules.map((mod) => (
              <li
                key={mod.name}
                className={`nx-mod${mod.ai ? " ai" : ""}`}
                onPointerMove={handleGlow}
              >
                <b>{mod.name}</b>
                <span>{mod.desc}</span>
              </li>
            ))}
          </ul>

          <h4 className="nx-h">Technology stack</h4>
          <ul className="nx-stack">
            {NEXORA.stack.map((row) => (
              <li key={row.label}>
                <span>{row.label}</span>
                <ul className="tags">
                  {row.items.map((item) => (
                    <li
                      key={item.name}
                      className={"planned" in item && item.planned ? "planned" : undefined}
                      title={"planned" in item && item.planned ? "Planned" : undefined}
                    >
                      {item.name}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>

          <h4 className="nx-h">Vision</h4>
          <p className="nx-vision">{NEXORA.vision}</p>
        </div>
      </details>
    </div>
  );
}
