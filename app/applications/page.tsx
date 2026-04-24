"use client"

import { AppLayout } from "@/components/app/AppLayout"
import {
  AIDetailsModal,
  CompletedApplicationData,
  ApplicationStatus
} from "@/components/app/CompletedApplicationCard"
import { Search, CheckCircle2, XCircle, Clock, X, MapPin, ChevronDown, ChevronRight } from "lucide-react"
import { useState, useEffect, useMemo } from "react"
import { updateApplicationStatus, getApplications, ApplicationData } from "@/lib/api"
import { toast } from "sonner"

// Convert API response to CompletedApplicationData format
function mapApplicationData(app: ApplicationData): CompletedApplicationData {
  return {
    id: app.id,
    title: app.title,
    company: app.company,
    location: app.location,
    status: app.status,
    result: app.result,
    appliedAt: app.appliedAt,
    createdAt: app.createdAt,
  }
}

function getStatusColor(status: ApplicationStatus) {
  switch (status) {
    case "completed":
      return "bg-green-50 text-green-600 border border-green-100"
    case "failed":
      return "bg-red-50 text-red-600 border border-red-100"
    case "in_progress":
    case "pending":
      return "bg-blue-50 text-blue-600 border border-blue-100"
    default:
      return "bg-gray-50 text-gray-600 border border-gray-100"
  }
}

function getStatusIcon(status: ApplicationStatus) {
  switch (status) {
    case "completed":
      return <CheckCircle2 className="w-4 h-4" />
    case "failed":
      return <XCircle className="w-4 h-4" />
    case "in_progress":
    case "pending":
      return <Clock className="w-4 h-4" />
    default:
      return <Clock className="w-4 h-4" />
  }
}

function getStatusLabel(status: ApplicationStatus) {
  switch (status) {
    case "completed":
      return "Completed"
    case "failed":
      return "Failed"
    case "in_progress":
    case "pending":
      return "Pending"
    default:
      return "Pending"
  }
}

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

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<CompletedApplicationData[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedApplication, setSelectedApplication] = useState<CompletedApplicationData | null>(null)
  const [expandedDates, setExpandedDates] = useState<Set<string>>(new Set())
  const [statusDropdownOpen, setStatusDropdownOpen] = useState<string | null>(null)

  const handleStatusChange = async (applicationId: string, newStatus: ApplicationStatus) => {
    try {
      await updateApplicationStatus(applicationId, newStatus)
      setApplications(prev =>
        prev.map(app =>
          app.id === applicationId ? { ...app, status: newStatus } : app
        )
      )
      toast.success("Status updated", { description: `Application marked as ${newStatus.replace("_", " ")}` })
    } catch (error) {
      console.error("Failed to update status:", error)
      toast.error("Failed to update status", { description: "Please try again" })
    }
  }

  useEffect(() => {
    const fetchApplications = async () => {
      setLoading(true)
      try {
        const response = await getApplications(1, 100)
        const mappedApps = response.applications.map(mapApplicationData)
        setApplications(mappedApps.sort((a, b) =>
          new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        ))
      } catch (error) {
        console.error("Failed to fetch applications:", error)
        setApplications([])
      } finally {
        setLoading(false)
      }
    }

    fetchApplications()
  }, [])

  useEffect(() => {
    const handleClickOutside = () => {
      if (statusDropdownOpen) {
        setStatusDropdownOpen(null)
      }
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [statusDropdownOpen])

  const filteredApplications = useMemo(() => {
    return applications.filter(app => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        return (
          app.title.toLowerCase().includes(query) ||
          app.company.toLowerCase().includes(query)
        )
      }
      return true
    })
  }, [applications, searchQuery])

  // Group applications by date
  const groupedApplications = useMemo(() => {
    const groups = new Map<string, CompletedApplicationData[]>()
    filteredApplications.forEach(app => {
      const date = formatDate(app.createdAt || new Date().toISOString())
      if (!groups.has(date)) {
        groups.set(date, [])
      }
      groups.get(date)!.push(app)
    })

    // Return as ordered array for consistent rendering
    const dateOrder = ["Today", "Yesterday"]
    const orderedGroups = []

    // Add Today and Yesterday first if they exist
    for (const date of dateOrder) {
      if (groups.has(date)) {
        orderedGroups.push({ date, apps: groups.get(date)! })
        groups.delete(date)
      }
    }

    // Add remaining dates in chronological order
    const remainingDates = Array.from(groups.keys()).sort((a, b) => {
      const dateA = new Date(a)
      const dateB = new Date(b)
      return dateB.getTime() - dateA.getTime()
    })

    remainingDates.forEach(date => {
      orderedGroups.push({ date, apps: groups.get(date)! })
    })

    return orderedGroups
  }, [filteredApplications])

  const toggleDateExpanded = (date: string) => {
    const newSet = new Set(expandedDates)
    if (newSet.has(date)) {
      newSet.delete(date)
    } else {
      newSet.add(date)
    }
    setExpandedDates(newSet)
  }

  const stats = {
    total: applications.length,
    completed: applications.filter(a => a.status === "completed").length,
    inProgress: applications.filter(a => a.status === "in_progress").length,
    failed: applications.filter(a => a.status === "failed").length
  }

  return (
    <AppLayout>
      <div className="w-full h-screen flex flex-col">
        {/* Page Header */}
        <div className="flex items-center justify-between px-6 py-4 flex-shrink-0">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Applications</h1>
            <p className="text-gray-500 mt-1">{filteredApplications.length} application{filteredApplications.length !== 1 ? "s" : ""} applied</p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white p-3 border-b border-gray-100 px-6 flex-shrink-0">
          <div className="flex items-center gap-3 px-4 py-2 bg-gray-50 rounded-lg">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by job title or company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent outline-none text-gray-700 placeholder-gray-400"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="p-1 hover:bg-gray-200 rounded-full">
                <X className="w-4 h-4 text-gray-400" />
              </button>
            )}
          </div>
        </div>

        {/* Applications Table */}
        {loading ? (
          <div className="text-center py-12 bg-white flex-1">
            <div className="animate-spin w-8 h-8 border-4 border-[#0f172a] border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-500">Loading applications...</p>
          </div>
        ) : filteredApplications.length > 0 ? (
          <>
            <div className="bg-white flex-1 overflow-hidden flex flex-col">
              {/* Grouped Application Rows by Date */}
              <div className="overflow-x-auto flex-1">
                <div className="divide-y divide-gray-100 min-w-max">
                  {groupedApplications.map(({ date, apps }) => (
                    <div key={date}>
                      {/* Date Header with Toggle */}
                      <button
                        onClick={() => toggleDateExpanded(date)}
                        className="w-full px-6 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors text-left font-semibold text-gray-900 sticky top-0 bg-white border-b border-gray-100"
                      >
                        {expandedDates.has(date) ? (
                          <ChevronDown className="w-4 h-4 text-gray-600 flex-shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-gray-600 flex-shrink-0" />
                        )}
                        <span>{date}</span>
                        <span className="ml-auto text-xs font-normal text-gray-500">
                          {apps.length} application{apps.length !== 1 ? "s" : ""}
                        </span>
                      </button>

                      {/* Applications under date (collapsible) */}
                      {expandedDates.has(date) && (
                        <>
                          {apps.map((app) => (
                            <div
                              key={app.id}
                              className="px-6 py-3 flex items-center gap-4 hover:bg-gray-50 transition-colors border-t border-gray-50"
                            >
                              <div className="w-8 flex-shrink-0"></div>
                              <div className="w-64 flex-shrink-0">
                                <span
                                  className="font-semibold text-gray-900 text-left truncate block text-sm w-full"
                                  title={app.title}
                                >
                                  {app.title}
                                </span>
                              </div>

                              <div className="w-40 flex-shrink-0">
                                <span className="text-gray-900 text-sm truncate block">{app.company || "Unknown"}</span>
                              </div>

                              <div className="w-32 flex-shrink-0">
                                <div className="flex items-center gap-1 text-gray-600 text-sm">
                                  <MapPin className="w-3 h-3 flex-shrink-0" />
                                  <span className="truncate">{app.location || "Remote"}</span>
                                </div>
                              </div>

                              <div className="w-24 flex-shrink-0 relative">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setStatusDropdownOpen(statusDropdownOpen === app.id ? null : app.id)
                                  }}
                                  className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium w-fit ${getStatusColor(app.status)} hover:opacity-80 transition-opacity`}
                                >
                                  {getStatusIcon(app.status)}
                                  <span>{getStatusLabel(app.status)}</span>
                                  <ChevronDown className="w-3 h-3" />
                                </button>

                                {statusDropdownOpen === app.id && (
                                  <div className="absolute left-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-20 min-w-[130px]">
                                    {[
                                      { value: "pending", label: "Pending" },
                                      { value: "in_progress", label: "In Progress" },
                                      { value: "completed", label: "Completed" },
                                      { value: "failed", label: "Failed" },
                                    ].map((option) => (
                                      <button
                                        key={option.value}
                                        onClick={async () => {
                                          await handleStatusChange(app.id, option.value as ApplicationStatus)
                                          setStatusDropdownOpen(null)
                                        }}
                                        className={`flex items-center w-full px-3 py-2 text-xs transition-colors ${
                                          app.status === option.value
                                            ? "bg-gray-50 font-medium text-gray-900"
                                            : "text-gray-700 hover:bg-gray-50"
                                        }`}
                                      >
                                        <span className={`w-2 h-2 rounded-full mr-2 ${
                                          option.value === "completed" ? "bg-green-500" :
                                          option.value === "in_progress" || option.value === "pending" ? "bg-blue-500" :
                                          option.value === "failed" ? "bg-red-500" : "bg-gray-400"
                                        }`} />
                                        {option.label}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-12 bg-white flex-1 flex flex-col items-center justify-center">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">No applications found</h3>
            <p className="text-gray-500 mt-2">
              {searchQuery
                ? "Try adjusting your search query."
                : "Start applying to jobs to see them here."}
            </p>
          </div>
        )}
      </div>

      {/* AI Details Modal */}
      {selectedApplication && (
        <AIDetailsModal
          application={selectedApplication}
          isOpen={!!selectedApplication}
          onClose={() => setSelectedApplication(null)}
        />
      )}
    </AppLayout>
  )
}
