import { ClosingFooter } from "@/components/ClosingFooter";
import { FaqSection } from "@/components/FaqSection";
import { Header } from "@/components/Header";
import { HeroDarkMorph } from "@/components/HeroDarkMorph";
import { ProcessCapabilities } from "@/components/ProcessCapabilities";
import { ScrambleWallKM } from "@/components/ScrambleWallKM";
import { WhiteSheetStatement } from "@/components/WhiteSheetStatement";

export default function HomePage() {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[250] focus:bg-[#131313] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:text-white"
      >
        Skip to content
      </a>

      <Header />

      <main id="main-content">
        <HeroDarkMorph />
        <WhiteSheetStatement />
        <ProcessCapabilities />
        <FaqSection />
        <ScrambleWallKM />
      </main>

      <ClosingFooter />
    </>
  );
}
