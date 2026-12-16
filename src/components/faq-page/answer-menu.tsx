"use client"

import Image from "next/image"
import { useId, useState } from "react"
import { faqTopics } from "@/lib/faq"
import { cn } from "@/lib/utils"

// The FAQ page's main piece (Saba, 2026-12-14: "a creative, different
// design"): the questions set as Sweet June's own menu sign, the one with the
// checkered border that ends "Sip the sweet life" (their photo is in the hero
// above). Each topic is a menu section, each question a menu line, with a
// dotted leader running to a plus where a menu has its price. Picking a line
// opens its answer under it; any number can be open, like reading down a
// menu. Two columns on desktop, one on phones. Closed answers stay in the
// page for search but out of reach of the keyboard and screen readers.
export function AnswerMenu() {
  const [open, setOpen] = useState<Set<string>>(() => new Set(["included"]))
  const base = useId()
  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <section id="answers" aria-labelledby="answers-title" className="scroll-mt-20 px-3 pb-16 sm:px-8 lg:scroll-mt-24 lg:px-10 lg:pb-24">
      <div className="mx-auto max-w-[80rem]">
        {/* the sign: a white frame, a honey checkered band, the milk card */}
        <div className="rounded-[1.6rem] bg-white p-2.5 shadow-[0_2px_4px_rgba(63,71,45,0.06),0_40px_80px_-48px_rgba(63,71,45,0.5)] ring-1 ring-line/60 sm:p-3.5">
          <div className="rounded-[1.1rem] bg-[repeating-conic-gradient(var(--honey)_0_25%,var(--milk)_0_50%)] bg-[length:16px_16px] p-4 sm:bg-[length:18px_18px] sm:p-[18px]">
            <div className="rounded-[0.7rem] bg-milk px-5 pt-9 pb-8 sm:px-10 sm:pt-12 lg:px-16 lg:pt-14 lg:pb-12">
              <header className="text-center">
                <h2 id="answers-title" className="font-display text-[clamp(2.4rem,9vw,3rem)] leading-none tracking-[0.12em] text-sage-ink uppercase lg:text-[3.6rem]">
                  The FAQ menu
                </h2>
                <p className="mx-auto mt-4 flex max-w-[30rem] items-center justify-center gap-3 text-[0.7rem] font-semibold tracking-[0.22em] text-sage-deep uppercase">
                  <span aria-hidden className="h-px flex-1 bg-line" />
                  Pick a question
                  <span aria-hidden className="h-px flex-1 bg-line" />
                </p>
              </header>

              <div className="mt-10 gap-x-16 lg:mt-14 lg:columns-2 xl:gap-x-20">
                {faqTopics.map((topic) => (
                  <div key={topic.id} id={topic.id} className="mb-10 scroll-mt-28 break-inside-avoid lg:mb-12">
                    <h3 className="flex items-center gap-2.5 border-b-2 border-sage-ink/80 pb-2.5 text-[0.78rem] font-semibold tracking-[0.24em] text-sage-ink uppercase">
                      <span aria-hidden className="text-[0.95rem] leading-none text-honey">✺</span>
                      {topic.name}
                    </h3>
                    <ul>
                      {topic.faqs.map((f) => {
                        const on = open.has(f.id)
                        const q = `${base}-${f.id}-q`
                        const a = `${base}-${f.id}-a`
                        return (
                          <li key={f.id} className="border-b border-dotted border-line">
                            <button
                              id={q}
                              type="button"
                              aria-expanded={on}
                              aria-controls={a}
                              onClick={() => toggle(f.id)}
                              className="group/q flex w-full cursor-pointer items-end gap-3 rounded-[0.4rem] py-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep"
                            >
                              <span className="font-display text-[1.18rem] leading-[1.25] text-sage-ink lg:text-[1.28rem]">{f.q}</span>
                              {/* the menu's dotted leader, out to the "price" */}
                              <span aria-hidden className="mb-[0.42rem] min-w-6 flex-1 border-b-2 border-dotted border-sage/45 max-sm:border-transparent" />
                              <span
                                aria-hidden
                                className={cn(
                                  "mb-0.5 grid size-7 shrink-0 place-items-center rounded-full transition-colors duration-300",
                                  on ? "bg-honey text-milk" : "bg-sage-mist text-sage-deep group-hover/q:bg-honey-soft",
                                )}
                              >
                                <svg viewBox="0 0 16 16" className="size-3">
                                  <path d="M3.5 8h9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                                  <path
                                    d="M8 3.5v9"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    className={cn("origin-center transition-[scale] duration-300 motion-reduce:transition-none", on && "scale-y-0")}
                                  />
                                </svg>
                              </span>
                            </button>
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
                                <p className="max-w-[34rem] pr-10 pb-5 text-[0.98rem] leading-[1.65] text-pretty text-ink-2">{f.a}</p>
                              </div>
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ))}
              </div>

              {/* the sign's own sign-off */}
              <p className="mt-2 flex items-center justify-center gap-3 text-[0.72rem] font-semibold tracking-[0.28em] text-sage-ink uppercase">
                <Image src="/brand/sweet-june-honeysuckle.png" alt="" aria-hidden width={500} height={500} unoptimized className="size-9" />
                Sip the sweet life
                <span aria-hidden className="text-[0.95rem] leading-none tracking-normal text-honey">✺</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
