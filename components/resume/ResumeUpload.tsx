"use client"

import { useState, useRef } from "react"
import { Upload, Loader, FileText } from "lucide-react"

interface ResumeUploadProps {
  onUpload: (file: File) => void
  isUploading: boolean
}

export function ResumeUpload({ onUpload, isUploading }: ResumeUploadProps) {
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (file: File) => {
    if (!file.type.includes("pdf")) {
      return
    }
    onUpload(file)
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFileSelect(file)
  }

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`w-full max-w-md p-12 rounded-2xl border-2 border-dashed transition-colors cursor-pointer ${
          dragActive
            ? "bg-blue-50 border-blue-400"
            : "bg-white border-gray-300 hover:border-gray-400"
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleFileSelect(file)
          }}
          accept=".pdf"
          className="hidden"
          disabled={isUploading}
        />

        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
            {isUploading ? (
              <Loader className="w-8 h-8 animate-spin" />
            ) : (
              <Upload className="w-8 h-8" />
            )}
          </div>
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {isUploading ? "Parsing your resume..." : "Upload your resume"}
            </h3>
            <p className="text-gray-500 text-sm">
              {isUploading
                ? "We're extracting and structuring your resume data"
                : "Drag and drop a PDF or click to browse"}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
