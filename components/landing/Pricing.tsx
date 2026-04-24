"use client"

import { Check } from "lucide-react"
import Link from "next/link"

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Get started with basic job applications",
    features: [
      "5 AI-assisted applications / month",
      "Resume upload & structuring",
      "Job search & recommendations",
      "Application tracking dashboard",
    ],
    cta: "Get Started",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$29",
    period: "/ month",
    description: "For serious job seekers who want results",
    features: [
      "Unlimited AI-assisted applications",
      "Priority application processing",
      "Resume chat editor",
      "Cold email outreach",
      "Advanced analytics",
    ],
    cta: "Start Free Trial",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "For teams and staffing agencies",
    features: [
      "Everything in Pro",
      "Multiple user seats",
      "API access",
      "Dedicated support",
      "Custom integrations",
    ],
    cta: "Contact Us",
    highlighted: false,
  },
]

export function Pricing() {
  return (
    <section id="pricing" className="bg-[#f8f9fa] py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Simple, Transparent Pricing</h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">
            Start for free. Upgrade when you need more.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl p-8 flex flex-col ${
                plan.highlighted
                  ? "bg-[#0f172a] text-white ring-2 ring-[#0f172a] scale-105"
                  : "bg-white border border-gray-200"
              }`}
            >
              <h3 className={`text-lg font-semibold mb-1 ${plan.highlighted ? "text-white" : "text-gray-900"}`}>
                {plan.name}
              </h3>
              <div className="flex items-baseline gap-1 mb-2">
                <span className={`text-4xl font-bold ${plan.highlighted ? "text-white" : "text-gray-900"}`}>
                  {plan.price}
                </span>
                {plan.period && (
                  <span className={`text-sm ${plan.highlighted ? "text-gray-300" : "text-gray-500"}`}>
                    {plan.period}
                  </span>
                )}
              </div>
              <p className={`text-sm mb-6 ${plan.highlighted ? "text-gray-300" : "text-gray-500"}`}>
                {plan.description}
              </p>

              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm">
                    <Check className={`w-4 h-4 mt-0.5 flex-shrink-0 ${plan.highlighted ? "text-emerald-400" : "text-emerald-600"}`} />
                    <span className={plan.highlighted ? "text-gray-200" : "text-gray-600"}>{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/signup"
                className={`w-full text-center py-3 rounded-full font-medium text-sm transition-colors ${
                  plan.highlighted
                    ? "bg-white text-[#0f172a] hover:bg-gray-100"
                    : "bg-[#0f172a] text-white hover:bg-[#1e293b]"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
