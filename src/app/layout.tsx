import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Daniel Thatu - Full Stack Developer & AI Enthusiast",
  description:
    "Portfolio of Daniel Thatu - Full Stack Developer specializing in React, Python, AI/ML, and modern web technologies.",
  keywords: "Daniel Thatu, Full Stack Developer, React, Python, AI, Machine Learning, Web Development, Portfolio",
  authors: [{ name: "Daniel Thatu" }],
  creator: "Daniel Thatu",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://danielthatu.dev",
    title: "Daniel Thatu - Full Stack Developer & AI Enthusiast",
    description:
      "Portfolio of Daniel Thatu - Full Stack Developer specializing in React, Python, AI/ML, and modern web technologies.",
    siteName: "Daniel Thatu Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Daniel Thatu - Full Stack Developer & AI Enthusiast",
    description:
      "Portfolio of Daniel Thatu - Full Stack Developer specializing in React, Python, AI/ML, and modern web technologies.",
    creator: "@danielthatu",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
      </body>
    </html>
  )
}
