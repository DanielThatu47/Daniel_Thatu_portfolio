"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { CheckCircle, AlertCircle, Loader2, Wifi } from "lucide-react"

export default function ConnectionTest() {
  const [isLoading, setIsLoading] = useState(false)
  const [testResults, setTestResults] = useState<any>(null)

  const runConnectionTest = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/test-connection")
      const data = await response.json()
      setTestResults(data)
    } catch (error) {
      setTestResults({
        error: "Failed to run connection test",
        details: error instanceof Error ? error.message : "Unknown error",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-800 mb-8">
      <h3 className="text-xl font-bold text-white mb-4 flex items-center">
        <Wifi className="mr-2" size={20} />
        Connection Test
      </h3>

      <motion.button
        onClick={runConnectionTest}
        disabled={isLoading}
        whileHover={{ scale: isLoading ? 1 : 1.05 }}
        whileTap={{ scale: isLoading ? 1 : 0.95 }}
        className={`flex items-center space-x-2 px-4 py-2 rounded-2xl font-medium transition-all duration-200 ${
          isLoading ? "bg-gray-600 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 text-white"
        }`}
      >
        {isLoading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>Testing...</span>
          </>
        ) : (
          <span>Test Connections</span>
        )}
      </motion.button>

      {testResults && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 space-y-3">
          {testResults.error ? (
            <div className="p-3 bg-red-900/20 border border-red-800 text-red-300 rounded-2xl">
              <div className="flex items-center space-x-2">
                <AlertCircle size={16} />
                <span className="font-medium">Test Failed</span>
              </div>
              <p className="text-sm mt-1">{testResults.details}</p>
            </div>
          ) : (
            <>
              {/* Supabase Test Result */}
              <div
                className={`p-3 rounded-2xl border ${
                  testResults.supabase?.connected
                    ? "bg-green-900/20 border-green-800 text-green-300"
                    : "bg-red-900/20 border-red-800 text-red-300"
                }`}
              >
                <div className="flex items-center space-x-2">
                  {testResults.supabase?.connected ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                  <span className="font-medium">
                    Supabase: {testResults.supabase?.connected ? "Connected" : "Failed"}
                  </span>
                </div>
                {testResults.supabase?.error && <p className="text-sm mt-1">{testResults.supabase.error}</p>}
              </div>

              {/* Resend Test Result */}
              <div
                className={`p-3 rounded-2xl border ${
                  testResults.resend?.connected
                    ? "bg-green-900/20 border-green-800 text-green-300"
                    : "bg-red-900/20 border-red-800 text-red-300"
                }`}
              >
                <div className="flex items-center space-x-2">
                  {testResults.resend?.connected ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                  <span className="font-medium">
                    Resend Email: {testResults.resend?.connected ? "Connected" : "Failed"}
                  </span>
                </div>
                {testResults.resend?.error && <p className="text-sm mt-1">{testResults.resend.error}</p>}
              </div>

              <div className="text-xs text-gray-400 mt-2">
                Test completed at: {new Date(testResults.timestamp).toLocaleString()}
              </div>
            </>
          )}
        </motion.div>
      )}
    </div>
  )
}
