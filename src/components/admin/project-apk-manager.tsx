"use client"

import { useEffect, useState } from "react"
import { ExternalLink, FileCode, Loader2, Smartphone, Trash2, Upload, X } from "lucide-react"
import NotificationModal from "./notification-modal"

const MAX_APK_SIZE = 200 * 1024 * 1024
type ProjectOption = { id: string; title: string; project_type: "website" | "apk" }
type ApkRecord = { filename: string; file_size: number; apk_url: string }

async function readResponse(response: Response) {
  const text = await response.text()
  try { return JSON.parse(text) } catch { return { error: text || `Request failed with status ${response.status}` } }
}

function formatBytes(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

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
    } catch (error) {
      setNotification({ isOpen: true, type: "error", message: error instanceof Error ? error.message : "Could not load APK projects." })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { loadProjectsAndApks() }, [])

  const selectProject = (projectId: string) => {
    setSelectedProject((current) => current === projectId ? "" : projectId)
    setSelectedFile(null)
  }

  const handleFileChange = (file: File | null) => {
    setSelectedFile(null)
    if (!file) return
    if (!file.name.toLowerCase().endsWith(".apk")) return setNotification({ isOpen: true, type: "error", message: "Please choose a valid .apk file." })
    if (!file.size) return setNotification({ isOpen: true, type: "error", message: "The selected APK is empty." })
    if (file.size > MAX_APK_SIZE) return setNotification({ isOpen: true, type: "error", message: `This APK is ${formatBytes(file.size)}. The maximum allowed size is 200 MB.` })
    setSelectedFile(file)
  }

  const handleUpload = async () => {
    if (!selectedFile || !selectedProject) return
    setIsUploading(true)
    const formData = new FormData()
    formData.append("apk", selectedFile)
    formData.append("project_id", selectedProject)
    try {
      const response = await fetch("/api/project-apks", { method: "POST", body: formData })
      const data = await readResponse(response)
      if (!response.ok) throw new Error(data.error || data.details || "Upload failed")
      setNotification({ isOpen: true, type: "success", message: "APK uploaded and linked to the project." })
      setSelectedFile(null)
      await loadProjectsAndApks()
    } catch (error: any) {
      const message = error.message || "Upload failed."
      setNotification({ isOpen: true, type: "error", message: message.includes("FUNCTION_PAYLOAD_TOO_LARGE") ? "The server rejected the upload before it reached storage. Please retry after refreshing the admin session." : message })
    } finally {
      setIsUploading(false)
    }
  }

  const handleDelete = async (projectId: string) => {
    if (!confirm("Delete the APK linked to this project?")) return
    setBusyProject(projectId)
    try {
      const response = await fetch(`/api/project-apks?project_id=${projectId}`, { method: "DELETE" })
      const data = await readResponse(response)
      if (!response.ok) throw new Error(data.error || "Delete failed")
      setNotification({ isOpen: true, type: "success", message: "Project APK deleted." })
      await loadProjectsAndApks()
    } catch (error: any) {
      setNotification({ isOpen: true, type: "error", message: error.message || "Could not delete APK." })
    } finally {
      setBusyProject("")
    }
  }

  return (
    <div className="rounded-2xl border border-gray-800 bg-gray-900/50 p-4 backdrop-blur-sm sm:p-5 md:p-6">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-white sm:text-2xl">Manage Project APKs</h2>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-400">Only projects classified as Android APK projects appear here. Upload, replace, open, or delete each linked APK.</p>
        </div>
        <a href="/admin?tab=projects" className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg border border-purple-400/20 px-3 py-2 text-sm text-purple-300 transition hover:border-purple-300/50 hover:bg-purple-400/10 hover:text-white"><ExternalLink size={15} /> Edit project details</a>
      </div>

      {isLoading ? (
        <div className="rounded-2xl border border-gray-700 p-10 text-center text-gray-400"><Loader2 className="mx-auto mb-2 animate-spin" />Loading APK projects and linked files…</div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-700 p-8 text-center sm:p-10"><Smartphone className="mx-auto mb-3 text-gray-600" size={32} /><h3 className="font-semibold text-white">No APK projects found</h3><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-400">Open Projects, edit a project, and set Project type to Android APK project. It will appear here automatically.</p></div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {projects.map((project) => {
            const apk = apkByProject[project.id]
            const selected = selectedProject === project.id
            return (
              <article key={project.id} className={`min-w-0 rounded-2xl border p-4 transition sm:p-5 ${selected ? "border-purple-400/60 bg-purple-500/10" : "border-white/10 bg-black/10"}`}>
                <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="shrink-0 rounded-xl bg-purple-500/15 p-3 text-purple-300"><Smartphone size={21} /></div>
                    <div className="min-w-0"><h3 className="break-words font-semibold leading-6 text-white">{project.title}</h3><p className="mt-1 break-all text-xs text-slate-500">{project.id}</p></div>
                  </div>
                  <span className={`w-fit shrink-0 rounded-full px-2.5 py-1 text-xs ${apk ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"}`}>{apk ? "APK linked" : "No APK"}</span>
                </div>

                {apk && <div className="mt-4 flex min-w-0 flex-col gap-3 rounded-xl border border-white/10 bg-black/20 p-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex min-w-0 items-center gap-2"><FileCode size={17} className="shrink-0 text-purple-300" /><div className="min-w-0"><p className="truncate text-sm text-white" title={apk.filename}>{apk.filename}</p><p className="text-xs text-gray-500">{formatBytes(apk.file_size || 0)}</p></div></div><div className="flex shrink-0 gap-2 self-end sm:self-auto"><a href={apk.apk_url} target="_blank" rel="noopener noreferrer" className="rounded-lg p-2 text-blue-300 transition hover:bg-blue-500/10" aria-label={`Open ${apk.filename}`}><ExternalLink size={16} /></a><button type="button" onClick={() => handleDelete(project.id)} disabled={busyProject === project.id} className="rounded-lg p-2 text-red-300 transition hover:bg-red-500/10 disabled:opacity-50" aria-label="Delete APK">{busyProject === project.id ? <Loader2 className="animate-spin" size={16} /> : <Trash2 size={16} />}</button></div></div>}

                <button type="button" onClick={() => selectProject(project.id)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-purple-400/30 px-4 py-2.5 text-center text-sm font-medium text-purple-200 transition hover:bg-purple-400/10">{selected ? <X size={16} /> : <Upload size={16} />}{selected ? "Close uploader" : apk ? "Replace APK" : "Upload APK for this project"}</button>

                {selected && <div className="mt-4 rounded-xl border border-gray-700 bg-gray-950/60 p-3 sm:p-4"><label className="block text-xs font-medium uppercase tracking-wide text-gray-400" htmlFor={`apk-${project.id}`}>Choose APK file <span className="normal-case text-gray-500">(maximum 200 MB)</span></label><input id={`apk-${project.id}`} type="file" accept=".apk,application/vnd.android.package-archive" onChange={(e) => handleFileChange(e.target.files?.[0] || null)} className="mt-3 block w-full min-w-0 text-xs text-gray-400 file:mr-2 file:max-w-[55%] file:truncate file:rounded-lg file:border-0 file:bg-purple-600 file:px-3 file:py-2 file:text-xs file:font-medium file:text-white hover:file:bg-purple-500 sm:text-sm" />{selectedFile && <><p className="mt-3 break-all text-xs leading-5 text-emerald-300">{selectedFile.name} · {formatBytes(selectedFile.size)}</p><button type="button" onClick={handleUpload} disabled={isUploading} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 p-3 font-bold text-white transition hover:brightness-110 disabled:opacity-60">{isUploading ? <Loader2 className="animate-spin" size={18} /> : <Upload size={18} />} {isUploading ? "Uploading…" : apk ? "Replace APK" : "Upload APK"}</button></>}</div>}
              </article>
            )
          })}
        </div>
      )}
      <NotificationModal {...notification} onClose={() => setNotification({ ...notification, isOpen: false })} />
    </div>
  )
}
