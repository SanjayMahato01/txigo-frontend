"use client"

import { useEffect, useState, useRef } from "react"
import VendorLayout from "@/components/vendor/vendorLayout"
import withVendorAuth from "@/components/vendor/withVendorAuth"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"

declare global {
  interface Window {
    google?: any
    googleTranslateElementInit?: () => void
  }
}

const Settings = () => {
  const [language, setLanguage] = useState("en")
  const [isTranslating, setIsTranslating] = useState(false)
  const [isTranslateReady, setIsTranslateReady] = useState(false)
  const translateContainerRef = useRef<HTMLDivElement>(null)
  const googleTranslateRef = useRef<any>(null)

  useEffect(() => {
    // Hide Google Translate UI
    const style = document.createElement("style")
    style.innerHTML = `
      .goog-te-banner-frame.skiptranslate,
      .goog-te-menu-frame.skiptranslate,
      .goog-te-gadget-icon,
      .goog-tooltip,
      .goog-tooltip:hover {
        display: none !important;
      }
      body {
        top: 0px !important;
      }
    `
    document.head.appendChild(style)

    return () => {
      document.head.removeChild(style)
    }
  }, [])

  useEffect(() => {
    if (window.googleTranslateElementInit) return

    window.googleTranslateElementInit = () => {
      if (window.google?.translate?.TranslateElement && translateContainerRef.current) {
        googleTranslateRef.current = new window.google.translate.TranslateElement(
          {
            pageLanguage: "en",
            includedLanguages: "en,hi,bn",
            layout: window.google.translate.TranslateElement.InlineLayout.HORIZONTAL,
            autoDisplay: false,
            multilanguagePage: true,
          },
          "google_translate_element"
        )
        setIsTranslateReady(true)
      }
    }

    const script = document.createElement("script")
    script.src = "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
    script.async = true
    document.body.appendChild(script)

    return () => {
      const frames = document.querySelectorAll(".goog-te-menu-frame, .goog-te-banner-frame")
      frames.forEach((frame) => frame.remove())
      delete window.googleTranslateElementInit
    }
  }, [])

  useEffect(() => {
    if (isTranslateReady && language !== "en") {
      changeGoogleTranslateLanguage(language)
    }
  }, [isTranslateReady, language])

  const changeGoogleTranslateLanguage = (lang: string) => {
    const googleSelect = document.querySelector<HTMLSelectElement>(".goog-te-combo")
    if (googleSelect) {
      googleSelect.value = lang
      googleSelect.dispatchEvent(new Event("change"))
    }
  }

  const handleLanguageChange = (value: string) => {
    setLanguage(value)
    setIsTranslating(true)

    if (value === "en") {
      // For English, we might not need translation
      setIsTranslating(false)
      return
    }

    if (isTranslateReady) {
      changeGoogleTranslateLanguage(value)
      setIsTranslating(false)
    } else {
      // If translate isn't ready, wait for it
      const checkInterval = setInterval(() => {
        if (isTranslateReady) {
          clearInterval(checkInterval)
          changeGoogleTranslateLanguage(value)
          setIsTranslating(false)
        }
      }, 100)
    }
  }

  return (
    <VendorLayout>
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <Label htmlFor="language-select">Page Language</Label>
          <Select
            value={language}
            onValueChange={handleLanguageChange}
            disabled={isTranslating}
          >
            <SelectTrigger className="w-[180px]" id="language-select">
              <SelectValue
                placeholder={isTranslating ? "Translating..." : "Select language"}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="hi">Hindi (हिंदी)</SelectItem>
              <SelectItem value="bn">Bengali (বাংলা)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Google Translate container (must stay in DOM but hidden) */}
        <div
          id="google_translate_element"
          ref={translateContainerRef}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "0px",
            height: "0px",
            overflow: "hidden",
            opacity: 0,
            pointerEvents: "none",
          }}
        />

        <div className="space-y-4">
          <h1 className="text-2xl font-bold">Settings</h1>
          <div className="text-muted-foreground">
            {isTranslating
              ? "Translating..."
              : "Select a language to translate this page."}
          </div>
        </div>
      </div>
    </VendorLayout>
  )
}

export default withVendorAuth(Settings)