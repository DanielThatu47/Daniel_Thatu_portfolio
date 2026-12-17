"use client"

import { useState, useEffect } from "react"
import { Download, Eye, MessageCircle, MapPin, Building2 } from "lucide-react"
import ResumeModal from "./resume-modal"

export default function HeroSimple() {
  const [resumeUrl, setResumeUrl] = useState("/resume/Daniel_Thatu_Resume.pdf")
  const [isDownloading, setIsDownloading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    // Fetch current resume URL from API
    const fetchCurrentResume = async () => {
      try {
        const response = await fetch("/api/upload-resume")
        if (response.ok) {
          const data = await response.json()
          if (data.data?.file_url) {
            setResumeUrl(data.data.file_url)
          }
        }
      } catch (error) {
        console.error("Failed to fetch current resume:", error)
        // Keep default resume URL
      }
    }

    fetchCurrentResume()
  }, [])

  const handleDownloadResume = async () => {
    setIsDownloading(true)
    try {
      // Fetch the latest resume URL first
      const response = await fetch("/api/upload-resume")
      let downloadUrl = resumeUrl
      let filename = "Daniel_Thatu_Resume.pdf" // Default filename

      if (response.ok) {
        const data = await response.json()
        if (data.data?.file_url) {
          downloadUrl = data.data.file_url
          // Use original filename if available, otherwise use stored filename
          filename = data.data.original_name || data.data.filename || filename
        }
      }

      // For Supabase storage URLs, we need to fetch the file as blob first
      if (downloadUrl.includes("supabase")) {
        const fileResponse = await fetch(downloadUrl)
        if (fileResponse.ok) {
          const blob = await fileResponse.blob()
          const url = window.URL.createObjectURL(blob)

          const link = document.createElement("a")
          link.href = url
          link.download = filename // Use the original filename for download
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)

          // Clean up the blob URL
          window.URL.revokeObjectURL(url)
        } else {
          throw new Error("Failed to fetch file")
        }
      } else {
        // For regular URLs, use direct download
        const link = document.createElement("a")
        link.href = downloadUrl
        link.download = filename
        link.target = "_blank"
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }
    } catch (error) {
      console.error("Failed to download resume:", error)
      // Fallback: open in new tab
      window.open(resumeUrl, "_blank")
    } finally {
      setIsDownloading(false)
    }
  }

  const handleViewResume = () => {
    setIsModalOpen(true)
  }

  return (
    <>
      <section
        id="home"
        className="min-h-screen flex items-center justify-center relative overflow-hidden pt-20 md:pt-0 bg-black"
      >
        {/* Simple background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/20 to-pink-900/20"></div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center min-h-[calc(100vh-5rem)] lg:min-h-screen">
            {/* Left side - Text content */}
            <div className="text-center lg:text-left order-2 lg:order-1">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold mb-4 lg:mb-6 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent leading-tight">
                Daniel Thatu
              </h1>

              <p className="text-lg sm:text-xl md:text-2xl text-gray-300 mb-3 lg:mb-4">
                Full Stack Developer & AI Enthusiast
              </p>

              <p className="text-base sm:text-lg text-gray-400 mb-6 lg:mb-8 max-w-lg mx-auto lg:mx-0">
                B.E in Information Technology Graduate | Building innovative solutions with React, Python, and AI
              </p>

              {/* Professional Action Buttons */}
              <div className="flex flex-col gap-4 justify-center lg:justify-start items-center lg:items-start max-w-2xl mx-auto lg:mx-0">
                {/* Primary CTA - Get In Touch */}
                <a
                  href="#contact"
                  className="group relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 hover:from-blue-700 hover:via-purple-700 hover:to-blue-800 px-8 py-4 rounded-xl font-semibold text-white shadow-lg hover:shadow-xl transition-all duration-300 w-full sm:w-auto min-w-[200px] transform hover:scale-105"
                >
                  <div className="relative flex items-center justify-center space-x-2">
                    <MessageCircle size={20} />
                    <span>Get In Touch</span>
                  </div>
                </a>

                {/* Secondary Actions - Centered below primary button */}
                <div className="flex gap-3 justify-center lg:justify-start w-full sm:w-auto">
                  {/* View Resume */}
                  <button
                    onClick={handleViewResume}
                    className="group relative overflow-hidden bg-gray-800/80 backdrop-blur-sm border border-gray-600 hover:border-purple-500 px-4 py-3 sm:px-6 sm:py-4 rounded-xl font-semibold text-gray-200 hover:text-white shadow-lg hover:shadow-xl transition-all duration-300 flex-1 sm:flex-none min-w-[140px] transform hover:scale-105"
                  >
                    <div className="relative flex items-center justify-center space-x-2">
                      <Eye size={18} />
                      <span className="text-sm sm:text-base">View Resume</span>
                    </div>
                  </button>

                  {/* Download Resume */}
                  <button
                    onClick={handleDownloadResume}
                    disabled={isDownloading}
                    className={`group relative overflow-hidden px-4 py-3 sm:px-6 sm:py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex-1 sm:flex-none min-w-[140px] ${
                      isDownloading
                        ? "bg-gray-700 cursor-not-allowed text-gray-400 border border-gray-600"
                        : "bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white transform hover:scale-105"
                    }`}
                  >
                    <div className="relative flex items-center justify-center space-x-2">
                      {isDownloading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-400"></div>
                          <span className="text-sm sm:text-base">Downloading...</span>
                        </>
                      ) : (
                        <>
                          <Download size={18} />
                          <span className="text-sm sm:text-base">Download</span>
                        </>
                      )}
                    </div>
                  </button>
                </div>
              </div>

              {/* Availability & Location Info */}
              <div className="mt-8 lg:mt-10 space-y-4">
                {/* Availability Status */}
                <div className="flex items-center justify-center lg:justify-start">
                  <div className="flex items-center space-x-3 bg-green-900/20 border border-green-800/50 rounded-full px-4 py-2">
                    <div className="relative">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <div className="absolute inset-0 w-3 h-3 bg-green-500 rounded-full animate-ping opacity-75"></div>
                    </div>
                    <span className="text-green-300 font-medium text-sm sm:text-base">Available for opportunities</span>
                  </div>
                </div>

                {/* Location & Work Preference */}
                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-6 text-gray-400 text-sm sm:text-base">
                  {/* Location */}
                  <div className="flex items-center">
                    <MapPin size={16} className="mr-2 text-blue-400 flex-shrink-0" />
                    <span>Mumbai, Maharashtra</span>
                  </div>

                  {/* Work Preference */}
                  <div className="flex items-center">
                    <Building2 size={16} className="mr-2 text-purple-400 flex-shrink-0" />
                    <span>Onsite • Remote • Hybrid</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right side - Profile image */}
            <div className="flex justify-center lg:justify-end order-1 lg:order-2">
              <div className="relative">
                <div className="w-64 h-64 sm:w-80 sm:h-80 lg:w-96 lg:h-96 rounded-full overflow-hidden border-4 border-transparent bg-gradient-to-r from-blue-400 to-purple-600 p-1 shadow-2xl">
                  <div className="w-full h-full rounded-full overflow-hidden bg-black">
                    <img
                      src="/images/daniel-profile.png"
                      alt="Daniel Thatu - Full Stack Developer"
                      className="w-full h-full object-cover"
                      loading="eager"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Resume Modal */}
      <ResumeModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} resumeUrl={resumeUrl} />
    </>
  )
}
