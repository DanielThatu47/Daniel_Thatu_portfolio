"use client"

import { motion } from "framer-motion"
import { useInView } from "framer-motion"
import { useRef } from "react"
import { BadgeIcon as Certificate, BookOpen, Code2 } from "lucide-react"

const certificationsData = [
  {
    title: "Udemy Web Development Bootcamp 2024",
    provider: "Udemy",
    description:
      "Comprehensive full-stack web development course covering the MERN stack (MongoDB, Express, React, Node.js). Gained advanced proficiency in HTML, CSS, and JavaScript, and created a full-fledged e-Commerce site using React.js and Node.js.",
    skills: [
      "MERN Stack Development",
      "Advanced HTML, CSS, JavaScript",
      "Full-stack e-Commerce development",
      "MongoDB CRUD operations",
      "React.js and Node.js integration",
    ],
    icon: BookOpen,
    gradient: "from-blue-400 to-purple-600",
  },
  {
    title: "JavaScript Essentials",
    provider: "Cisco Networking Academy",
    description:
      "Advanced JavaScript competencies including syntax, data types, and algorithmic thinking. Covered data type selection, simple program development, error handling, software development processes, and program execution in various environments.",
    skills: [
      "Advanced JavaScript syntax",
      "Data types and structures",
      "Algorithmic thinking",
      "Error handling techniques",
      "Software development processes",
      "Multi-environment execution",
    ],
    icon: Code2,
    gradient: "from-green-400 to-cyan-600",
  },
]

export default function Certifications() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })

  return (
    <section id="certifications" className="py-20 px-4 max-w-7xl mx-auto">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 50 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
        transition={{ duration: 0.8 }}
        className="text-center mb-16"
      >
        <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-emerald-400 to-cyan-600 bg-clip-text text-transparent">
          Certifications
        </h2>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto">
          Professional certifications that validate my expertise in modern web development technologies and best
          practices.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {certificationsData.map((cert, index) => {
          const Icon = cert.icon
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
              animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
              transition={{ duration: 0.8, delay: index * 0.2 }}
              className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-8 border border-gray-800 hover:border-emerald-500/50 transition-all duration-300 group"
            >
              <div className="flex items-center mb-6">
                <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-r ${cert.gradient} mr-4 shadow-lg shadow-black/20`}>
                  <Icon size={28} className="text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white group-hover:text-emerald-300 transition-colors">
                    {cert.title}
                  </h3>
                  <div className="flex items-center text-emerald-400 mt-1">
                    <Certificate size={16} className="mr-2" />
                    <span className="font-medium">{cert.provider}</span>
                  </div>
                </div>
              </div>

              <p className="text-gray-300 mb-6 leading-relaxed">{cert.description}</p>

              <div>
                <h4 className="text-sm font-semibold text-emerald-300 mb-3">Key Skills Acquired:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {cert.skills.map((skill, skillIndex) => (
                    <motion.div
                      key={skill}
                      initial={{ opacity: 0, y: 10 }}
                      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                      transition={{ duration: 0.4, delay: index * 0.2 + skillIndex * 0.05 }}
                      className="flex items-center text-sm"
                    >
                      <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${cert.gradient} mr-3 flex-shrink-0`} />
                      <span className="text-gray-400 group-hover:text-gray-300 transition-colors">{skill}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
