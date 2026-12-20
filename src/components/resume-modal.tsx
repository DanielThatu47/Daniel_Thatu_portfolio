"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Download, FileText, Loader2, X } from "lucide-react"

interface ResumeModalProps {
  isOpen: boolean
  onClose: () => void
  resumeUrl: string
}

export default function ResumeModal({ isOpen, onClose, resumeUrl }: ResumeModalProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [downloadError, setDownloadError] = useState("")
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 639px)")
    const updateViewport = () => setIsMobile(mediaQuery.matches)
    updateViewport()
    mediaQuery.addEventListener("change", updateViewport)
    return () => mediaQuery.removeEventListener("change", updateViewport)
  }, [])

  useEffect(() => {
    if (!isOpen) return
    document.body.style.overflow = "hidden"
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = ""
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [isOpen, onClose])

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true)
      setDownloadError("")
    }
  }, [isOpen, resumeUrl])

  const handleDownload = async () => {
    setDownloadError("")
    try {
      const response = await fetch("/api/download-resume")
      const result = await response.json()
      const url = result.data?.file_url || resumeUrl
      const filename = result.data?.filename || "Daniel_Thatu_Resume.pdf"
      const fileResponse = await fetch(url)
      if (!fileResponse.ok) throw new Error("The resume could not be downloaded")
      const blobUrl = URL.createObjectURL(await fileResponse.blob())
      const link = document.createElement("a")
      link.href = blobUrl
      link.download = filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(blobUrl)
    } catch {
      setDownloadError("Download was blocked by the browser. Please try the Save PDF button again.")
    }
  }

  const viewerUrl = isMobile
    ? `https://docs.google.com/gview?embedded=1&url=${encodeURIComponent(resumeUrl)}`
    : `${resumeUrl}#toolbar=1&navpanes=0&scrollbar=1&view=FitH`

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => event.target === event.currentTarget && onClose()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-preview-title"
        >
          <motion.div
            initial={{ scale: 0.97, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.97, y: 12 }}
            className="flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-2xl"
          >
            <header className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-lg bg-purple-500/15 p-2 text-purple-300"><FileText size={18} /></div>
                <div className="min-w-0">
                  <h2 id="resume-preview-title" className="truncate font-semibold text-white">Daniel Thatu — Resume</h2>
                  <p className="text-xs text-slate-400">Preview the latest uploaded resume</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={handleDownload} className="inline-flex items-center gap-2 rounded-xl border border-purple-300/30 bg-gradient-to-r from-purple-600 to-pink-600 px-3 py-2 text-sm font-semibold text-white shadow-lg shadow-purple-950/30 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300 sm:px-4">
                  <Download size={15} /> <span>{isMobile ? "Save PDF" : "Download PDF"}</span>
                </button>
                <button type="button" onClick={onClose} aria-label="Close resume preview" className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white">
                  <X size={20} />
                </button>
              </div>
            </header>
            <div className="relative min-h-0 flex-1 bg-slate-800">
              {isLoading && <div className="absolute inset-0 z-10 flex items-center justify-center gap-2 bg-slate-900 text-slate-300"><Loader2 className="animate-spin" size={20} /> Loading preview…</div>}
              <iframe
                title="Resume PDF preview"
                src={viewerUrl}
                className="h-full w-full border-0"
                onLoad={() => setIsLoading(false)}
                onError={() => setIsLoading(false)}
              />
            </div>
            {downloadError && <p className="border-t border-white/10 px-4 py-2 text-sm text-amber-300">{downloadError}</p>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
