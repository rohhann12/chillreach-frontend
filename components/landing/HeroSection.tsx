"use client"

import { Search, MapPin } from "lucide-react"
import { useRouter } from "next/navigation"
import { isAuthenticated } from "@/lib/api"
import { useEffect, useState } from "react"

export function HeroSection() {
  const router = useRouter()
  const [visibleStage, setVisibleStage] = useState(0)

  useEffect(() => {
    const timers = [
      setTimeout(() => setVisibleStage(1), 50),
      setTimeout(() => setVisibleStage(2), 150),
      setTimeout(() => setVisibleStage(3), 250),
      setTimeout(() => setVisibleStage(4), 350),
    ]
    return () => timers.forEach(clearTimeout)
  }, [])

  const handleSearch = () => {
    if (isAuthenticated()) {
      router.push("/jobs")
    } else {
      router.push("/login")
    }
  }

  return (
    <section className="relative bg-white min-h-[calc(100vh-80px)] flex items-center pb-24 overflow-hidden">
      {/* Background GIF */}
      <div className="absolute inset-0 z-0">
        <img
          src="/handshake-bg.gif"
          alt=""
          className="w-full h-full object-cover opacity-25 grayscale"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white via-transparent to-white" />
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          {/* Badge */}
          <div
            className={`inline-flex items-center gap-2 px-4 py-2 bg-[#0f172a]/5 rounded-full mb-6 transition-all duration-700 ease-out ${
              visibleStage >= 1 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm font-medium text-[#0f172a]">Automating job applications for thousands</span>
          </div>

          {/* Heading */}
          <h1
            className={`text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-4 transition-all duration-700 ease-out ${
              visibleStage >= 2 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            We Apply.
            <br />
            You Interview.
          </h1>

          {/* Subheading */}
          <p
            className={`text-gray-500 text-lg mb-10 transition-all duration-700 ease-out ${
              visibleStage >= 3 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            1,80,570 jobs listed here! Your dream job is waiting.
          </p>

          {/* Search Bar */}
          <div
            className={`max-w-3xl mx-auto transition-all duration-700 ease-out ${
              visibleStage >= 4 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <div className="flex flex-col md:flex-row gap-4 md:gap-0 bg-white rounded-full md:rounded-full shadow-lg border border-gray-200 p-2 md:p-2">
              <div className="flex-1 flex items-center gap-3 px-4 py-2 md:border-r border-gray-200">
                <Search className="w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Job title or keyword"
                  className="w-full outline-none text-gray-700 placeholder-gray-400"
                />
              </div>
              <div className="flex-1 flex items-center gap-3 px-4 py-2">
                <MapPin className="w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Bengaluru, India"
                  className="w-full outline-none text-gray-700 placeholder-gray-400"
                />
              </div>
              <button
                type="button"
                onClick={handleSearch}
                className="px-8 py-3 bg-[#0f172a] text-white rounded-full font-medium hover:bg-[#1e293b] transition-colors"
              >
                Search
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
