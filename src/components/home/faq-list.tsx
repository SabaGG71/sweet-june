"use client"

import { useId, useState } from "react"
import { faqs as homeFaqs, type Faq } from "@/lib/faq"
import { cn } from "@/lib/utils"

// The questions, each on its own soft milk card that lifts a little when
// open: one open at a time, the first open to start. A question's
// answer slides open under it (grid rows 0 to 1, so it takes exactly its own
// height); a closed answer stays in the page for search but out of reach of
// the keyboard and screen readers. With less motion it simply opens.
export function FaqList({ items = homeFaqs }: { items?: Faq[] } = {}) {
  const [open, setOpen] = useState(0)
  const base = useId()

  return (
    <ul className="grid gap-2.5 lg:gap-3">
      {items.map((f, i) => {
        const on = open === i
        const q = `${base}-q${i}`
        const a = `${base}-a${i}`
        return (
          <li
            key={f.q}
            className={cn(
              "rounded-[1.3rem] ring-1 transition-[background-color,box-shadow,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              on
                ? "-translate-y-0.5 bg-white shadow-[0_2px_4px_rgba(63,71,45,0.05),0_22px_44px_-28px_rgba(63,71,45,0.5)] ring-line/80"
                : "bg-milk shadow-[0_2px_4px_rgba(63,71,45,0),0_22px_44px_-28px_rgba(63,71,45,0)] ring-line/60 hover:bg-white",
            )}
          >
            <h3>
              <button
                id={q}
                type="button"
                aria-expanded={on}
                aria-controls={a}
                onClick={() => setOpen(on ? -1 : i)}
                className="group/faq flex w-full cursor-pointer items-center justify-between gap-5 rounded-[1.3rem] px-5 py-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep sm:px-6 lg:px-7 lg:py-5"
              >
                <span className="font-display text-[1.2rem] leading-[1.2] text-sage-ink lg:text-[1.38rem]">
                  {f.q}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-full transition-colors duration-300",
                    on ? "bg-honey-soft text-sage-ink" : "bg-sage-mist text-sage-deep group-hover/faq:bg-sage-soft",
                  )}
                >
                  <svg viewBox="0 0 16 16" className="size-3.5">
                    <path d="M3.5 8h9" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                    <path
                      d="M8 3.5v9"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      className={cn("origin-center transition-[scale] duration-300 motion-reduce:transition-none", on && "scale-y-0")}
                    />
                  </svg>
                </span>
              </button>
            </h3>
            <div
              id={a}
              role="region"
              aria-labelledby={q}
              inert={!on}
              className={cn(
                "grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                on ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
            >
              <div className="overflow-hidden">
                <p className="max-w-[40rem] px-5 pb-5 text-[1rem] leading-[1.65] text-pretty text-ink-2 sm:px-6 lg:px-7 lg:pb-6">{f.a}</p>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
