"use client"

import { motion } from "framer-motion"
import { useState, useEffect } from "react"
import { Download, Eye, MessageCircle, MapPin, Building2 } from "lucide-react"
import ResumeModal from "./resume-modal"

// Lightweight floating particles animation
const FloatingParticles = () => {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 bg-gradient-to-r from-blue-400 to-purple-600 rounded-full opacity-20"
          initial={{
            x: Math.random() * (typeof window !== "undefined" ? window.innerWidth : 1200),
            y: Math.random() * (typeof window !== "undefined" ? window.innerHeight : 800),
          }}
          animate={{
            x: Math.random() * (typeof window !== "undefined" ? window.innerWidth : 1200),
            y: Math.random() * (typeof window !== "undefined" ? window.innerHeight : 800),
          }}
          transition={{
            duration: Math.random() * 10 + 10,
            repeat: Number.POSITIVE_INFINITY,
            repeatType: "reverse",
            ease: "linear",
          }}
        />
      ))}
    </div>
  )
}

// Lightweight gradient orb animation
const GradientOrb = () => {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <motion.div
        className="w-96 h-96 bg-gradient-to-r from-blue-500/20 to-purple-600/20 rounded-full blur-3xl"
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, 180, 360],
        }}
        transition={{
          duration: 20,
          repeat: Number.POSITIVE_INFINITY,
          ease: "linear",
        }}
      />
      <motion.div
        className="absolute w-64 h-64 bg-gradient-to-r from-pink-500/20 to-blue-500/20 rounded-full blur-2xl"
        animate={{
          scale: [1.2, 1, 1.2],
          rotate: [360, 180, 0],
        }}
        transition={{
          duration: 15,
          repeat: Number.POSITIVE_INFINITY,
          ease: "linear",
        }}
      />
    </div>
  )
}

export default function Hero() {
  const [resumeUrl, setResumeUrl] = useState("/resume/Daniel_Thatu_Resume.pdf")
  const [isDownloading, setIsDownloading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    // Fetch current resume URL from API
    const fetchCurrentResume = async () => {
      try {
        const response = await fetch("/api/download-resume")
        if (response.ok) {
          const result = await response.json()
          if (result.data?.file_url) {
            setResumeUrl(result.data.file_url)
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
      const response = await fetch("/api/download-resume")
      let downloadUrl = resumeUrl
      let filename = "Daniel_Thatu_Resume.pdf" // Default filename

      if (response.ok) {
        const result = await response.json()
        if (result.data?.file_url) {
          downloadUrl = result.data.file_url
          // Use original filename if available, otherwise use stored filename
          filename = result.data.filename || filename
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
        className="min-h-screen flex items-center justify-center relative overflow-hidden pt-20 md:pt-0"
      >
        {/* Lightweight background animations */}
        <div className="absolute inset-0 z-0">
          <GradientOrb />
          <FloatingParticles />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center min-h-[calc(100vh-5rem)] lg:min-h-screen">
            {/* Left side - Text content */}
            <div className="text-center lg:text-left order-2 lg:order-1">
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold mb-4 lg:mb-6 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent leading-tight"
              >
                Daniel Thatu
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
                className="text-lg sm:text-xl md:text-2xl text-gray-300 mb-3 lg:mb-4"
              >
                Full Stack Developer & AI Enthusiast
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
                className="text-base sm:text-lg text-gray-400 mb-6 lg:mb-8 max-w-lg mx-auto lg:mx-0"
              >
                B.E in Information Technology Graduate | Building innovative solutions with React, Python, and AI
              </motion.p>

              {/* Professional Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
                className="flex flex-col gap-4 justify-center lg:justify-start items-center lg:items-start max-w-2xl mx-auto lg:mx-0"
              >
                {/* Primary CTA - Get In Touch */}
                <motion.a
                  href="#contact"
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="group relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 hover:from-blue-700 hover:via-purple-700 hover:to-blue-800 px-8 py-4 rounded-xl font-semibold text-white shadow-lg hover:shadow-xl transition-all duration-300 w-full sm:w-auto min-w-[200px]"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                  <div className="relative flex items-center justify-center space-x-2">
                    <MessageCircle size={20} />
                    <span>Get In Touch</span>
                  </div>
                </motion.a>

                {/* Secondary Actions - Centered below primary button */}
                <div className="flex gap-3 justify-center lg:justify-start w-full sm:w-auto">
                  {/* View Resume */}
                  <motion.button
                    onClick={handleViewResume}
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className="group relative overflow-hidden bg-gray-800/80 backdrop-blur-sm border border-gray-600 hover:border-purple-500 px-4 py-3 sm:px-6 sm:py-4 rounded-xl font-semibold text-gray-200 hover:text-white shadow-lg hover:shadow-xl transition-all duration-300 flex-1 sm:flex-none min-w-[140px]"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-600/0 via-purple-600/10 to-purple-600/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                    <div className="relative flex items-center justify-center space-x-2">
                      <Eye size={18} />
                      <span className="text-sm sm:text-base">View Resume</span>
                    </div>
                  </motion.button>

                  {/* Download Resume */}
                  <motion.button
                    onClick={handleDownloadResume}
                    disabled={isDownloading}
                    whileHover={{ scale: isDownloading ? 1 : 1.02, y: isDownloading ? 0 : -2 }}
                    whileTap={{ scale: isDownloading ? 1 : 0.98 }}
                    className={`group relative overflow-hidden px-4 py-3 sm:px-6 sm:py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex-1 sm:flex-none min-w-[140px] ${
                      isDownloading
                        ? "bg-gray-700 cursor-not-allowed text-gray-400 border border-gray-600"
                        : "bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white"
                    }`}
                  >
                    {!isDownloading && (
                      <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                    )}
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
                  </motion.button>
                </div>
              </motion.div>

              {/* Availability & Location Info */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="mt-8 lg:mt-10 space-y-4"
              >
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
              </motion.div>
            </div>

            {/* Right side - Profile image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="flex justify-center lg:justify-end order-1 lg:order-2"
            >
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
                <motion.div
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400/10 to-purple-600/10"
                  animate={{
                    scale: [1, 1.05, 1],
                    opacity: [0.3, 0.6, 0.3],
                  }}
                  transition={{
                    duration: 4,
                    repeat: Number.POSITIVE_INFINITY,
                    ease: "easeInOut",
                  }}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Resume Modal */}
      <ResumeModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} resumeUrl={resumeUrl} />
    </>
  )
}
