"use client"

import type React from "react"

import { motion, AnimatePresence } from "framer-motion"
import { CheckCircle, AlertCircle, X } from "lucide-react"
import { useEffect } from "react"

interface NotificationModalProps {
  isOpen: boolean
  type: "success" | "error" | null
  message: string
  onClose: () => void
  autoClose?: boolean
  duration?: number
}

export default function NotificationModal({
  isOpen,
  type,
  message,
  onClose,
  autoClose = true,
  duration = 5000,
}: NotificationModalProps) {
  useEffect(() => {
    if (isOpen && autoClose) {
      const timer = setTimeout(() => {
        onClose()
      }, duration)

      return () => clearTimeout(timer)
    }
  }, [isOpen, autoClose, duration, onClose])

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <AnimatePresence>
      {isOpen && type && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4"
          onClick={handleBackdropClick}
        >
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.9 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className={`relative max-w-md w-full rounded-2xl border shadow-2xl backdrop-blur-sm ${
              type === "success"
                ? "bg-green-900/90 border-green-700 text-green-100"
                : "bg-red-900/90 border-red-700 text-red-100"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-start space-x-4">
                <div className={`flex-shrink-0 p-2 rounded-full ${type === "success" ? "bg-green-600" : "bg-red-600"}`}>
                  {type === "success" ? (
                    <CheckCircle size={24} className="text-white" />
                  ) : (
                    <AlertCircle size={24} className="text-white" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold mb-2">{type === "success" ? "Success!" : "Error"}</h3>
                  <p className="text-sm leading-relaxed">{message}</p>
                </div>
                <button
                  onClick={onClose}
                  className={`flex-shrink-0 p-1 rounded-full transition-colors duration-200 ${
                    type === "success"
                      ? "hover:bg-green-800 text-green-300 hover:text-green-100"
                      : "hover:bg-red-800 text-red-300 hover:text-red-100"
                  }`}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Progress bar for auto-close */}
              {autoClose && (
                <div className="mt-4">
                  <div className={`h-1 rounded-full ${type === "success" ? "bg-green-800" : "bg-red-800"}`}>
                    <motion.div
                      initial={{ width: "100%" }}
                      animate={{ width: "0%" }}
                      transition={{ duration: duration / 1000, ease: "linear" }}
                      className={`h-full rounded-full ${type === "success" ? "bg-green-400" : "bg-red-400"}`}
                    />
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
