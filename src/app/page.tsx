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
import WorkExperience from "@/components/work-experience"
import Navigation from "@/components/navigation"
import ScrollToggle from "@/components/scroll-to-top"
import ResumeModal from "@/components/resume-modal"
import { consumePortfolioSection } from "@/lib/navigation-state"

export default function Home() {
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false)
  const [resumeUrl, setResumeUrl] = useState("/resume/Daniel_Thatu_Resume.pdf")

  useEffect(() => {
    // Keep the smooth scroll responsive, especially after the tab has been idle.
    const lenis = new Lenis({
      duration: 0.85,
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

    // Fetch current resume URL
    const fetchCurrentResume = async () => {
      try {
        const response = await fetch("/api/download-resume")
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
    }
  }, [])

  useEffect(() => {
    const section = consumePortfolioSection()
    if (!section) return

    let attempts = 0
    const restore = () => {
      const target = document.getElementById(section)
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" })
        return
      }
      attempts += 1
      if (attempts < 20) window.setTimeout(restore, 100)
    }

    window.setTimeout(restore, 150)
  }, [])

  const handleResumeClick = () => {
    setIsResumeModalOpen(true)
  }

  return (
    <div className="min-h-screen bg-[#070b14] text-white overflow-x-hidden">
      <Navigation onResumeClick={handleResumeClick} />
      <main>
        <Hero onResumeClick={handleResumeClick} />
        <About />
        <WorkExperience />
        <Education />
        <Projects />
        <Skills />
        <Achievements />
        <Certifications />
        <Contact />
      </main>
      <ScrollToggle />

      {/* Global Resume Modal */}
      <ResumeModal isOpen={isResumeModalOpen} onClose={() => setIsResumeModalOpen(false)} resumeUrl={resumeUrl} />
    </div>
  )
}
