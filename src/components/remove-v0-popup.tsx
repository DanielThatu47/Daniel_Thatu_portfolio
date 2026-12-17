"use client"

import { useEffect } from "react"

export default function RemoveV0Popup() {
  useEffect(() => {
    // Function to remove v0 popup elements
    const removeV0Elements = () => {
      // Common selectors for v0 branding elements
      const selectors = [
        "[data-v0-popup]",
        '[class*="v0-popup"]',
        '[class*="v0-branding"]',
        '[class*="built-with-v0"]',
        ".v0-watermark",
        "#v0-popup",
        '[aria-label*="v0"]',
        '[aria-label*="Built with"]',
        // Add more specific selectors if needed
      ]

      selectors.forEach((selector) => {
        const elements = document.querySelectorAll(selector)
        elements.forEach((element) => {
          element.remove()
        })
      })

      // Also check for elements with v0-related text content
      const allElements = document.querySelectorAll("*")
      allElements.forEach((element) => {
        if (
          element.textContent?.includes("Built with v0") ||
          element.textContent?.includes("v0.dev") ||
          element.getAttribute("aria-label")?.includes("Built with")
        ) {
          // Check if it's likely a popup/overlay element
          const style = window.getComputedStyle(element)
          if (style.position === "fixed" || style.position === "absolute") {
            element.remove()
          }
        }
      })
    }

    // Run immediately
    removeV0Elements()

    // Run after a short delay to catch dynamically added elements
    const timeouts = [100, 500, 1000, 2000]
    timeouts.forEach((delay) => {
      setTimeout(removeV0Elements, delay)
    })

    // Set up a mutation observer to catch elements added later
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === "childList") {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              const element = node as Element
              // Check if the added element or its children contain v0 branding
              if (
                element.textContent?.includes("Built with v0") ||
                element.textContent?.includes("v0.dev") ||
                element.querySelector('[class*="v0"]') ||
                element.getAttribute("class")?.includes("v0")
              ) {
                element.remove()
              }
            }
          })
        }
      })
    })

    // Start observing
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    })

    // Cleanup
    return () => {
      observer.disconnect()
    }
  }, [])

  return null // This component doesn't render anything
}
