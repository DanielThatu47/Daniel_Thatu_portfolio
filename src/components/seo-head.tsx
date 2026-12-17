"use client"

import Head from "next/head"

export default function SEOHead() {
  return (
    <Head>
      <title>Daniel Thatu - Full Stack Developer & AI Enthusiast</title>
      <meta
        name="description"
        content="Portfolio of Daniel Thatu - B.E in Information Technology Graduate, Full Stack Developer specializing in React, Python, and AI solutions."
      />
      <meta
        name="keywords"
        content="Daniel Thatu, Full Stack Developer, AI, React, Python, Portfolio, Web Development, Mumbai, Maharashtra"
      />
      <meta name="author" content="Daniel Thatu" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content="https://danielthatu.dev/" />
      <meta property="og:title" content="Daniel Thatu - Full Stack Developer & AI Enthusiast" />
      <meta
        property="og:description"
        content="Recent B.E graduate showcasing projects in AI, web development, and innovative solutions"
      />
      <meta property="og:image" content="/images/daniel-profile.png" />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content="https://danielthatu.dev/" />
      <meta property="twitter:title" content="Daniel Thatu - Full Stack Developer & AI Enthusiast" />
      <meta
        property="twitter:description"
        content="Recent B.E graduate showcasing projects in AI, web development, and innovative solutions"
      />
      <meta property="twitter:image" content="/images/daniel-profile.png" />

      {/* Favicon */}
      <link rel="icon" href="/favicon.ico" />
      <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
      <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
      <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />

      {/* Prevent indexing of admin pages */}
      <meta name="robots" content="index, follow" />
    </Head>
  )
}
