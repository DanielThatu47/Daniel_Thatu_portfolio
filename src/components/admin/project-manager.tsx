"use client"

import { useEffect, useState } from "react"
import { Check, Edit3, Plus, Save, Sparkles, X } from "lucide-react"

type ProjectForm = { id: string; title: string; description: string; technologies: string; features: string; duration: string; github: string; live: string; project_type: "website" | "apk"; display_order: string; is_published: boolean }
type StoredProject = ProjectForm & { features: string[]; technologies: string[]; gradient?: string }
const initialForm: ProjectForm = { id: "", title: "", description: "", technologies: "", features: "", duration: "", github: "", live: "", project_type: "website", display_order: "0", is_published: true }

const technologyGroups = {
  Frontend: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "Vue.js", "Angular", "Tailwind CSS", "Bootstrap", "Framer Motion", "Redux"],
  Backend: ["Node.js", "Express.js", "NestJS", "Python", "Flask", "Django", "Java", "Spring Boot", "PHP", "Laravel", ".NET", "REST APIs", "GraphQL"],
  Databases: ["PostgreSQL", "MySQL", "MongoDB", "Supabase", "Firebase", "Redis", "SQLite", "Prisma", "JPA/Hibernate"],
  "DevOps & Cloud": ["Git", "GitHub", "Docker", "Kubernetes", "CI/CD", "GitHub Actions", "Vercel", "AWS", "Azure", "Google Cloud", "Nginx", "Linux"],
  Mobile: ["Android", "Kotlin", "Java Android", "React Native", "Flutter", "Expo"],
  "AI, ML & Data": ["Python ML", "Machine Learning", "NLP", "OpenAI API", "Pandas", "NumPy", "TensorFlow", "scikit-learn", "Power BI"],
  Testing: ["Jest", "Cypress", "Playwright", "Postman", "JUnit", "Selenium"],
  Tools: ["VS Code", "IntelliJ IDEA", "Figma", "Maven", "Gradle", "npm", "pnpm", "Jira"],
} as const

function toForm(project: StoredProject): ProjectForm { return { ...project, technologies: (project.technologies || []).join(", "), features: (project.features || []).join("\n"), display_order: String(project.display_order || 0), github: project.github || "", live: project.live || "" } }
function parse(text: string) { try { return JSON.parse(text) } catch { return { error: text || "The server returned an invalid response." } } }

export default function ProjectManager() {
  const [form, setForm] = useState<ProjectForm>(initialForm)
  const [projects, setProjects] = useState<StoredProject[]>([])
  const [message, setMessage] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<keyof typeof technologyGroups>("Frontend")
  const [selectedTechnology, setSelectedTechnology] = useState("")

  const update = <K extends keyof ProjectForm>(key: K, value: ProjectForm[K]) => setForm((old) => ({ ...old, [key]: value }))
  const selectedTechs = form.technologies.split(",").map((item) => item.trim()).filter(Boolean)
  const addTechnology = () => { if (!selectedTechnology || selectedTechs.includes(selectedTechnology)) return; update("technologies", [...selectedTechs, selectedTechnology].join(", ")); setSelectedTechnology("") }
  const removeTechnology = (tech: string) => update("technologies", selectedTechs.filter((item) => item !== tech).join(", "))

  const loadProjects = async () => { const response = await fetch("/api/projects?admin=1", { cache: "no-store" }); const data = parse(await response.text()); if (response.ok) setProjects(data.projects || []) }
  useEffect(() => { loadProjects().catch(() => setMessage("Could not load saved projects.")) }, [])
  const loadProject = (id: string) => { const project = projects.find((item) => item.id === id); if (project) { setForm(toForm(project)); setMessage(`Loaded “${project.title}” for editing.`) } }

  const save = async () => {
    setMessage("")
    if (!form.id.trim() || !form.title.trim() || !form.description.trim()) { setMessage("Project ID, title, and About this project description are required."); return }
    setIsSaving(true)
    try {
      const response = await fetch("/api/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, display_order: Number(form.display_order) || 0, technologies: selectedTechs, features: form.features.split("\n").map((item) => item.trim()).filter(Boolean) }) })
      const data = parse(await response.text())
      if (!response.ok) throw new Error(data.error || data.details || "Could not save project.")
      setMessage("Project saved. You can now attach screenshots or an APK below."); await loadProjects()
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not reach the project API.") } finally { setIsSaving(false) }
  }

  const inputClass = "w-full rounded-xl border border-white/10 bg-slate-950/70 p-3 text-white outline-none transition placeholder:text-slate-600 focus:border-purple-400/70 focus:ring-2 focus:ring-purple-500/20"
  const labelClass = "mb-2 block text-sm font-medium text-slate-200"

  return <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-xl shadow-black/10 md:p-7">
    <div className="mb-7 flex items-start gap-4"><div className="rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 p-3"><Sparkles size={20} className="text-white" /></div><div><h2 className="text-2xl font-bold text-white">Add or edit project</h2><p className="mt-1 max-w-2xl text-sm leading-6 text-slate-400">Choose a project already in the database, then edit the same About, Key Features, and Tech Stack sections shown on the portfolio.</p></div></div>
    <div className="mb-6 rounded-2xl border border-purple-400/20 bg-purple-400/5 p-4"><label><span className={labelClass}>Edit an existing project</span><select className={inputClass} defaultValue="" onChange={(e) => loadProject(e.target.value)}><option value="">Choose a saved project…</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.title} {project.is_published ? "(published)" : "(draft)"}</option>)}</select></label><p className="mt-2 text-xs text-slate-500">All legacy projects are already stored and published in the database.</p></div>
    <div className="grid gap-5 md:grid-cols-2"><label><span className={labelClass}>Project ID <span className="text-purple-300">*</span></span><input className={inputClass} value={form.id} onChange={(e) => update("id", e.target.value)} placeholder="weather-app" /></label><label><span className={labelClass}>Project title <span className="text-purple-300">*</span></span><input className={inputClass} value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="Project title" /></label><label><span className={labelClass}>Date or duration</span><input className={inputClass} value={form.duration} onChange={(e) => update("duration", e.target.value)} placeholder="Jan 2025 – May 2025" /></label><label><span className={labelClass}>Project type</span><select className={inputClass} value={form.project_type} onChange={(e) => update("project_type", e.target.value as ProjectForm["project_type"])}><option value="website">Website project</option><option value="apk">Android APK project</option></select></label><label><span className={labelClass}>GitHub URL</span><input className={inputClass} value={form.github} onChange={(e) => update("github", e.target.value)} placeholder="https://github.com/..." /></label><label><span className={labelClass}>Live website URL</span><input className={inputClass} value={form.live} onChange={(e) => update("live", e.target.value)} placeholder="https://..." /></label><label><span className={labelClass}>Display order</span><input type="number" min="0" className={inputClass} value={form.display_order} onChange={(e) => update("display_order", e.target.value)} placeholder="0" /></label></div>
    <label className="mt-5 block"><span className={labelClass}>About this project <span className="text-purple-300">*</span></span><textarea className={inputClass} value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Explain what you built, the problem it solves, and your contribution." rows={5} /></label>
    <label className="mt-5 block"><span className={labelClass}>Key features <span className="text-slate-500">(one per line)</span></span><textarea className={inputClass} value={form.features} onChange={(e) => update("features", e.target.value)} placeholder={"JWT authentication\nREST API integration\nResponsive dashboard"} rows={5} /></label>
    <div className="mt-5 rounded-2xl border border-white/10 bg-black/10 p-4"><span className={labelClass}>Tech stack</span><div className="flex flex-col gap-3 sm:flex-row"><select className={inputClass} value={selectedCategory} onChange={(e) => { setSelectedCategory(e.target.value as keyof typeof technologyGroups); setSelectedTechnology("") }}>{Object.keys(technologyGroups).map((category) => <option key={category}>{category}</option>)}</select><select className={inputClass} value={selectedTechnology} onChange={(e) => setSelectedTechnology(e.target.value)}><option value="">Choose a technology…</option>{technologyGroups[selectedCategory].map((technology) => <option key={technology} value={technology}>{technology}</option>)}</select><button type="button" onClick={addTechnology} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-blue-400/30 px-4 py-3 text-sm text-blue-200 hover:bg-blue-400/10"><Plus size={16} /> Add</button></div><div className="mt-4 flex min-h-8 flex-wrap gap-2">{selectedTechs.map((technology) => <span key={technology} className="inline-flex items-center gap-1 rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1 text-xs text-blue-200">{technology}<button type="button" onClick={() => removeTechnology(technology)} aria-label={`Remove ${technology}`}><X size={13} /></button></span>)}</div></div>
    <label className="mt-5 flex items-start gap-3 rounded-2xl border border-white/10 bg-black/10 p-4 text-sm text-slate-300"><input type="checkbox" checked={form.is_published} onChange={(e) => update("is_published", e.target.checked)} className="mt-1 h-4 w-4 accent-purple-500" /><span><strong className="text-white">Publish on portfolio</strong><br /><span className="text-slate-500">When enabled, the project appears on the homepage and its detail page.</span></span></label>
    <div className="mt-6 flex flex-wrap items-center gap-4"><button type="button" onClick={save} disabled={isSaving} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-3 font-medium text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"><Save size={17} /> {isSaving ? "Saving…" : form.id ? "Save project changes" : "Save project"}</button>{form.id && projects.some((project) => project.id === form.id) && <span className="inline-flex items-center gap-2 text-xs text-emerald-300"><Edit3 size={14} /> Editing a saved project</span>}{message && <p role="status" className="text-sm text-purple-200">{message}</p>}</div>
  </div>
}
