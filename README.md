# Yogeshwaran V — Portfolio v2

**Live portfolio:** [yogii-portfolio.vercel.app](https://yogii-portfolio.vercel.app/)

Rebuilt and upgraded developer portfolio for **Yogeshwaran V**, combining sharp editorial structure with a hero-anchored **3D Orbital Core** that launches seamlessly into a scroll-driven particle tunnel.

## Tech Stack
- **Framework:** Next.js 14 (App Router, static export ready) + TypeScript + Tailwind CSS
- **3D Engine:** Three.js + React Three Fiber (`@react-three/fiber`) + `@react-three/drei` with automatic 2D canvas perspective fallback (`data-renderer="perspective-fallback"`)
- **Scroll & Motion:** Lenis smooth scroll + GSAP (`ScrollTrigger`)
- **Accessibility:** Skip link, `prefers-reduced-motion`, persistent `Pause motion` / `Resume motion` toggle (`body.motion-off`), `aria-live` status announcements, `viewport-fit=cover` safe areas

## Modular Components
- `src/components/PortfolioProvider.tsx` — Shared motion, Lenis, GSAP `ScrollTrigger`, scroll progress ref, pointer parallax ref, and active project accent tint context
- `src/components/SceneCanvas.tsx` — Fixed full-viewport R3F `<Canvas>` with WebGL detection, context-loss recovery, 2D perspective fallback, vignette, film grain, `#bar` progress rail, and motion toggle button
- `src/components/OrbitalCoreRig.tsx` — Hero-anchored 3D Orbital Core + 2600-particle additive network tunnel (1100 on mobile) + connecting lines + 4 wireframe landmarks + project hover rim tinting
- `src/components/HeaderNav.tsx` — Sticky glass navigation (`YOGII.`, `01 Work`, `02 Experience`, `03 Skills`, `04 Contact`) with active section tracking
- `src/components/HeroSection.tsx` — 2-column desktop / portrait-first mobile hero with character-split entrance, scroll-scrubbed exit parallax, pointer parallax (`--portrait-x`, `--portrait-y`), and `assets/yogii-hero.webp`
- `src/components/WorkSection.tsx` — `ZeriqAI`, `Tony`, and `NEXORA` with hover/focus callbacks that shift the 3D Orbital Core rim tint
- `src/components/NexoraPreview.tsx` — 3D-tilting dashboard preview (`#nxPreview`), pointer-glow feature modules, and `<details>` breakdown with `ScrollTrigger.refresh()`
- `src/components/TimelineSection.tsx` — Newest-first experience timeline with scrubbed `#tlFill` line and education card
- `src/components/SkillsSection.tsx` — Backend, Data & AI, Web & Android, Testing & tools grid
- `src/components/ContactSection.tsx` — Copyable email with selection fallback + `aria-live`, 3-card social hub, CV download, and footer

## 3D Scroll Keyframes (`SCROLL_KEYFRAMES`)
Defined in `src/data/portfolio.ts` and consumed by `src/components/OrbitalCoreRig.tsx`:

| Range (`progress`) | Phase | Behavior |
|---|---|---|
| `0.00 – 0.14` | **Hero Docking** | Orbital core docked beside/behind the right-hand portrait frame with pointer parallax and hover reactivity (`camera.position.z = 30`). |
| `0.14 – 0.32` | **Dock-to-Tunnel Launch** | Core smoothly undocks toward center and scales forward as the camera glides through its gimbals; 2600-particle tunnel (1100 mobile) & connecting lines open. |
| `0.32 – 1.00` | **Tunnel Flight & Landmarks** | Camera scrubs `z: 30 → -140` with mouse `x/y` parallax and roll (`rotation.z`), passing 4 wireframe landmarks: `IcosahedronGeometry` (`z = -22`), `TorusGeometry` (`z = -58`), `OctahedronGeometry` (`z = -92`), and outer `IcosahedronGeometry` (`z = -124`). |

## Assets Preserved (`public/assets/`)
- `yogii-hero.webp` (`1672×941`, `fetchpriority="high"`)
- `Yogeshwaran_Software_Engineer_CV.pdf`
- `favicon.png`
- `signal.webp` (OG image)

## Commands
```bash
npm install
npm run dev       # http://localhost:3000
npm run typecheck # tsc --noEmit
npm run build     # static production export in out/
```
