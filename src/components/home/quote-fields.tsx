"use client"

import { useEffect, useState } from "react"
import { quoteFields } from "@/lib/quote"
import { cn } from "@/lib/utils"

// The blanks at the top of the sample quote sheet: date, place, guests and
// hours, the things the form asks first. They wait as dashed sage lines; once
// someone starts on the form (focus moves into its iframe) each one is drawn
// over in honey, left to right, as if the quote were being written. Only a
// picture of the idea, so screen readers skip it; the form itself is the real
// thing. With less motion the honey simply appears.
export function QuoteFields() {
  const [writing, setWriting] = useState(false)

  useEffect(() => {
    if (writing) return
    const onBlur = () => {
      // the page loses focus to the form's iframe a moment before activeElement says so
      window.setTimeout(() => {
        const el = document.activeElement
        if (el instanceof HTMLIFrameElement && el.closest("#quote")) setWriting(true)
      }, 0)
    }
    window.addEventListener("blur", onBlur)
    return () => window.removeEventListener("blur", onBlur)
  }, [writing])

  return (
    <div aria-hidden className="grid grid-cols-4 gap-x-5">
      {quoteFields.map((field, i) => (
        <div key={field}>
          <span className="block text-[0.6rem] leading-none font-semibold tracking-[0.2em] text-sage-deep uppercase">{field}</span>
          <span className="relative mt-4 block h-[2px] bg-[repeating-linear-gradient(90deg,var(--sage)_0_5px,transparent_5px_9px)] opacity-80">
            <span
              className={cn(
                "absolute inset-0 origin-left bg-honey transition-transform duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
                writing ? "scale-x-100" : "scale-x-0",
              )}
              style={{ transitionDelay: writing ? `${i * 160}ms` : "0ms" }}
            />
          </span>
        </div>
      ))}
    </div>
  )
}
