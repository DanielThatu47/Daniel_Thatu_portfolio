"use client"

import { useState, useEffect } from "react"
import { Smartphone, Upload, Trash2, FileCode, Loader2 } from "lucide-react"
import NotificationModal from "./notification-modal"

const legacyProjects = [
  { id: "stock-prediction-system", name: "Stock Prediction System" },
  { id: "ai-quiz-generator", name: "AI Quiz Generator System" },
  { id: "ngo-management-system", name: "NGO Management System" },
]

async function readResponse(response: Response) {
  const text = await response.text()
  try { return JSON.parse(text) } catch { return { error: text || `Request failed with status ${response.status}` } }
}

export default function ProjectApkManager() {
  const [projects, setProjects] = useState(legacyProjects)
  const [selectedProject, setSelectedProject] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [currentApk, setCurrentApk] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [notification, setNotification] = useState<any>({ isOpen: false, type: null, message: "" })

  useEffect(() => {
    fetch("/api/projects").then((response) => response.ok ? response.json() : { projects: [] }).then((data) => {
      if (data.projects?.length) setProjects(data.projects.map((project: any) => ({ id: project.id, name: project.title })))
    }).catch(() => undefined)
  }, [])

  useEffect(() => {
    if (selectedProject) fetchApk()
  }, [selectedProject])

  const fetchApk = async () => {
    setIsLoading(true)
    try {
      const res = await fetch(`/api/project-apks?project_id=${selectedProject}`)
      if (!res.ok) {
        const errorData = await readResponse(res)
        throw new Error(errorData.error || "Failed to fetch APK")
      }
      const data = await readResponse(res)
      setCurrentApk(data.apk)
    } catch (error) {
      console.error("[v0] Fetch APK error:", error)
      setCurrentApk(null)
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpload = async () => {
    if (!selectedFile || !selectedProject) return
    setIsUploading(true)
    const formData = new FormData()
    formData.append("apk", selectedFile)
    formData.append("project_id", selectedProject)

    try {
      const res = await fetch("/api/project-apks", { method: "POST", body: formData })
      const data = await readResponse(res)

      if (res.ok) {
        setNotification({ isOpen: true, type: "success", message: "APK uploaded successfully!" })
        setSelectedFile(null)
        fetchApk()
      } else {
        throw new Error(data.error || data.details || "Upload failed")
      }
    } catch (error: any) {
      setNotification({ isOpen: true, type: "error", message: error.message || "Upload failed." })
    } finally {
      setIsUploading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm("Delete APK?")) return
    try {
      const res = await fetch(`/api/project-apks?project_id=${selectedProject}`, { method: "DELETE" })
      if (res.ok) {
        setNotification({ isOpen: true, type: "success", message: "APK deleted." })
        setCurrentApk(null)
      }
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-800">
      <h2 className="text-2xl font-bold text-white mb-6">Manage Project APKs</h2>

      <select
        value={selectedProject}
        onChange={(e) => setSelectedProject(e.target.value)}
        className="w-full bg-gray-800 border-gray-700 rounded-xl p-3 text-white mb-6"
      >
        <option value="">Select Project...</option>
        {projects.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>

      {selectedProject && (
        <div className="space-y-6">
          {currentApk ? (
            <div className="p-4 bg-purple-900/20 border border-purple-800 rounded-xl flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FileCode className="text-purple-400" />
                <div>
                  <p className="text-white font-medium">{currentApk.filename}</p>
                  <p className="text-gray-400 text-xs">{(currentApk.file_size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>
              <button onClick={handleDelete} className="p-2 text-red-400 hover:bg-red-900/20 rounded-lg">
                <Trash2 size={20} />
              </button>
            </div>
          ) : (
            <div className="text-center py-8 border-2 border-dashed border-gray-700 rounded-2xl">
              <Smartphone className="mx-auto text-gray-600 mb-2" />
              <p className="text-gray-400">No APK uploaded for this project</p>
            </div>
          )}

          <div className="p-4 bg-gray-800/50 rounded-xl border border-gray-700">
            <h3 className="text-white font-bold mb-4">Upload New APK</h3>
            <input
              type="file"
              accept=".apk"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-purple-600 file:text-white hover:file:bg-purple-700 cursor-pointer"
            />
            {selectedFile && (
              <button
                onClick={handleUpload}
                disabled={isUploading}
                className="w-full mt-4 bg-gradient-to-r from-purple-600 to-pink-600 p-3 rounded-xl text-white font-bold flex items-center justify-center space-x-2"
              >
                {isUploading ? <Loader2 className="animate-spin" /> : <Upload size={18} />}
                <span>{isUploading ? "Uploading..." : "Upload APK"}</span>
              </button>
            )}
          </div>
        </div>
      )}

      <NotificationModal {...notification} onClose={() => setNotification({ ...notification, isOpen: false })} />
    </div>
  )
}
