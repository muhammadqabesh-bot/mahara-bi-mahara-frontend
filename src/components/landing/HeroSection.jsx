import HeroArtwork from "./HeroArtwork";
import HeroContent from "./HeroContent";
import HeroSocialProof from "./HeroSocialProof";

export default function HeroSection() {
  return (
    <section
      aria-labelledby="landing-hero-heading"
      className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-8 px-5 pb-10 pt-7 sm:px-8 sm:pt-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-12 lg:px-12 lg:pb-14 lg:pt-12"
    >
      <div>
        <HeroContent />
        <HeroSocialProof />
      </div>
      <HeroArtwork />
    </section>
  );
}
