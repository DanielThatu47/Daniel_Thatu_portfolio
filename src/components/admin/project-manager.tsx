"use client"

import { useState } from "react"
import { Save, Sparkles } from "lucide-react"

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

const initialForm: ProjectForm = {
  id: "",
  title: "",
  description: "",
  technologies: "",
  features: "",
  duration: "",
  github: "",
  live: "",
  project_type: "website",
  display_order: "0",
  is_published: true,
}

export default function ProjectManager() {
  const [form, setForm] = useState<ProjectForm>(initialForm)
  const [message, setMessage] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  const update = <K extends keyof ProjectForm>(key: K, value: ProjectForm[K]) => {
    setForm((old) => ({ ...old, [key]: value }))
  }

  const parseResponse = async (response: Response) => {
    const text = await response.text()
    try {
      return text ? JSON.parse(text) : {}
    } catch {
      return { error: text || `Request failed with status ${response.status}` }
    }
  }

  const save = async () => {
    setMessage("")
    if (!form.id.trim() || !form.title.trim() || !form.description.trim()) {
      setMessage("Project ID, title, and About this project description are required.")
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          display_order: Number(form.display_order) || 0,
          technologies: form.technologies.split(",").map((item) => item.trim()).filter(Boolean),
          features: form.features.split("\n").map((item) => item.trim()).filter(Boolean),
        }),
      })
      const data = await parseResponse(response)
      setMessage(response.ok ? "Project saved. Attach screenshots or an APK below when needed." : data.error || data.details || "Could not save project.")
      if (response.ok) setForm((old) => ({ ...old, id: old.id.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-") }))
    } catch {
      setMessage("Could not reach the project API. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  const inputClass = "w-full rounded-xl border border-white/10 bg-slate-950/70 p-3 text-white outline-none transition placeholder:text-slate-600 focus:border-purple-400/70 focus:ring-2 focus:ring-purple-500/20"
  const labelClass = "mb-2 block text-sm font-medium text-slate-200"

  return (
    <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-xl shadow-black/10 md:p-7">
      <div className="mb-7 flex items-start gap-4">
        <div className="rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 p-3"><Sparkles size={20} className="text-white" /></div>
        <div>
          <h2 className="text-2xl font-bold text-white">Add or update project</h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-400">These fields become the project card sections: About this project, Key Features, Tech Stack, screenshots, and the project actions.</p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <label><span className={labelClass}>Project ID <span className="text-purple-300">*</span></span><input className={inputClass} value={form.id} onChange={(e) => update("id", e.target.value)} placeholder="weather-app" /></label>
        <label><span className={labelClass}>Project title <span className="text-purple-300">*</span></span><input className={inputClass} value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="Project title" /></label>
        <label><span className={labelClass}>Date or duration</span><input className={inputClass} value={form.duration} onChange={(e) => update("duration", e.target.value)} placeholder="Jan 2025 – May 2025" /></label>
        <label><span className={labelClass}>Project type</span><select className={inputClass} value={form.project_type} onChange={(e) => update("project_type", e.target.value as ProjectForm["project_type"])}><option value="website">Website project</option><option value="apk">Android APK project</option></select></label>
        <label><span className={labelClass}>GitHub URL</span><input className={inputClass} value={form.github} onChange={(e) => update("github", e.target.value)} placeholder="https://github.com/..." /></label>
        <label><span className={labelClass}>Live website URL</span><input className={inputClass} value={form.live} onChange={(e) => update("live", e.target.value)} placeholder="https://..." /></label>
        <label><span className={labelClass}>Display order</span><input type="number" min="0" className={inputClass} value={form.display_order} onChange={(e) => update("display_order", e.target.value)} placeholder="0" /></label>
      </div>

      <label className="mt-5 block"><span className={labelClass}>About this project <span className="text-purple-300">*</span></span><textarea className={inputClass} value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Explain what you built, the problem it solves, and your contribution." rows={5} /></label>
      <label className="mt-5 block"><span className={labelClass}>Key features <span className="text-slate-500">(one per line)</span></span><textarea className={inputClass} value={form.features} onChange={(e) => update("features", e.target.value)} placeholder={"JWT authentication\nREST API integration\nResponsive dashboard"} rows={5} /></label>
      <label className="mt-5 block"><span className={labelClass}>Tech stack <span className="text-slate-500">(comma separated)</span></span><input className={inputClass} value={form.technologies} onChange={(e) => update("technologies", e.target.value)} placeholder="Next.js, TypeScript, Supabase, Tailwind CSS" /></label>

      <label className="mt-5 flex items-start gap-3 rounded-2xl border border-white/10 bg-black/10 p-4 text-sm text-slate-300"><input type="checkbox" checked={form.is_published} onChange={(e) => update("is_published", e.target.checked)} className="mt-1 h-4 w-4 accent-purple-500" /><span><strong className="text-white">Publish on portfolio</strong><br /><span className="text-slate-500">When enabled, the project appears on the homepage and its detail page.</span></span></label>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="button" onClick={save} disabled={isSaving} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-3 font-medium text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"><Save size={17} /> {isSaving ? "Saving…" : "Save project"}</button>
        {message && <p role="status" className="text-sm text-purple-200">{message}</p>}
      </div>
    </div>
  )
}
