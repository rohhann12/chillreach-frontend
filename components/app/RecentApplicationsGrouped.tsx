"use client"

import { useState, useEffect, useMemo } from "react"
import { getApplications, ApplicationData, getTodaysJobs, applyToJob, JobData } from "@/lib/api"
import { ChevronDown, ChevronRight, CheckCircle2, XCircle, Clock, Briefcase } from "lucide-react"
import { toast } from "sonner"

function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const yesterdayOnly = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate())

  if (dateOnly.getTime() === todayOnly.getTime()) {
    return "Today"
  } else if (dateOnly.getTime() === yesterdayOnly.getTime()) {
    return "Yesterday"
  } else {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: date.getFullYear() !== today.getFullYear() ? "numeric" : undefined
    })
  }
}

function getStatusColor(status: string) {
  switch (status) {
    case "completed":
      return "text-green-600"
    case "failed":
      return "text-red-600"
    case "in_progress":
      return "text-blue-600"
    default:
      return "text-gray-600"
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case "completed":
      return <CheckCircle2 className="w-3 h-3" />
    case "failed":
      return <XCircle className="w-3 h-3" />
    case "in_progress":
      return <Clock className="w-3 h-3" />
    default:
      return null
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case "completed":
      return "Completed"
    case "failed":
      return "Failed"
    case "in_progress":
      return "Pending"
    default:
      return status
  }
}

export function RecentApplicationsGrouped() {
  const [applications, setApplications] = useState<ApplicationData[]>([])
  const [todaysJobs, setTodaysJobs] = useState<JobData[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedDates, setExpandedDates] = useState<Set<string>>(new Set())
  const [applyingJobIds, setApplyingJobIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch applications
        const response = await getApplications(1, 20)
        const sorted = response.applications.sort((a, b) =>
          new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        )
        setApplications(sorted)

        // Fetch today's jobs
        try {
          const jobsResponse = await getTodaysJobs(5)
          setTodaysJobs(jobsResponse.jobs)
        } catch (error) {
          console.error("Failed to fetch today's jobs:", error)
        }

        // Expand first date group by default
        if (sorted.length > 0) {
          const firstDate = formatDate(sorted[0].createdAt || new Date().toISOString())
          setExpandedDates(new Set([firstDate]))
        }
      } catch (error) {
        console.error("Failed to fetch applications:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const groupedApplications = useMemo(() => {
    const groups = new Map<string, ApplicationData[]>()
    applications.forEach(app => {
      const date = formatDate(app.createdAt || new Date().toISOString())
      if (!groups.has(date)) {
        groups.set(date, [])
      }
      groups.get(date)!.push(app)
    })

    const dateOrder = ["Today", "Yesterday"]
    const orderedGroups = []

    for (const date of dateOrder) {
      if (groups.has(date)) {
        orderedGroups.push({ date, apps: groups.get(date)! })
        groups.delete(date)
      }
    }

    const remainingDates = Array.from(groups.keys()).sort((a, b) => {
      const dateA = new Date(a)
      const dateB = new Date(b)
      return dateB.getTime() - dateA.getTime()
    })

    remainingDates.forEach(date => {
      orderedGroups.push({ date, apps: groups.get(date)! })
    })

    return orderedGroups
  }, [applications])

  const toggleDateExpanded = (date: string) => {
    const newSet = new Set(expandedDates)
    if (newSet.has(date)) {
      newSet.delete(date)
    } else {
      newSet.add(date)
    }
    setExpandedDates(newSet)
  }

  const handleApplyToJob = async (jobId: string) => {
    setApplyingJobIds(prev => new Set(prev).add(jobId))
    try {
      const result = await applyToJob(jobId)
      toast.success("Application started!", {
        description: "The job application is now in progress"
      })
      // Remove the job from the list after applying
      setTodaysJobs(prev => prev.filter(job => job.id !== jobId))
    } catch (error) {
      console.error("Failed to apply to job:", error)
      toast.error("Failed to apply", {
        description: error instanceof Error ? error.message : "Please try again"
      })
    } finally {
      setApplyingJobIds(prev => {
        const newSet = new Set(prev)
        newSet.delete(jobId)
        return newSet
      })
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-6 border border-gray-100">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Applications</h3>

      <div className="space-y-6 max-h-96 overflow-y-auto">
        {/* New Jobs Today Section */}
        {todaysJobs.length > 0 && (
          <div className="pb-4 border-b border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <Briefcase className="w-4 h-4 text-[#0f172a]" />
              <span className="text-sm font-semibold text-gray-900">New Jobs Today</span>
              <span className="text-xs text-gray-500">({todaysJobs.length})</span>
            </div>
            <div className="space-y-2">
              {todaysJobs.map((job) => (
                <div key={job.id} className="text-sm border border-gray-100 rounded-lg p-3 hover:border-[#0f172a] transition-colors">
                  <p className="font-medium text-gray-900 truncate mb-1" title={job.title}>
                    {job.title}
                  </p>
                  <p className="text-xs text-gray-500 truncate mb-2" title={job.company || job.companyName}>
                    {job.company || job.companyName || "Unknown Company"} • {job.location || "Remote"}
                  </p>
                  <button
                    onClick={() => handleApplyToJob(job.id)}
                    disabled={applyingJobIds.has(job.id)}
                    className="w-full px-3 py-1.5 bg-[#0f172a] hover:bg-[#1e293b] disabled:bg-gray-200 disabled:text-gray-400 text-gray-900 rounded-md text-xs font-medium transition-colors"
                  >
                    {applyingJobIds.has(job.id) ? "Applying..." : "Apply Now"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
        {/* Applications Section */}
        {applications.length > 0 ? (
          <div>
            {groupedApplications.map(({ date, apps }) => (
              <div key={date}>
                <button
                  onClick={() => toggleDateExpanded(date)}
                  className="w-full flex items-center gap-2 px-3 py-2 hover:bg-gray-50 rounded-lg transition-colors text-sm font-medium text-gray-900"
                >
                  {expandedDates.has(date) ? (
                    <ChevronDown className="w-4 h-4 text-gray-600" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-600" />
                  )}
                  <span>{date}</span>
                  <span className="ml-auto text-xs text-gray-500">
                    {apps.length}
                  </span>
                </button>

                {expandedDates.has(date) && (
                  <div className="space-y-2 ml-4 mt-2">
                    {apps.map((app) => (
                      <div key={app.id} className="text-sm border-l-2 border-gray-100 pl-3 py-1">
                        <p className="font-medium text-gray-900 truncate" title={app.title}>
                          {app.title}
                        </p>
                        <p className="text-xs text-gray-500 truncate" title={app.company}>
                          {app.company}
                        </p>
                        <div className={`flex items-center gap-1 mt-1 text-xs font-medium ${getStatusColor(app.status)}`}>
                          {getStatusIcon(app.status)}
                          <span>{getStatusLabel(app.status)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : todaysJobs.length === 0 && (
          <p className="text-sm text-gray-500 text-center py-4">No applications yet. Start applying to jobs!</p>
        )}
      </div>
    </div>
  )
}
