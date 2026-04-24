"use client"

import { LandingNavigation } from "@/components/landing/LandingNavigation"
import { HeroSection } from "@/components/landing/HeroSection"

import { HowItWorks } from "@/components/landing/HowItWorks"
import { PlatformSolutions } from "@/components/landing/PlatformSolutions"
import { FeaturedJobs } from "@/components/landing/FeaturedJobs"
import { Testimonials } from "@/components/landing/Testimonials"
import { CVSubmission } from "@/components/landing/CVSubmission"
import { Pricing } from "@/components/landing/Pricing"
import { Newsletter } from "@/components/landing/Newsletter"
import { LandingFooter } from "@/components/landing/LandingFooter"

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0f172a]">
      <LandingNavigation />
      <main>
        <HeroSection />
        <HowItWorks />
        <PlatformSolutions />
        <FeaturedJobs />
        <Testimonials />
        <CVSubmission />
        <Pricing />
        <Newsletter />
      </main>
      <LandingFooter />
    </div>
  )
}
