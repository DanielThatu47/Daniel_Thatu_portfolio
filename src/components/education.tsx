"use client"

import { motion, useInView } from "framer-motion"
import { useRef } from "react"
import { ArrowUpRight, CalendarDays, GraduationCap, MapPin, School } from "lucide-react"
import Link from "next/link"
import { rememberPortfolioSection } from "@/lib/navigation-state"

const educationData = [
  { degree: "B.E. in Information Technology", institution: "St. Francis Institute of Technology", location: "Mumbai, Maharashtra", duration: "Dec 2021 – May 2025", board: "Mumbai University", type: "university", status: "Completed" },
  { degree: "HSC (Higher Secondary Certificate)", institution: "St. John XXIII Jr College of Science", location: "Virar, Maharashtra", duration: "Aug 2019 – May 2021", board: "Maharashtra State Board", type: "college", status: "Completed" },
]

export default function Education() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-80px" })
  return <section id="education" className="mx-auto max-w-4xl px-4 py-14 md:py-20"><motion.div ref={ref} initial={{ opacity: 0, y: 24 }} animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }} transition={{ duration: 0.7 }} className="mb-10 text-center md:mb-14"><p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-blue-400 sm:text-sm">Academic journey</p><h2 className="bg-gradient-to-r from-green-400 to-blue-600 bg-clip-text text-4xl font-bold leading-tight text-transparent sm:text-5xl">Education</h2><p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-gray-400 sm:text-base sm:leading-7">A timeline of the academic milestones that shaped my foundation in information technology.</p><Link href="/education" onClick={() => rememberPortfolioSection("education")} className="mx-auto mt-5 inline-flex items-center gap-1 text-sm text-blue-300 transition hover:text-white">View full education timeline <ArrowUpRight size={15} /></Link></motion.div>
    <div className="relative space-y-6 before:absolute before:bottom-6 before:left-4 before:top-6 before:w-px before:bg-gradient-to-b before:from-blue-400 via-green-400 to-blue-500 sm:space-y-8 sm:before:left-5">
      {educationData.map((edu, index) => { const IconComponent = edu.type === "university" ? GraduationCap : School; return <motion.article key={edu.degree} initial={{ opacity: 0, x: -24 }} animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -24 }} transition={{ duration: 0.6, delay: index * 0.15 }} className="relative pl-10 sm:pl-14"><div className="absolute left-4 top-7 z-10 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border-4 border-slate-950 bg-gradient-to-br from-blue-400 to-green-400 shadow-lg shadow-blue-500/20 sm:left-5"><span className="h-2 w-2 rounded-full bg-white" /></div><div className="group rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/10 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-400/50 sm:p-7"><div className="flex items-start gap-3 sm:gap-4"><div className="shrink-0 rounded-xl bg-gradient-to-br from-blue-500 to-green-500 p-3 shadow-lg shadow-blue-500/20"><IconComponent className="text-white" size={21} /></div><div className="min-w-0 flex-1"><div className="mb-3 flex flex-col items-start gap-2 text-xs font-semibold text-blue-300 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"><span className="flex items-center gap-1.5"><CalendarDays size={14} />{edu.duration}</span><span className="rounded-full border border-green-400/20 bg-green-400/10 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-green-300">{edu.status}</span></div><h3 className="break-words text-xl font-bold leading-snug text-white transition-colors group-hover:text-blue-300 sm:text-2xl">{edu.degree}</h3><h4 className="mt-2 break-words text-base font-medium leading-6 text-blue-300 sm:text-lg">{edu.institution}</h4></div></div><div className="mt-5 grid gap-3 border-t border-white/10 pt-4 text-sm leading-6 text-gray-400 sm:grid-cols-2"><div className="flex items-start gap-2"><GraduationCap size={16} className="mt-1 shrink-0 text-green-400" /><span className="break-words">{edu.board}</span></div><div className="flex items-start gap-2"><MapPin size={16} className="mt-1 shrink-0 text-blue-400" /><span className="break-words">{edu.location}</span></div></div></div></motion.article> })}
    </div>
  </section>
}
