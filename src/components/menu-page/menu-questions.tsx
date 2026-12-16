"use client"

import Link from "next/link"
import { useId, useState } from "react"
import { menuFaqs } from "@/lib/faq"
import { cn } from "@/lib/utils"

// A small FAQ about the menu (Saba, 2026-12-16), set like the names beside
// the sign above it: a question in type, a thin line, a plus. One answer is
// open at a time. Two columns of three on desktop, beside the title that
// stays; one column on phones. The answers are the FAQ page's own
// (lib/faq.ts), where their schema lives.
export function MenuQuestions() {
  const [open, setOpen] = useState<string | null>(menuFaqs[0].id)
  const base = useId()
  const half = Math.ceil(menuFaqs.length / 2)

  return (
    <section aria-labelledby="menu-faq-title" className="mt-14 lg:col-span-2 lg:col-start-2 lg:row-start-2 lg:mt-18">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <h2
          id="menu-faq-title"
          className="font-display text-[clamp(1.75rem,7.2vw,2.3rem)] leading-[1] tracking-[0.01em] text-sage-ink uppercase"
        >
          Menu questions
        </h2>
        <Link
          href="/faqs"
          className="font-semibold text-sage-deep underline decoration-sage-deep/30 underline-offset-4 transition-colors hover:decoration-sage-deep"
        >
          See every question
        </Link>
      </div>

      <div className="mt-3 grid md:grid-cols-2 md:gap-x-10 xl:gap-x-12">
        {[menuFaqs.slice(0, half), menuFaqs.slice(half)].map((col, c) => (
          <ul key={c}>
            {col.map((f) => {
              const on = open === f.id
              const q = `${base}-${f.id}-q`
              const a = `${base}-${f.id}-a`
              return (
                <li key={f.id} className="border-b border-line">
                  <h3>
                    <button
                      type="button"
                      id={q}
                      aria-expanded={on}
                      aria-controls={a}
                      onClick={() => setOpen(on ? null : f.id)}
                      className={cn(
                        "group/q flex w-full items-center justify-between gap-5 py-4 text-left font-display text-[1.28rem] leading-[1.2] outline-offset-2 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-sage-deep lg:text-[1.4rem]",
                        on ? "text-sage-ink" : "text-sage-deep hover:text-sage-ink",
                      )}
                    >
                      {f.q}
                      <svg
                        aria-hidden
                        viewBox="0 0 20 20"
                        className={cn("size-4.5 shrink-0 text-sage-deep transition-opacity duration-300", on ? "opacity-100" : "opacity-60 group-hover/q:opacity-100")}
                      >
                        <path d="M3.5 10h13" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        <path
                          d="M10 3.5v13"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          className={cn("origin-center transition-[scale] duration-300 motion-reduce:transition-none", on && "scale-y-0")}
                        />
                      </svg>
                    </button>
                  </h3>
                  <div
                    id={a}
                    role="region"
                    aria-labelledby={q}
                    inert={!on}
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                      on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <p className="max-w-[34rem] pr-8 pb-5 text-[0.98rem] leading-[1.6] text-pretty text-ink-2">{f.a}</p>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        ))}
      </div>
    </section>
  )
}
