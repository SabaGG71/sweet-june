"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { mountFlashQuotesEmbed } from "@/lib/flashquotes-embed"

// Sweet June's FlashQuotes form, embedded exactly as the old site does it:
// <script form-id="..." src="https://app.flashquotes.com/embed.js">. The
// script builds the form's iframe where the tag sits, credits the lead to its
// source (UTM and ad click ids, Google Analytics ids), follows the form's
// redirect after a quote is sent, passes its analytics events to this page
// and sizes the iframe to each step. On "localhost" only, embed.js points the
// form at our own dev server, so there lib/flashquotes-embed.ts (the same
// script, aimed at app.flashquotes.com) puts it in instead.
//
// The form is a whole app, so it loads once the section is a screen or so
// away, when someone points at or taps a quote button, or (not on localhost)
// once the page has settled, so it is ready before anyone scrolls to it.
// Never submit a test quote: it lands in Sweet June's pipeline as a real lead.
const EMBED_SRC = "https://app.flashquotes.com/embed.js"

export function FlashQuotes({ formId, title }: { formId: string; title: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false) // the iframe is on the page
  const [loaded, setLoaded] = useState(false) // and the form inside it has loaded
  const [slow, setSlow] = useState(false)
  const formUrl = `https://app.flashquotes.com/forms/public/quote/${formId}`

  useEffect(() => {
    const host = box.current
    if (!host) return
    const local = window.location.hostname === "localhost"
    let unmount: (() => void) | undefined
    let started = false
    let slowTimer: number | undefined
    let idle: number | undefined // a requestIdleCallback id
    let later: number | undefined // or, without it, a timeout

    const near = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && start(), {
      rootMargin: "900px 0px",
    })
    const quoteLink = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.("a[href]")
      if (a && /#quote$/.test(a.getAttribute("href") ?? "")) start()
    }
    const onHash = () => {
      if (window.location.hash === "#quote") start()
    }
    const settle = () => {
      // Safari before 18.2 has no requestIdleCallback
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(start, { timeout: 4000 })
      else later = window.setTimeout(start, 2500)
    }
    const stopWatching = () => {
      near.disconnect()
      document.removeEventListener("pointerover", quoteLink)
      document.removeEventListener("focusin", quoteLink)
      window.removeEventListener("hashchange", onHash)
      window.removeEventListener("load", settle)
      if (idle !== undefined) window.cancelIdleCallback(idle)
      window.clearTimeout(later)
    }
    const watchFrame = (iframe: HTMLIFrameElement | null) => {
      if (!iframe) return
      iframe.title = title // embed.js leaves its iframe without a name
      setMounted(true)
      iframe.addEventListener("load", () => setLoaded(true), { once: true })
    }
    function start() {
      if (started) return
      started = true
      stopWatching()
      slowTimer = window.setTimeout(() => setSlow(true), 10000)
      const host = box.current
      if (!host) return
      // StrictMode and fast refresh run this twice, and a script can't be taken back
      if (host.querySelector("script, iframe")) return watchFrame(host.querySelector("iframe"))
      if (local) {
        unmount = mountFlashQuotesEmbed(host, formId, title)
        return watchFrame(host.querySelector("iframe"))
      }
      const script = document.createElement("script")
      script.setAttribute("form-id", formId)
      script.src = EMBED_SRC
      script.addEventListener("load", () => watchFrame(host.querySelector("iframe")))
      host.appendChild(script)
    }

    near.observe(host)
    document.addEventListener("pointerover", quoteLink)
    document.addEventListener("focusin", quoteLink)
    window.addEventListener("hashchange", onHash)
    if (!local) {
      if (document.readyState === "complete") settle()
      else window.addEventListener("load", settle, { once: true })
    }
    onHash()

    return () => {
      stopWatching()
      window.clearTimeout(slowTimer)
      unmount?.()
    }
  }, [formId, title])

  return (
    // the form's first step is about 490px tall; hold that much until it is in
    <div className={cn("relative", !loaded && "min-h-[500px]")}>
      {!mounted && (
        <p className="absolute inset-0 flex items-center justify-center px-8 text-center text-[0.95rem] text-ink-2">
          Loading the quote form
        </p>
      )}
      {slow && !loaded && (
        <p className="absolute inset-x-0 bottom-6 px-8 text-center text-[0.95rem] text-ink-2">
          Taking a while?{" "}
          <a href={formUrl} target="_blank" rel="noopener" className="font-semibold text-sage-deep underline underline-offset-4">
            Open the form on its own page
          </a>
        </p>
      )}
      <div ref={box} className="relative w-full" />
      <noscript>
        <p className="px-8 py-10 text-center text-[0.95rem] text-ink-2">
          <a href={formUrl} className="font-semibold text-sage-deep underline underline-offset-4">
            Open our quote form
          </a>
        </p>
      </noscript>
    </div>
  )
}
