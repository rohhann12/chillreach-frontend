"use client"

import { useScrollFadeIn } from "@/hooks/useScrollFadeIn"

export function Newsletter() {
  const content = useScrollFadeIn()

  return (
    <section className="bg-[#1a1a2e] py-16">
      <div ref={content.ref} className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center ${content.className}`}>
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
          Never Want to Miss Any
          <br />
          Job News?
        </h2>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          Subscribe to stay up-to-date on insights, events and new solutions.
          <br />
          You can unsubscribe at any time.
        </p>

        <div className="max-w-md mx-auto flex gap-2">
          <input
            type="email"
            placeholder="Enter your address"
            className="flex-1 px-4 py-3 bg-white rounded-full text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0f172a]"
          />
          <button
            type="button"
            className="px-6 py-3 bg-[#0f172a] text-white rounded-full font-medium hover:bg-[#1e293b] transition-colors"
          >
            Subscribe
          </button>
        </div>
      </div>
    </section>
  )
}
