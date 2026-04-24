"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"

export function LandingNavigation() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [jobsHref, setJobsHref] = useState("/login")

  useEffect(() => {
    setJobsHref(document.cookie.includes("auth_token=") ? "/jobs" : "/login")
  }, [])

  return (
    <nav className="bg-white border-b border-gray-100">
      <div className="mx-auto px-6 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <img src="/android-chrome-192x192.png" alt="ChillReach" className="w-8 h-8 rounded-lg" />
            <span className="text-xl font-bold text-gray-900">ChillReach</span>
          </Link>

          {/* Desktop Navigation - centered */}
          <div className="hidden md:flex items-center gap-8 absolute left-1/2 -translate-x-1/2">
            <a
              href={jobsHref}
              className="text-gray-600 text-sm hover:text-gray-900 transition-colors"
            >
              Find Jobs
            </a>
            <Link href="/for-employers" className="text-gray-600 text-sm hover:text-gray-900 transition-colors">
              For Employers
            </Link>
            <a
              href="#pricing"
              className="text-gray-600 text-sm hover:text-gray-900 transition-colors"
            >
              Pricing
            </a>
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/login"
              className="px-6 py-2.5 border border-gray-300 text-gray-900 rounded-full font-medium text-sm hover:bg-gray-50 transition-colors"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="px-6 py-2.5 bg-[#0f172a] text-white rounded-full font-medium text-sm hover:bg-[#1e293b] transition-colors"
            >
              Register Now
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            className="md:hidden p-2 rounded-md text-gray-600 hover:text-gray-900"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100">
            <div className="flex flex-col gap-4">
              <a href={jobsHref} className="text-gray-600 text-sm">Find Jobs</a>
              <Link href="/for-employers" className="text-gray-600 text-sm">For Employers</Link>
              <a href="#pricing" className="text-gray-600 text-sm">Pricing</a>
              <div className="flex flex-col gap-2 pt-2">
                <Link
                  href="/login"
                  className="w-full text-center px-6 py-2.5 border border-gray-300 text-gray-900 rounded-full font-medium text-sm hover:bg-gray-50 transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="w-full text-center px-6 py-2.5 bg-[#0f172a] text-white rounded-full font-medium text-sm"
                >
                  Register Now
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
