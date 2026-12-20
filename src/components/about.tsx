"use client"

import { motion } from "framer-motion"
import { useInView } from "framer-motion"
import { useRef } from "react"

export default function About() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })

  return (
    <section id="about" className="py-20 px-4 max-w-6xl mx-auto">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 50 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
        transition={{ duration: 0.8 }}
        className="text-center mb-16"
      >
        <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent">
          About Me
        </h2>
        <div className="max-w-4xl mx-auto">
          <p className="text-lg text-gray-300 leading-relaxed mb-8">
            I'm a software developer currently working as an RPA Developer at La Esfera Multiservices LLP, where I
            design and deliver automation solutions that make operational workflows more reliable and efficient. My
            day-to-day work combines process automation, backend engineering, API integration, and practical problem
            solving for business teams.
          </p>
          <p className="text-lg text-gray-300 leading-relaxed">
            Alongside RPA, I work across Java, Python, Spring Boot, React, databases, cloud tooling, and AI/ML
            integrations. I enjoy turning requirements into maintainable products—from internal automation and REST
            services to full-stack applications such as trading, education, and NGO management platforms—while
            continuing to grow as a professional engineer.
          </p>
        </div>
      </motion.div>
    </section>
  )
}
