"use client"

import { useEffect, useState } from "react"
import { BriefcaseBusiness, CalendarDays, MapPin, ArrowUpRight } from "lucide-react"
import Link from "next/link"

export type Experience = { id: string; role: string; company: string; location?: string; start_date?: string; end_date?: string; description: string; technologies?: string[] }

function formatMonth(value?: string) {
  if (!value) return ""
  if (value === "Present") return value
  const match = value.match(/^(\d{4})-(\d{2})$/)
  if (!match) return value
  return new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(new Date(Number(match[1]), Number(match[2]) - 1, 1))
}

export default function WorkExperience({ detailed = false }: { detailed?: boolean }) {
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [isLoading, setIsLoading] = useState(true)
  useEffect(() => { fetch("/api/experiences").then((r) => r.ok ? r.json() : { experiences: [] }).then((d) => setExperiences(d.experiences || [])).catch(() => setExperiences([])).finally(() => setIsLoading(false)) }, [])
  if (isLoading) return <section id="experience" className="mx-auto max-w-5xl px-4 py-20"><div className="mb-10 h-10 w-72 animate-pulse rounded-lg bg-white/5" /><div className="space-y-6"><div className="h-40 animate-pulse rounded-3xl bg-white/5" /><div className="h-40 animate-pulse rounded-3xl bg-white/5" /></div></section>
  if (!experiences.length) return null
  const visible = detailed ? experiences : experiences.slice(0, 3)

  return <section id="experience" className="mx-auto max-w-5xl px-4 py-20">
    <div className="mb-12 flex items-end justify-between gap-4"><div><p className="mb-3 text-sm font-semibold uppercase tracking-[0.24em] text-purple-300">Career path</p><h2 className="text-4xl font-bold text-white md:text-5xl">Work Experience</h2><p className="mt-4 max-w-xl leading-7 text-slate-400">A timeline of the roles, teams, and technologies that have shaped my engineering journey.</p></div>{!detailed && <Link href="/work-experience" className="hidden items-center gap-1 text-sm text-purple-300 transition hover:text-white sm:flex">View full timeline <ArrowUpRight size={15} /></Link>}</div>
    <div className="relative space-y-7 before:absolute before:bottom-5 before:left-5 before:top-5 before:w-px before:bg-gradient-to-b before:from-purple-400 before:via-blue-400 before:to-transparent md:space-y-9 md:before:left-6">
      {visible.map((item, index) => <article key={item.id} className="group relative pl-14 md:pl-16"><div className="absolute left-5 top-7 z-10 flex h-3 w-3 -translate-x-1/2 rounded-full bg-purple-300 shadow-[0_0_0_6px_rgba(168,85,247,0.14),0_0_22px_rgba(168,85,247,0.55)] md:left-6" /><div className="rounded-3xl border border-white/10 bg-slate-900/65 p-6 shadow-xl shadow-black/10 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-purple-400/40 md:p-7"><div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between"><div className="flex gap-4"><div className="rounded-2xl bg-gradient-to-br from-purple-500/25 to-blue-500/20 p-3 text-purple-200"><BriefcaseBusiness size={22} /></div><div><div className="mb-2 flex flex-wrap items-center gap-2"><span className="rounded-full border border-purple-400/20 bg-purple-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-purple-200">{index === 0 ? "Most recent" : "Experience"}</span></div><h3 className="text-xl font-bold text-white transition-colors group-hover:text-purple-200 md:text-2xl">{item.role}</h3><p className="mt-1 text-base font-medium text-blue-200">{item.company}</p></div></div>{(item.start_date || item.end_date) && <div className="flex shrink-0 items-center gap-2 text-sm text-slate-400 sm:pt-1"><CalendarDays size={16} className="text-purple-300" />{formatMonth(item.start_date)}{item.end_date ? ` – ${formatMonth(item.end_date)}` : ""}</div>}</div>{item.location && <div className="mt-5 flex items-center gap-2 text-sm text-slate-400"><MapPin size={15} className="text-blue-300" />{item.location}</div>}{item.description && <p className="mt-4 max-w-3xl leading-7 text-slate-300">{item.description}</p>}{!!item.technologies?.length && <div className="mt-5 flex flex-wrap gap-2">{item.technologies.map((tech) => <span key={tech} className="rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1.5 text-xs text-blue-200">{tech}</span>)}</div>}</div></article>)}
    </div>
    {!detailed && <Link href="/work-experience" className="mt-8 flex items-center justify-center gap-1 text-sm text-purple-300 transition hover:text-white sm:hidden">View full timeline <ArrowUpRight size={15} /></Link>}
  </section>
}
