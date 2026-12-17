"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Github, ExternalLink, Calendar, ChevronLeft, ChevronRight, ImageIcon, Smartphone } from "lucide-react"

interface ProjectScreenshot {
  id: string
  title: string
  description?: string
  image_url: string
  display_order: number
  is_featured: boolean
}

interface Project {
  id: string
  title: string
  description: string
  features: string[]
  technologies: string[]
  duration: string
  github: string
  live?: string
  gradient: string
}

interface ProjectDetailsModalProps {
  project: Project | null
  isOpen: boolean
  onClose: () => void
}

export default function ProjectDetailsModal({ project, isOpen, onClose }: ProjectDetailsModalProps) {
  const [screenshots, setScreenshots] = useState<ProjectScreenshot[]>([])
  const [apk, setApk] = useState<any>(null) // Added APK state
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (isOpen && project) {
      fetchScreenshots()
      fetchApk() // Fetch APK on open
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = "unset"
    }

    return () => {
      document.body.style.overflow = "unset"
    }
  }, [isOpen, project])

  const fetchScreenshots = async () => {
    if (!project) return

    setIsLoading(true)
    try {
      const response = await fetch(`/api/project-screenshots?project_id=${project.id}`)
      if (response.ok) {
        const data = await response.json()
        setScreenshots(data.screenshots || [])
      }
    } catch (error) {
      console.error("Failed to fetch screenshots:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchApk = async () => {
    if (!project) return
    try {
      const response = await fetch(`/api/project-apks?project_id=${project.id}`)
      if (response.ok) {
        const data = await response.json()
        setApk(data.apk)
      }
    } catch (error) {
      console.error("Failed to fetch APK:", error)
    }
  }

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % screenshots.length)
  }

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + screenshots.length) % screenshots.length)
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  if (!project) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm p-4"
          onClick={handleBackdropClick}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="relative bg-gray-900 border border-gray-700 shadow-2xl overflow-hidden w-full max-w-6xl max-h-[95vh] rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-700 bg-gray-800/80 backdrop-blur-sm">
              <div>
                <h2 className="text-2xl font-bold text-white">{project.title}</h2>
                <div className="flex items-center text-gray-400 text-sm mt-1">
                  <Calendar size={14} className="mr-1" />
                  <span>{project.duration}</span>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                {apk && (
                  <motion.a
                    href={apk.apk_url}
                    download={apk.filename}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 px-4 py-2 rounded-xl text-white transition-all duration-200"
                  >
                    <Smartphone size={16} />
                    <span>Download APK</span>
                  </motion.a>
                )}

                <motion.a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center space-x-2 bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-xl text-gray-300 hover:text-white transition-all duration-200"
                >
                  <Github size={16} />
                  <span>Code</span>
                </motion.a>

                {project.live && (
                  <motion.a
                    href={project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center space-x-2 bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-xl text-white transition-all duration-200"
                  >
                    <ExternalLink size={16} />
                    <span>Live Demo</span>
                  </motion.a>
                )}

                <motion.button
                  onClick={onClose}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="p-2 rounded-xl bg-red-600/20 hover:bg-red-600/30 text-red-400 hover:text-red-300 transition-all duration-200"
                >
                  <X size={18} />
                </motion.button>
              </div>
            </div>

            {/* Content */}
            <div className="overflow-y-auto max-h-[calc(95vh-80px)]">
              <div className="p-6 space-y-8">
                {/* Screenshots Gallery */}
                {screenshots.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-bold text-white flex items-center">
                      <ImageIcon size={20} className="mr-2" />
                      Project Screenshots
                    </h3>

                    <div className="relative">
                      <div className="aspect-video bg-gray-800 rounded-xl overflow-hidden">
                        <img
                          src={screenshots[currentImageIndex]?.image_url || "/placeholder.svg"}
                          alt={screenshots[currentImageIndex]?.title}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {screenshots.length > 1 && (
                        <>
                          <button
                            onClick={prevImage}
                            className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-all duration-200"
                          >
                            <ChevronLeft size={20} />
                          </button>
                          <button
                            onClick={nextImage}
                            className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-all duration-200"
                          >
                            <ChevronRight size={20} />
                          </button>
                        </>
                      )}
                    </div>

                    {screenshots[currentImageIndex]?.title && (
                      <div className="text-center">
                        <h4 className="text-lg font-semibold text-white">{screenshots[currentImageIndex].title}</h4>
                        {screenshots[currentImageIndex]?.description && (
                          <p className="text-gray-400 mt-1">{screenshots[currentImageIndex].description}</p>
                        )}
                      </div>
                    )}

                    {/* Thumbnail Navigation */}
                    {screenshots.length > 1 && (
                      <div className="flex space-x-2 justify-center overflow-x-auto pb-2">
                        {screenshots.map((screenshot, index) => (
                          <button
                            key={screenshot.id}
                            onClick={() => setCurrentImageIndex(index)}
                            className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                              index === currentImageIndex
                                ? "border-purple-500"
                                : "border-gray-600 hover:border-gray-500"
                            }`}
                          >
                            <img
                              src={screenshot.image_url || "/placeholder.svg"}
                              alt={screenshot.title}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Project Description */}
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-white">About This Project</h3>
                  <p className="text-gray-300 leading-relaxed">{project.description}</p>
                </div>

                {/* Features */}
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-white">Key Features</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {project.features.map((feature, index) => (
                      <div key={index} className="flex items-start space-x-3 p-3 bg-gray-800/50 rounded-xl">
                        <div
                          className={`w-2 h-2 rounded-full bg-gradient-to-r ${project.gradient} mt-2 flex-shrink-0`}
                        />
                        <span className="text-gray-300">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Technologies */}
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-white">Technologies Used</h3>
                  <div className="flex flex-wrap gap-3">
                    {project.technologies.map((tech, index) => (
                      <span
                        key={index}
                        className="px-4 py-2 bg-blue-900/30 text-blue-300 rounded-xl border border-blue-800 font-medium"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* No Screenshots Message */}
                {screenshots.length === 0 && !isLoading && (
                  <div className="text-center py-12">
                    <ImageIcon size={48} className="mx-auto text-gray-600 mb-4" />
                    <p className="text-gray-400">No screenshots available for this project yet.</p>
                  </div>
                )}

                {/* Loading State */}
                {isLoading && (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
                    <p className="text-gray-400">Loading screenshots...</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
