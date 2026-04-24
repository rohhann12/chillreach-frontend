"use client"

import { MapPin, Clock } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn"

interface JobCardProps {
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

function JobCard({ title, company, description, location, type, salary, salaryPeriod, logoUrl, verified }: JobCardProps) {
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

export function TrendingJobs() {
  const heading = useScrollFadeIn()
  const grid = useScrollFadeIn()

  const jobs: JobCardProps[] = [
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
  ]

  return (
    <section className="bg-[#f8f9fa] py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div ref={heading.ref} className={`flex items-center justify-between mb-8 ${heading.className}`}>
          <h2 className="text-2xl font-bold text-gray-900">Trending Jobs</h2>
          <Link href="/jobs" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
            See All Jobs
          </Link>
        </div>

        <div ref={grid.ref} className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${grid.className}`}>
          {jobs.map((job, index) => (
            <JobCard key={index} {...job} />
          ))}
        </div>
      </div>
    </section>
  )
}
