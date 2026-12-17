"use client"

import { motion } from "framer-motion"
import { useInView } from "framer-motion"
import { useRef } from "react"
import { Trophy, Award } from "lucide-react"

export default function Achievements() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })

  return (
    <section id="achievements" className="py-20 px-4 max-w-6xl mx-auto">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 50 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
        transition={{ duration: 0.8 }}
        className="text-center mb-16"
      >
        <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-yellow-400 to-orange-600 bg-clip-text text-transparent">
          Achievements
        </h2>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="bg-gradient-to-r from-yellow-900/20 to-orange-900/20 backdrop-blur-sm rounded-xl p-8 border border-yellow-800/50 hover:border-yellow-500/50 transition-all duration-300"
      >
        <div className="flex items-center mb-6">
          <div className="p-4 rounded-full bg-gradient-to-r from-yellow-400 to-orange-600 mr-6">
            <Trophy size={32} className="text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white mb-2">Smart Campus Tournament</h3>
            <div className="flex items-center text-yellow-300">
              <Award size={16} className="mr-2" />
              <span className="font-semibold">First Prize Winner</span>
            </div>
          </div>
        </div>

        <div className="bg-gray-900/30 rounded-lg p-6 border border-gray-700 mb-6">
          <h4 className="text-lg font-semibold text-yellow-300 mb-3">Hardware Project Achievement</h4>
          <p className="text-gray-300 leading-relaxed">
            Won first prize for developing an innovative hardware project - "A system that detects cracks and fills them
            automatically." This achievement demonstrates my ability to combine hardware engineering with software
            solutions to create practical, real-world applications that address infrastructure challenges.
          </p>
        </div>

        <div className="rounded-lg overflow-hidden border border-yellow-700/50">
          <img
            src="/images/prize.jpeg"
            alt="COLLOQUIUM'24 Certificate of Excellence - First Prize in TE-Hardware category"
            className="w-full h-auto"
          />
        </div>
      </motion.div>
    </section>
  )
}
