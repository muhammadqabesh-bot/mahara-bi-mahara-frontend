import LandingNavbar from "../../components/landing/LandingNavbar";
import HeroSection from "../../components/landing/HeroSection";
import AudienceSection from "../../components/landing/AudienceSection";

export default function Landing() {
  return (
    <>
      <LandingNavbar />
      <main>
        <HeroSection />
        <AudienceSection />
      </main>
    </>
  );
}