"use client"

import Image from "next/image"
import { useState } from "react"
import { clientLogos, logoHeight } from "@/lib/client-logos"
import { cn } from "@/lib/utils"

// "Trusted by wonderful companies", the old homepage's client band, as one low
// panel as wide as the hero: the words on the left, set the way the brand guide
// sets a heading, and beside them one slow line of one-colour logos with plenty
// of room between them (Saba, 2026-12-16: they stood too close, under a centred
// title). Olive marks on marine, a pairing from the guide, the marine let down
// until it is light (Saba, same day). On phones the words stand over the line.
// The list runs twice so the loop never shows a seam. It stops under the
// pointer and with the small button at its end (it moves for more than five
// seconds); for visitors who prefer less motion it stands still and wraps.
export function ClientLogos() {
  const [paused, setPaused] = useState(false)
  return (
    <section aria-labelledby="clients-title" className="px-5 sm:px-8 lg:px-10">
      <div className="relative mx-auto max-w-[91rem] overflow-hidden rounded-[1.25rem] bg-marine-soft pt-7 pb-6 lg:flex lg:items-center lg:gap-8 lg:py-7 lg:pr-3 lg:pl-9">
        <h2 id="clients-title" className="text-center text-olive lg:shrink-0 lg:text-left">
          <span className="block font-script text-[1.3rem] leading-[1.2] lg:text-[1.45rem]">Trusted by </span>
          <span className="mt-0.5 block font-display text-[1.55rem] leading-[1.1] lg:text-[1.8rem]">Wonderful Companies</span>
        </h2>
        <div className="sj-marquee-mask mt-5 [--logo-scale:0.75] sm:[--logo-scale:0.9] lg:mt-0 lg:min-w-0 lg:flex-1 lg:[--logo-scale:1]">
          <ul className={cn("sj-marquee flex w-max items-center", paused && "[animation-play-state:paused]")}>
            {[0, 1].map((copy) =>
              clientLogos.map((l) => {
                const h = logoHeight(l, 3300)
                return (
                  <li
                    key={`${copy}-${l.name}`}
                    aria-hidden={copy === 1 || undefined}
                    data-copy={copy}
                    className="flex h-12 shrink-0 items-center px-7 sm:px-10 lg:h-16 lg:px-[clamp(3rem,4.1vw,4.25rem)]"
                  >
                    <Image
                      src={l.src}
                      alt={copy === 0 ? l.name : ""}
                      width={l.width}
                      height={l.height}
                      unoptimized
                      loading="lazy"
                      draggable={false}
                      className="w-auto opacity-80"
                      style={{ height: `calc(${h}px * var(--logo-scale))` }}
                    />
                  </li>
                )
              }),
            )}
          </ul>
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Move the logos again" : "Stop the moving logos"}
          className="absolute top-2 right-2 grid size-10 shrink-0 place-items-center rounded-full text-olive/60 transition-colors hover:text-olive focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-olive motion-reduce:hidden lg:static"
        >
          <svg aria-hidden viewBox="0 0 16 16" className="size-3 fill-current">
            {paused ? <path d="M5 3.2v9.6L12.6 8z" /> : <path d="M4 3h2.6v10H4zM9.4 3H12v10H9.4z" />}
          </svg>
        </button>
      </div>
    </section>
  )
}
