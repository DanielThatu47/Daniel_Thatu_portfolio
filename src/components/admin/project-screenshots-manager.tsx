"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Upload, ImageIcon, Trash2, Edit3, Eye, Star, Save, X, Plus, ArrowUp, ArrowDown } from "lucide-react"
import ProjectScreenshotsConnectionTest from "./project-screenshots-connection-test"
import NotificationModal from "./notification-modal"

interface ProjectScreenshot {
  id: string
  project_id: string
  title: string
  description?: string
  image_url: string
  image_filename: string
  display_order: number
  is_featured: boolean
  created_at: string
}

const legacyProjects = [
  { id: "stock-prediction-system", name: "Stock Prediction System" },
  { id: "ai-quiz-generator", name: "AI Quiz Generator System" },
  { id: "ngo-management-system", name: "NGO Management System" },
]

export default function ProjectScreenshotsManager() {
  const [projects, setProjects] = useState(legacyProjects)
  const [selectedProject, setSelectedProject] = useState("")
  const [screenshots, setScreenshots] = useState<ProjectScreenshot[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [uploadForm, setUploadForm] = useState({
    title: "",
    description: "",
    is_featured: false,
  })
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    display_order: 0,
    is_featured: false,
  })
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [notification, setNotification] = useState<{
    type: "success" | "error" | null
    message: string
    isOpen: boolean
  }>({ type: null, message: "", isOpen: false })

  useEffect(() => {
    fetch("/api/projects").then((response) => response.ok ? response.json() : { projects: [] }).then((data) => {
      if (data.projects?.length) setProjects(data.projects.map((project: any) => ({ id: project.id, name: project.title })))
    }).catch(() => undefined)
  }, [])

  // Custom notification function
  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message, isOpen: true })
  }

  const closeNotification = () => {
    setNotification({ type: null, message: "", isOpen: false })
  }

  useEffect(() => {
    if (selectedProject) {
      fetchScreenshots()
    } else {
      setScreenshots([])
    }
  }, [selectedProject])

  const fetchScreenshots = async () => {
    if (!selectedProject) return

    setIsLoading(true)
    try {
      const response = await fetch(`/api/project-screenshots?project_id=${selectedProject}`)
      const data = await response.json()

      if (response.ok) {
        setScreenshots(data.screenshots || [])
      } else {
        showNotification("error", data.error || "Failed to fetch screenshots")
      }
    } catch (error) {
      console.error("Failed to fetch screenshots:", error)
      showNotification("error", "Network error while fetching screenshots")
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith("image/")) {
      showNotification("error", "Only image files are allowed")
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      showNotification("error", "File size must be less than 10MB")
      return
    }

    setSelectedFile(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  const getNextDisplayOrder = () => {
    if (screenshots.length === 0) return 1
    const maxOrder = Math.max(...screenshots.map((s) => s.display_order))
    return maxOrder + 1
  }

  const handleUpload = async () => {
    if (!selectedProject || !selectedFile || !uploadForm.title.trim()) {
      showNotification("error", "Please select a project, file, and enter a title")
      return
    }

    // If this is going to be featured, warn about replacement
    if (uploadForm.is_featured) {
      const existingFeatured = screenshots.find((s) => s.is_featured)
      if (existingFeatured) {
        const confirmReplace = confirm(
          `This will replace the current featured screenshot "${existingFeatured.title}". Continue?`,
        )
        if (!confirmReplace) return
      }
    }

    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append("project_id", selectedProject)
      formData.append("title", uploadForm.title.trim())
      formData.append("description", uploadForm.description.trim())
      formData.append("display_order", uploadForm.is_featured ? "0" : getNextDisplayOrder().toString())
      formData.append("is_featured", uploadForm.is_featured.toString())
      formData.append("image", selectedFile, selectedFile.name)

      const response = await fetch("/api/project-screenshots", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (response.ok && data.success) {
        showNotification(
          "success",
          uploadForm.is_featured
            ? "Featured screenshot uploaded successfully! This will now appear in the projects section."
            : data.message || "Screenshot uploaded successfully!",
        )
        setUploadForm({ title: "", description: "", is_featured: false })
        setSelectedFile(null)
        const fileInput = document.getElementById("file-input") as HTMLInputElement
        if (fileInput) fileInput.value = ""
        await fetchScreenshots()
      } else {
        showNotification("error", data.error || "Upload failed")
      }
    } catch (error) {
      console.error("Upload error:", error)
      showNotification("error", "Upload failed - please try again")
    } finally {
      setIsUploading(false)
    }
  }

  const handleEdit = (screenshot: ProjectScreenshot) => {
    setEditingId(screenshot.id)
    setEditForm({
      title: screenshot.title,
      description: screenshot.description || "",
      display_order: screenshot.display_order,
      is_featured: screenshot.is_featured,
    })
  }

  const handleSaveEdit = async () => {
    if (!editingId) return

    // If changing to featured, warn about replacement
    const currentScreenshot = screenshots.find((s) => s.id === editingId)
    if (editForm.is_featured && !currentScreenshot?.is_featured) {
      const existingFeatured = screenshots.find((s) => s.is_featured && s.id !== editingId)
      if (existingFeatured) {
        const confirmReplace = confirm(
          `This will replace the current featured screenshot "${existingFeatured.title}". Continue?`,
        )
        if (!confirmReplace) return
      }
    }

    try {
      const response = await fetch(`/api/project-screenshots?id=${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        showNotification(
          "success",
          editForm.is_featured
            ? "Screenshot updated and set as featured! This will now appear in the projects section."
            : data.message || "Screenshot updated successfully!",
        )
        setEditingId(null)
        await fetchScreenshots()
      } else {
        showNotification("error", data.error || "Update failed")
      }
    } catch (error) {
      console.error("Update error:", error)
      showNotification("error", "Network error. Please try again.")
    }
  }

  const handleDelete = async (id: string) => {
    const screenshot = screenshots.find((s) => s.id === id)
    const confirmMessage = screenshot?.is_featured
      ? `Are you sure you want to delete the featured screenshot "${screenshot.title}"? This will remove it from the projects section.`
      : "Are you sure you want to delete this screenshot?"

    if (!confirm(confirmMessage)) return

    try {
      const response = await fetch(`/api/project-screenshots?id=${id}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (response.ok && data.success) {
        showNotification(
          "success",
          screenshot?.is_featured
            ? "Featured screenshot deleted successfully! The projects section will no longer show this image."
            : data.message || "Screenshot deleted successfully!",
        )
        await fetchScreenshots()
      } else {
        showNotification("error", data.error || "Delete failed")
      }
    } catch (error) {
      console.error("Delete error:", error)
      showNotification("error", "Network error. Please try again.")
    }
  }

  const handleMoveUp = async (screenshot: ProjectScreenshot) => {
    const currentIndex = screenshots.findIndex((s) => s.id === screenshot.id)
    if (currentIndex <= 0) return

    const prevScreenshot = screenshots[currentIndex - 1]

    try {
      // Swap display orders
      await Promise.all([
        fetch(`/api/project-screenshots?id=${screenshot.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: screenshot.title,
            description: screenshot.description,
            display_order: prevScreenshot.display_order,
            is_featured: screenshot.is_featured,
          }),
        }),
        fetch(`/api/project-screenshots?id=${prevScreenshot.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: prevScreenshot.title,
            description: prevScreenshot.description,
            display_order: screenshot.display_order,
            is_featured: prevScreenshot.is_featured,
          }),
        }),
      ])

      await fetchScreenshots()
      showNotification("success", "Screenshot order updated successfully!")
    } catch (error) {
      console.error("Move up error:", error)
      showNotification("error", "Failed to update order")
    }
  }

  const handleMoveDown = async (screenshot: ProjectScreenshot) => {
    const currentIndex = screenshots.findIndex((s) => s.id === screenshot.id)
    if (currentIndex >= screenshots.length - 1) return

    const nextScreenshot = screenshots[currentIndex + 1]

    try {
      // Swap display orders
      await Promise.all([
        fetch(`/api/project-screenshots?id=${screenshot.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: screenshot.title,
            description: screenshot.description,
            display_order: nextScreenshot.display_order,
            is_featured: screenshot.is_featured,
          }),
        }),
        fetch(`/api/project-screenshots?id=${nextScreenshot.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: nextScreenshot.title,
            description: nextScreenshot.description,
            display_order: screenshot.display_order,
            is_featured: nextScreenshot.is_featured,
          }),
        }),
      ])

      await fetchScreenshots()
      showNotification("success", "Screenshot order updated successfully!")
    } catch (error) {
      console.error("Move down error:", error)
      showNotification("error", "Failed to update order")
    }
  }

  const featuredScreenshot = screenshots.find((s) => s.is_featured)

  return (
    <>
      <div className="w-full mx-auto px-2 sm:px-4 lg:px-6">
        <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-3 sm:p-4 lg:p-6 border border-gray-800">
          <h2 className="text-xl sm:text-2xl font-bold text-white mb-4 sm:mb-6">Project Screenshots Manager</h2>

          {/* Connection Test */}
          <ProjectScreenshotsConnectionTest />

          {/* Project Selection */}
          <div className="mb-4 sm:mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">Select Project</label>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white text-sm sm:text-base"
            >
              <option value="">Choose a project...</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          {selectedProject && (
            <>
              {/* Featured Screenshot Info */}
              {featuredScreenshot && (
                <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-yellow-900/20 border border-yellow-800 rounded-2xl">
                  <div className="flex items-start space-x-3">
                    <Star size={20} className="text-yellow-500 flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-yellow-300 font-medium text-sm sm:text-base">Current Featured Screenshot</h4>
                      <p className="text-yellow-200 text-xs sm:text-sm mt-1">
                        "{featuredScreenshot.title}" is currently displayed in the projects section
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Upload Section */}
              <div className="mb-4 sm:mb-6 p-3 sm:p-4 lg:p-5 bg-gray-800/50 rounded-2xl border border-gray-700">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center">
                  <Plus size={20} className="mr-2" />
                  Add New Screenshot
                </h3>

                {/* File Upload */}
                <div
                  className={`border-2 border-dashed rounded-2xl p-4 sm:p-6 text-center transition-all duration-300 mb-4 ${
                    isDragging
                      ? "border-purple-500 bg-purple-500/10"
                      : "border-gray-600 hover:border-purple-500 hover:bg-purple-500/5"
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <div className="flex flex-col items-center space-y-4">
                    <div className="p-3 sm:p-4 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600">
                      <Upload size={24} className="text-white sm:w-8 sm:h-8" />
                    </div>
                    <div>
                      <p className="text-base sm:text-lg font-medium text-white mb-2">Drop your screenshot here</p>
                      <p className="text-sm sm:text-base text-gray-400 mb-4">or click to browse files</p>
                      <input
                        id="file-input"
                        type="file"
                        accept="image/*"
                        onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                        className="hidden"
                      />
                      <button
                        onClick={() => document.getElementById("file-input")?.click()}
                        className="bg-gray-800 hover:bg-gray-700 px-4 sm:px-6 py-2 rounded-2xl text-white transition-colors duration-200 text-sm sm:text-base"
                      >
                        Browse Files
                      </button>
                    </div>
                  </div>
                </div>

                {selectedFile && (
                  <div className="mb-4 p-3 sm:p-4 bg-gray-800/50 rounded-2xl border border-gray-700">
                    <div className="flex items-center space-x-3">
                      <ImageIcon size={20} className="text-purple-400 flex-shrink-0 sm:w-6 sm:h-6" />
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium text-sm sm:text-base truncate">{selectedFile.name}</p>
                        <p className="text-gray-400 text-xs sm:text-sm">
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • {selectedFile.type}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Upload Form */}
                <div className="space-y-4 sm:space-y-5">
                  {/* Title - Full width */}
                  <div className="w-full">
                    <label className="block text-sm font-medium text-gray-300 mb-2">Title *</label>
                    <input
                      type="text"
                      value={uploadForm.title}
                      onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white text-sm sm:text-base"
                      placeholder="Screenshot title"
                      maxLength={500}
                    />
                  </div>

                  {/* Description - Full width with increased limit */}
                  <div className="w-full">
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Description
                      <span className="text-xs text-gray-500 ml-2">
                        ({uploadForm.description.length}/3000 characters)
                      </span>
                    </label>
                    <textarea
                      value={uploadForm.description}
                      onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white resize-none text-sm sm:text-base"
                      rows={4}
                      placeholder="Optional description (supports detailed explanations)"
                      maxLength={3000}
                    />
                  </div>

                  {/* Featured Checkbox - Enhanced */}
                  <div className="w-full">
                    <div className="flex items-start space-x-3 p-3 sm:p-4 bg-gray-800/30 rounded-2xl border border-gray-700">
                      <input
                        type="checkbox"
                        id="is_featured"
                        checked={uploadForm.is_featured}
                        onChange={(e) => setUploadForm({ ...uploadForm, is_featured: e.target.checked })}
                        className="w-4 h-4 text-purple-600 bg-gray-800 border-gray-600 rounded focus:ring-purple-500 mt-1"
                      />
                      <div className="flex-1">
                        <label htmlFor="is_featured" className="text-sm sm:text-base text-gray-300 font-medium">
                          Mark as featured screenshot
                        </label>
                        <p className="text-xs sm:text-sm text-gray-400 mt-1">
                          Featured screenshots appear in the main projects section and are automatically ordered first.
                          Only one screenshot per project can be featured.
                        </p>
                        {featuredScreenshot && uploadForm.is_featured && (
                          <p className="text-xs text-yellow-400 mt-2">
                            ⚠️ This will replace "{featuredScreenshot.title}" as the featured screenshot
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Upload Button - Full width */}
                  <button
                    onClick={handleUpload}
                    disabled={isUploading || !selectedFile || !uploadForm.title.trim()}
                    className={`w-full flex items-center justify-center space-x-2 px-6 py-3 sm:py-4 rounded-2xl font-medium transition-all duration-200 text-sm sm:text-base ${
                      isUploading || !selectedFile || !uploadForm.title.trim()
                        ? "bg-gray-600 cursor-not-allowed text-gray-400"
                        : "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                    }`}
                  >
                    {isUploading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload size={20} />
                        <span>Upload Screenshot</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Screenshots List */}
              <div>
                <h3 className="text-lg font-bold text-white mb-4 flex items-center">
                  <ImageIcon size={20} className="mr-2" />
                  Existing Screenshots ({screenshots.length})
                  {featuredScreenshot && <span className="ml-2 text-sm text-yellow-400 font-normal">• 1 Featured</span>}
                </h3>

                {isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
                    <p className="text-gray-400">Loading screenshots...</p>
                  </div>
                ) : screenshots.length === 0 ? (
                  <div className="text-center py-8">
                    <ImageIcon size={48} className="mx-auto text-gray-600 mb-4" />
                    <p className="text-gray-400">No screenshots uploaded yet.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                    {screenshots.map((screenshot, index) => (
                      <div
                        key={screenshot.id}
                        className={`bg-gray-800/50 rounded-2xl border overflow-hidden ${
                          screenshot.is_featured ? "border-yellow-500 ring-2 ring-yellow-500/20" : "border-gray-700"
                        }`}
                      >
                        <div className="aspect-video bg-gray-800 relative rounded-t-2xl overflow-hidden">
                          <img
                            src={screenshot.image_url || "/placeholder.svg"}
                            alt={screenshot.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement
                              target.src = "/placeholder.svg?height=200&width=300&text=Image+Not+Found"
                            }}
                          />
                          {screenshot.is_featured && (
                            <div className="absolute top-2 right-2 bg-yellow-500 text-black px-2 py-1 rounded-full text-xs font-bold flex items-center space-x-1">
                              <Star size={12} />
                              <span>FEATURED</span>
                            </div>
                          )}
                          {/* Order controls */}
                          <div className="absolute top-2 left-2 flex flex-col space-y-1">
                            <button
                              onClick={() => handleMoveUp(screenshot)}
                              disabled={index === 0}
                              className={`p-1 rounded-full text-white transition-all duration-200 ${
                                index === 0
                                  ? "bg-gray-600/50 cursor-not-allowed opacity-50"
                                  : "bg-black/50 hover:bg-black/70"
                              }`}
                            >
                              <ArrowUp size={14} />
                            </button>
                            <button
                              onClick={() => handleMoveDown(screenshot)}
                              disabled={index === screenshots.length - 1}
                              className={`p-1 rounded-full text-white transition-all duration-200 ${
                                index === screenshots.length - 1
                                  ? "bg-gray-600/50 cursor-not-allowed opacity-50"
                                  : "bg-black/50 hover:bg-black/70"
                              }`}
                            >
                              <ArrowDown size={14} />
                            </button>
                          </div>
                        </div>

                        <div className="p-3 sm:p-4">
                          {editingId === screenshot.id ? (
                            <div className="space-y-3">
                              <input
                                type="text"
                                value={editForm.title}
                                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-2xl text-white text-sm"
                                placeholder="Title"
                                maxLength={500}
                              />
                              <textarea
                                value={editForm.description}
                                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-2xl text-white text-sm resize-none"
                                rows={3}
                                placeholder="Description"
                                maxLength={3000}
                              />
                              <div className="flex flex-col space-y-3">
                                <input
                                  type="number"
                                  value={editForm.display_order}
                                  onChange={(e) =>
                                    setEditForm({ ...editForm, display_order: Number.parseInt(e.target.value) || 0 })
                                  }
                                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-2xl text-white text-sm"
                                  placeholder="Display Order"
                                  min="0"
                                />
                                <div className="flex items-start space-x-2">
                                  <input
                                    type="checkbox"
                                    checked={editForm.is_featured}
                                    onChange={(e) => setEditForm({ ...editForm, is_featured: e.target.checked })}
                                    className="w-4 h-4 text-purple-600 bg-gray-800 border-gray-600 rounded focus:ring-purple-500 mt-0.5"
                                  />
                                  <div className="flex-1">
                                    <label className="text-sm text-gray-300 font-medium">Featured</label>
                                    {editForm.is_featured && !screenshot.is_featured && featuredScreenshot && (
                                      <p className="text-xs text-yellow-400 mt-1">
                                        Will replace "{featuredScreenshot.title}"
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                                <button
                                  onClick={handleSaveEdit}
                                  className="flex items-center justify-center space-x-1 bg-green-600 hover:bg-green-700 px-3 py-2 rounded-2xl text-white text-sm transition-colors duration-200"
                                >
                                  <Save size={14} />
                                  <span>Save</span>
                                </button>
                                <button
                                  onClick={() => setEditingId(null)}
                                  className="flex items-center justify-center space-x-1 bg-gray-600 hover:bg-gray-700 px-3 py-2 rounded-2xl text-white text-sm transition-colors duration-200"
                                >
                                  <X size={14} />
                                  <span>Cancel</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div>
                              <div className="flex items-start justify-between mb-2">
                                <h4 className="font-semibold text-white text-sm flex-1 pr-2">{screenshot.title}</h4>
                                {screenshot.is_featured && <Star size={16} className="text-yellow-500 flex-shrink-0" />}
                              </div>
                              {screenshot.description && (
                                <p className="text-gray-400 text-xs mb-3 line-clamp-3">{screenshot.description}</p>
                              )}
                              <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                                <span>Order: {screenshot.display_order}</span>
                                <span>{new Date(screenshot.created_at).toLocaleDateString()}</span>
                              </div>
                              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                                <button
                                  onClick={() => window.open(screenshot.image_url, "_blank")}
                                  className="flex items-center justify-center space-x-1 bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-2xl text-white text-sm transition-colors duration-200 flex-1"
                                >
                                  <Eye size={14} />
                                  <span>View</span>
                                </button>
                                <button
                                  onClick={() => handleEdit(screenshot)}
                                  className="flex items-center justify-center space-x-1 bg-purple-600 hover:bg-purple-700 px-3 py-2 rounded-2xl text-white text-sm transition-colors duration-200 flex-1"
                                >
                                  <Edit3 size={14} />
                                  <span>Edit</span>
                                </button>
                                <button
                                  onClick={() => handleDelete(screenshot.id)}
                                  className="flex items-center justify-center space-x-1 bg-red-600 hover:bg-red-700 px-3 py-2 rounded-2xl text-white text-sm transition-colors duration-200 flex-1"
                                >
                                  <Trash2 size={14} />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Notification Modal */}
      <NotificationModal
        isOpen={notification.isOpen}
        type={notification.type}
        message={notification.message}
        onClose={closeNotification}
      />
    </>
  )
}
