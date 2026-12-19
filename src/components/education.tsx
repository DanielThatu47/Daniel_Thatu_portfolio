"use client"

import { motion, useInView } from "framer-motion"
import { useRef } from "react"
import { GraduationCap, School, MapPin } from "lucide-react"

const educationData = [
  {
    degree: "B.E in Information Technology",
    institution: "St. Francis Institute of Technology",
    location: "Mumbai, Maharashtra",
    duration: "Dec 2021 – May 2025",
    board: "Mumbai University",
    type: "university",
    status: "Completed",
  },
  {
    degree: "HSC (Higher Secondary Certificate)",
    institution: "St. John XXIII Jr College of Science",
    location: "Virar, Maharashtra",
    duration: "Aug 2019 – May 2021",
    board: "Maharashtra State Board",
    type: "college",
    status: "Completed",
  },
]

export default function Education() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  return (
    <section id="education" className="mx-auto max-w-6xl px-4 py-20">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 32 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
        transition={{ duration: 0.7 }}
        className="mb-16 text-center"
      >
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.22em] text-blue-400">Academic journey</p>
        <h2 className="bg-gradient-to-r from-green-400 to-blue-600 bg-clip-text text-4xl font-bold text-transparent md:text-5xl">
          Education
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-gray-400">
          A timeline of the academic milestones that shaped my foundation in information technology.
        </p>
      </motion.div>

      <div className="relative mx-auto max-w-4xl">
        <div className="absolute bottom-5 left-5 top-5 w-px bg-gradient-to-b from-blue-400 via-green-400 to-blue-500 md:left-1/2 md:-translate-x-1/2" aria-hidden="true" />

        <div className="space-y-10 md:space-y-14">
          {educationData.map((edu, index) => {
            const IconComponent = edu.type === "university" ? GraduationCap : School
            const isLeft = index % 2 === 0

            return (
              <motion.article
                key={edu.degree}
                initial={{ opacity: 0, x: isLeft ? -36 : 36 }}
                animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: isLeft ? -36 : 36 }}
                transition={{ duration: 0.65, delay: index * 0.18 }}
                className="relative pl-14 md:grid md:grid-cols-2 md:gap-14 md:pl-0"
              >
                <div className={`absolute left-5 top-7 z-10 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border-4 border-slate-950 bg-gradient-to-br from-blue-400 to-green-400 shadow-lg shadow-blue-500/20 md:left-1/2 ${isLeft ? "md:-translate-x-1/2" : "md:-translate-x-1/2"}`}>
                  <span className="h-2 w-2 rounded-full bg-white" />
                </div>

                <div className={`${isLeft ? "md:col-start-1 md:text-right" : "md:col-start-2"}`}>
                  <div className="group rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/10 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-400/50 md:p-7">
                    <div className={`mb-5 flex items-start gap-4 ${isLeft ? "md:flex-row-reverse" : ""}`}>
                      <div className="shrink-0 rounded-xl bg-gradient-to-br from-blue-500 to-green-500 p-3 shadow-lg shadow-blue-500/20 transition-transform duration-300 group-hover:scale-105">
                        <IconComponent className="text-white" size={23} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className={`mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-300 ${isLeft ? "md:justify-end" : ""}`}>
                          <span>{edu.duration}</span>
                          <span className="rounded-full border border-green-400/20 bg-green-400/10 px-2 py-1 text-[10px] text-green-300">{edu.status}</span>
                        </div>
                        <h3 className="text-xl font-bold leading-tight text-white transition-colors group-hover:text-blue-300 md:text-2xl">{edu.degree}</h3>
                        <h4 className="mt-2 text-base font-medium text-blue-300">{edu.institution}</h4>
                      </div>
                    </div>

                    <div className={`space-y-3 text-sm text-gray-400 ${isLeft ? "md:text-right" : ""}`}>
                      <div className={`flex items-center gap-2 ${isLeft ? "md:justify-end" : ""}`}>
                        <GraduationCap size={16} className="shrink-0 text-green-400" />
                        <span>{edu.board}</span>
                      </div>
                      <div className={`flex items-center gap-2 ${isLeft ? "md:justify-end" : ""}`}>
                        <MapPin size={16} className="shrink-0 text-blue-400" />
                        <span>{edu.location}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
