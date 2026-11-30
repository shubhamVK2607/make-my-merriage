// The public landing page at "/". Built from the Stitch "Landing Page" design. No server calls.
import { QuestionCompare } from './components/compare/QuestionCompare';
import { Faq } from './components/Faq';
import { FeatureTabs } from './components/FeatureTabs';
import { FinalBand } from './components/FinalBand';
import { GuestDemo } from './components/GuestDemo';
import { Hero } from './components/Hero';
import { HowItWorks } from './components/HowItWorks';
import { LandingFooter } from './components/LandingFooter';
import { LandingNav } from './components/LandingNav';
import { PhotosSection } from './components/photos/PhotosSection';
import { PrivacyCards } from './components/PrivacyCards';

export function LandingPage() {
  return (
    <div id="top" className="bg-stone font-sans text-ink antialiased">
      <LandingNav />
      <main>
        <Hero />
        <PhotosSection />
        <QuestionCompare />
        <HowItWorks />
        <FeatureTabs />
        <GuestDemo />
        <PrivacyCards />
        <Faq />
      </main>
      {/* One continuous dark block: the final band, then the footer. */}
      <div className="relative w-full overflow-hidden bg-linear-to-b from-ink via-hero-mid to-burgundy-dark text-white">
        {/* Soft burgundy glow behind the title. Decoration only. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-12 left-1/2 h-[300px] w-[600px] max-w-full -translate-x-1/2 rounded-full bg-burgundy/20 blur-[120px]"
        />
        <FinalBand />
        <LandingFooter />
      </div>
    </div>
  );
}
