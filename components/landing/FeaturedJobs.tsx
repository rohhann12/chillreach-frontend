"use client"

import { useEffect, useState } from "react"
import { MapPin, Clock } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn"

interface FeaturedJobCardProps {
  title: string
  company: string
  description: string
  location: string
  type: string
  salary: string
  salaryPeriod: string
  logoUrl: string
  verified?: boolean
}

function FeaturedJobCard({ title, company, description, location, type, salary, salaryPeriod, logoUrl, verified }: FeaturedJobCardProps) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">{company}</span>
            {verified && (
              <span className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </span>
            )}
          </div>
        </div>
        <Image
          src={logoUrl}
          alt={company}
          width={48}
          height={48}
          className="w-12 h-12 rounded-xl object-contain bg-gray-50 p-1"
        />
      </div>

      <p className="text-sm text-gray-500 mb-4 line-clamp-2">{description}</p>

      <div className="flex items-center gap-4 mb-4 text-sm text-gray-500">
        <div className="flex items-center gap-1">
          <MapPin className="w-4 h-4" />
          <span>{location}</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock className="w-4 h-4" />
          <span>{type}</span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <span className="text-xl font-bold text-gray-900">{salary}</span>
          <span className="text-sm text-gray-500">/{salaryPeriod}</span>
        </div>
        <button
          type="button"
          className="px-6 py-2 border border-gray-200 rounded-full text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Apply Now
        </button>
      </div>
    </div>
  )
}

export function FeaturedJobs() {
  const heading = useScrollFadeIn()
  const grid = useScrollFadeIn()
  const cta = useScrollFadeIn()
  const [jobsHref, setJobsHref] = useState("/login")

  useEffect(() => {
    setJobsHref(document.cookie.includes("auth_token=") ? "/jobs" : "/login")
  }, [])

  const jobs: FeaturedJobCardProps[] = [
    {
      title: "Senior UI Designer",
      company: "Microsoft",
      description: "Take advantage of a rare opportunity to start from the ground up and build...",
      location: "Glendale, CA",
      type: "Full-time",
      salary: "$20K",
      salaryPeriod: "Monthly",
      logoUrl: "/logos/microsoft.png",
      verified: true,
    },
    {
      title: "Product Designer",
      company: "Behance",
      description: "The Sr Product Designer will be responsible for creating production assets...",
      location: "Andover, MA",
      type: "Remote",
      salary: "$25K",
      salaryPeriod: "Monthly",
      logoUrl: "/logos/behance.png",
      verified: true,
    },
    {
      title: "Marketing Officer",
      company: "Mailchimp",
      description: "The Marketing Manager will work as part of a global, cross-functional team that creates...",
      location: "Weston, MA",
      type: "Full-time",
      salary: "$15K",
      salaryPeriod: "Monthly",
      logoUrl: "/logos/mailchimp.png",
      verified: true,
    },
    {
      title: "App Development",
      company: "Airbnb",
      description: "The primary responsibility of the Player Development Executive is to effectively...",
      location: "San Francisco, CA",
      type: "Full-time",
      salary: "$30K",
      salaryPeriod: "Monthly",
      logoUrl: "/logos/airbnb.png",
      verified: true,
    },
    {
      title: "UX Engineer",
      company: "Discord",
      description: "Our enterprise client has an immediate opening for a User Experience Consultant...",
      location: "New York, NY",
      type: "Remote",
      salary: "$28K",
      salaryPeriod: "Monthly",
      logoUrl: "/logos/discord.png",
      verified: true,
    },
    {
      title: "Data Analyst",
      company: "Stripe",
      description: "Cleveland-Cliffs has an opportunity for a Research Data Analytics Intern...",
      location: "Middletown, OH",
      type: "Full-time",
      salary: "$18K",
      salaryPeriod: "Monthly",
      logoUrl: "/logos/stripe.png",
      verified: true,
    },
  ]

  return (
    <section className="bg-[#f8f9fa] py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div ref={heading.ref} className={`text-center mb-8 ${heading.className}`}>
          <h2 className="text-2xl font-bold text-gray-900">Featured job Circulars</h2>
        </div>

        <div ref={grid.ref} className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${grid.className}`}>
          {jobs.map((job, index) => (
            <FeaturedJobCard key={index} {...job} />
          ))}
        </div>

        <div ref={cta.ref} className={`flex justify-center mt-10 ${cta.className}`}>
          <Link
            href={jobsHref}
            className="px-8 py-3 bg-[#0f172a] text-white rounded-full font-medium hover:bg-[#1e293b] transition-colors"
          >
            Find More Jobs
          </Link>
        </div>
      </div>
    </section>
  )
}
