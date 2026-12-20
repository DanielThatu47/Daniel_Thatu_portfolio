const STORAGE_KEY = "portfolio-return-section"

export type PortfolioSection = "about" | "experience" | "education" | "projects" | "skills" | "achievements" | "certifications" | "contact"

export function rememberPortfolioSection(section: PortfolioSection) {
  if (typeof window !== "undefined") window.sessionStorage.setItem(STORAGE_KEY, section)
}

export function consumePortfolioSection() {
  if (typeof window === "undefined") return null
  const section = window.sessionStorage.getItem(STORAGE_KEY) as PortfolioSection | null
  window.sessionStorage.removeItem(STORAGE_KEY)
  return section
}
