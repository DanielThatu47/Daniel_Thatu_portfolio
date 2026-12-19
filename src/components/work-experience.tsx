"use client"

import { useEffect, useState } from "react"
import { Briefcase, Calendar } from "lucide-react"
import Link from "next/link"

export type Experience = {
  id: string
  role: string
  company: string
  location?: string
  start_date?: string
  end_date?: string
  description: string
  technologies?: string[]
}

function formatMonth(value?: string) {
  if (!value) return ""
  if (value === "Present") return value
  const match = value.match(/^(\d{4})-(\d{2})$/)
  if (!match) return value
  return new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(new Date(Number(match[1]), Number(match[2]) - 1, 1))
}

export default function WorkExperience({ detailed = false }: { detailed?: boolean }) {
  const [experiences, setExperiences] = useState<Experience[]>([])
  useEffect(() => { fetch("/api/experiences").then((r) => r.ok ? r.json() : { experiences: [] }).then((d) => setExperiences(d.experiences || [])).catch(() => setExperiences([])) }, [])
  if (!experiences.length) return null
  const visible = detailed ? experiences : experiences.slice(0, 3)
  return (
    <section id="experience" className="mx-auto max-w-5xl px-4 py-20">
      <div className="mb-10 flex items-end justify-between gap-4">
        <div><p className="mb-2 text-sm uppercase tracking-[0.25em] text-purple-300">Career path</p><h2 className="text-4xl font-bold text-white">Work Experience</h2></div>
        {!detailed && <Link href="/work-experience" className="text-sm text-purple-300 hover:text-white">View full timeline →</Link>}
      </div>
      <div className="space-y-5">
        {visible.map((item) => <article key={item.id} className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row"><div className="flex gap-3"><div className="rounded-xl bg-purple-500/15 p-3 text-purple-300"><Briefcase size={20} /></div><div><h3 className="text-xl font-semibold text-white">{item.role}</h3><p className="text-purple-200">{item.company}{item.location ? ` · ${item.location}` : ""}</p></div></div>{(item.start_date || item.end_date) && <p className="flex items-center gap-2 text-sm text-slate-400"><Calendar size={15} />{formatMonth(item.start_date)}{item.end_date ? ` – ${formatMonth(item.end_date)}` : ""}</p>}</div>
          {item.description && <p className="mt-4 leading-relaxed text-slate-300">{item.description}</p>}
          {!!item.technologies?.length && <div className="mt-4 flex flex-wrap gap-2">{item.technologies.map((tech) => <span key={tech} className="rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1 text-xs text-blue-200">{tech}</span>)}</div>}
        </article>)}
      </div>
    </section>
  )
}
