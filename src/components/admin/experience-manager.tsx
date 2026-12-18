"use client"

import { useEffect, useState } from "react"
import { Check, Edit3, Loader2, Plus, ScanLine, Trash2, X } from "lucide-react"

type Experience = { id?: string; role: string; company: string; location?: string; start_date?: string; end_date?: string; description: string; technologies?: string[]; is_published?: boolean; source?: string; display_order?: number }
const empty: Experience = { role: "", company: "", location: "", start_date: "", end_date: "", description: "", technologies: [], is_published: false }

export default function ExperienceManager() {
  const [items, setItems] = useState<Experience[]>([])
  const [form, setForm] = useState<Experience>(empty)
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")

  const load = async () => {
    const response = await fetch("/api/experiences", { cache: "no-store" })
    if (response.ok) setItems((await response.json()).experiences || [])
  }
  useEffect(() => { load().catch(() => setMessage("Could not load experience records. Run the Supabase migration first.")) }, [])
  const update = (key: keyof Experience, value: unknown) => setForm((old) => ({ ...old, [key]: value }))
  const edit = (item: Experience) => { setForm({ ...item, technologies: item.technologies || [] }); setEditing(true); window.scrollTo({ top: 0, behavior: "smooth" }) }
  const save = async () => {
    setBusy(true); setMessage("")
    const response = await fetch("/api/experiences", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) })
    const data = await response.json()
    setMessage(response.ok ? (form.is_published ? "Experience published." : "Saved as a draft.") : data.error || "Could not save experience")
    if (response.ok) { setForm(empty); setEditing(false); await load() }
    setBusy(false)
  }
  const remove = async (id?: string) => { if (!id || !confirm("Delete this experience record?")) return; await fetch(`/api/experiences?id=${id}`, { method: "DELETE" }); await load() }
  const scan = async () => {
    setBusy(true); setMessage("Scanning the current uploaded resume…")
    const resume = await fetch("/api/download-resume").then((r) => r.json())
    if (!resume.data?.file_url) { setMessage("No uploaded resume was found."); setBusy(false); return }
    const response = await fetch("/api/scan-resume", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: resume.data.file_url }) })
    const data = await response.json()
    setMessage(response.ok ? `${data.message} Review the drafts below, edit them, and publish the correct entries.` : data.error || "Resume scan failed")
    await load(); setBusy(false)
  }
  return <div className="space-y-6">
    <div className="rounded-2xl border border-purple-500/20 bg-purple-500/5 p-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h2 className="text-2xl font-bold text-white">Work Experience</h2><p className="mt-1 text-sm text-gray-400">Scan the latest resume, review detected entries, then publish them to the portfolio.</p></div><div className="flex gap-2"><button onClick={scan} disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2 font-medium text-white hover:bg-purple-500 disabled:opacity-60"><ScanLine size={17} /> Scan current resume</button><button onClick={() => { setForm(empty); setEditing(true) }} className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-white hover:bg-white/10"><Plus size={17} /> Add manually</button></div></div>{message && <p className="mt-4 text-sm text-purple-200">{message}</p>}</div>
    {editing && <div className="rounded-2xl border border-white/10 bg-gray-900/60 p-6"><div className="mb-4 flex items-center justify-between"><h3 className="text-xl font-semibold text-white">{form.id ? "Edit experience" : "Add experience"}</h3><button onClick={() => setEditing(false)} className="text-gray-400 hover:text-white"><X size={20} /></button></div><div className="grid gap-4 md:grid-cols-2"><input value={form.role} onChange={(e) => update("role", e.target.value)} placeholder="Role / position" className="rounded-xl border border-gray-700 bg-gray-800 p-3 text-white" /><input value={form.company} onChange={(e) => update("company", e.target.value)} placeholder="Company / organization" className="rounded-xl border border-gray-700 bg-gray-800 p-3 text-white" /><input value={form.location || ""} onChange={(e) => update("location", e.target.value)} placeholder="Location" className="rounded-xl border border-gray-700 bg-gray-800 p-3 text-white" /><input value={form.start_date || ""} onChange={(e) => update("start_date", e.target.value)} placeholder="Start date" className="rounded-xl border border-gray-700 bg-gray-800 p-3 text-white" /><input value={form.end_date || ""} onChange={(e) => update("end_date", e.target.value)} placeholder="End date or Present" className="rounded-xl border border-gray-700 bg-gray-800 p-3 text-white" /><input value={(form.technologies || []).join(", ")} onChange={(e) => update("technologies", e.target.value.split(",").map((x) => x.trim()).filter(Boolean))} placeholder="Technologies, comma separated" className="rounded-xl border border-gray-700 bg-gray-800 p-3 text-white" /></div><textarea value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Responsibilities and achievements" rows={4} className="mt-4 w-full rounded-xl border border-gray-700 bg-gray-800 p-3 text-white" /><label className="mt-4 flex items-center gap-2 text-sm text-gray-300"><input type="checkbox" checked={Boolean(form.is_published)} onChange={(e) => update("is_published", e.target.checked)} /> Publish this entry on the home page and detailed page</label><button onClick={save} disabled={busy} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-3 font-medium text-white">{busy ? <Loader2 className="animate-spin" size={17} /> : <Check size={17} />} Save experience</button></div>}
    <div className="space-y-3">{items.length === 0 && <div className="rounded-2xl border border-dashed border-gray-700 p-8 text-center text-gray-400">No experience records yet. Scan your current resume or add one manually.</div>}{items.map((item) => <div key={item.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-800 bg-gray-900/50 p-5 sm:flex-row sm:items-center"><div><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-white">{item.role || "Untitled role"}</h3><span className={`rounded-full px-2 py-1 text-xs ${item.is_published ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"}`}>{item.is_published ? "Published" : "Draft — review"}</span></div><p className="text-purple-200">{item.company || "Company needs review"}</p><p className="mt-1 text-sm text-gray-400">{item.start_date || ""}{item.end_date ? ` – ${item.end_date}` : ""}{item.source === "resume-scan" ? " · Detected from resume" : ""}</p></div><div className="flex gap-2"><button onClick={() => edit(item)} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-200 hover:bg-white/10"><Edit3 size={15} /> Edit</button><button onClick={() => remove(item.id)} className="rounded-lg p-2 text-red-300 hover:bg-red-500/10" aria-label="Delete experience"><Trash2 size={17} /></button></div></div>)}</div>
  </div>
}
