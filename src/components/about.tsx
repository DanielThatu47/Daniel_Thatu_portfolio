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
            I'm a passionate Full Stack Developer and AI enthusiast who recently completed my B.E in Information
            Technology from St. Francis Institute of Technology, Mumbai. With a strong foundation in modern web
            technologies and machine learning, I love building innovative solutions that solve real-world problems.
          </p>
          <p className="text-lg text-gray-300 leading-relaxed">
            My expertise spans across the MERN stack, Python, AI/ML, and cloud technologies. I've successfully delivered
            multiple projects including stock prediction systems, AI-powered quiz generators, and NGO management
            platforms, each demonstrating my commitment to creating impactful and user-centric applications.
          </p>
        </div>
      </motion.div>
    </section>
  )
}
