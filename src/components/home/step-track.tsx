"use client"

import Image from "next/image"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { h3 } from "@/components/site/type"
import type { HowStep } from "@/lib/how-it-works"
import { stripes } from "@/lib/textures"

// The three steps as three of the brand kit's drawings in front of its
// painted stripes (house rule 12: big markers on a track, vertical on
// phones): one band across above the words on desktop, one down beside them on
// phones. The one motion on the section, and the one Kent allows on scroll
// (rule 6): the first time the band comes into view each drawing is drawn in
// from the left, one after the other. It plays once. If the band is already on
// screen when the page loads, or the visitor prefers less motion, everything
// is simply there, as it is in the server HTML before this runs. The drawings
// are decorative: each step's words say what it shows.
export function StepTrack({ steps }: { steps: HowStep[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<"still" | "armed" | "play">("still")

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (el.getBoundingClientRect().top < window.innerHeight * 0.85) return
    setState("armed")
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setState("play")
        io.disconnect()
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} data-state={state} className="sj-track relative">
      <div aria-hidden className="absolute inset-y-0 left-0 w-(--band) rounded-[1.25rem] ring-1 ring-[#dac9b1] ring-inset lg:inset-x-0 lg:bottom-auto lg:h-(--band) lg:w-auto" style={stripes()} />
      <ol className="relative grid grid-cols-1 lg:grid-cols-3 lg:gap-x-10">
        {steps.map((s, i) => (
          <li
            key={s.title}
            className="grid min-h-[9.75rem] grid-cols-[var(--band)_minmax(0,1fr)] items-center gap-x-5 py-2 sm:gap-x-8 lg:block lg:min-h-0 lg:py-0 lg:text-center"
          >
            <div className="flex items-center justify-center lg:h-(--band)">
              <div className="sj-drawing" style={{ "--d": `${i * 0.9}s` } as CSSProperties}>
                <Image
                  src={s.drawing.src}
                  alt=""
                  width={s.drawing.width}
                  height={s.drawing.height}
                  unoptimized
                  draggable={false}
                  className={`w-auto max-w-none select-none ${s.drawing.className}`}
                />
              </div>
            </div>
            <div className="lg:pt-7">
              <h3 className={`${h3} text-espresso`}>{s.title}</h3>
              <p className="mt-1.5 max-w-[21rem] text-[0.98rem] leading-[1.6] text-pretty text-ink-2 lg:mx-auto lg:mt-2 lg:text-[1.02rem]">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
