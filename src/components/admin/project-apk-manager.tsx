"use client"

import { useState, useEffect } from "react"
import { Smartphone, Upload, Trash2, FileCode, Loader2 } from "lucide-react"
import NotificationModal from "./notification-modal"

const MAX_APK_SIZE = 200 * 1024 * 1024
type ProjectOption = { id: string; name: string }

async function readResponse(response: Response) { const text = await response.text(); try { return JSON.parse(text) } catch { return { error: text || `Request failed with status ${response.status}` } } }
function formatBytes(bytes: number) { return `${(bytes / 1024 / 1024).toFixed(2)} MB` }

export default function ProjectApkManager() {
  const [projects, setProjects] = useState<ProjectOption[]>([])
  const [selectedProject, setSelectedProject] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [currentApk, setCurrentApk] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [notification, setNotification] = useState<any>({ isOpen: false, type: null, message: "" })

  useEffect(() => { fetch("/api/projects").then((response) => response.ok ? response.json() : { projects: [] }).then((data) => setProjects((data.projects || []).map((project: any) => ({ id: project.id, name: project.title })))).catch(() => setProjects([])) }, [])
  useEffect(() => { if (selectedProject) fetchApk() }, [selectedProject])

  const fetchApk = async () => { setIsLoading(true); try { const res = await fetch(`/api/project-apks?project_id=${selectedProject}`); const data = await readResponse(res); if (!res.ok) throw new Error(data.error || "Failed to fetch APK"); setCurrentApk(data.apk) } catch (error) { console.error("[portfolio] Fetch APK error:", error); setCurrentApk(null) } finally { setIsLoading(false) } }

  const handleFileChange = (file: File | null) => {
    setSelectedFile(null)
    if (!file) return
    if (!file.name.toLowerCase().endsWith(".apk")) { setNotification({ isOpen: true, type: "error", message: "Please choose an Android APK file with a .apk extension." }); return }
    if (file.size > MAX_APK_SIZE) { setNotification({ isOpen: true, type: "error", message: `This APK is ${formatBytes(file.size)}. The maximum allowed size is 200 MB.` }); return }
    if (file.size === 0) { setNotification({ isOpen: true, type: "error", message: "The selected APK is empty. Choose a valid APK file." }); return }
    setSelectedFile(file)
  }

  const handleUpload = async () => {
    if (!selectedFile || !selectedProject) return
    if (selectedFile.size > MAX_APK_SIZE) { setNotification({ isOpen: true, type: "error", message: "APK must be smaller than 200 MB." }); return }
    setIsUploading(true)
    const formData = new FormData(); formData.append("apk", selectedFile); formData.append("project_id", selectedProject)
    try { const res = await fetch("/api/project-apks", { method: "POST", body: formData }); const data = await readResponse(res); if (!res.ok) throw new Error(data.error || data.details || "Upload failed"); setNotification({ isOpen: true, type: "success", message: "APK uploaded successfully." }); setSelectedFile(null); fetchApk() } catch (error: any) { setNotification({ isOpen: true, type: "error", message: error.message || "Upload failed." }) } finally { setIsUploading(false) }
  }

  const handleDelete = async () => { if (!confirm("Delete APK?")) return; try { const res = await fetch(`/api/project-apks?project_id=${selectedProject}`, { method: "DELETE" }); const data = await readResponse(res); if (!res.ok) throw new Error(data.error || "Delete failed"); setNotification({ isOpen: true, type: "success", message: "APK deleted." }); setCurrentApk(null) } catch (error: any) { setNotification({ isOpen: true, type: "error", message: error.message || "Could not delete APK." }) } }

  return <div className="rounded-2xl border border-gray-800 bg-gray-900/50 p-6 backdrop-blur-sm"><h2 className="mb-2 text-2xl font-bold text-white">Manage Project APKs</h2><p className="mb-6 text-sm text-gray-400">Upload one APK per project. Maximum file size: 200 MB.</p><select value={selectedProject} onChange={(e) => { setSelectedProject(e.target.value); setSelectedFile(null); setCurrentApk(null) }} className="mb-6 w-full rounded-xl border border-gray-700 bg-gray-800 p-3 text-white"><option value="">Select Project...</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select>
    {selectedProject && <div className="space-y-6">{isLoading ? <div className="rounded-2xl border border-gray-700 p-8 text-center text-gray-400"><Loader2 className="mx-auto mb-2 animate-spin" />Checking existing APK…</div> : currentApk ? <div className="flex items-center justify-between rounded-xl border border-purple-800 bg-purple-900/20 p-4"><div className="flex items-center space-x-3"><FileCode className="text-purple-400" /><div><p className="font-medium text-white">{currentApk.filename}</p><p className="text-xs text-gray-400">{formatBytes(currentApk.file_size || 0)}</p></div></div><button onClick={handleDelete} className="rounded-lg p-2 text-red-400 hover:bg-red-900/20"><Trash2 size={20} /></button></div> : <div className="rounded-2xl border-2 border-dashed border-gray-700 py-8 text-center"><Smartphone className="mx-auto mb-2 text-gray-600" /><p className="text-gray-400">No APK uploaded for this project</p></div>}
      <div className="rounded-xl border border-gray-700 bg-gray-800/50 p-4"><h3 className="mb-2 font-bold text-white">Upload New APK</h3><p className="mb-4 text-xs text-gray-500">.apk only, up to 200 MB. Uploading a replacement keeps the project linked to the latest file.</p><input type="file" accept=".apk,application/vnd.android.package-archive" onChange={(e) => handleFileChange(e.target.files?.[0] || null)} className="block w-full cursor-pointer text-sm text-gray-400 file:mr-4 file:rounded-xl file:border-0 file:bg-purple-600 file:px-4 file:py-2 file:text-white hover:file:bg-purple-700" />{selectedFile && <p className="mt-3 text-xs text-emerald-300">{selectedFile.name} · {formatBytes(selectedFile.size)}</p>}{selectedFile && <button onClick={handleUpload} disabled={isUploading} className="mt-4 flex w-full items-center justify-center space-x-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 p-3 font-bold text-white disabled:opacity-60">{isUploading ? <Loader2 className="animate-spin" /> : <Upload size={18} />}<span>{isUploading ? "Uploading…" : "Upload APK"}</span></button>}</div>
    </div>}
    <NotificationModal {...notification} onClose={() => setNotification({ ...notification, isOpen: false })} />
  </div>
}
