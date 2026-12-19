"use client"

import { useEffect, useState } from "react"
import { Check, Edit3, Loader2, Plus, Trash2, X, Import } from "lucide-react"

type Experience = { id?: string; role: string; company: string; location?: string; start_date?: string; end_date?: string; description: string; technologies?: string[]; is_published?: boolean; display_order?: number }
const empty: Experience = { role: "", company: "", location: "", start_date: "", end_date: "", description: "", technologies: [], is_published: true }
const tierOneCities = ["Mumbai, Maharashtra", "Delhi, NCR", "Bengaluru, Karnataka", "Chennai, Tamil Nadu", "Hyderabad, Telangana", "Pune, Maharashtra", "Kolkata, West Bengal", "Ahmedabad, Gujarat"]

function jsonOrMessage(text: string) { try { return JSON.parse(text) } catch { return { error: text || "The server returned an invalid response." } } }

export default function ExperienceManager() {
  const [items, setItems] = useState<Experience[]>([])
  const [form, setForm] = useState<Experience>(empty)
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  const [present, setPresent] = useState(false)

  const load = async () => {
    const response = await fetch("/api/experiences", { cache: "no-store" })
    const data = jsonOrMessage(await response.text())
    if (!response.ok) throw new Error(data.error || "Could not load experience records")
    setItems(data.experiences || [])
  }
  useEffect(() => { load().catch((error) => setMessage(error.message)) }, [])
  const update = (key: keyof Experience, value: unknown) => setForm((old) => ({ ...old, [key]: value }))
  const edit = (item: Experience) => { setForm({ ...item, technologies: item.technologies || [] }); setPresent(item.end_date === "Present"); setEditing(true); window.scrollTo({ top: 0, behavior: "smooth" }) }
  const startAdd = () => { setForm(empty); setPresent(false); setEditing(true); setMessage("") }
  const loadLegacy = () => {
    setForm({ role: "RPA Developer", company: "La Esfra Multiservices LLP", location: "Mumbai, Maharashtra", start_date: "2026-05", end_date: "Present", description: "", technologies: ["AutomatioEdge"], is_published: true })
    setPresent(true)
    setEditing(true)
    setMessage("Loaded the legacy RPA Developer entry for editing. Save it to persist it in Work Experience.")
    window.scrollTo({ top: 0, behavior: "smooth" })
  }
  const save = async () => {
    if (!form.role.trim() || !form.company.trim()) { setMessage("Role and company are required."); return }
    setBusy(true); setMessage("")
    const payload = { ...form, end_date: present ? "Present" : (form.end_date || null), description: form.description.trim() || "" }
    try {
      const response = await fetch("/api/experiences", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      const data = jsonOrMessage(await response.text())
      if (!response.ok) throw new Error(data.error || "Could not save experience")
      setMessage(payload.is_published ? "Experience saved and visible on the portfolio." : "Experience saved as a draft.")
      setForm(empty); setPresent(false); setEditing(false); await load()
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save experience") } finally { setBusy(false) }
  }
  const remove = async (id?: string) => { if (!id || !confirm("Delete this experience record?")) return; const response = await fetch(`/api/experiences?id=${id}`, { method: "DELETE" }); if (!response.ok) setMessage("Could not delete experience"); await load() }
  return <div className="space-y-6">
    <div className="rounded-2xl border border-purple-500/20 bg-purple-500/5 p-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h2 className="text-2xl font-bold text-white">Work Experience</h2><p className="mt-1 text-sm text-gray-400">Add, edit, publish, or delete the experience entries shown on your home page and detailed page.</p></div><div className="flex flex-wrap gap-2"><button onClick={loadLegacy} className="inline-flex items-center justify-center gap-2 rounded-xl border border-purple-400/30 px-4 py-2 font-medium text-purple-200 hover:bg-purple-400/10"><Import size={17} /> Load legacy entry</button><button onClick={startAdd} className="inline-flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-4 py-2 font-medium text-white hover:bg-purple-500"><Plus size={17} /> Add work experience</button></div></div>{message && <p className="mt-4 rounded-lg bg-black/20 p-3 text-sm text-purple-200">{message}</p>}</div>
    {editing && <div className="rounded-2xl border border-white/10 bg-gray-900/60 p-6"><div className="mb-4 flex items-center justify-between"><h3 className="text-xl font-semibold text-white">{form.id ? "Edit work experience" : "Add work experience"}</h3><button onClick={() => setEditing(false)} className="text-gray-400 hover:text-white"><X size={20} /></button></div><div className="grid gap-4 md:grid-cols-2"><input value={form.role} onChange={(e) => update("role", e.target.value)} placeholder="Role / position" className="rounded-xl border border-gray-700 bg-gray-800 p-3 text-white" /><input value={form.company} onChange={(e) => update("company", e.target.value)} placeholder="Company / organization" className="rounded-xl border border-gray-700 bg-gray-800 p-3 text-white" /><select value={form.location || ""} onChange={(e) => update("location", e.target.value)} className="rounded-xl border border-gray-700 bg-gray-800 p-3 text-white"><option value="">Select location</option>{tierOneCities.map((city) => <option key={city} value={city}>{city}</option>)}<option value="Remote">Remote</option><option value="Other">Other</option></select><input value={form.start_date || ""} onChange={(e) => update("start_date", e.target.value)} type="month" aria-label="Start month" className="rounded-xl border border-gray-700 bg-gray-800 p-3 text-white" /><div className="flex gap-2"><input value={present ? "" : (form.end_date || "")} onChange={(e) => update("end_date", e.target.value)} type="month" disabled={present} aria-label="End month" className="min-w-0 flex-1 rounded-xl border border-gray-700 bg-gray-800 p-3 text-white disabled:cursor-not-allowed disabled:opacity-40" /><label className="flex items-center gap-2 whitespace-nowrap rounded-xl border border-gray-700 px-3 text-sm text-gray-300"><input type="checkbox" checked={present} onChange={(e) => { setPresent(e.target.checked); if (e.target.checked) update("end_date", "Present") }} /> Present</label></div><input value={(form.technologies || []).join(", ")} onChange={(e) => update("technologies", e.target.value.split(",").map((x) => x.trim()).filter(Boolean))} placeholder="Technologies, comma separated" className="rounded-xl border border-gray-700 bg-gray-800 p-3 text-white" /></div><textarea value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Responsibilities and achievements (optional)" rows={4} className="mt-4 w-full rounded-xl border border-gray-700 bg-gray-800 p-3 text-white" /><label className="mt-4 flex items-center gap-2 text-sm text-gray-300"><input type="checkbox" checked={Boolean(form.is_published)} onChange={(e) => update("is_published", e.target.checked)} /> Show this entry on the portfolio</label><button onClick={save} disabled={busy} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-3 font-medium text-white disabled:cursor-not-allowed disabled:opacity-60">{busy ? <Loader2 className="animate-spin" size={17} /> : <Check size={17} />} {busy ? "Saving…" : "Save experience"}</button></div>}
    <div className="space-y-3">{items.length === 0 && <div className="rounded-2xl border border-dashed border-gray-700 p-8 text-center text-gray-400">No work experience added yet. Click “Add work experience” to create the first entry.</div>}{items.map((item) => <div key={item.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-800 bg-gray-900/50 p-5 sm:flex-row sm:items-center"><div><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-white">{item.role}</h3><span className={`rounded-full px-2 py-1 text-xs ${item.is_published ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"}`}>{item.is_published ? "Visible" : "Hidden"}</span></div><p className="text-purple-200">{item.company}</p><p className="mt-1 text-sm text-gray-400">{item.start_date || ""}{item.end_date ? ` – ${item.end_date}` : ""}</p></div><div className="flex gap-2"><button onClick={() => edit(item)} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-200 hover:bg-white/10"><Edit3 size={15} /> Edit</button><button onClick={() => remove(item.id)} className="rounded-lg p-2 text-red-300 hover:bg-red-500/10" aria-label="Delete experience"><Trash2 size={17} /></button></div></div>)}</div>
  </div>
}
