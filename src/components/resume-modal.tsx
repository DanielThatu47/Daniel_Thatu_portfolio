"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  X,
  Download,
  Loader2,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  AlertCircle,
  FileText,
  MoreHorizontal,
} from "lucide-react"

interface ResumeModalProps {
  isOpen: boolean
  onClose: () => void
  resumeUrl: string
}

export default function ResumeModal({ isOpen, onClose, resumeUrl }: ResumeModalProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [scale, setScale] = useState(1.0)
  const [rotation, setRotation] = useState(0)
  const [viewMode, setViewMode] = useState<"pdfjs" | "iframe" | "fallback">("pdfjs")
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [pdfDoc, setPdfDoc] = useState<any>(null)
  const [renderTask, setRenderTask] = useState<any>(null)
  const [isMobile, setIsMobile] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  useEffect(() => {
    // Detect mobile device and browser
    const checkMobile = () => {
      const userAgent = navigator.userAgent.toLowerCase()
      const isMobileDevice = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent)
      const isSmallScreen = window.innerWidth <= 768
      return isMobileDevice || isSmallScreen
    }

    setIsMobile(checkMobile())

    if (isOpen) {
      // Try PDF.js first, then fallback to iframe
      loadPdfViewer()
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = "unset"
      cleanup()
    }

    return () => {
      document.body.style.overflow = "unset"
      cleanup()
    }
  }, [isOpen])

  const cleanup = () => {
    if (renderTask) {
      renderTask.cancel()
      setRenderTask(null)
    }
    if (pdfDoc) {
      pdfDoc.destroy()
      setPdfDoc(null)
    }
  }

  const loadPdfViewer = async () => {
    setIsLoading(true)
    setHasError(false)
    setErrorMessage("")

    // For mobile Chrome or if PDF.js fails, use iframe directly
    if (isMobile && navigator.userAgent.includes("Chrome")) {
      setViewMode("iframe")
      setIsLoading(false)
      return
    }

    try {
      // Try to load PDF.js
      const pdfjsLib = await import("pdfjs-dist")

      // Set up worker - try multiple CDN sources
      const workerSources = [
        `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`,
        `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`,
        `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`,
      ]

      let workerLoaded = false
      for (const workerSrc of workerSources) {
        try {
          pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc
          workerLoaded = true
          break
        } catch (error) {
          console.warn(`Failed to load worker from ${workerSrc}:`, error)
        }
      }

      if (!workerLoaded) {
        throw new Error("Could not load PDF.js worker")
      }

      // Load the PDF document
      const loadingTask = pdfjsLib.getDocument({
        url: resumeUrl,
        cMapUrl: `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/cmaps/`,
        cMapPacked: true,
        enableXfa: true,
        verbosity: 0,
      })

      const pdf = await loadingTask.promise

      setPdfDoc(pdf)
      setTotalPages(pdf.numPages)
      setCurrentPage(1)
      setViewMode("pdfjs")

      // Calculate initial scale
      const initialScale = isMobile ? 0.8 : 1.0
      setScale(initialScale)

      // Render first page
      await renderPage(pdf, 1, initialScale)
      setIsLoading(false)
    } catch (error) {
      console.error("PDF.js failed, falling back to iframe:", error)
      setErrorMessage(`PDF.js failed: ${error instanceof Error ? error.message : "Unknown error"}`)

      // Fallback to iframe
      setViewMode("iframe")
      setIsLoading(false)
    }
  }

  const renderPage = async (pdf: any, pageNumber: number, customScale?: number) => {
    if (!canvasRef.current || viewMode !== "pdfjs") return

    try {
      // Cancel previous render task
      if (renderTask) {
        renderTask.cancel()
      }

      const page = await pdf.getPage(pageNumber)
      const canvas = canvasRef.current
      const context = canvas.getContext("2d")

      if (!context) return

      // Calculate scale based on container width
      const container = containerRef.current
      if (container) {
        const containerWidth = container.clientWidth - 40
        const viewport = page.getViewport({ scale: 1, rotation })
        const currentScale = customScale || scale
        const calculatedScale = Math.min(containerWidth / viewport.width, currentScale)

        const scaledViewport = page.getViewport({
          scale: calculatedScale,
          rotation,
        })

        // Set canvas dimensions with device pixel ratio
        const devicePixelRatio = window.devicePixelRatio || 1
        canvas.height = scaledViewport.height * devicePixelRatio
        canvas.width = scaledViewport.width * devicePixelRatio
        canvas.style.width = `${scaledViewport.width}px`
        canvas.style.height = `${scaledViewport.height}px`

        context.scale(devicePixelRatio, devicePixelRatio)
        context.clearRect(0, 0, canvas.width, canvas.height)

        // Render the page
        const renderContext = {
          canvasContext: context,
          viewport: scaledViewport,
        }

        const task = page.render(renderContext)
        setRenderTask(task)
        await task.promise
        setRenderTask(null)
      }
    } catch (error: any) {
      if (error.name !== "RenderingCancelledException") {
        console.error("Error rendering page:", error)
      }
    }
  }

  const handlePageChange = async (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages && pdfDoc && viewMode === "pdfjs") {
      setCurrentPage(newPage)
      await renderPage(pdfDoc, newPage)
    }
  }

  const handleZoom = async (newScale: number) => {
    if (viewMode !== "pdfjs") return

    const clampedScale = Math.max(0.5, Math.min(3.0, newScale))
    setScale(clampedScale)
    if (pdfDoc) {
      await renderPage(pdfDoc, currentPage, clampedScale)
    }
  }

  const handleRotate = async () => {
    if (viewMode !== "pdfjs") return

    const newRotation = (rotation + 90) % 360
    setRotation(newRotation)
    if (pdfDoc) {
      await renderPage(pdfDoc, currentPage)
    }
  }

  const handleDownload = async () => {
    setIsDownloading(true)
    try {
      const response = await fetch("/api/download-resume")
      if (response.ok) {
        const result = await response.json()
        if (result.data?.file_url) {
          const downloadUrl = result.data.file_url
          const filename = result.data.filename || "Daniel_Thatu_Resume.pdf"

          // For Supabase storage URLs, fetch as blob first for reliable downloads
          if (downloadUrl.includes("supabase")) {
            const fileResponse = await fetch(downloadUrl)
            if (fileResponse.ok) {
              const blob = await fileResponse.blob()
              const url = window.URL.createObjectURL(blob)

              const link = document.createElement("a")
              link.href = url
              link.download = filename
              document.body.appendChild(link)
              link.click()
              document.body.removeChild(link)

              window.URL.revokeObjectURL(url)
            } else {
              throw new Error("Failed to fetch file from storage")
            }
          } else {
            // For regular URLs, use direct download
            const link = document.createElement("a")
            link.href = downloadUrl
            link.download = filename
            link.target = "_blank"
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
          }
        } else {
          throw new Error("Failed to get download URL")
        }
      } else {
        throw new Error("Download API failed")
      }
    } catch (error) {
      console.error("Download failed:", error)
      // Fallback: open in new tab
      window.open(resumeUrl, "_blank")
    } finally {
      setIsDownloading(false)
    }
  }

  const handleOpenInNewTab = () => {
    window.open(resumeUrl, "_blank")
  }

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen)
  }

  const switchToIframe = () => {
    cleanup()
    setViewMode("iframe")
    setHasError(false)
    setShowMobileMenu(false)
  }

  const retryPdfJs = () => {
    setViewMode("pdfjs")
    setHasError(false)
    setShowMobileMenu(false)
    loadPdfViewer()
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  // Re-render when container size changes (PDF.js only)
  useEffect(() => {
    const handleResize = () => {
      if (pdfDoc && !isLoading && viewMode === "pdfjs") {
        renderPage(pdfDoc, currentPage)
      }
    }

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [pdfDoc, currentPage, scale, rotation, isLoading, viewMode])

  // Generate different iframe URLs for better compatibility
  const getIframeUrl = () => {
    const baseUrl = resumeUrl

    // For Google Drive links
    if (baseUrl.includes("drive.google.com")) {
      return baseUrl.replace("/view", "/preview")
    }

    // For Supabase or direct PDF URLs
    if (baseUrl.includes(".pdf")) {
      // Try Google Docs Viewer as fallback for mobile
      if (isMobile) {
        return `https://docs.google.com/viewer?url=${encodeURIComponent(baseUrl)}&embedded=true`
      }
      // Standard PDF viewer parameters
      return `${baseUrl}#toolbar=1&navpanes=1&scrollbar=1&view=FitH&zoom=page-width`
    }

    return baseUrl
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className={`fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm ${
            isFullscreen ? "p-0" : "p-2 sm:p-4"
          }`}
          onClick={handleBackdropClick}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className={`relative bg-gray-900 border border-gray-700 shadow-2xl overflow-hidden ${
              isFullscreen ? "w-full h-full rounded-none" : "w-full max-w-7xl h-[95vh] rounded-2xl sm:rounded-3xl"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header with Controls */}
            <div className="flex flex-col border-b border-gray-700 bg-gray-800/80 backdrop-blur-sm">
              {/* Top Row - Title and Essential Controls */}
              <div className="flex items-center justify-between p-3 sm:p-4">
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg sm:text-xl font-bold text-white truncate">Resume Preview</h2>
                  <div className="flex items-center space-x-2 mt-1">
                    <p className="text-gray-400 text-xs sm:text-sm truncate">Daniel Thatu - Full Stack Developer</p>
                    {viewMode === "iframe" && (
                      <span className="hidden sm:inline-block px-2 py-1 bg-blue-900/30 text-blue-300 text-xs rounded-full whitespace-nowrap">
                        Browser Viewer
                      </span>
                    )}
                    {viewMode === "pdfjs" && (
                      <span className="hidden sm:inline-block px-2 py-1 bg-green-900/30 text-green-300 text-xs rounded-full whitespace-nowrap">
                        PDF.js
                      </span>
                    )}
                  </div>
                </div>

                {/* Essential Controls - Always Visible */}
                <div className="flex items-center space-x-1 sm:space-x-2 ml-2">
                  {/* Mobile Menu Toggle */}
                  <button
                    onClick={() => setShowMobileMenu(!showMobileMenu)}
                    className="sm:hidden p-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white transition-all duration-200"
                    title="More Options"
                  >
                    <MoreHorizontal size={16} />
                  </button>

                  {/* Download Button - Always Visible */}
                  <motion.button
                    onClick={handleDownload}
                    disabled={isDownloading}
                    whileHover={{ scale: isDownloading ? 1 : 1.05 }}
                    whileTap={{ scale: isDownloading ? 1 : 0.95 }}
                    className={`flex items-center space-x-1 sm:space-x-2 px-2 sm:px-4 py-2 rounded-lg font-medium text-xs sm:text-sm transition-all duration-200 ${
                      isDownloading
                        ? "bg-gray-600 cursor-not-allowed text-gray-400"
                        : "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
                    }`}
                  >
                    {isDownloading ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        <span className="hidden sm:inline">Downloading...</span>
                      </>
                    ) : (
                      <>
                        <Download size={14} />
                        <span className="hidden sm:inline">Download</span>
                      </>
                    )}
                  </motion.button>

                  {/* Close Button - Always Visible */}
                  <motion.button
                    onClick={onClose}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="p-2 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-400 hover:text-red-300 transition-all duration-200"
                    title="Close"
                  >
                    <X size={18} />
                  </motion.button>
                </div>
              </div>

              {/* Desktop Controls Row */}
              <div className="hidden sm:flex items-center justify-between px-4 pb-4 space-x-4">
                <div className="flex items-center space-x-2">
                  {/* PDF.js Controls - Only show if PDF.js is active */}
                  {viewMode === "pdfjs" && !isLoading && !hasError && totalPages > 0 && (
                    <>
                      {/* Page Navigation */}
                      {totalPages > 1 && (
                        <div className="flex items-center space-x-2 bg-gray-700 rounded-lg px-3 py-1">
                          <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage <= 1}
                            className="p-1 text-gray-300 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <ChevronLeft size={16} />
                          </button>
                          <span className="text-sm text-gray-300 min-w-[60px] text-center">
                            {currentPage} / {totalPages}
                          </span>
                          <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage >= totalPages}
                            className="p-1 text-gray-300 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <ChevronRight size={16} />
                          </button>
                        </div>
                      )}

                      {/* Zoom Controls */}
                      <div className="flex items-center space-x-1 bg-gray-700 rounded-lg px-2 py-1">
                        <button
                          onClick={() => handleZoom(scale - 0.25)}
                          disabled={scale <= 0.5}
                          className="p-1 text-gray-300 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Zoom Out"
                        >
                          <ZoomOut size={16} />
                        </button>
                        <span className="text-xs text-gray-300 min-w-[40px] text-center">
                          {Math.round(scale * 100)}%
                        </span>
                        <button
                          onClick={() => handleZoom(scale + 0.25)}
                          disabled={scale >= 3.0}
                          className="p-1 text-gray-300 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Zoom In"
                        >
                          <ZoomIn size={16} />
                        </button>
                      </div>

                      {/* Rotate Button */}
                      <button
                        onClick={handleRotate}
                        className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white transition-all duration-200"
                        title="Rotate"
                      >
                        <RotateCw size={16} />
                      </button>
                    </>
                  )}

                  {/* View Mode Switcher */}
                  {!isLoading && (
                    <div className="flex items-center space-x-1 bg-gray-700 rounded-lg p-1">
                      <button
                        onClick={retryPdfJs}
                        className={`px-3 py-1 rounded text-xs transition-all duration-200 ${
                          viewMode === "pdfjs"
                            ? "bg-green-600 text-white"
                            : "text-gray-300 hover:text-white hover:bg-gray-600"
                        }`}
                        title="PDF.js Viewer"
                      >
                        PDF.js
                      </button>
                      <button
                        onClick={switchToIframe}
                        className={`px-3 py-1 rounded text-xs transition-all duration-200 ${
                          viewMode === "iframe"
                            ? "bg-blue-600 text-white"
                            : "text-gray-300 hover:text-white hover:bg-gray-600"
                        }`}
                        title="Browser Viewer"
                      >
                        Browser
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  {/* Open in New Tab */}
                  <motion.button
                    onClick={handleOpenInNewTab}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition-all duration-200"
                  >
                    <ExternalLink size={14} />
                    <span>New Tab</span>
                  </motion.button>

                  {/* Fullscreen Toggle */}
                  <button
                    onClick={toggleFullscreen}
                    className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white transition-all duration-200"
                    title={`${isFullscreen ? "Exit" : "Enter"} Fullscreen`}
                  >
                    {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                  </button>
                </div>
              </div>

              {/* Mobile Controls Menu */}
              <AnimatePresence>
                {showMobileMenu && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="sm:hidden border-t border-gray-700 bg-gray-800/90"
                  >
                    <div className="p-3 space-y-3">
                      {/* PDF.js Controls for Mobile */}
                      {viewMode === "pdfjs" && !isLoading && !hasError && totalPages > 0 && (
                        <div className="space-y-3">
                          {/* Page Navigation */}
                          {totalPages > 1 && (
                            <div className="flex items-center justify-center">
                              <div className="flex items-center space-x-3 bg-gray-700 rounded-lg px-4 py-2">
                                <button
                                  onClick={() => handlePageChange(currentPage - 1)}
                                  disabled={currentPage <= 1}
                                  className="p-2 text-gray-300 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  <ChevronLeft size={18} />
                                </button>
                                <span className="text-sm text-gray-300 min-w-[80px] text-center font-medium">
                                  Page {currentPage} of {totalPages}
                                </span>
                                <button
                                  onClick={() => handlePageChange(currentPage + 1)}
                                  disabled={currentPage >= totalPages}
                                  className="p-2 text-gray-300 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  <ChevronRight size={18} />
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Zoom and Rotate Controls */}
                          <div className="flex items-center justify-center space-x-3">
                            {/* Zoom Controls */}
                            <div className="flex items-center space-x-2 bg-gray-700 rounded-lg px-3 py-2">
                              <button
                                onClick={() => handleZoom(scale - 0.25)}
                                disabled={scale <= 0.5}
                                className="p-2 text-gray-300 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Zoom Out"
                              >
                                <ZoomOut size={18} />
                              </button>
                              <span className="text-sm text-gray-300 min-w-[50px] text-center font-medium">
                                {Math.round(scale * 100)}%
                              </span>
                              <button
                                onClick={() => handleZoom(scale + 0.25)}
                                disabled={scale >= 3.0}
                                className="p-2 text-gray-300 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Zoom In"
                              >
                                <ZoomIn size={18} />
                              </button>
                            </div>

                            {/* Rotate Button */}
                            <button
                              onClick={handleRotate}
                              className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white transition-all duration-200"
                              title="Rotate"
                            >
                              <RotateCw size={18} />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* View Mode and Actions */}
                      <div className="space-y-3">
                        {/* View Mode Switcher */}
                        {!isLoading && (
                          <div className="flex justify-center">
                            <div className="flex items-center bg-gray-700 rounded-lg p-1">
                              <button
                                onClick={retryPdfJs}
                                className={`flex items-center space-x-2 px-4 py-2 rounded text-sm transition-all duration-200 ${
                                  viewMode === "pdfjs"
                                    ? "bg-green-600 text-white"
                                    : "text-gray-300 hover:text-white hover:bg-gray-600"
                                }`}
                              >
                                <FileText size={16} />
                                <span>PDF.js</span>
                              </button>
                              <button
                                onClick={switchToIframe}
                                className={`flex items-center space-x-2 px-4 py-2 rounded text-sm transition-all duration-200 ${
                                  viewMode === "iframe"
                                    ? "bg-blue-600 text-white"
                                    : "text-gray-300 hover:text-white hover:bg-gray-600"
                                }`}
                              >
                                <ExternalLink size={16} />
                                <span>Browser</span>
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex space-x-2">
                          <motion.button
                            onClick={handleOpenInNewTab}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition-all duration-200"
                          >
                            <ExternalLink size={16} />
                            <span>Open in New Tab</span>
                          </motion.button>

                          <button
                            onClick={toggleFullscreen}
                            className="px-4 py-3 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white transition-all duration-200"
                            title={`${isFullscreen ? "Exit" : "Enter"} Fullscreen`}
                          >
                            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* PDF Content */}
            <div
              ref={containerRef}
              className="relative h-[calc(100%-80px)] sm:h-[calc(100%-120px)] overflow-auto bg-gray-800"
            >
              {/* Loading State */}
              <AnimatePresence>
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 z-10"
                  >
                    <div className="flex flex-col items-center space-y-6">
                      <div className="relative">
                        <div className="w-16 sm:w-20 h-16 sm:h-20 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
                      </div>
                      <div className="text-center px-4">
                        <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">Loading PDF</h3>
                        <p className="text-gray-400 text-sm sm:text-base">
                          {viewMode === "pdfjs" ? "Initializing PDF.js..." : "Loading viewer..."}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Error State with Options */}
              <AnimatePresence>
                {hasError && !isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 z-10 p-4 sm:p-8"
                  >
                    <div className="text-center max-w-md">
                      <AlertCircle size={48} className="mx-auto text-red-400 mb-4" />
                      <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">PDF Viewer Error</h3>
                      <p className="text-gray-400 mb-4 text-sm sm:text-base">
                        {errorMessage || "Unable to load PDF viewer"}
                      </p>
                      <div className="flex flex-col space-y-3 sm:flex-row sm:space-y-0 sm:space-x-3 justify-center">
                        <button
                          onClick={switchToIframe}
                          className="flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors duration-200 text-sm"
                        >
                          <FileText size={16} />
                          <span>Try Browser Viewer</span>
                        </button>
                        <button
                          onClick={retryPdfJs}
                          className="flex items-center justify-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors duration-200 text-sm"
                        >
                          <RotateCw size={16} />
                          <span>Retry PDF.js</span>
                        </button>
                        <button
                          onClick={handleOpenInNewTab}
                          className="flex items-center justify-center space-x-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors duration-200 text-sm"
                        >
                          <ExternalLink size={16} />
                          <span>Open in New Tab</span>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* PDF.js Canvas */}
              {viewMode === "pdfjs" && !isLoading && !hasError && (
                <div className="flex items-center justify-center p-2 sm:p-4 min-h-full">
                  <motion.canvas
                    ref={canvasRef}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                    className="max-w-full max-h-full shadow-2xl rounded-2xl bg-white"
                    style={{
                      display: "block",
                      margin: "0 auto",
                    }}
                  />
                </div>
              )}

              {/* Iframe Viewer */}
              {viewMode === "iframe" && !isLoading && (
                <motion.iframe
                  ref={iframeRef}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  src={getIframeUrl()}
                  className="w-full h-full border-0 bg-white rounded-2xl"
                  title="Resume Preview"
                  onLoad={() => console.log("Iframe loaded successfully")}
                  onError={() => {
                    console.log("Iframe failed to load")
                    setHasError(true)
                    setErrorMessage("Browser viewer failed to load")
                  }}
                />
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
