import dynamic from "next/dynamic";
import { PortfolioProvider } from "@/components/PortfolioProvider";
import { HeaderNav } from "@/components/HeaderNav";
import { HeroSection } from "@/components/HeroSection";
import { WorkSection } from "@/components/WorkSection";
import { TimelineSection } from "@/components/TimelineSection";
import { SkillsSection } from "@/components/SkillsSection";
import { ContactSection } from "@/components/ContactSection";

// Client-only dynamic import so WebGL / Three.js never touches SSR
const SceneCanvas = dynamic(
  () => import("@/components/SceneCanvas").then((mod) => mod.SceneCanvas),
  { ssr: false }
);

export default function HomePage() {
  return (
    <PortfolioProvider>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <SceneCanvas />

      <div className="page" id="top">
        <HeaderNav />

        <main id="main">
          <HeroSection />
          <WorkSection />
          <TimelineSection />
          <SkillsSection />
          <ContactSection />
        </main>
      </div>
    </PortfolioProvider>
  );
}
