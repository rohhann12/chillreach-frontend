"use client"

import { AppLayout } from "@/components/app/AppLayout"
import { StatsCard } from "@/components/app/StatsCard"
import { ApplicationCard } from "@/components/app/ApplicationCard"
import { JobRecommendationCard } from "@/components/app/JobRecommendationCard"
import { ProfileCompletion } from "@/components/app/ProfileCompletion"
import { EngagementStats } from "@/components/app/EngagementStats"
import { GoogleOAuthConnect } from "@/components/app/GoogleOAuthConnect"
import { RecentApplicationsGrouped } from "@/components/app/RecentApplicationsGrouped"
import { ErrorModal } from "@/components/app/ErrorModal"
import { FileText, Clock, Mail, Play } from "lucide-react"
import { useState, useEffect } from "react"
import { getDashboardData, DashboardStats, ProfileCompletionResponse, RecentApplication, getApplications, ApplicationData, getGoogleOAuthStatus, GoogleOAuthStatus } from "@/lib/api"
import Link from "next/link"

type FilterType = "all" | "applied" | "pending" | "failed"

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    formsFilled: 0,
    inProgress: 0,
    coldEmailsSent: 0,
    offersReceived: 0
  })
  const [profileCompletion, setProfileCompletion] = useState<ProfileCompletionResponse>({
    percentage: 0,
    missingFields: [],
    suggestion: ""
  })
  const [oauthStatus, setOauthStatus] = useState<GoogleOAuthStatus | null>(null)
  const [recentApplications, setRecentApplications] = useState<RecentApplication[]>([])
  const [allApplications, setAllApplications] = useState<ApplicationData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState<FilterType>("all")
  const [selectedError, setSelectedError] = useState<{ title: string; company: string; error: string } | null>(null)

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const data = await getDashboardData()
        setStats(data.stats)
        if (data.profileCompletion) setProfileCompletion(data.profileCompletion)
        setRecentApplications(data.recentApplications)

        // Fetch all applications for filtering
        const applicationsData = await getApplications(1, 50)
        setAllApplications(applicationsData.applications)

        // Fetch OAuth status
        try {
          const oauthStatusData = await getGoogleOAuthStatus()
          setOauthStatus(oauthStatusData)
        } catch (error) {
          console.error("Failed to fetch OAuth status:", error)
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchDashboardData()
  }, [])

  // Helper to format time ago from created_at
  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInMs = now.getTime() - date.getTime()
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24))
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60))

    if (diffInDays > 0) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`
    if (diffInHours > 0) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`
    return "Just now"
  }

  // Get filtered applications based on active filter
  const getFilteredApplications = () => {
    if (activeFilter === "all") {
      return allApplications
    } else if (activeFilter === "applied") {
      return allApplications.filter(app => app.status === "completed" && app.result === "success")
    } else if (activeFilter === "pending") {
      return allApplications.filter(app => app.status === "pending" || app.status === "in_progress")
    } else if (activeFilter === "failed") {
      return allApplications.filter(app => app.status === "failed" || app.result === "failure")
    }
    return []
  }

  const filteredApplications = getFilteredApplications()

  const jobRecommendations = [
    {
      title: "Lead UI/UX Designer",
      company: "Airbnb",
      location: "London",
      type: "Fulltime",
      experience: "4-5 Years",
      salary: "50K - 60K",
      timeAgo: "2 hours ago",
      logoColor: "bg-gradient-to-br from-pink-500 to-red-400",
      logo: "A",
      suitYouBest: true
    },
    {
      title: "UX Designer",
      company: "Google",
      location: "New York",
      type: "Fulltime",
      experience: "4-5 Years",
      salary: "50K - 60K",
      timeAgo: "1 day ago",
      logoColor: "bg-gradient-to-br from-blue-500 to-green-500",
      logo: "G",
      suitYouBest: true
    }
  ]

  const isProfileComplete = (profileCompletion?.percentage ?? 0) >= 100
  const isOAuthConnected = oauthStatus?.connected ?? false
  const isBothComplete = isProfileComplete && isOAuthConnected

  const rightSidebar = !isLoading ? (
    <div className="space-y-6">
      <GoogleOAuthConnect />
      {profileCompletion.percentage < 100 && (
        <ProfileCompletion
          percentage={profileCompletion.percentage}
          suggestion={profileCompletion.suggestion}
          missingFields={profileCompletion.missingFields}
        />
      )}
      {isBothComplete && (
        <RecentApplicationsGrouped />
      )}
    </div>
  ) : null

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-gray-200 border-t-[#0f172a] rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-500">Loading dashboard...</p>
          </div>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout rightSidebar={rightSidebar}>
      <div className="max-w-5xl">
        {/* Page Title */}
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Overview</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <StatsCard label="Forms Filled" value={stats.formsFilled} icon={FileText} />
          <StatsCard label="In Progress" value={stats.inProgress} icon={Clock} />
          <StatsCard label="Cold Emails Sent" value={stats.coldEmailsSent} icon={Mail} />
        </div>

        {/* Job Recommendations Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Job Recommendation</h2>
            <Link href="/recommended-jobs" className="text-sm text-gray-500 hover:text-gray-900">
              See All
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobRecommendations.map((job, index) => (
              <JobRecommendationCard key={index} {...job} />
            ))}
          </div>
        </div>

        {/* Recent Applications Section with Filters */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Applications</h2>
            <Link href="/applications" className="text-sm text-gray-500 hover:text-gray-900">
              See All
            </Link>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {[
              { key: "all", label: "All" },
              { key: "applied", label: "Applied" },
              { key: "pending", label: "Pending" },
              { key: "failed", label: "Failed" }
            ].map((filter) => (
              <button
                key={filter.key}
                onClick={() => setActiveFilter(filter.key as FilterType)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  activeFilter === filter.key
                    ? "bg-[#0f172a] text-white"
                    : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="bg-white rounded-2xl border border-gray-100 animate-pulse">
              <div className="p-4 space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
                <div className="h-4 bg-gray-200 rounded w-2/3" />
              </div>
            </div>
          ) : filteredApplications.length > 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-600 uppercase">
                <div className="col-span-4">Job Title</div>
                <div className="col-span-3">Company</div>
                <div className="col-span-2">Location</div>
                <div className="col-span-2">Type</div>
                <div className="col-span-1">Posted</div>
              </div>

              {/* Table Rows */}
              <div className="divide-y divide-gray-100">
                {filteredApplications.slice(0, 6).map((app) => {
                  const getStatusBadge = () => {
                    if (app.status === "completed" && app.result === "success") {
                      return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-50 text-green-600">Applied</span>
                    } else if (app.status === "pending" || app.status === "in_progress") {
                      return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-50 text-yellow-600">Pending</span>
                    } else if (app.status === "failed" || app.result === "failure") {
                      return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-50 text-red-600">Failed</span>
                    }
                    return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-50 text-gray-600">Applied</span>
                  }

                  return (
                    <div
                      key={app.id}
                      className="grid grid-cols-12 gap-4 px-4 py-3 hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => {
                        if (app.error) {
                          setSelectedError({
                            title: app.title,
                            company: app.company,
                            error: app.error
                          })
                        }
                      }}
                    >
                      <div className="col-span-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-semibold text-sm">
                            {app.company?.charAt(0).toUpperCase() || "J"}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-gray-900 text-sm truncate" title={app.title}>
                            {app.title}
                          </p>
                          {getStatusBadge()}
                        </div>
                      </div>
                      <div className="col-span-3 flex items-center">
                        <span className="text-sm text-gray-600 truncate" title={app.company}>
                          {app.company}
                        </span>
                      </div>
                      <div className="col-span-2 flex items-center">
                        <span className="text-sm text-gray-600 truncate">
                          {app.location || "Remote"}
                        </span>
                      </div>
                      <div className="col-span-2 flex items-center">
                        <span className="text-sm text-gray-600">Full-time</span>
                      </div>
                      <div className="col-span-1 flex items-center">
                        <span className="text-xs text-gray-500">
                          {formatTimeAgo(app.createdAt || app.appliedAt || new Date().toISOString()).replace(' ago', '')}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 border border-gray-100 text-center">
              {activeFilter === "pending" ? (
                <div>
                  <Play className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-900 font-medium mb-2">No pending applications</p>
                  <p className="text-gray-500 text-sm">Start the agent and apply to new jobs!</p>
                </div>
              ) : (
                <p className="text-gray-500">
                  No {activeFilter === "all" ? "" : activeFilter} applications yet.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Error Modal */}
        <ErrorModal
          isOpen={selectedError !== null}
          onClose={() => setSelectedError(null)}
          title={selectedError?.title || ""}
          company={selectedError?.company || ""}
          error={selectedError?.error || ""}
        />
      </div>
    </AppLayout>
  )
}
