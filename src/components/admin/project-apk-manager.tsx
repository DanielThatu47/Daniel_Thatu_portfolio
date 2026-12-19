"use client"

import { useEffect, useState } from "react"
import { ExternalLink, FileCode, Loader2, Smartphone, Trash2, Upload } from "lucide-react"
import NotificationModal from "./notification-modal"

const MAX_APK_SIZE = 200 * 1024 * 1024
type ProjectOption = { id: string; title: string; project_type: "website" | "apk" }
type ApkRecord = { filename: string; file_size: number; apk_url: string }
async function readResponse(response: Response) { const text = await response.text(); try { return JSON.parse(text) } catch { return { error: text || `Request failed with status ${response.status}` } } }
function formatBytes(bytes: number) { return `${(bytes / 1024 / 1024).toFixed(2)} MB` }

export default function ProjectApkManager() {
  const [projects, setProjects] = useState<ProjectOption[]>([])
  const [apkByProject, setApkByProject] = useState<Record<string, ApkRecord | null>>({})
  const [selectedProject, setSelectedProject] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const [busyProject, setBusyProject] = useState("")
  const [notification, setNotification] = useState<any>({ isOpen: false, type: null, message: "" })

  const loadProjectsAndApks = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/projects?admin=1", { cache: "no-store" })
      const data = await readResponse(response)
      if (!response.ok) throw new Error(data.error || "Could not load saved projects")
      const apkProjects = (data.projects || []).filter((project: ProjectOption) => project.project_type === "apk")
      setProjects(apkProjects)
      const records = await Promise.all(apkProjects.map(async (project: ProjectOption) => {
        const apkResponse = await fetch(`/api/project-apks?project_id=${project.id}`, { cache: "no-store" })
        const apkData = await readResponse(apkResponse)
        return [project.id, apkResponse.ok ? apkData.apk || null : null] as const
      }))
      setApkByProject(Object.fromEntries(records))
    } catch (error) { setNotification({ isOpen: true, type: "error", message: error instanceof Error ? error.message : "Could not load APK projects." }) } finally { setIsLoading(false) }
  }
  useEffect(() => { loadProjectsAndApks() }, [])

  const selectProject = (projectId: string) => { setSelectedProject(projectId); setSelectedFile(null) }
  const handleFileChange = (file: File | null) => {
    setSelectedFile(null); if (!file) return
    if (!file.name.toLowerCase().endsWith(".apk")) return setNotification({ isOpen: true, type: "error", message: "Please choose a valid .apk file." })
    if (!file.size) return setNotification({ isOpen: true, type: "error", message: "The selected APK is empty." })
    if (file.size > MAX_APK_SIZE) return setNotification({ isOpen: true, type: "error", message: `This APK is ${formatBytes(file.size)}. The maximum allowed size is 200 MB.` })
    setSelectedFile(file)
  }
  const handleUpload = async () => {
    if (!selectedFile || !selectedProject) return
    setIsUploading(true); const formData = new FormData(); formData.append("apk", selectedFile); formData.append("project_id", selectedProject)
    try { const response = await fetch("/api/project-apks", { method: "POST", body: formData }); const data = await readResponse(response); if (!response.ok) throw new Error(data.error || data.details || "Upload failed"); setNotification({ isOpen: true, type: "success", message: "APK uploaded and linked to the project." }); setSelectedFile(null); await loadProjectsAndApks() } catch (error: any) { setNotification({ isOpen: true, type: "error", message: error.message || "Upload failed." }) } finally { setIsUploading(false) }
  }
  const handleDelete = async (projectId: string) => {
    if (!confirm("Delete the APK linked to this project?")) return
    setBusyProject(projectId)
    try { const response = await fetch(`/api/project-apks?project_id=${projectId}`, { method: "DELETE" }); const data = await readResponse(response); if (!response.ok) throw new Error(data.error || "Delete failed"); setNotification({ isOpen: true, type: "success", message: "Project APK deleted." }); await loadProjectsAndApks() } catch (error: any) { setNotification({ isOpen: true, type: "error", message: error.message || "Could not delete APK." }) } finally { setBusyProject("") }
  }

  return <div className="rounded-2xl border border-gray-800 bg-gray-900/50 p-5 backdrop-blur-sm md:p-6"><div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-start"><div><h2 className="text-2xl font-bold text-white">Manage Project APKs</h2><p className="mt-1 text-sm text-gray-400">Only projects classified as Android APK projects appear here. Upload, replace, open, or delete each linked APK.</p></div><a href="/admin?tab=projects" className="inline-flex items-center gap-2 text-sm text-purple-300 hover:text-white">Edit project details <ExternalLink size={15} /></a></div>
    {isLoading ? <div className="rounded-2xl border border-gray-700 p-10 text-center text-gray-400"><Loader2 className="mx-auto mb-2 animate-spin" />Loading APK projects and linked files…</div> : projects.length === 0 ? <div className="rounded-2xl border border-dashed border-gray-700 p-10 text-center"><Smartphone className="mx-auto mb-3 text-gray-600" size={32} /><h3 className="font-semibold text-white">No APK projects found</h3><p className="mt-2 text-sm text-gray-400">Open Projects, edit a project, and set Project type to Android APK project. It will appear here automatically.</p></div> : <div className="grid gap-4 lg:grid-cols-2">{projects.map((project) => { const apk = apkByProject[project.id]; const selected = selectedProject === project.id; return <article key={project.id} className={`rounded-2xl border p-5 transition ${selected ? "border-purple-400/60 bg-purple-500/10" : "border-white/10 bg-black/10"}`}><div className="flex items-start justify-between gap-4"><div className="flex min-w-0 items-start gap-3"><div className="rounded-xl bg-purple-500/15 p-3 text-purple-300"><Smartphone size={21} /></div><div className="min-w-0"><h3 className="truncate font-semibold text-white">{project.title}</h3><p className="mt-1 text-xs text-slate-500">{project.id}</p></div></div><span className={`shrink-0 rounded-full px-2 py-1 text-xs ${apk ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"}`}>{apk ? "APK linked" : "No APK"}</span></div>{apk && <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/20 p-3"><div className="flex min-w-0 items-center gap-2"><FileCode size={17} className="shrink-0 text-purple-300" /><div className="min-w-0"><p className="truncate text-sm text-white">{apk.filename}</p><p className="text-xs text-gray-500">{formatBytes(apk.file_size || 0)}</p></div></div><div className="flex shrink-0 gap-1"><a href={apk.apk_url} target="_blank" rel="noopener noreferrer" className="rounded-lg p-2 text-blue-300 hover:bg-blue-500/10" aria-label="Open APK"><ExternalLink size={16} /></a><button onClick={() => handleDelete(project.id)} disabled={busyProject === project.id} className="rounded-lg p-2 text-red-300 hover:bg-red-500/10 disabled:opacity-50" aria-label="Delete APK">{busyProject === project.id ? <Loader2 className="animate-spin" size={16} /> : <Trash2 size={16} />}</button></div></div>}<button type="button" onClick={() => selectProject(project.id)} className="mt-4 w-full rounded-xl border border-purple-400/30 px-4 py-2 text-sm font-medium text-purple-200 hover:bg-purple-400/10">{apk ? "Replace APK" : "Upload APK for this project"}</button>{selected && <div className="mt-4 rounded-xl border border-gray-700 bg-gray-900/70 p-4"><input type="file" accept=".apk,application/vnd.android.package-archive" onChange={(e) => handleFileChange(e.target.files?.[0] || null)} className="block w-full cursor-pointer text-sm text-gray-400 file:mr-3 file:rounded-xl file:border-0 file:bg-purple-600 file:px-3 file:py-2 file:text-white" />{selectedFile && <><p className="mt-2 text-xs text-emerald-300">{selectedFile.name} · {formatBytes(selectedFile.size)}</p><button onClick={handleUpload} disabled={isUploading} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 p-3 font-bold text-white disabled:opacity-60">{isUploading ? <Loader2 className="animate-spin" size={18} /> : <Upload size={18} />} {isUploading ? "Uploading…" : "Upload APK"}</button></>}</div>}</article> })}</div>}
    <NotificationModal {...notification} onClose={() => setNotification({ ...notification, isOpen: false })} />
  </div>
}
