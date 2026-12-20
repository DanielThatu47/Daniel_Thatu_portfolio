"use client"

import { motion } from "framer-motion"
import { useInView } from "framer-motion"
import { useRef, useState, useEffect } from "react"
import { Github, ExternalLink, Calendar, TrendingUp, Brain, Heart, Eye, Smartphone, Globe } from "lucide-react"
import Link from "next/link"
import { rememberPortfolioSection } from "@/lib/navigation-state"

interface ProjectScreenshot {
  id: string
  project_id: string
  title: string
  description?: string
  image_url: string
  is_featured: boolean
}

const projectsData = [
  {
    id: "library-management-system",
    title: "Library Management System",
    description:
      "Built a backend application using Spring Boot following layered architecture. Developed REST APIs for managing users, books, authors, and categories with clean code structure and DAO/repository abstraction.",
    features: [
      "Spring Boot layered architecture",
      "REST APIs for users, books, authors, categories",
      "JPA/Hibernate ORM implementation",
      "PostgreSQL database integration",
      "DAO and repository patterns",
      "JSON serialization handling",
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
    icon: TrendingUp,
    gradient: "from-blue-400 to-cyan-600",
  },
  {
    id: "stock-prediction-system",
    title: "Stock Prediction & Demo Trading System",
    description:
      "Developed a scalable backend using Spring Boot and PostgreSQL with JWT authentication and secure REST APIs. Integrated external ML API for stock prediction and implemented APIs for trading operations and portfolio tracking.",
    features: [
      "Scalable Spring Boot backend",
      "JWT authentication implementation",
      "Trading operations APIs",
      "Portfolio tracking functionality",
      "ML API integration for predictions",
      "PostgreSQL database management",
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
    icon: TrendingUp,
    gradient: "from-green-400 to-blue-600",
  },
  {
    id: "ai-quiz-generator",
    title: "AI Quiz Generator System",
    description:
      "Developed an AI-based quiz system using Python Flask backend and MongoDB database. Built secure APIs, processed large datasets efficiently, and designed React frontend for user interaction.",
    features: [
      "AI-powered quiz generation",
      "Large dataset processing",
      "MongoDB integration",
      "Secure API design",
      "React-based frontend",
      "User interaction interface",
    ],
    technologies: ["Python", "Flask", "MongoDB", "React", "REST APIs"],
    duration: "Jan 2024 - May 2024",
    github: "https://github.com/DanielThatu47/projectsem6",
    live: "https://projectsem6.vercel.app",
    icon: Brain,
    gradient: "from-purple-400 to-pink-600",
  },
  {
    id: "ngo-management-system",
    title: "NGO Management System",
    description:
      "Developed NGO platform with comprehensive search, donation, and management features. Implemented CRUD operations using Django and MongoDB with responsive UI and integrated admin panel for efficient data management.",
    features: [
      "Search and discovery functionality",
      "Donation management system",
      "CRUD operations with Django ORM",
      "MongoDB database integration",
      "Responsive UI design",
      "Admin panel for data management",
    ],
    technologies: ["Python", "Django", "MongoDB", "HTML", "CSS", "Bootstrap"],
    duration: "Jan 2023 - May 2023",
    github: "https://github.com/DanielThatu47/connect",
    live: "https://connectingngo.vercel.app",
    icon: Heart,
    gradient: "from-red-400 to-orange-600",
  },
]

type PortfolioProject = (typeof projectsData)[number] & { project_type?: "website" | "apk" }

export default function Projects() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })
  const [projects, setProjects] = useState<PortfolioProject[]>(projectsData)
  const [projectScreenshots, setProjectScreenshots] = useState<{ [key: string]: ProjectScreenshot[] }>({})
  const [apkUrls, setApkUrls] = useState<{ [key: string]: string }>({})

  useEffect(() => {
    fetch("/api/projects").then((response) => response.ok ? response.json() : { projects: [] }).then((data) => {
      if (Array.isArray(data.projects) && data.projects.length) setProjects(data.projects)
    }).catch(() => undefined)

    // Fetch screenshots for all projects
    const fetchAllScreenshots = async () => {
      try {
        const response = await fetch("/api/project-screenshots")
        const data = await response.json()

        if (response.ok && data.screenshots) {
          // Group screenshots by project_id and filter only featured ones
          const groupedScreenshots = data.screenshots.reduce(
            (acc: { [key: string]: ProjectScreenshot[] }, screenshot: ProjectScreenshot) => {
              // Only include featured screenshots
              if (screenshot.is_featured) {
                if (!acc[screenshot.project_id]) {
                  acc[screenshot.project_id] = []
                }
                acc[screenshot.project_id].push(screenshot)
              }
              return acc
            },
            {},
          )

          setProjectScreenshots(groupedScreenshots)
        }
      } catch (error) {
        console.error("Failed to fetch project screenshots:", error)
      }
    }

    fetchAllScreenshots()
  }, [])

  useEffect(() => {
    projects.filter((project) => project.project_type === "apk").forEach((project) => {
      fetch(`/api/project-apks?project_id=${project.id}`).then((response) => response.ok ? response.json() : { apk: null }).then((data) => {
        if (data.apk?.apk_url) setApkUrls((previous) => ({ ...previous, [project.id]: data.apk.apk_url }))
      }).catch(() => undefined)
    })
  }, [projects])

  const getFeaturedScreenshot = (projectId: string) => {
    const screenshots = projectScreenshots[projectId] || []
    // Since we're only fetching featured screenshots, just return the first one
    return screenshots[0]
  }

  return (
    <section id="projects" className="py-20 px-4 max-w-7xl mx-auto">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 30 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="text-center mb-16"
      >
        <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent">
          Projects
        </h2>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto">
          Here are some of my featured projects that showcase my skills in full-stack development, AI/ML, and modern web
          technologies.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
        {projects.map((project, index) => {
          const Icon = project.icon || (project.project_type === "apk" ? Smartphone : Globe)
          const featuredScreenshot = getFeaturedScreenshot(project.id)

          return (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{
                duration: 0.5,
                delay: index * 0.1,
                ease: "easeOut",
              }}
              aria-labelledby={`project-${project.id}-title`}
              className="bg-slate-900/70 backdrop-blur-sm rounded-3xl border border-white/10 hover:border-purple-400/50 transition-all duration-300 group hover:-translate-y-1 will-change-transform overflow-hidden shadow-xl shadow-black/10"
            >
              {/* Project Screenshot */}
              <div className="aspect-video bg-gradient-to-br from-slate-800 to-slate-950 overflow-hidden relative">
                {featuredScreenshot ? (
                  <img
                    src={featuredScreenshot.image_url || "/placeholder.svg"}
                    alt={featuredScreenshot.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-600">
                    <Icon size={48} aria-hidden="true" />
                  </div>
                )}
                <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/40 px-3 py-1 text-xs font-medium text-slate-200 backdrop-blur-sm">
                  {project.project_type === "apk" ? <><Smartphone size={12} className="mr-1 inline" /> APK project</> : <><Globe size={12} className="mr-1 inline" /> Website project</>}
                </span>
              </div>

              <div className="p-6">
                <div className="flex items-center mb-4">
                  <div className={`p-3 rounded-xl bg-gradient-to-r ${project.gradient || "from-purple-400 to-pink-600"} mr-4`}>
                    <Icon size={24} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 id={`project-${project.id}-title`} className="text-xl font-bold text-white group-hover:text-purple-300 transition-colors">
                      {project.title}
                    </h3>
                    <div className="flex items-center text-gray-400 text-sm mt-1">
                      <Calendar size={14} className="mr-1" />
                      <span>{project.duration}</span>
                    </div>
                  </div>
                </div>

                <div className="mb-5">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">About this project</p>
                  <p className="text-gray-300 leading-relaxed line-clamp-3">{project.description}</p>
                </div>

                {project.project_type === "apk" && apkUrls[project.id] && <a href={apkUrls[project.id]} target="_blank" rel="noopener noreferrer" className="mb-4 inline-flex items-center gap-2 rounded-lg border border-purple-400/30 bg-purple-400/10 px-3 py-2 text-sm text-purple-200 hover:bg-purple-400/20"><Smartphone size={15} /> Download APK</a>}

                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-purple-300 mb-2">Key Features</h4>
                  <ul className="text-sm text-gray-400 space-y-1">
                    {(project.features || []).slice(0, 3).map((feature, idx) => (
                      <li key={idx} className="flex items-start">
                        <span className="text-purple-400 mr-2">•</span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-blue-300 mb-2">Tech Stack</h4>
                  <div className="flex flex-wrap gap-2">
                    {(project.technologies || []).slice(0, 4).map((tech, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-blue-900/30 text-blue-300 text-xs rounded-full border border-blue-800"
                      >
                        {tech}
                      </span>
                    ))}
                    {(project.technologies || []).length > 4 && (
                      <span className="px-2 py-1 bg-gray-700/30 text-gray-400 text-xs rounded-full border border-gray-600">
                        +{(project.technologies || []).length - 4} more
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Link
                    href={`/projects/${project.id}`}
                    onClick={() => rememberPortfolioSection("projects")}
                    className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 px-3 py-2 rounded-xl transition-colors duration-200 flex-1 justify-center text-sm text-white"
                  >
                    <Eye size={14} />
                    <span>Details</span>
                  </Link>

                  <motion.a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center space-x-2 bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded-xl transition-colors duration-200 flex-1 justify-center text-sm text-white"
                  >
                    <Github size={14} />
                    <span>Code</span>
                  </motion.a>

                  {project.live && (
                    <motion.a
                      href={project.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex items-center space-x-2 bg-purple-600 hover:bg-purple-700 px-3 py-2 rounded-xl transition-colors duration-200 flex-1 justify-center text-sm text-white"
                    >
                      <ExternalLink size={14} />
                      <span>Live</span>
                    </motion.a>
                  )}
                </div>
              </div>
            </motion.article>
          )
        })}
      </div>
    </section>
  )
}
