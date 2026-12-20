"use client"

import { useEffect, useState } from "react"
import { ArrowDownToLine, ArrowUpToLine } from "lucide-react"

const TOP_THRESHOLD = 96
const BOTTOM_THRESHOLD = 96

export default function ScrollToggle() {
  const [scrollState, setScrollState] = useState({ canGoTop: false, canGoBottom: false })

  useEffect(() => {
    let frame = 0

    const updateScrollState = () => {
      const { scrollY, innerHeight } = window
      const pageHeight = document.documentElement.scrollHeight
      const maxScroll = Math.max(0, pageHeight - innerHeight)
      setScrollState({
        canGoTop: scrollY > TOP_THRESHOLD,
        canGoBottom: maxScroll - scrollY > BOTTOM_THRESHOLD,
      })
    }

    const handleScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        updateScrollState()
        frame = 0
      })
    }

    updateScrollState()
    window.addEventListener("scroll", handleScroll, { passive: true })
    window.addEventListener("resize", handleScroll, { passive: true })

    return () => {
      window.removeEventListener("scroll", handleScroll)
      window.removeEventListener("resize", handleScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  const scrollTo = (position: "top" | "bottom") => {
    const top = position === "top" ? 0 : document.documentElement.scrollHeight
    window.scrollTo({ top, behavior: "smooth" })
  }

  if (!scrollState.canGoTop && !scrollState.canGoBottom) return null

  return (
    <div className="fixed bottom-5 right-4 z-50 flex flex-col gap-2 sm:bottom-8 sm:right-8" aria-label="Page scroll controls">
      {scrollState.canGoTop && (
        <button
          type="button"
          onClick={() => scrollTo("top")}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-purple-300/30 bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-950/30 transition hover:scale-105 hover:from-purple-700 hover:to-pink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
          aria-label="Scroll to top"
          title="Scroll to top"
        >
          <ArrowUpToLine size={20} aria-hidden="true" />
        </button>
      )}
      {scrollState.canGoBottom && (
        <button
          type="button"
          onClick={() => scrollTo("bottom")}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-blue-300/30 bg-slate-800/90 text-blue-100 shadow-lg shadow-black/30 backdrop-blur-sm transition hover:scale-105 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          aria-label="Scroll to bottom"
          title="Scroll to bottom"
        >
          <ArrowDownToLine size={20} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
