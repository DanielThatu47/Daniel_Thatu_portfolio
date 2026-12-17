"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { CheckCircle, XCircle, Loader2, Database, HardDrive } from "lucide-react"

interface ConnectionStatus {
  database: boolean
  storage: boolean
  error?: string
  details?: string
}

export default function ProjectScreenshotsConnectionTest() {
  const [isLoading, setIsLoading] = useState(false)
  const [status, setStatus] = useState<ConnectionStatus | null>(null)

  const testConnection = async () => {
    setIsLoading(true)
    setStatus(null)

    try {
      const response = await fetch("/api/test-project-screenshots-connection")
      const data = await response.json()

      if (response.ok) {
        setStatus(data)
      } else {
        setStatus({
          database: false,
          storage: false,
          error: data.error || "Connection test failed",
          details: data.details,
        })
      }
    } catch (error) {
      setStatus({
        database: false,
        storage: false,
        error: "Network error",
        details: error instanceof Error ? error.message : "Unknown error",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-2xl p-6 mb-8">
      <div className="mb-4">
        <h3 className="text-white flex items-center text-lg font-bold">
          <Database className="mr-2 h-5 w-5" />
          Project Screenshots Setup Test
        </h3>
      </div>
      <div className="space-y-4">
        <motion.button
          onClick={testConnection}
          disabled={isLoading}
          whileHover={{ scale: isLoading ? 1 : 1.05 }}
          whileTap={{ scale: isLoading ? 1 : 0.95 }}
          className={`w-full flex items-center justify-center space-x-2 px-4 py-2 rounded-2xl font-medium transition-all duration-200 ${
            isLoading ? "bg-gray-600 cursor-not-allowed text-gray-400" : "bg-blue-600 hover:bg-blue-700 text-white"
          }`}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Testing Connection...
            </>
          ) : (
            "Test Project Screenshots Setup"
          )}
        </motion.button>

        {status && (
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-2xl">
              <div className="flex items-center space-x-2">
                <Database className="h-4 w-4 text-blue-400" />
                <span className="text-gray-300">Database Connection</span>
              </div>
              {status.database ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <XCircle className="h-5 w-5 text-red-500" />
              )}
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-2xl">
              <div className="flex items-center space-x-2">
                <HardDrive className="h-4 w-4 text-purple-400" />
                <span className="text-gray-300">Storage Connection</span>
              </div>
              {status.storage ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <XCircle className="h-5 w-5 text-red-500" />
              )}
            </div>

            {status.error && (
              <div className="p-3 bg-red-900/20 border border-red-800 rounded-2xl">
                <p className="text-red-300 font-medium">{status.error}</p>
                {status.details && <p className="text-red-400 text-sm mt-1">{status.details}</p>}
              </div>
            )}

            {status.database && status.storage && (
              <div className="p-3 bg-green-900/20 border border-green-800 rounded-2xl">
                <p className="text-green-300 font-medium">✅ All systems ready!</p>
                <p className="text-green-400 text-sm mt-1">You can now upload project screenshots.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
