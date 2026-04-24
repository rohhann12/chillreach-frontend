"use client"

import { Upload, Search, Bot, CheckCircle } from "lucide-react"
import { useEffect, useRef, useState } from "react"

const steps = [
  {
    icon: <Upload className="w-7 h-7" />,
    title: "Upload Your Resume",
    description: "Drop in your PDF and our AI structures it instantly — no manual entry needed.",
  },
  {
    icon: <Search className="w-7 h-7" />,
    title: "Browse & Save Jobs",
    description: "Search across platforms, get personalized recommendations, and save the ones you like.",
  },
  {
    icon: <Bot className="w-7 h-7" />,
    title: "AI Fills Applications",
    description: "Our browser agent navigates to each job site and fills out the application for you, start to finish.",
  },
  {
    icon: <CheckCircle className="w-7 h-7" />,
    title: "Track & Review",
    description: "Monitor every application from your dashboard. Review what was submitted and follow up.",
  },
]

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      const section = sectionRef.current
      if (!section) return

      const rect = section.getBoundingClientRect()
      const sectionTop = rect.top
      const sectionHeight = rect.height
      const windowHeight = window.innerHeight

      // Start animating when section enters viewport, complete when it's mostly scrolled through
      const start = windowHeight * 0.8
      const end = -sectionHeight * 0.3

      if (sectionTop > start) {
        setProgress(0)
      } else if (sectionTop < end) {
        setProgress(1)
      } else {
        setProgress((start - sectionTop) / (start - end))
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Which step is currently "active" based on scroll progress
  const activeStep = Math.min(3, Math.floor(progress * 4))

  return (
    <section ref={sectionRef} className="bg-white py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">How It Works</h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">
            Go from resume to submitted applications in minutes, not hours.
          </p>
        </div>

        {/* Desktop: horizontal layout with trail */}
        <div className="hidden lg:block relative">
          {/* Connecting trail between icons */}
          <div className="absolute top-[52px] left-[calc(12.5%+28px)] right-[calc(12.5%+28px)] h-[3px]">
            {/* Background track */}
            <div className="absolute inset-0 bg-gray-200 rounded-full" />
            {/* Animated fill */}
            <div
              className="absolute inset-y-0 left-0 bg-emerald-500 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${Math.min(100, (progress * 4 / 3) * 100)}%` }}
            />
            {/* Glowing dot at the leading edge */}
            <div
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-emerald-400 rounded-full shadow-[0_0_12px_rgba(16,185,129,0.6)] transition-all duration-300 ease-out"
              style={{
                left: `${Math.min(100, (progress * 4 / 3) * 100)}%`,
                transform: "translate(-50%, -50%)",
                opacity: progress > 0 && progress < 1 ? 1 : 0,
              }}
            />
          </div>

          <div className="grid grid-cols-4 gap-8">
            {steps.map((step, i) => {
              const isReached = i <= activeStep
              const isHighlighted = i === 2
              return (
                <div
                  key={i}
                  className={`relative flex flex-col items-center text-center rounded-2xl p-6 transition-all duration-500 ${
                    isHighlighted && isReached
                      ? "bg-emerald-50 ring-1 ring-emerald-200"
                      : ""
                  }`}
                  style={{
                    opacity: isReached ? 1 : 0.4,
                    transform: isReached ? "translateY(0)" : "translateY(12px)",
                    transition: "opacity 0.5s ease, transform 0.5s ease",
                  }}
                >
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-5 transition-colors duration-500 ${
                      isReached
                        ? isHighlighted
                          ? "bg-emerald-600 text-white"
                          : "bg-[#0f172a] text-white"
                        : "bg-gray-200 text-gray-400"
                    }`}
                  >
                    {step.icon}
                  </div>
                  <span
                    className={`text-xs font-semibold uppercase tracking-wider mb-2 transition-colors duration-500 ${
                      isReached
                        ? isHighlighted
                          ? "text-emerald-600"
                          : "text-[#0f172a]"
                        : "text-gray-300"
                    }`}
                  >
                    Step {i + 1}
                  </span>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{step.description}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Mobile/Tablet: vertical layout with trail */}
        <div className="lg:hidden relative">
          <div className="flex flex-col gap-8">
            {steps.map((step, i) => {
              const isReached = i <= activeStep
              const isHighlighted = i === 2
              return (
                <div key={i} className="flex gap-6 items-start">
                  {/* Vertical trail + icon */}
                  <div className="flex flex-col items-center flex-shrink-0">
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors duration-500 ${
                        isReached
                          ? isHighlighted
                            ? "bg-emerald-600 text-white"
                            : "bg-[#0f172a] text-white"
                          : "bg-gray-200 text-gray-400"
                      }`}
                    >
                      {step.icon}
                    </div>
                    {i < 3 && (
                      <div className="w-[3px] h-16 mt-2 bg-gray-200 rounded-full relative overflow-hidden">
                        <div
                          className="absolute inset-x-0 top-0 bg-emerald-500 rounded-full transition-all duration-500"
                          style={{
                            height: i < activeStep ? "100%" : i === activeStep ? `${(progress * 4 - i) * 100}%` : "0%",
                          }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div
                    className={`pt-2 transition-all duration-500 ${
                      isHighlighted && isReached ? "bg-emerald-50 rounded-xl px-4 py-3 ring-1 ring-emerald-200" : ""
                    }`}
                    style={{
                      opacity: isReached ? 1 : 0.4,
                      transform: isReached ? "translateX(0)" : "translateX(12px)",
                      transition: "opacity 0.5s ease, transform 0.5s ease",
                    }}
                  >
                    <span
                      className={`text-xs font-semibold uppercase tracking-wider mb-1 block ${
                        isReached ? (isHighlighted ? "text-emerald-600" : "text-[#0f172a]") : "text-gray-300"
                      }`}
                    >
                      Step {i + 1}
                    </span>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{step.title}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{step.description}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
