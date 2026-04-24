"use client"

import Link from "next/link"
import { Building2, ArrowLeft } from "lucide-react"

export default function ForEmployersPage() {
  return (
    <div className="min-h-screen bg-[#f8f9fa] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 bg-[#0f172a] text-white rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Building2 className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-3">Coming Soon</h1>
        <p className="text-gray-500 mb-8">
          We&apos;re building tools to help employers find and connect with top candidates. Stay tuned.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#0f172a] text-white rounded-full font-medium text-sm hover:bg-[#1e293b] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    </div>
  )
}
