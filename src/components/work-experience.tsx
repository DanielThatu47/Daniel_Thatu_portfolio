"use client"

import { useEffect, useState } from "react"
import { ArrowUpRight, BriefcaseBusiness, CalendarDays, MapPin } from "lucide-react"
import Link from "next/link"

export type Experience = { id: string; role: string; company: string; location?: string; start_date?: string; end_date?: string; description: string; technologies?: string[] }
function formatMonth(value?: string) { if (!value) return ""; if (value === "Present") return value; const match = value.match(/^(\d{4})-(\d{2})$/); if (!match) return value; return new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(new Date(Number(match[1]), Number(match[2]) - 1, 1)) }

export default function WorkExperience({ detailed = false }: { detailed?: boolean }) {
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [isLoading, setIsLoading] = useState(true)
  useEffect(() => { fetch("/api/experiences").then((r) => r.ok ? r.json() : { experiences: [] }).then((d) => setExperiences(d.experiences || [])).catch(() => setExperiences([])).finally(() => setIsLoading(false)) }, [])
  if (isLoading) return <section id="experience" className="mx-auto max-w-5xl px-4 py-14 md:py-20"><div className="mb-8 h-10 w-64 animate-pulse rounded-lg bg-white/5" /><div className="space-y-5"><div className="h-44 animate-pulse rounded-3xl bg-white/5" /><div className="h-44 animate-pulse rounded-3xl bg-white/5" /></div></section>
  if (!experiences.length) return null
  const visible = detailed ? experiences : experiences.slice(0, 3)

  return <section id="experience" className="mx-auto max-w-5xl px-4 py-14 md:py-20">
    <div className="mb-9 flex flex-col items-start gap-5 md:mb-12 md:flex-row md:items-end md:justify-between"><div><p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-purple-300 sm:text-sm">Career path</p><h2 className="text-4xl font-bold leading-[1.08] text-white sm:text-5xl">Work Experience</h2><p className="mt-4 max-w-xl text-sm leading-6 text-slate-400 sm:text-base sm:leading-7">A timeline of the roles, teams, and technologies that have shaped my engineering journey.</p></div>{!detailed && <Link href="/work-experience" className="inline-flex items-center gap-1 text-sm text-purple-300 transition hover:text-white">View full timeline <ArrowUpRight size={15} /></Link>}</div>
    <div className="relative space-y-6 before:absolute before:bottom-5 before:left-3 before:top-5 before:w-px before:bg-gradient-to-b before:from-purple-400 before:via-blue-400 before:to-transparent sm:space-y-8 sm:before:left-5">
      {visible.map((item, index) => <article key={item.id} className="group relative pl-8 sm:pl-14"><div className="absolute left-3 top-8 z-10 h-3 w-3 -translate-x-1/2 rounded-full bg-purple-300 shadow-[0_0_0_6px_rgba(168,85,247,0.14),0_0_22px_rgba(168,85,247,0.55)] sm:left-5" /><div className="rounded-3xl border border-white/10 bg-slate-900/65 p-5 shadow-xl shadow-black/10 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-purple-400/40 sm:p-7"><div className="flex flex-col gap-4"><div className="flex items-start gap-3 sm:gap-4"><div className="shrink-0 rounded-2xl bg-gradient-to-br from-purple-500/25 to-blue-500/20 p-3 text-purple-200"><BriefcaseBusiness size={21} /></div><div className="min-w-0 flex-1"><div className="mb-2 flex flex-wrap items-center gap-2"><span className="rounded-full border border-purple-400/20 bg-purple-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-purple-200 sm:text-xs">{index === 0 ? "Most recent" : "Experience"}</span></div><h3 className="break-words text-xl font-bold leading-tight text-white transition-colors group-hover:text-purple-200 sm:text-2xl">{item.role}</h3><p className="mt-2 break-words text-base font-medium leading-snug text-blue-200 sm:text-lg">{item.company}</p></div></div>{(item.start_date || item.end_date) && <div className="flex items-center gap-2 border-t border-white/10 pt-3 text-sm text-slate-400"><CalendarDays size={16} className="shrink-0 text-purple-300" />{formatMonth(item.start_date)}{item.end_date ? ` – ${formatMonth(item.end_date)}` : ""}</div>}{item.location && <div className="flex items-start gap-2 text-sm leading-6 text-slate-400"><MapPin size={15} className="mt-0.5 shrink-0 text-blue-300" /><span className="break-words">{item.location}</span></div>}</div>{item.description && <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-300 sm:text-base sm:leading-7">{item.description}</p>}{!!item.technologies?.length && <div className="mt-4 flex flex-wrap gap-2">{item.technologies.map((tech) => <span key={tech} className="rounded-full border border-blue-400/20 bg-blue-400/10 px-2.5 py-1.5 text-xs text-blue-200">{tech}</span>)}</div>}</div></article>)}
    </div>
  </section>
}
