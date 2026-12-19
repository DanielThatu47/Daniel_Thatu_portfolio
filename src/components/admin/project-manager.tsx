"use client"

import { useEffect, useState } from "react"
import { Edit3, Import, Save, Sparkles } from "lucide-react"

type ProjectForm = {
  id: string
  title: string
  description: string
  technologies: string
  features: string
  duration: string
  github: string
  live: string
  project_type: "website" | "apk"
  display_order: string
  is_published: boolean
}
type StoredProject = ProjectForm & { features: string[]; technologies: string[] }

const initialForm: ProjectForm = { id: "", title: "", description: "", technologies: "", features: "", duration: "", github: "", live: "", project_type: "website", display_order: "0", is_published: true }

const legacyProjects: StoredProject[] = [
  { id: "library-management-system", title: "Library Management System", description: "Built a backend application using Spring Boot following layered architecture. Developed REST APIs for managing users, books, authors, and categories with clean code structure and DAO/repository abstraction.", features: ["Spring Boot layered architecture", "REST APIs for users, books, authors, categories", "JPA/Hibernate ORM implementation", "PostgreSQL database integration", "DAO and repository patterns", "JSON serialization handling"], technologies: ["Spring Boot", "Java", "REST APIs", "JPA/Hibernate", "PostgreSQL", "Maven"], duration: "July 2025 – Aug 2025", github: "https://github.com/DanielThatu47", live: "", project_type: "website", display_order: "1", is_published: true },
  { id: "stock-prediction-system", title: "Stock Prediction & Demo Trading System", description: "Developed a scalable backend using Spring Boot and PostgreSQL with JWT authentication and secure REST APIs. Integrated external ML API for stock prediction and implemented APIs for trading operations and portfolio tracking.", features: ["Scalable Spring Boot backend", "JWT authentication implementation", "Trading operations APIs", "Portfolio tracking functionality", "ML API integration for predictions", "PostgreSQL database management"], technologies: ["Spring Boot", "Java", "PostgreSQL", "JWT", "REST APIs", "ML Integration"], duration: "July 2024 – May 2025", github: "https://github.com/DanielThatu47/stockbuddy", live: "", project_type: "website", display_order: "2", is_published: true },
  { id: "ai-quiz-generator", title: "AI Quiz Generator System", description: "Developed an AI-based quiz system using Python Flask backend and MongoDB database. Built secure APIs, processed large datasets efficiently, and designed React frontend for user interaction.", features: ["AI-powered quiz generation", "Large dataset processing", "MongoDB integration", "Secure API design", "React-based frontend", "User interaction interface"], technologies: ["Python", "Flask", "MongoDB", "React", "REST APIs"], duration: "Jan 2024 – May 2024", github: "https://github.com/DanielThatu47/projectsem6", live: "https://projectsem6.vercel.app", project_type: "website", display_order: "3", is_published: true },
  { id: "ngo-management-system", title: "NGO Management System", description: "Developed NGO platform with comprehensive search, donation, and management features. Implemented CRUD operations using Django and MongoDB with responsive UI and integrated admin panel for efficient data management.", features: ["Search and discovery functionality", "Donation management system", "CRUD operations with Django ORM", "MongoDB database integration", "Responsive UI design", "Admin panel for data management"], technologies: ["Python", "Django", "MongoDB", "HTML", "CSS", "Bootstrap"], duration: "Jan 2023 – May 2023", github: "https://github.com/DanielThatu47/connect", live: "https://connectingngo.vercel.app", project_type: "website", display_order: "4", is_published: true },
]

function toForm(project: StoredProject): ProjectForm { return { ...project, technologies: project.technologies.join(", "), features: project.features.join("\n"), display_order: String(project.display_order || 0) } }
function parse(text: string) { try { return JSON.parse(text) } catch { return { error: text || "The server returned an invalid response." } } }

export default function ProjectManager() {
  const [form, setForm] = useState<ProjectForm>(initialForm)
  const [projects, setProjects] = useState<StoredProject[]>([])
  const [message, setMessage] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [isImporting, setIsImporting] = useState(false)

  const update = <K extends keyof ProjectForm>(key: K, value: ProjectForm[K]) => setForm((old) => ({ ...old, [key]: value }))
  const loadProjects = async () => {
    const response = await fetch("/api/projects?admin=1", { cache: "no-store" })
    const data = parse(await response.text())
    if (response.ok) setProjects(data.projects || [])
  }
  useEffect(() => { loadProjects().catch(() => undefined) }, [])

  const loadProject = (id: string) => {
    const project = projects.find((item) => item.id === id) || legacyProjects.find((item) => item.id === id)
    if (project) { setForm(toForm(project)); setMessage(`Loaded “${project.title}” for editing.`) }
  }

  const save = async (projectForm = form, silent = false) => {
    if (!projectForm.id.trim() || !projectForm.title.trim() || !projectForm.description.trim()) { if (!silent) setMessage("Project ID, title, and About this project description are required."); return false }
    const response = await fetch("/api/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...projectForm, display_order: Number(projectForm.display_order) || 0, technologies: projectForm.technologies.split(",").map((item) => item.trim()).filter(Boolean), features: projectForm.features.split("\n").map((item) => item.trim()).filter(Boolean) }) })
    const data = parse(await response.text())
    if (!response.ok) { if (!silent) setMessage(data.error || data.details || "Could not save project."); return false }
    return true
  }

  const submit = async () => {
    setMessage(""); setIsSaving(true)
    try { if (await save(form)) { setMessage("Project saved. You can now attach screenshots or an APK below."); await loadProjects() } } catch { setMessage("Could not reach the project API. Please try again.") } finally { setIsSaving(false) }
  }

  const importLegacy = async () => {
    setMessage(""); setIsImporting(true)
    try {
      let count = 0
      for (const project of legacyProjects) if (await save(toForm(project), true)) count += 1
      await loadProjects(); setMessage(`${count} legacy projects are now editable and published.`)
    } catch { setMessage("Could not import the legacy projects. Please try again.") } finally { setIsImporting(false) }
  }

  const inputClass = "w-full rounded-xl border border-white/10 bg-slate-950/70 p-3 text-white outline-none transition placeholder:text-slate-600 focus:border-purple-400/70 focus:ring-2 focus:ring-purple-500/20"
  const labelClass = "mb-2 block text-sm font-medium text-slate-200"

  return <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-xl shadow-black/10 md:p-7">
    <div className="mb-7 flex items-start gap-4"><div className="rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 p-3"><Sparkles size={20} className="text-white" /></div><div><h2 className="text-2xl font-bold text-white">Add or edit project</h2><p className="mt-1 max-w-2xl text-sm leading-6 text-slate-400">Choose an existing project or import the original hardcoded projects, then edit the same About, Key Features, and Tech Stack sections shown on the portfolio.</p></div></div>

    <div className="mb-6 grid gap-3 rounded-2xl border border-purple-400/20 bg-purple-400/5 p-4 md:grid-cols-[1fr_auto] md:items-end"><label><span className={labelClass}>Edit an existing project</span><select className={inputClass} defaultValue="" onChange={(e) => loadProject(e.target.value)}><option value="">Choose a saved or legacy project…</option>{projects.map((project) => <option key={`saved-${project.id}`} value={project.id}>{project.title} {project.is_published ? "(published)" : "(draft)"}</option>)}{legacyProjects.filter((legacy) => !projects.some((project) => project.id === legacy.id)).map((project) => <option key={`legacy-${project.id}`} value={project.id}>{project.title} (legacy preset)</option>)}</select></label><button type="button" onClick={importLegacy} disabled={isImporting} className="inline-flex items-center justify-center gap-2 rounded-xl border border-purple-400/30 px-4 py-3 text-sm font-medium text-purple-200 hover:bg-purple-400/10 disabled:opacity-50"><Import size={16} /> {isImporting ? "Importing…" : "Import all legacy projects"}</button></div>

    <div className="grid gap-5 md:grid-cols-2"><label><span className={labelClass}>Project ID <span className="text-purple-300">*</span></span><input className={inputClass} value={form.id} onChange={(e) => update("id", e.target.value)} placeholder="weather-app" /></label><label><span className={labelClass}>Project title <span className="text-purple-300">*</span></span><input className={inputClass} value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="Project title" /></label><label><span className={labelClass}>Date or duration</span><input className={inputClass} value={form.duration} onChange={(e) => update("duration", e.target.value)} placeholder="Jan 2025 – May 2025" /></label><label><span className={labelClass}>Project type</span><select className={inputClass} value={form.project_type} onChange={(e) => update("project_type", e.target.value as ProjectForm["project_type"])}><option value="website">Website project</option><option value="apk">Android APK project</option></select></label><label><span className={labelClass}>GitHub URL</span><input className={inputClass} value={form.github} onChange={(e) => update("github", e.target.value)} placeholder="https://github.com/..." /></label><label><span className={labelClass}>Live website URL</span><input className={inputClass} value={form.live} onChange={(e) => update("live", e.target.value)} placeholder="https://..." /></label><label><span className={labelClass}>Display order</span><input type="number" min="0" className={inputClass} value={form.display_order} onChange={(e) => update("display_order", e.target.value)} placeholder="0" /></label></div>
    <label className="mt-5 block"><span className={labelClass}>About this project <span className="text-purple-300">*</span></span><textarea className={inputClass} value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Explain what you built, the problem it solves, and your contribution." rows={5} /></label>
    <label className="mt-5 block"><span className={labelClass}>Key features <span className="text-slate-500">(one per line)</span></span><textarea className={inputClass} value={form.features} onChange={(e) => update("features", e.target.value)} placeholder={"JWT authentication\nREST API integration\nResponsive dashboard"} rows={5} /></label>
    <label className="mt-5 block"><span className={labelClass}>Tech stack <span className="text-slate-500">(comma separated)</span></span><input className={inputClass} value={form.technologies} onChange={(e) => update("technologies", e.target.value)} placeholder="Next.js, TypeScript, Supabase, Tailwind CSS" /></label>
    <label className="mt-5 flex items-start gap-3 rounded-2xl border border-white/10 bg-black/10 p-4 text-sm text-slate-300"><input type="checkbox" checked={form.is_published} onChange={(e) => update("is_published", e.target.checked)} className="mt-1 h-4 w-4 accent-purple-500" /><span><strong className="text-white">Publish on portfolio</strong><br /><span className="text-slate-500">When enabled, the project appears on the homepage and its detail page.</span></span></label>
    <div className="mt-6 flex flex-wrap items-center gap-4"><button type="button" onClick={submit} disabled={isSaving} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-3 font-medium text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"><Save size={17} /> {isSaving ? "Saving…" : form.id ? "Save project changes" : "Save project"}</button>{form.id && projects.some((project) => project.id === form.id) && <span className="inline-flex items-center gap-2 text-xs text-emerald-300"><Edit3 size={14} /> Editing a saved project</span>}{message && <p role="status" className="text-sm text-purple-200">{message}</p>}</div>
  </div>
}
