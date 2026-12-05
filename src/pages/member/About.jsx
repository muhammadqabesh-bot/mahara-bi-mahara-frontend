import { useTranslation } from "react-i18next";
import AudienceSection from "../../components/landing/AudienceSection";
import FaqSection from "../../components/landing/FaqSection";
import HowItWorksSection from "../../components/landing/HowItWorksSection";
import PlatformSection from "../../components/landing/PlatformSection";

export default function About() {
  const { i18n } = useTranslation();

  return (
    <main dir={i18n.dir()} className="min-h-screen bg-neutral-50">
      <AudienceSection />
      <HowItWorksSection />
      <PlatformSection />
      <FaqSection />
    </main>
  );
}
