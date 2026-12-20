import WorkExperience from "@/components/work-experience"
import { ArrowLeft, Home } from "lucide-react"
import Link from "next/link"

export default function WorkExperiencePage() {
  return (
    <main className="min-h-screen bg-[#070b14] text-white">
      <div className="mx-auto max-w-5xl px-4 pt-5 sm:pt-8">
        <Link
          href="/"
          aria-label="Back to home page"
          className="group inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3.5 py-2.5 text-sm font-medium text-slate-200 shadow-lg shadow-black/10 backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-purple-400/40 hover:bg-purple-500/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300 sm:px-4"
        >
          <ArrowLeft size={17} className="transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
          <span>Back to Home</span>
          <Home size={15} className="ml-0.5 text-purple-300" aria-hidden="true" />
        </Link>
      </div>
      <WorkExperience detailed />
    </main>
  )
}
