import { HeroSection } from "@/components/hero-section"
import { SocialProofBar } from "@/components/social-proof-bar"
import { HowItWorks } from "@/components/how-it-works"
import { KeyBenefits } from "@/components/key-benefits"
import { LiveMapDemo } from "@/components/live-map-demo"
import { SatelliteDemo } from "@/components/satellite-demo"
import { ImpactMetrics } from "@/components/impact-metrics"
import { PricingSection } from "@/components/pricing-section"
import { FAQSection } from "@/components/faq-section"
import { Footer } from "@/components/footer"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <HeroSection />
      <SocialProofBar />
      <HowItWorks />
      <KeyBenefits />
      <LiveMapDemo />
      <SatelliteDemo />
      <ImpactMetrics />
      <PricingSection />
      <FAQSection />
      <Footer />
    </div>
  )
}
