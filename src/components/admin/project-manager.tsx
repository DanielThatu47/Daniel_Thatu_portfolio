"use client"

import { useState } from "react"
import { Save } from "lucide-react"

export default function ProjectManager() {
  const [form, setForm] = useState({ id: "", title: "", description: "", technologies: "", features: "", duration: "", github: "", live: "", project_type: "website", is_published: true })
  const [message, setMessage] = useState("")
  const update = (key: string, value: string | boolean) => setForm((old) => ({ ...old, [key]: value }))
  const save = async () => {
    setMessage("")
    const response = await fetch("/api/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, technologies: form.technologies.split(",").map((x) => x.trim()).filter(Boolean), features: form.features.split("\n").map((x) => x.trim()).filter(Boolean) }) })
    const data = await response.json()
    setMessage(response.ok ? "Project saved and published." : data.error || "Could not save project")
  }
  const input = (key: keyof typeof form, placeholder: string) => <input value={String(form[key])} onChange={(e) => update(key, e.target.value)} placeholder={placeholder} className="w-full rounded-xl border border-gray-700 bg-gray-800 p-3 text-white placeholder:text-gray-500" />
  return <div className="rounded-2xl border border-gray-800 bg-gray-900/50 p-6"><h2 className="mb-2 text-2xl font-bold text-white">Add or update project</h2><p className="mb-6 text-sm text-gray-400">Screenshots and APK files can be attached using the existing managers after saving the project.</p><div className="grid gap-4 md:grid-cols-2">{input("id", "project-id, e.g. weather-app")}{input("title", "Project title")}{input("duration", "Duration")}{input("github", "GitHub URL")}{input("live", "Website URL (optional)")}<select value={form.project_type} onChange={(e) => update("project_type", e.target.value)} className="rounded-xl border border-gray-700 bg-gray-800 p-3 text-white"><option value="website">Website</option><option value="apk">Android APK</option></select></div><textarea value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Description" rows={4} className="mt-4 w-full rounded-xl border border-gray-700 bg-gray-800 p-3 text-white placeholder:text-gray-500" /><input value={form.technologies} onChange={(e) => update("technologies", e.target.value)} placeholder="Tech stack, comma separated" className="mt-4 w-full rounded-xl border border-gray-700 bg-gray-800 p-3 text-white placeholder:text-gray-500" /><textarea value={form.features} onChange={(e) => update("features", e.target.value)} placeholder="Key features, one per line" rows={3} className="mt-4 w-full rounded-xl border border-gray-700 bg-gray-800 p-3 text-white placeholder:text-gray-500" /><button onClick={save} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-3 font-medium text-white"><Save size={17} /> Save project</button>{message && <p className="mt-3 text-sm text-purple-200">{message}</p>}</div>
}
