"use client"

import Image from "next/image"
import { useId, useState } from "react"
import { h2, script } from "@/components/site/type"
import { faqTopics } from "@/lib/faq"
import { checkerboardBand } from "@/lib/textures"
import { cn } from "@/lib/utils"

// The FAQ page's main piece (Saba, 2026-12-14: "a creative, different
// design"): the questions set as a Sweet June menu sign, framed in the brand
// guide's checkerboard (2026-12-16) and signed with their logo and its
// "grounded in good things". Each topic is a menu section, its name in script
// as on the sign at /menu, each question a menu line, with a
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
        {/* the sign: a white frame, the checkered band, the milk card */}
        {/* as wide as whole squares come out, so the band isn't cut at its edge */}
        <div className="mx-auto w-[calc(round(down,100%-2*var(--rim),34px)+2*var(--rim))] rounded-[1.6rem] bg-white p-(--rim) shadow-[0_2px_4px_rgba(58,31,21,0.06),0_40px_80px_-48px_rgba(58,31,21,0.5)] ring-1 ring-line/60 [--rim:0.625rem] sm:[--rim:0.875rem]">
          <div className="rounded-[1.1rem] p-[17px] sm:p-[34px]" style={checkerboardBand(17)}>
            <div className="rounded-[0.5rem] bg-milk px-5 pt-9 pb-8 sm:px-10 sm:pt-12 lg:px-16 lg:pt-14 lg:pb-12">
              <header className="text-center">
                <p className={`${script} text-hazelnut`}>Choose a question</p>
                <h2 id="answers-title" className={`${h2} mt-1 text-espresso`}>
                  The FAQ Menu
                </h2>
              </header>

              <div className="mt-10 gap-x-16 lg:mt-14 lg:columns-2 xl:gap-x-20">
                {faqTopics.map((topic) => (
                  <div key={topic.id} id={topic.id} className="mb-10 scroll-mt-28 break-inside-avoid lg:mb-12">
                    <h3 className={`${script} border-b-2 border-espresso/80 pb-1.5 text-hazelnut`}>{topic.name}</h3>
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
                              className="group/q flex w-full cursor-pointer items-end gap-3 rounded-[0.4rem] py-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hazelnut"
                            >
                              <span className="font-display text-[1.18rem] leading-[1.25] text-balance text-espresso max-sm:flex-1 lg:text-[1.28rem]">{f.q}</span>
                              {/* the menu's dotted leader, out to the "price"; no room for one on phones */}
                              <span aria-hidden className="mb-[0.42rem] hidden min-w-6 flex-1 border-b-2 border-dotted border-agave/60 sm:block" />
                              <span
                                aria-hidden
                                className={cn(
                                  "mb-0.5 grid size-7 shrink-0 place-items-center rounded-full transition-colors duration-300",
                                  on ? "bg-honey text-milk" : "bg-oat-soft text-hazelnut group-hover/q:bg-honey-soft",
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
                                <p className="max-w-[34rem] pb-5 text-[0.98rem] sm:pr-10 leading-[1.65] text-pretty text-ink-2">{f.a}</p>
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
              <Image
                src="/brand/sweet-june-coffee-grounded-in-good-things-logo-espresso.webp"
                alt="Sweet June Coffee, grounded in good things"
                width={804}
                height={345}
                unoptimized
                className="mx-auto mt-3 h-[4.75rem] w-auto lg:h-[5.75rem]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
