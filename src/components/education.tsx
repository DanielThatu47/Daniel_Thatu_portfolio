"use client"

import { motion } from "framer-motion"
import { useInView } from "framer-motion"
import { useRef } from "react"
import { GraduationCap, School, Calendar, MapPin } from "lucide-react"

const educationData = [
  {
    degree: "B.E in Information Technology",
    institution: "St. Francis Institute of Technology",
    location: "Mumbai, Maharashtra",
    duration: "Dec 2021 - May 2025 (Completed)",
    board: "Mumbai University",
    type: "university",
  },
  {
    degree: "HSC (Higher Secondary Certificate)",
    institution: "St. John XXIII Jr College of Science",
    location: "Virar, Maharashtra",
    duration: "Aug 2019 - May 2021",
    board: "Maharashtra State Board",
    type: "college",
  },
]

export default function Education() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })

  return (
    <section id="education" className="py-20 px-4 max-w-6xl mx-auto">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 50 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
        transition={{ duration: 0.8 }}
        className="text-center mb-16"
      >
        <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-green-400 to-blue-600 bg-clip-text text-transparent">
          Education
        </h2>
      </motion.div>

      <div className="space-y-8">
        {educationData.map((edu, index) => {
          const IconComponent = edu.type === "university" ? GraduationCap : School
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
              animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
              transition={{ duration: 0.8, delay: index * 0.2 }}
              className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-8 border border-gray-800 hover:border-blue-500/50 transition-all duration-300 group"
            >
              <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                <div className="flex-1">
                  <div className="flex items-center mb-6">
                    <div className="p-4 rounded-xl bg-gradient-to-r from-blue-500 to-green-500 mr-6 group-hover:scale-110 transition-transform duration-300">
                      <IconComponent className="text-white" size={32} />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white group-hover:text-blue-300 transition-colors duration-300">
                        {edu.degree}
                      </h3>
                      <h4 className="text-xl text-blue-300 mt-1">{edu.institution}</h4>
                    </div>
                  </div>

                  <div className="ml-20">
                    <p className="text-gray-300 mb-4 text-lg font-medium">{edu.board}</p>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-8 text-gray-400">
                      <div className="flex items-center mb-3 sm:mb-0">
                        <Calendar size={18} className="mr-3 text-blue-400" />
                        <span className="text-base">{edu.duration}</span>
                      </div>
                      <div className="flex items-center">
                        <MapPin size={18} className="mr-3 text-green-400" />
                        <span className="text-base">{edu.location}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
