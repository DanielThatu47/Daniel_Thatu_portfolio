import WorkExperience from "@/components/work-experience"
import Link from "next/link"

export default function WorkExperiencePage() {
  return <main className="min-h-screen bg-[#070b14] pt-10 text-white"><div className="mx-auto max-w-5xl px-4"><Link href="/#experience" className="text-sm text-slate-400 hover:text-white">← Back to portfolio</Link></div><WorkExperience detailed /></main>
}
