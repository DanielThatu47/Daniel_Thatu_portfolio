"use client"

import { useEffect, useState } from "react"
import Lenis from "@studio-freight/lenis"
import Hero from "@/components/hero"
import About from "@/components/about"
import Education from "@/components/education"
import Projects from "@/components/projects"
import Skills from "@/components/skills"
import Achievements from "@/components/achievements"
import Certifications from "@/components/certifications"
import Contact from "@/components/contact"
import Navigation from "@/components/navigation"
import ScrollToggle from "@/components/scroll-to-top"
import ResumeModal from "@/components/resume-modal"

export default function Home() {
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false)
  const [resumeUrl, setResumeUrl] = useState("/resume/Daniel_Thatu_Resume.pdf")

  useEffect(() => {
    // Enhanced Lenis configuration for smoother scrolling
    const lenis = new Lenis({
      duration: 1.8,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: "vertical",
      gestureDirection: "vertical",
      smooth: true,
      mouseMultiplier: 0.8,
      smoothTouch: false,
      touchMultiplier: 1.5,
      infinite: false,
      normalizeWheel: true,
    })

    // Optimized RAF loop
    let rafId: number
    function raf(time: number) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    // Less frequent cleanup to reduce performance impact
    const cleanupV0Elements = () => {
      try {
        const potentialV0Elements = document.querySelectorAll('div[style*="position: fixed"]')
        potentialV0Elements.forEach((element) => {
          const textContent = element.textContent?.toLowerCase() || ""
          if (textContent.includes("built with") || textContent.includes("v0") || textContent.includes("vercel")) {
            element.remove()
          }
        })
      } catch (error) {
        // Silently handle any errors
      }
    }

    const cleanupInterval = setInterval(cleanupV0Elements, 3000)

    // Fetch current resume URL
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
      }
    }

    fetchCurrentResume()

    return () => {
      lenis.destroy()
      cancelAnimationFrame(rafId)
      clearInterval(cleanupInterval)
    }
  }, [])

  const handleResumeClick = () => {
    setIsResumeModalOpen(true)
  }

  return (
    <div className="bg-black text-white overflow-x-hidden">
      <Navigation onResumeClick={handleResumeClick} />
      <Hero />
      <About />
      <Education />
      <Projects />
      <Skills />
      <Achievements />
      <Certifications />
      <Contact />
      <ScrollToggle />

      {/* Global Resume Modal */}
      <ResumeModal isOpen={isResumeModalOpen} onClose={() => setIsResumeModalOpen(false)} resumeUrl={resumeUrl} />
    </div>
  )
}
