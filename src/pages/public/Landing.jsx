import LandingNavbar from "../../components/landing/LandingNavbar";
import HeroSection from "../../components/landing/HeroSection";
import AudienceSection from "../../components/landing/AudienceSection";
import HowItWorksSection from "../../components/landing/HowItWorksSection";
import PlatformSection from "../../components/landing/PlatformSection";
import FaqSection from "../../components/landing/FaqSection";

export default function Landing() {
  return (
    <>
      <LandingNavbar />
      <main>
        <HeroSection />
        <AudienceSection />
        <HowItWorksSection />
        <PlatformSection />
        <FaqSection />
      </main>
    </>
  );
}