"use client"

import { useEffect } from "react"
import { X, MapPin, Building2, Clock, Banknote, ArrowUpRight, Bookmark, Sparkles, AlertTriangle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { JobData } from "@/lib/api"

interface JobDetailModalProps {
	job: JobData
	onClose: () => void
	onSave?: () => void
	onSelect?: () => void
	isSaved?: boolean
	isSelected?: boolean
}

export function JobDetailModal({
	job,
	onClose,
	onSave,
	onSelect,
	isSaved = false,
	isSelected = false
}: JobDetailModalProps) {
	useEffect(() => {
		const handleEscape = (e: KeyboardEvent) => {
			if (e.key === "Escape") {
				onClose()
			}
		}

		document.addEventListener("keydown", handleEscape)
		document.body.style.overflow = "hidden"

		return () => {
			document.removeEventListener("keydown", handleEscape)
			document.body.style.overflow = "unset"
		}
	}, [onClose])

	const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
		if (e.target === e.currentTarget) {
			onClose()
		}
	}

	const companyName = job.company || job.companyName || "Unknown company"
	const location = job.location || "Remote"
	const postedAt = job.postedAt || "Recently"
	const employmentType = job.employmentType || "Full-time"
	const salary = job.salaryRange || "Not specified"
	const isAccepting = job.isAcceptingApplications !== false

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
			onClick={handleBackdropClick}
		>
			<div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
				{/* Error Banner - Job Closed */}
				{!isAccepting && (
					<div className="bg-red-50 border-l-4 border-red-500 p-4 m-6 mb-0 rounded-lg">
						<div className="flex items-start gap-3">
							<AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
							<div className="flex-1">
								<h3 className="text-red-800 font-semibold text-sm">This job is no longer accepting applications</h3>
								{job.applicationDeadline && (
									<p className="text-red-700 text-xs mt-1">
										Application deadline was {new Date(job.applicationDeadline).toLocaleDateString()}
									</p>
								)}
							</div>
						</div>
					</div>
				)}

				<div className="flex items-start justify-between p-6 border-b border-gray-200">
					<div>
						<h2 className="text-2xl font-bold text-gray-900 mb-2">{job.title}</h2>
						<div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
							<span className="inline-flex items-center gap-1.5">
								<Building2 className="w-4 h-4" />
								<span>{companyName}</span>
							</span>
							<span className="text-gray-300">•</span>
							<span className="inline-flex items-center gap-1.5">
								<MapPin className="w-4 h-4" />
								<span>{location}</span>
							</span>
						</div>
					</div>
					<button
						onClick={onClose}
						className="text-gray-400 hover:text-gray-600 transition-colors"
						aria-label="Close job details"
					>
						<X className="w-5 h-5" />
					</button>
				</div>

				<div className="p-6 space-y-6">
					<div className="flex flex-wrap gap-4 text-sm text-gray-700">
						<div className="inline-flex items-center gap-1.5">
							<Clock className="w-4 h-4 text-gray-400" />
							<span>{postedAt}</span>
						</div>
						<div className="inline-flex items-center gap-1.5">
							<Badge variant="secondary" className="bg-gray-100 text-gray-700 border-0">
								{employmentType}
							</Badge>
						</div>
						<div className="inline-flex items-center gap-1.5">
							<Banknote className="w-4 h-4 text-gray-400" />
							<span>{salary}</span>
						</div>
					</div>

					{job.description && (
						<div>
							<h3 className="text-sm font-semibold text-gray-900 mb-2">Job Description</h3>
							<p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
								{job.description}
							</p>
						</div>
					)}

					<div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
						<div className="flex gap-2">
							{onSave && (
								<button
									onClick={onSave}
									disabled={!isAccepting}
									className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
										!isAccepting
											? "bg-gray-100 text-gray-400 cursor-not-allowed opacity-60"
											: isSaved
											? "bg-[#0f172a]/20 text-gray-900 hover:bg-[#0f172a]/30"
											: "bg-gray-100 text-gray-900 hover:bg-gray-200"
									}`}
									title={!isAccepting ? "Job no longer accepting applications" : isSaved ? "Remove from saved" : "Save job"}
								>
									<Bookmark className={`w-4 h-4 ${isSaved && isAccepting ? "fill-[#0f172a]" : ""}`} />
									{isSaved ? "Saved" : "Save"}
								</button>
							)}
							{onSelect && (
								<button
									onClick={onSelect}
									disabled={!isAccepting}
									className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
										!isAccepting
											? "bg-gray-100 text-gray-400 cursor-not-allowed opacity-60"
											: isSelected
											? "bg-[#0f172a] text-white hover:bg-[#1e293b]"
											: "bg-gray-900 text-white hover:bg-gray-800"
									}`}
									title={!isAccepting ? "Job no longer accepting applications" : isSelected ? "Deselect job" : "Select job to apply"}
								>
									<Sparkles className="w-4 h-4" />
									{!isAccepting ? "Not Accepting Applications" : isSelected ? "Selected" : "Select"}
								</button>
							)}
						</div>
						{job.jobUrl && (
							<a
								href={job.jobUrl}
								target="_blank"
								rel="noreferrer"
								className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-blue-600 transition-colors"
							>
								View job posting
								<ArrowUpRight className="w-4 h-4" />
							</a>
						)}
					</div>
				</div>
			</div>
		</div>
	)
}
