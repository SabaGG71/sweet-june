"use client"

import Image from "next/image"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import type { HowStep } from "@/lib/how-it-works"

// The three steps as three engraved plates on one honey line (house rule 12:
// big markers on a track, vertical on phones). The one motion on the section,
// and the one Kent allows on scroll (rule 6): the first time the track comes
// into view, each plate is drawn in from the left and the line runs on to the
// next. It plays once. If the track is already on screen when the page loads,
// or the visitor prefers less motion, everything is simply there, as it is in
// the server HTML before this runs. The plates are decorative: each step's
// words say what it shows.
export function PlateTrack({ steps }: { steps: HowStep[] }) {
  const ref = useRef<HTMLOListElement>(null)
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
    <ol ref={ref} data-state={state} className="sj-track grid grid-cols-1 gap-y-(--step-gap) lg:grid-cols-3 lg:gap-x-(--step-gap)">
      {steps.map((s, i) => (
        <li
          key={s.title}
          className="relative grid grid-cols-[var(--plate-w)_minmax(0,1fr)] items-start gap-x-4 [container-type:inline-size] sm:gap-x-6 lg:flex lg:flex-col lg:items-stretch lg:text-center"
        >
          <span aria-hidden className={i === steps.length - 1 ? "sj-shelf is-last" : "sj-shelf"}>
            <span style={{ "--l": `${0.45 + i * 1.05}s` } as CSSProperties} />
          </span>
          <div className="sj-plate relative z-10 aspect-[10/7] w-full" style={{ "--d": `${i * 1.05}s` } as CSSProperties}>
            <Image
              src={s.plate}
              alt=""
              fill
              sizes="(min-width: 1024px) min(30vw, 27rem), min(42vw, 13rem)"
              draggable={false}
              className="object-contain select-none"
            />
          </div>
          <div className="pt-1 sm:pt-3 lg:pt-9">
            <h3 className="font-display text-[1.35rem] leading-[1.12] text-sage-ink sm:text-[1.5rem] lg:text-[1.7rem]">{s.title}</h3>
            <p className="mt-2 max-w-[21rem] text-[0.98rem] leading-[1.6] text-pretty text-ink-2 lg:mx-auto lg:mt-2.5 lg:text-[1.04rem]">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
