"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronUp, ChevronDown } from "lucide-react"

export default function ScrollToggle() {
  const [isVisible, setIsVisible] = useState(false)
  const [isAtTop, setIsAtTop] = useState(true)

  useEffect(() => {
    const toggleVisibility = () => {
      const scrollTop = window.pageYOffset
      const windowHeight = window.innerHeight

      // Show button when scrolled down from top
      setIsVisible(scrollTop > 300)

      // Check if at top (hero section) - first 80% of viewport height
      setIsAtTop(scrollTop < windowHeight * 0.8)
    }

    // Throttle scroll events for better performance
    let ticking = false
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          toggleVisibility()
          ticking = false
        })
        ticking = true
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    toggleVisibility() // Initial check

    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const handleScrollAction = () => {
    if (isAtTop) {
      // If at top, scroll down to next section (About)
      const aboutSection = document.getElementById("about")
      if (aboutSection) {
        aboutSection.scrollIntoView({
          behavior: "smooth",
          block: "start",
        })
      } else {
        // Fallback: scroll down by viewport height
        window.scrollTo({
          top: window.innerHeight,
          behavior: "smooth",
        })
      }
    } else {
      // If not at top, scroll back to top
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      })
    }
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 20 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleScrollAction}
          className="fixed bottom-8 right-8 z-50 p-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-full shadow-lg transition-all duration-300 backdrop-blur-sm border border-purple-500/20"
          aria-label={isAtTop ? "Scroll down to next section" : "Scroll to top"}
        >
          <motion.div
            animate={{ rotate: 0 }}
            transition={{ duration: 0.3 }}
            className="flex items-center justify-center"
          >
            {isAtTop ? <ChevronDown size={24} /> : <ChevronUp size={24} />}
          </motion.div>
        </motion.button>
      )}
    </AnimatePresence>
  )
}
