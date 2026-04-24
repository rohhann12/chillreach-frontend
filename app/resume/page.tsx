"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { AppLayout } from "@/components/app/AppLayout"
import { ResumeUpload } from "@/components/resume/ResumeUpload"
import { ResumeChat } from "@/components/resume/ResumeChat"
import { ResumePreview } from "@/components/resume/ResumePreview"
import {
  parseResumeStructured,
  sendResumeChat,
  saveResume,
  loadResume,
  exportResumePdf,
} from "@/lib/api"
import { toast } from "sonner"
import { Download, Save, Check } from "lucide-react"
import type { ResumeData, ChatMessage } from "@/lib/types/resume"

export default function ResumePage() {
  const [resumeData, setResumeData] = useState<ResumeData | null>(null)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [isChatLoading, setIsChatLoading] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [fileName, setFileName] = useState<string>("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Load saved resume on mount
  useEffect(() => {
    async function load() {
      try {
        const result = await loadResume()
        if (result.success && result.resumeData) {
          setResumeData(result.resumeData)
          setFileName(result.fileName || "Saved resume")
          setIsSaved(true)
        }
      } catch {
        // No saved resume, that's fine
      }
    }
    load()
  }, [])

  // Auto-save when resume data changes (debounced)
  useEffect(() => {
    if (!resumeData) return

    setIsSaved(false)
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
    }

    saveTimeoutRef.current = setTimeout(async () => {
      try {
        await saveResume(resumeData, fileName)
        setIsSaved(true)
      } catch {
        // Silent fail for auto-save
      }
    }, 2000)

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }
    }
  }, [resumeData, fileName])

  const handleUpload = useCallback(async (file: File) => {
    setIsUploading(true)
    try {
      const result = await parseResumeStructured(file)
      if (result.success && result.resumeData) {
        setResumeData(result.resumeData)
        setFileName(file.name)
        setChatMessages([])
        toast.success("Resume parsed successfully")
      } else {
        toast.error(result.error || "Failed to parse resume")
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to parse resume")
    } finally {
      setIsUploading(false)
    }
  }, [])

  const handleReupload = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleReuploadFile = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) handleUpload(file)
    },
    [handleUpload]
  )

  const handleSendMessage = useCallback(
    async (message: string) => {
      if (!resumeData) return

      const userMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: message,
        timestamp: new Date(),
      }
      setChatMessages((prev) => [...prev, userMessage])
      setIsChatLoading(true)

      try {
        const history = chatMessages.map((m) => ({
          role: m.role,
          content: m.content,
        }))

        const result = await sendResumeChat(message, resumeData, history)
        setResumeData(result.resumeData)

        const assistantMessage: ChatMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: result.assistantMessage,
          timestamp: new Date(),
        }
        setChatMessages((prev) => [...prev, assistantMessage])
      } catch {
        toast.error("Failed to process your request. Please try again.")
        setChatMessages((prev) => prev.filter((m) => m.id !== userMessage.id))
      } finally {
        setIsChatLoading(false)
      }
    },
    [resumeData, chatMessages]
  )

  const handleExportPdf = useCallback(async () => {
    if (!resumeData) return
    setIsExporting(true)
    try {
      const blob = await exportResumePdf(resumeData)
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      const name = resumeData.personal_details?.full_name?.replace(/\s+/g, "_") || "resume"
      a.download = `${name}_resume.${blob.type === "application/pdf" ? "pdf" : "html"}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      toast.success("Resume exported")
    } catch {
      toast.error("Failed to export resume")
    } finally {
      setIsExporting(false)
    }
  }, [resumeData])

  return (
    <AppLayout>
      {/* Hidden file input for re-upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleReuploadFile}
        accept=".pdf"
        className="hidden"
      />

      <div className="flex gap-4 h-[calc(100vh-57px)]">
        {/* Left panel: Upload or Chat */}
        <div className="w-1/2 flex flex-col bg-white rounded-xl border border-gray-200 overflow-hidden">
          {!resumeData ? (
            <ResumeUpload onUpload={handleUpload} isUploading={isUploading} />
          ) : (
            <ResumeChat
              messages={chatMessages}
              onSend={handleSendMessage}
              isLoading={isChatLoading}
              fileName={fileName}
              onReupload={handleReupload}
            />
          )}
        </div>

        {/* Right panel: Resume Preview */}
        <div className="w-1/2 flex flex-col rounded-xl border border-gray-200 bg-gray-50 overflow-hidden">
          {/* Toolbar */}
          {resumeData && (
            <div className="flex-shrink-0 flex items-center justify-between px-4 py-2 bg-white border-b border-gray-200">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                {isSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-green-500" />
                    Saved
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    Saving...
                  </>
                )}
              </div>
              <button
                onClick={handleExportPdf}
                disabled={isExporting}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0f172a] text-white rounded-lg text-xs font-medium hover:bg-[#1e293b] transition-colors disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                {isExporting ? "Exporting..." : "Export PDF"}
              </button>
            </div>
          )}

          {/* Preview */}
          <div className="flex-1 overflow-y-auto">
            {resumeData ? (
              <ResumePreview data={resumeData} />
            ) : (
              <div className="flex items-center justify-center h-full text-center px-8">
                <div>
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-8 h-8 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    Resume preview
                  </h3>
                  <p className="text-sm text-gray-500">
                    Upload a PDF to see your resume here
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
