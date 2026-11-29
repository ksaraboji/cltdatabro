import { CredsLearningTeaser } from "@/components/creds-learning-teaser";
import { HeroSection } from "@/components/hero-section";
import { ToolsShowcase } from "@/components/tools-showcase";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ToolsShowcase />
      <CredsLearningTeaser />
    </>
  );
}
