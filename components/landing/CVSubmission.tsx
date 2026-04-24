"use client"

import { ChevronDown } from "lucide-react"
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn"

export function CVSubmission() {
  const left = useScrollFadeIn()
  const right = useScrollFadeIn()

  return (
    <section className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left side - Text */}
          <div ref={left.ref} className={left.className}>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Get Matched The Most
              <br />
              Valuable Jobs, Just Drop
              <br />
              Your CV at ChillReach
            </h2>
            <p className="text-gray-500 mb-6">
              In the subject line of your email, write your name, the description
              of the position and its reference number. If you did not find the
              vacancy on the employer&apos;s website, it&apos;s helpful to state where
              you found it.
            </p>
            <button
              type="button"
              className="px-6 py-3 bg-[#0f172a] text-white rounded-full font-medium hover:bg-[#1e293b] transition-colors"
            >
              Register Now
            </button>
          </div>

          {/* Right side - Form */}
          <div ref={right.ref} className={right.className}>
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200">
              <div className="flex items-center gap-2 mb-8">
                <div className="w-8 h-8 bg-[#0f172a] rounded-lg flex items-center justify-center">
                  <span className="text-black font-bold text-xs">CR</span>
                </div>
                <span className="text-xl font-bold text-gray-900">ChillReach</span>
              </div>

              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Enter your name"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#0f172a]"
                />
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#0f172a]"
                />
                <div className="relative">
                  <select
                    className="w-full px-4 py-3 bg-transparent border border-gray-600 rounded-lg text-gray-400 focus:outline-none focus:border-white appearance-none cursor-pointer"
                  >
                    <option value="">Select Candidates</option>
                    <option value="frontend">Frontend Developer</option>
                    <option value="backend">Backend Developer</option>
                    <option value="fullstack">Full Stack Developer</option>
                    <option value="designer">UI/UX Designer</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>
                <div className="relative">
                  <select
                    className="w-full px-4 py-3 bg-transparent border border-gray-600 rounded-lg text-gray-400 focus:outline-none focus:border-white appearance-none cursor-pointer"
                  >
                    <option value="">Proposal</option>
                    <option value="job">Looking for job</option>
                    <option value="hire">Looking to hire</option>
                    <option value="other">Other</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
