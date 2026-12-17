"use client"

import type React from "react"

import { useState, useRef } from "react"
import { motion } from "framer-motion"
import { Upload, FileText, Loader2, ExternalLink } from "lucide-react"
import NotificationModal from "./notification-modal"

export default function ResumeUpload() {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [notification, setNotification] = useState<{
    type: "success" | "error" | null
    message: string
    isOpen: boolean
  }>({ type: null, message: "", isOpen: false })
  const fileInputRef = useRef<HTMLInputElement>(null)

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message, isOpen: true })
  }

  const closeNotification = () => {
    setNotification({ type: null, message: "", isOpen: false })
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  const handleFileSelect = (file: File) => {
    if (file.type !== "application/pdf") {
      showNotification("error", "Only PDF files are allowed")
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      showNotification("error", "File size must be less than 5MB")
      return
    }

    setSelectedFile(file)
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append("resume", selectedFile)

      const response = await fetch("/api/upload-resume", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (response.ok) {
        showNotification("success", data.message || "Resume uploaded successfully! Previous resume has been replaced.")
        setSelectedFile(null)
        if (fileInputRef.current) {
          fileInputRef.current.value = ""
        }
      } else {
        showNotification("error", data.error || "Upload failed. Please try again.")
      }
    } catch (error) {
      showNotification("error", "Upload error: " + (error instanceof Error ? error.message : "Unknown error"))
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <>
      <div className="w-full mx-auto px-2 sm:px-4 lg:px-6">
        <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-3 sm:p-4 lg:p-6 border border-gray-800">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 space-y-4 sm:space-y-0">
            <h2 className="text-xl sm:text-2xl font-bold text-white">Update Resume</h2>
            <motion.a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center space-x-2 bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded-2xl text-sm text-gray-300 hover:text-white transition-all duration-200"
            >
              <ExternalLink size={14} />
              <span>View Live</span>
            </motion.a>
          </div>

          {/* Drag and Drop Area - Full width */}
          <div
            className={`w-full border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center transition-all duration-300 ${
              isDragging
                ? "border-purple-500 bg-purple-500/10"
                : "border-gray-600 hover:border-purple-500 hover:bg-purple-500/5"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="flex flex-col items-center space-y-4">
              <div className="p-3 sm:p-4 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600">
                <Upload size={24} className="text-white sm:w-8 sm:h-8" />
              </div>
              <div>
                <p className="text-base sm:text-lg font-medium text-white mb-2">Drop your resume here</p>
                <p className="text-sm sm:text-base text-gray-400 mb-4">or click to browse files</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  onChange={handleFileInputChange}
                  className="hidden"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-gray-800 hover:bg-gray-700 px-4 sm:px-6 py-2 rounded-2xl text-white transition-colors duration-200 text-sm sm:text-base"
                >
                  Browse Files
                </motion.button>
              </div>
            </div>
          </div>

          {/* Selected File Info - Full width */}
          {selectedFile && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full mt-6 p-4 bg-gray-800/50 rounded-2xl border border-gray-700"
            >
              <div className="flex items-center space-x-3">
                <FileText size={20} className="text-purple-400 flex-shrink-0 sm:w-6 sm:h-6" />
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm sm:text-base truncate">{selectedFile.name}</p>
                  <p className="text-gray-400 text-xs sm:text-sm">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Upload Button - Full width */}
          {selectedFile && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: isUploading ? 1 : 1.05 }}
              whileTap={{ scale: isUploading ? 1 : 0.95 }}
              onClick={handleUpload}
              disabled={isUploading}
              className={`w-full mt-6 flex items-center justify-center space-x-2 px-6 py-3 sm:py-4 rounded-2xl font-medium text-white transition-all duration-200 text-sm sm:text-base ${
                isUploading
                  ? "bg-gray-600 cursor-not-allowed"
                  : "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              }`}
            >
              {isUploading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload size={20} />
                  <span>Upload Resume</span>
                </>
              )}
            </motion.button>
          )}

          <div className="mt-6 text-center text-gray-400 text-xs sm:text-sm space-y-1">
            <p>• Only PDF files are allowed</p>
            <p>• Maximum file size: 5MB</p>
            <p>• This will replace your current resume completely</p>
            <p>• Old resume files are automatically deleted from storage</p>
          </div>
        </div>
      </div>

      {/* Notification Modal */}
      <NotificationModal
        isOpen={notification.isOpen}
        type={notification.type}
        message={notification.message}
        onClose={closeNotification}
      />
    </>
  )
}
