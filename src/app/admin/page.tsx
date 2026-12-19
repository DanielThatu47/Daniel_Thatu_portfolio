"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import ResumeUpload from "@/components/admin/resume-upload"
import ProjectScreenshotsManager from "@/components/admin/project-screenshots-manager"
import ProjectManager from "@/components/admin/project-manager"
import ProjectApkManager from "@/components/admin/project-apk-manager"
import ExperienceManager from "@/components/admin/experience-manager"
import ConnectionTest from "@/components/admin/connection-test"
import { Shield, FileText, Eye, EyeOff, ExternalLink, ImageIcon } from "lucide-react"

// Session timeout configuration (24 hours)
const SESSION_TIMEOUT = 24 * 60 * 60 * 1000
const SESSION_KEY = "admin_session"

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [activeTab, setActiveTab] = useState("resume")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const requestedTab = new URLSearchParams(window.location.search).get("tab")
    if (requestedTab && ["resume", "screenshots", "projects", "apks", "experience"].includes(requestedTab)) setActiveTab(requestedTab)

    const checkSession = () => {
      const sessionData = localStorage.getItem(SESSION_KEY)
      if (sessionData) {
        try {
          const { timestamp, authenticated } = JSON.parse(sessionData)
          const now = Date.now()

          if (authenticated && now - timestamp < SESSION_TIMEOUT) {
            setIsAuthenticated(true)
            localStorage.setItem(
              SESSION_KEY,
              JSON.stringify({
                authenticated: true,
                timestamp: now,
              }),
            )
          } else {
            localStorage.removeItem(SESSION_KEY)
          }
        } catch (error) {
          localStorage.removeItem(SESSION_KEY)
        }
      }
      setIsLoading(false)
    }

    checkSession()
  }, [])

  useEffect(() => {
    if (!isAuthenticated) return

    const extendSession = () => {
      const sessionData = localStorage.getItem(SESSION_KEY)
      if (sessionData) {
        try {
          const { authenticated } = JSON.parse(sessionData)
          if (authenticated) {
            localStorage.setItem(
              SESSION_KEY,
              JSON.stringify({
                authenticated: true,
                timestamp: Date.now(),
              }),
            )
          }
        } catch (error) {
          // Handle error silently
        }
      }
    }

    const events = ["click", "keypress", "scroll", "mousemove"]
    const throttledExtendSession = throttle(extendSession, 60000)

    events.forEach((event) => {
      document.addEventListener(event, throttledExtendSession)
    })

    const sessionCheckInterval = setInterval(
      () => {
        const sessionData = localStorage.getItem(SESSION_KEY)
        if (sessionData) {
          try {
            const { timestamp, authenticated } = JSON.parse(sessionData)
            const now = Date.now()

            if (!authenticated || now - timestamp >= SESSION_TIMEOUT) {
              localStorage.removeItem(SESSION_KEY)
              setIsAuthenticated(false)
              setError("Session expired. Please log in again.")
            }
          } catch (error) {
            localStorage.removeItem(SESSION_KEY)
            setIsAuthenticated(false)
          }
        }
      },
      5 * 60 * 60,
    )

    return () => {
      events.forEach((event) => {
        document.removeEventListener(event, throttledExtendSession)
      })
      clearInterval(sessionCheckInterval)
    }
  }, [isAuthenticated])

  function throttle(func: Function, limit: number) {
    let inThrottle: boolean
    return function (this: any, ...args: any[]) {
      if (!inThrottle) {
        func.apply(this, args)
        inThrottle = true
        setTimeout(() => (inThrottle = false), limit)
      }
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    try {
      const response = await fetch("/api/admin/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        setIsAuthenticated(true)
        setPassword("")

        localStorage.setItem(
          SESSION_KEY,
          JSON.stringify({
            authenticated: true,
            timestamp: Date.now(),
          }),
        )
      } else {
        setError(data.error || "Invalid password")
      }
    } catch (error) {
      setError("Authentication failed. Please try again.")
    }
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    localStorage.removeItem(SESSION_KEY)
    setPassword("")
    setError("")
  }

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Checking session...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-800 w-full max-w-md"
        >
          <div className="text-center mb-6">
            <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <Shield size={32} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Admin Access</h1>
            <p className="text-gray-400 mt-2">Enter password to access admin panel</p>
            <p className="text-xs text-gray-500 mt-1">Session valid for 24 hours</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-900/20 border border-red-800 text-red-300 rounded-2xl text-sm">{error}</div>
            )}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-12 bg-gray-800 border border-gray-700 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                  placeholder="Enter admin password"
                  required
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors duration-200"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
            <motion.button
              type="submit"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 px-6 py-3 rounded-2xl font-medium text-white transition-all duration-200"
            >
              Login
            </motion.button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-700">
            <motion.a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-full flex items-center justify-center space-x-2 bg-gray-800 hover:bg-gray-700 px-6 py-3 rounded-2xl font-medium text-gray-300 hover:text-white transition-all duration-200"
            >
              <ExternalLink size={18} />
              <span>Visit Portfolio</span>
            </motion.a>
          </div>

          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500">Need to view the portfolio? Click the link above</p>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <FileText size={32} className="text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent mb-4">
            Admin Panel
          </h1>
          <p className="text-gray-400">Manage your portfolio content</p>

          <motion.a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex items-center space-x-2 mt-4 bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-2xl text-sm text-gray-300 hover:text-white transition-all duration-200"
          >
            <ExternalLink size={16} />
            <span>View Portfolio</span>
          </motion.a>
        </motion.div>

        {/* Tab Navigation */}
        <div className="mx-auto mb-8 w-full max-w-3xl">
          <div className="grid grid-cols-2 gap-2 rounded-2xl border border-gray-800 bg-gray-900/50 p-2 backdrop-blur-sm sm:grid-cols-5">
            <button
              onClick={() => setActiveTab("resume")}
              className={`flex items-center justify-center gap-2 rounded-xl px-2 py-3 text-sm font-medium transition-all duration-200 ${
                activeTab === "resume" ? "bg-purple-600 text-white" : "text-gray-400 hover:text-white hover:bg-gray-800"
              }`}
            >
              <FileText size={16} />
              <span>Resume</span>
            </button>
            <button
              onClick={() => setActiveTab("screenshots")}
              className={`flex items-center justify-center gap-2 rounded-xl px-2 py-3 text-sm font-medium transition-all duration-200 ${
                activeTab === "screenshots"
                  ? "bg-purple-600 text-white"
                  : "text-gray-400 hover:text-white hover:bg-gray-800"
              }`}
            >
              <ImageIcon size={16} />
              <span>Screenshots</span>
            </button>
            <button
              onClick={() => setActiveTab("projects")}
              className={`flex items-center justify-center gap-2 rounded-xl px-2 py-3 text-sm font-medium transition-all duration-200 ${
                activeTab === "projects" ? "bg-purple-600 text-white" : "text-gray-400 hover:text-white hover:bg-gray-800"
              }`}
            >
              <FileText size={16} />
              <span>Projects</span>
            </button>
            <button
              onClick={() => setActiveTab("apks")}
              className={`flex items-center justify-center gap-2 rounded-xl px-2 py-3 text-sm font-medium transition-all duration-200 ${activeTab === "apks" ? "bg-purple-600 text-white" : "text-gray-400 hover:text-white hover:bg-gray-800"}`}
            >
              <FileText size={16} />
              <span>APKs</span>
            </button>
            <button
              onClick={() => setActiveTab("experience")}
              className={`flex items-center justify-center gap-2 rounded-xl px-2 py-3 text-sm font-medium transition-all duration-200 ${activeTab === "experience" ? "bg-purple-600 text-white" : "text-gray-400 hover:text-white hover:bg-gray-800"}`}
            >
              <FileText size={16} />
              <span>Experience</span>
            </button>

          </div>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === "resume" && (
            <motion.div
              key="resume"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              <ConnectionTest />
              <ResumeUpload />
            </motion.div>
          )}

          {activeTab === "screenshots" && (
            <motion.div
              key="screenshots"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              <ProjectScreenshotsManager />
            </motion.div>
          )}

          {activeTab === "projects" && (
            <motion.div key="projects" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }}>
              <ProjectManager />
            </motion.div>
          )}

          {activeTab === "apks" && <motion.div key="apks" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}><ProjectApkManager /></motion.div>}
          {activeTab === "experience" && <motion.div key="experience" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}><ExperienceManager /></motion.div>}


        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex justify-center space-x-4 mt-8"
        >
          <button onClick={handleLogout} className="text-gray-400 hover:text-white transition-colors duration-200">
            Logout
          </button>
          <span className="text-gray-600">|</span>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-white transition-colors duration-200 flex items-center space-x-1"
          >
            <ExternalLink size={14} />
            <span>Portfolio</span>
          </a>
        </motion.div>
      </div>
    </div>
  )
}
