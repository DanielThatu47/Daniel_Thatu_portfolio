"use client"

import { motion } from "framer-motion"
import { useInView } from "framer-motion"
import { useRef } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faReact,
  faJs,
  faHtml5,
  faCss3,
  faBootstrap,
  faNodeJs,
  faJava,
  faPython,
  faAws,
  faJenkins,
  faGitAlt,
  faGithub,
} from "@fortawesome/free-brands-svg-icons"
import { CIcon } from "@coreui/icons-react"
import { cibDjango, cibFlask, cibMongodb, cibMysql } from "@coreui/icons"
import { Code, Database, Cloud, Users, FileCode, Layers, Server, Brain } from "lucide-react"

const simpleIconSlugs: Record<string, string> = {
  "React Native": "react",
  "Tailwind CSS": "tailwindcss",
  "Express.js": "express",
}

// Use bundled brand icons first, then branded Simple Icons for technologies not covered above.
const TechIcon = ({ name, className = "w-6 h-6" }: { name: string; className?: string }) => {
  const iconMap: { [key: string]: JSX.Element } = {
    // Programming Languages
    Java: <FontAwesomeIcon icon={faJava} className={`${className} text-orange-500`} />,
    Python: <FontAwesomeIcon icon={faPython} className={`${className} text-blue-400`} />,
    JavaScript: <FontAwesomeIcon icon={faJs} className={`${className} text-yellow-400`} />,

    // Frontend Frameworks/Libraries
    React: <FontAwesomeIcon icon={faReact} className={`${className} text-cyan-400`} />,
    HTML: <FontAwesomeIcon icon={faHtml5} className={`${className} text-orange-500`} />,
    CSS: <FontAwesomeIcon icon={faCss3} className={`${className} text-blue-500`} />,
    Bootstrap: <FontAwesomeIcon icon={faBootstrap} className={`${className} text-purple-500`} />,

    // Backend Frameworks
    Django: <CIcon icon={cibDjango} className={className} style={{ fill: "#0C4B33" }} />,
    Flask: <CIcon icon={cibFlask} className={className} style={{ fill: "#D1D5DB" }} />,
    "Node.js": <FontAwesomeIcon icon={faNodeJs} className={`${className} text-green-500`} />,

    // Database Icons
    MySQL: <CIcon icon={cibMysql} className={className} style={{ fill: "#4479A1" }} />,
    MongoDB: <CIcon icon={cibMongodb} className={className} style={{ fill: "#47A248" }} />,

    // Cloud icons
    "Amazon Web Services (AWS)": <FontAwesomeIcon icon={faAws} className={`${className} text-orange-500`} />,
    Jenkins: <FontAwesomeIcon icon={faJenkins} className={`${className} text-blue-500`} />,
    Git: <FontAwesomeIcon icon={faGitAlt} className={`${className} text-orange-500`} />,
    GitHub: <FontAwesomeIcon icon={faGithub} className={`${className} text-gray-500`} />,
  }

  if (iconMap[name]) return iconMap[name]
  if (name === "AutomationEdge Process Studio") {
    return <span className={`${className} inline-flex items-center justify-center rounded-md bg-gradient-to-br from-cyan-300 via-blue-500 to-indigo-700 text-[10px] font-black tracking-[-0.08em] text-white shadow-lg shadow-blue-500/20`} aria-label="AutomationEdge Process Studio">AE</span>
  }
  const slug = simpleIconSlugs[name]
  return slug ? <img src={`https://cdn.simpleicons.org/${slug}`} alt="" className={`${className} object-contain`} loading="lazy" /> : null
}

const skillsData = {
  "Programming Languages": {
    icon: Code,
    skills: ["Java", "Python", "JavaScript"],
    color: "from-blue-400 to-cyan-600",
  },
  "Frontend Development": {
    icon: Layers,
    skills: ["React", "HTML", "CSS", "Bootstrap", "React Native", "Tailwind CSS"],
    color: "from-green-400 to-blue-600",
  },
  "Backend Development": {
    icon: Server,
    skills: ["Django", "Flask", "Node.js", "Express.js"],
    color: "from-purple-400 to-pink-600",
  },
  Databases: {
    icon: Database,
    skills: ["MySQL", "MongoDB"],
    color: "from-orange-400 to-red-600",
  },
  "Cloud & DevOps": {
    icon: Cloud,
    skills: ["Amazon Web Services (AWS)", "Jenkins", "Git", "GitHub"],
    color: "from-indigo-400 to-purple-600",
  },
  "Automation & RPA": {
    icon: Brain,
    skills: ["AutomationEdge Process Studio"],
    color: "from-cyan-400 to-indigo-600",
  },
  "Soft Skills": {
    icon: Users,
    skills: ["Teamwork", "Project Management", "Communication", "Leadership"],
    color: "from-emerald-400 to-teal-600",
  },
}


export default function Skills() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })

  return (
    <section id="skills" className="py-20 px-4 max-w-7xl mx-auto">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 50 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
        transition={{ duration: 0.8 }}
        className="text-center mb-16"
      >
        <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">
          Skills & Expertise
        </h2>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto">
          A comprehensive overview of my technical skills and expertise across various domains of software development.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {Object.entries(skillsData).map(([category, data], index) => {
          const Icon = data.icon
          return (
            <motion.div
              key={category}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800 hover:border-cyan-500/50 transition-all duration-300 group"
            >
              <div className="flex items-center mb-6">
                <div className={`p-3 rounded-xl bg-gradient-to-r ${data.color} mr-4`}>
                  <Icon size={24} className="text-white" />
                </div>
                <h3 className="text-xl font-bold text-white group-hover:text-cyan-300 transition-colors">{category}</h3>
              </div>

              <div className="space-y-3">
                {data.skills.map((skill, skillIndex) => (
                  <motion.div
                    key={skill}
                    initial={{ opacity: 0, x: -20 }}
                    animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
                    transition={{ duration: 0.4, delay: index * 0.1 + skillIndex * 0.05 }}
                    className="flex items-center group/skill hover:bg-gray-800/30 rounded-lg p-2 transition-all duration-200"
                  >
                    <div className="w-6 h-6 mr-3 flex-shrink-0 flex items-center justify-center">
                      <TechIcon
                        name={skill}
                        className="w-6 h-6 transition-all duration-200 group-hover/skill:scale-110"
                      />
                    </div>
                    <span className="text-gray-300 group-hover/skill:text-white transition-colors flex-1">{skill}</span>
                    <div
                      className={`w-2 h-2 rounded-full bg-gradient-to-r ${data.color} opacity-60 group-hover/skill:opacity-100 transition-opacity`}
                    />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
