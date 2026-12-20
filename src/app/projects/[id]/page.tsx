"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { ArrowLeft, Calendar, ChevronLeft, ChevronRight, Home, ImageIcon, Smartphone, Globe } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"

interface ProjectScreenshot {
  id: string
  project_id: string
  title: string
  description?: string
  image_url: string
  display_order: number
  is_featured: boolean
}

const projectsData = {
  "library-management-system": {
    title: "Library Management System",
    description:
      "Built a comprehensive backend application using Spring Boot following layered architecture principles. Developed REST APIs for managing users, books, authors, and categories with clean code structure, proper DAO/repository abstraction patterns, and efficient JPA/Hibernate ORM implementation for PostgreSQL database operations.",
    features: [
      "Spring Boot layered architecture (Controller, Service, Repository, Entity layers)",
      "REST APIs for users, books, authors, and categories management",
      "JPA/Hibernate ORM with PostgreSQL integration",
      "DAO and repository design patterns",
      "JSON serialization and deserialization",
      "Proper exception handling and validation",
      "Clean code structure and best practices",
    ],
    technologies: [
      "Spring Boot",
      "Java",
      "REST APIs",
      "JPA/Hibernate",
      "PostgreSQL",
      "Maven",
    ],
    duration: "July 2025 - Aug 2025",
    github: "https://github.com/DanielThatu47",
    live: null,
    gradient: "from-blue-400 to-cyan-600",
  },
  "stock-prediction-system": {
    title: "Stock Prediction & Demo Trading System",
    description:
      "Developed a scalable backend using Spring Boot and PostgreSQL with JWT authentication and secure REST APIs. Integrated external ML API for stock prediction and implemented comprehensive APIs for trading operations and portfolio tracking functionality.",
    features: [
      "Scalable Spring Boot backend architecture",
      "JWT authentication and authorization",
      "Trading operations APIs and order management",
      "Portfolio tracking and performance analytics",
      "ML API integration for stock predictions",
      "PostgreSQL database with optimized queries",
      "Secure REST endpoints",
    ],
    technologies: [
      "Spring Boot",
      "Java",
      "PostgreSQL",
      "JWT",
      "REST APIs",
      "ML Integration",
    ],
    duration: "July 2024 - May 2025",
    github: "https://github.com/DanielThatu47/stockbuddy",
    live: null,
    gradient: "from-green-400 to-blue-600",
  },
  "ai-quiz-generator": {
    title: "AI Quiz Generator System",
    description:
      "Developed an AI-based quiz system using Python Flask backend and MongoDB database for storage. Built secure REST APIs, processed large datasets efficiently with natural language processing, and designed an interactive React frontend for both teachers and learners with intuitive quiz creation and taking interfaces.",
    features: [
      "AI-powered quiz generation using NLP",
      "Increased quiz creation speed and efficiency",
      "MongoDB database for flexible data storage",
      "Secure API design with authentication",
      "React-based frontend for users",
      "Large dataset processing capabilities",
      "Teacher and learner interfaces",
      "Real-time feedback mechanisms",
    ],
    technologies: ["Python", "Flask", "MongoDB", "React", "REST APIs", "NLP"],
    duration: "Jan 2024 - May 2024",
    github: "https://github.com/DanielThatu47/projectsem6",
    live: "https://projectsem6.vercel.app",
    gradient: "from-purple-400 to-pink-600",
  },
  "ngo-management-system": {
    title: "NGO Management System",
    description:
      "Developed a comprehensive NGO platform with advanced search, donation, and management features. Implemented full CRUD operations using Django ORM and MongoDB, designed a responsive UI using HTML, CSS, and Bootstrap, and integrated an admin panel for efficient NGO data management and operations.",
    features: [
      "Advanced search and discovery functionality",
      "Comprehensive donation management system",
      "CRUD operations with Django ORM",
      "MongoDB for scalable database",
      "Responsive Bootstrap UI design",
      "Django admin panel integration",
      "Efficient search mechanisms",
      "User engagement and tracking features",
    ],
    technologies: ["Python", "Django", "MongoDB", "HTML", "CSS", "Bootstrap"],
    duration: "Jan 2023 - May 2023",
    github: "https://github.com/DanielThatu47/connect",
    live: "https://connectingngo.vercel.app",
    gradient: "from-red-400 to-orange-600",
  },
}

export default function ProjectDetailsPage() {
  const params = useParams()
  const projectId = params.id as string
  const [project, setProject] = useState<any>(projectsData[projectId as keyof typeof projectsData])
  const [apkUrl, setApkUrl] = useState("")

  const [screenshots, setScreenshots] = useState<ProjectScreenshot[]>([])
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [isProjectLoading, setIsProjectLoading] = useState(!project)

  useEffect(() => {
    setIsProjectLoading(true)
    fetch(`/api/projects?id=${projectId}`).then((response) => response.ok ? response.json() : { projects: [] }).then((data) => {
      if (data.projects?.[0]) setProject(data.projects[0])
    }).catch(() => undefined).finally(() => setIsProjectLoading(false))
    fetch(`/api/project-apks?project_id=${projectId}`).then((response) => response.ok ? response.json() : { apk: null }).then((data) => {
      if (data.apk?.apk_url) setApkUrl(data.apk.apk_url)
    }).catch(() => undefined)
  }, [projectId])

  // Scroll to top when component mounts or project changes
  useEffect(() => {
    // Smooth scroll to top
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    })

    // Also ensure document body is scrolled to top (fallback)
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }, [projectId]) // Re-run when projectId changes

  useEffect(() => {
    if (projectId) {
      fetchScreenshots()
    }
  }, [projectId])

  const fetchScreenshots = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/project-screenshots?project_id=${projectId}`)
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

  const nextImage = () => {
    if (!screenshots.length) return
    setCurrentImageIndex((prev) => (prev + 1) % screenshots.length)
  }

  const prevImage = () => {
    if (!screenshots.length) return
    setCurrentImageIndex((prev) => (prev - 1 + screenshots.length) % screenshots.length)
  }

  if (isProjectLoading) {
    return <div className="min-h-screen bg-black px-4 py-6 text-white sm:py-10"><div className="mx-auto max-w-6xl"><Link href="/" aria-label="Back to home page" className="group inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3.5 py-2.5 text-sm font-medium text-slate-200 shadow-lg shadow-black/10 backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-purple-400/40 hover:bg-purple-500/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300 sm:px-4"><ArrowLeft size={17} className="transition-transform group-hover:-translate-x-0.5" aria-hidden="true" /><span>Back to Home</span><Home size={15} className="ml-0.5 text-purple-300" aria-hidden="true" /></Link><div className="mt-12 animate-pulse space-y-5"><div className="h-10 w-2/3 rounded-xl bg-white/10" /><div className="h-5 w-1/3 rounded-lg bg-white/10" /><div className="h-72 rounded-3xl bg-white/5" /></div></div></div>
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center px-6">
          <h1 className="text-2xl font-bold mb-4">Project Not Found</h1>
          <Link href="/" className="text-purple-400 hover:text-purple-300">
            ← Back to Home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header - Back to the portfolio home page */}
        <div className="mb-8">
          <Link
            href="/"
            aria-label="Back to home page"
            className="group inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3.5 py-2.5 text-sm font-medium text-slate-200 shadow-lg shadow-black/10 backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-purple-400/40 hover:bg-purple-500/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300 sm:px-4"
          >
            <ArrowLeft size={17} className="transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
            <span>Back to Home</span>
            <Home size={15} className="ml-0.5 text-purple-300" aria-hidden="true" />
          </Link>
        </div>

        {/* Project Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent">
            {project.title}
          </h1>
          <div className="flex items-center text-gray-400 mb-4">
            <Calendar size={16} className="mr-2" />
            <span>{project.duration}</span>
          </div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-slate-300">
            {project.project_type === "apk" ? <><Smartphone size={15} /> Android APK</> : <><Globe size={15} /> Website</>}
          </div>
          {project.project_type === "apk" && apkUrl && <a href={apkUrl} target="_blank" rel="noopener noreferrer" className="mb-4 ml-2 inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-500"><Smartphone size={16} /> Download APK</a>}
        </motion.div>

        {/* Screenshots Gallery */}
        {screenshots.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
              <ImageIcon size={24} className="mr-2" />
              Project Screenshots
            </h2>

            <div className="relative mb-6">
              <div className="bg-slate-900/80 rounded-3xl overflow-hidden flex items-center justify-center min-h-[280px] sm:min-h-[400px] border border-white/10 shadow-2xl">
                <img
                  src={screenshots[currentImageIndex]?.image_url || "/placeholder.svg"}
                  alt={screenshots[currentImageIndex]?.title}
                  className="max-w-full max-h-[600px] w-auto h-auto object-contain rounded-xl"
                />
              </div>

              {screenshots.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    type="button"
                    aria-label="View previous screenshot"
                    className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-3 rounded-full transition-all duration-200 focus-visible:ring-2 focus-visible:ring-purple-300"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    onClick={nextImage}
                    type="button"
                    aria-label="View next screenshot"
                    className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-3 rounded-full transition-all duration-200 focus-visible:ring-2 focus-visible:ring-purple-300"
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </div>

            {screenshots[currentImageIndex]?.title && (
              <div className="text-center mb-6">
                <h3 className="text-lg font-semibold text-white">{screenshots[currentImageIndex].title}</h3>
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
                    type="button"
                    aria-label={`View screenshot ${index + 1}: ${screenshot.title}`}
                    aria-current={index === currentImageIndex ? "true" : undefined}
                    className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all duration-200 ${
                      index === currentImageIndex
                        ? "border-purple-500 ring-2 ring-purple-500/30"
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
          </motion.div>
        )}

        {/* Project Description */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-white mb-6">About This Project</h2>
          <p className="text-gray-300 leading-relaxed text-lg">{project.description}</p>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-white mb-6">Key Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {project.features.map((feature: string, index: number) => (
              <div
                key={index}
                className="flex items-start space-x-3 p-4 bg-gray-900/50 rounded-xl border border-gray-800"
              >
                <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${project.gradient} mt-2 flex-shrink-0`} />
                <span className="text-gray-300">{feature}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Technologies */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-white mb-6">Technologies Used</h2>
          <div className="flex flex-wrap gap-3">
            {project.technologies.map((tech: string, index: number) => (
              <span
                key={index}
                className="px-4 py-2 bg-blue-900/30 text-blue-300 rounded-xl border border-blue-800 font-medium"
              >
                {tech}
              </span>
            ))}
          </div>
        </motion.div>

        {/* No Screenshots Message */}
        {screenshots.length === 0 && !isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-center py-12"
          >
            <ImageIcon size={48} className="mx-auto text-gray-600 mb-4" />
            <p className="text-gray-400">No screenshots available for this project yet.</p>
          </motion.div>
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
  )
}
