"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Download, FileText, Loader2, X } from "lucide-react"

interface ResumeModalProps {
  isOpen: boolean
  onClose: () => void
  resumeUrl: string
}

export default function ResumeModal({ isOpen, onClose, resumeUrl }: ResumeModalProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [viewerError, setViewerError] = useState("")
  const [downloadError, setDownloadError] = useState("")
  const [isMobile, setIsMobile] = useState(false)
  const pdfContainerRef = useRef<HTMLDivElement>(null)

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
      setViewerError("")
      setDownloadError("")
    }
  }, [isOpen, resumeUrl])

  useEffect(() => {
    if (!isOpen || !resumeUrl || !pdfContainerRef.current) return
    let cancelled = false
    let pdfDocument: any
    let loadingTask: any

    const renderPdf = async () => {
      setIsLoading(true)
      setViewerError("")
      const container = pdfContainerRef.current
      if (!container) return
      container.replaceChildren()

      try {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs")
        pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`
        loadingTask = pdfjs.getDocument({ url: resumeUrl, withCredentials: false })
        pdfDocument = await loadingTask.promise
        if (cancelled) return

        for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber += 1) {
          const page = await pdfDocument.getPage(pageNumber)
          if (cancelled) return
          const baseViewport = page.getViewport({ scale: 1 })
          const availableWidth = Math.max(container.clientWidth - (isMobile ? 16 : 32), 280)
          const scale = Math.min(1.5, availableWidth / baseViewport.width)
          const viewport = page.getViewport({ scale })
          const canvas = document.createElement("canvas")
          canvas.className = "mx-auto mb-4 block max-w-full rounded-sm bg-white shadow-xl last:mb-0"
          canvas.width = Math.ceil(viewport.width)
          canvas.height = Math.ceil(viewport.height)
          canvas.setAttribute("aria-label", `Resume page ${pageNumber}`)
          container.appendChild(canvas)
          await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise
        }
        if (!cancelled) setIsLoading(false)
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to render resume PDF:", error)
          setViewerError("The PDF preview could not be loaded on this device. Use Save PDF to view it in your browser.")
          setIsLoading(false)
        }
      }
    }

    renderPdf()
    return () => {
      cancelled = true
      loadingTask?.destroy?.()
      pdfDocument?.destroy?.()
      if (pdfContainerRef.current) pdfContainerRef.current.replaceChildren()
    }
  }, [isOpen, resumeUrl, isMobile])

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
                <div className="min-w-0"><h2 id="resume-preview-title" className="truncate font-semibold text-white">Daniel Thatu — Resume</h2><p className="text-xs text-slate-400">Preview the latest uploaded resume</p></div>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={handleDownload} className="inline-flex items-center gap-2 rounded-xl border border-purple-300/30 bg-gradient-to-r from-purple-600 to-pink-600 px-3 py-2 text-sm font-semibold text-white shadow-lg shadow-purple-950/30 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300 sm:px-4"><Download size={15} /><span>{isMobile ? "Save PDF" : "Download PDF"}</span></button>
                <button type="button" onClick={onClose} aria-label="Close resume preview" className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"><X size={20} /></button>
              </div>
            </header>
            <div className="relative min-h-0 flex-1 overflow-y-auto bg-slate-800 p-2 sm:p-4">
              {isLoading && <div className="absolute inset-0 z-10 flex items-center justify-center gap-2 bg-slate-900 text-slate-300"><Loader2 className="animate-spin" size={20} /> Loading preview…</div>}
              <div ref={pdfContainerRef} className="mx-auto w-full max-w-4xl" aria-label="Rendered resume PDF pages" />
              {viewerError && !isLoading && <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center text-center"><FileText className="mb-4 text-slate-500" size={48} /><p className="text-sm leading-6 text-slate-300">{viewerError}</p><button type="button" onClick={handleDownload} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2.5 text-sm font-semibold text-white"><Download size={16} /> Save PDF</button></div>}
            </div>
            {downloadError && <p className="border-t border-white/10 px-4 py-2 text-sm text-amber-300">{downloadError}</p>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
