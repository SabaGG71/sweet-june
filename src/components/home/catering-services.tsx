"use client"

import Image from "next/image"
import { type CSSProperties, useEffect, useRef, useState } from "react"
import { QuoteButton } from "@/components/site/quote-button"
import { services, servicesLine } from "@/lib/services"
import { cn } from "@/lib/utils"

// Our catering services (Saba, 2026-12-09; a menu card beside one photo and
// then three photo panels that opened on hover were both turned down). One
// photo frame in the middle of the section; each service is a row across it:
// a card with its name on the left and a card with its line on the right
// (Saba: "put this side in cards, beautifully, and move it a bit away from the
// photo", "the right side different too", "colourful", but "not different
// colours like this"). So the cards are their sage: light at rest, the
// chosen service's two cards deep sage with milk type, and the honeysuckle
// from their logo in the name card's corner (from 1280px up, and on phones;
// the cards in between are too narrow for it). Both columns of cards stand
// well away from the photo, so the threads have room to curve: three threads
// leave the three name cards, meet at one point on the left edge of the
// photo, pass behind it, leave its right edge at the same point and spread out
// again to the three line cards (Saba's sketch in words); the chosen
// service's thread is drawn over its own in honey. Pointing at, tapping or
// tabbing to a service chooses it and shows its photo. Below 1024px the frame
// sits on top, each service is one card under it and there are no threads.
// Every name and line stays on the page; only the photo and the colours
// change. Nothing moves on its own, and with less motion it simply changes.

// The chosen card's shadow, and the same shadow without colour at rest, so it
// can fade (written out for phones and for desktop: Tailwind only builds class
// names it can read whole)
const lifted = "shadow-[0_1px_2px_rgba(63,71,45,0.08),0_22px_44px_-22px_rgba(63,71,45,0.45)]"
const resting = "shadow-[0_1px_2px_rgba(63,71,45,0),0_22px_44px_-22px_rgba(63,71,45,0)]"
const liftedLg = "lg:shadow-[0_1px_2px_rgba(63,71,45,0.08),0_22px_44px_-22px_rgba(63,71,45,0.45)]"
const restingLg = "lg:shadow-[0_1px_2px_rgba(63,71,45,0),0_22px_44px_-22px_rgba(63,71,45,0)]"

// The honeysuckle from Sweet June's logo, as a mask filled with the card's colour
const sprigMask: CSSProperties = {
  maskImage: "url(/brand/sweet-june-honeysuckle.png)",
  WebkitMaskImage: "url(/brand/sweet-june-honeysuckle.png)",
  maskSize: "contain",
  WebkitMaskSize: "contain",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
  maskPosition: "top right",
  WebkitMaskPosition: "top right",
}

function Sprig({ on, className }: { on: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      style={sprigMask}
      className={cn(
        "pointer-events-none absolute -top-1 -right-2 aspect-square h-[4.75rem] transition-[background-color,opacity] duration-500 xl:-top-2 xl:-right-3 xl:h-[8.5rem]",
        on ? "bg-honey-soft opacity-60" : "bg-sage-deep opacity-20",
        className,
      )}
    />
  )
}

// where the threads run, measured from the cards and the frame (desktop only)
type Threads = { w: number; h: number; left: string[]; right: string[] }

export function CateringServices() {
  const [active, setActive] = useState(0)
  const hover = useRef<number | undefined>(undefined)
  const grid = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const names = useRef<(HTMLElement | null)[]>([])
  const lines = useRef<(HTMLElement | null)[]>([])
  const [threads, setThreads] = useState<Threads | null>(null)

  useEffect(() => {
    const g = grid.current
    const f = frame.current
    if (!g || !f) return
    const wide = window.matchMedia("(min-width: 1024px)")
    const measure = () => {
      if (!wide.matches) return setThreads(null)
      const box = g.getBoundingClientRect()
      const fr = f.getBoundingClientRect()
      const y = fr.top + fr.height / 2 - box.top // both meeting points sit at the frame's middle
      const inL = fr.left - box.left
      const outR = fr.right - box.left
      // a soft S from each card's middle to the meeting point, level at both ends
      const curve = (x0: number, y0: number, x1: number, y1: number) => {
        const k = (x1 - x0) * 0.6
        return `M${x0.toFixed(1)},${y0.toFixed(1)} C${(x0 + k).toFixed(1)},${y0.toFixed(1)} ${(x1 - k).toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`
      }
      const mid = (el: HTMLElement | null) => {
        const r = el?.getBoundingClientRect()
        return r ? { l: r.left - box.left, r: r.right - box.left, y: r.top + r.height / 2 - box.top } : null
      }
      const left = names.current.map((el) => {
        const m = mid(el)
        return m ? curve(m.r, m.y, inL, y) : ""
      })
      const right = lines.current.map((el) => {
        const m = mid(el)
        return m ? curve(outR, y, m.l, m.y) : ""
      })
      setThreads({ w: box.width, h: box.height, left, right })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(g)
    wide.addEventListener("change", measure)
    return () => {
      ro.disconnect()
      wide.removeEventListener("change", measure)
      window.clearTimeout(hover.current)
    }
  }, [])

  return (
    <section
      id="services"
      aria-labelledby="services-title"
      className="sj-services bg-sage-mist px-5 pt-10 pb-12 sm:px-8 lg:px-10 lg:pt-20 lg:pb-20"
    >
      <div className="mx-auto max-w-[86rem]">
        <div className="text-center">
          {/* the old homepage's ranking H2 stays inside the heading, as its second line */}
          <h2>
            <span
              id="services-title"
              className="block font-display text-[clamp(2.2rem,9vw,2.8rem)] leading-[0.98] tracking-[0.01em] text-balance text-sage-ink uppercase lg:text-[clamp(2.6rem,3.4vw,3.2rem)]"
            >
              Our catering services
            </span>{" "}
            <span className="mt-3 block text-[0.7rem] leading-[1.7] font-semibold tracking-[0.22em] text-balance text-sage-deep uppercase">
              {servicesLine}
            </span>
          </h2>
        </div>

        {/* desktop: name cards | gap | frame | gap | line cards */}
        <div
          ref={grid}
          className="relative mt-9 grid grid-cols-1 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_var(--gap)_var(--frame)_var(--gap)_minmax(0,1fr)]"
          style={{ "--frame": "clamp(18rem, 27vw, 25rem)", "--gap": "clamp(3.5rem, 7.5vw, 7.5rem)" } as CSSProperties}
        >
          {/* the threads, under the frame so they pass behind the photo */}
          {threads && (
            <svg
              aria-hidden
              width={threads.w}
              height={threads.h}
              viewBox={`0 0 ${threads.w} ${threads.h}`}
              className="pointer-events-none absolute inset-0 hidden lg:block"
            >
              {services.map((s, i) => (
                <g key={s.id} fill="none" strokeLinecap="round">
                  <path d={threads.left[i]} className="stroke-sage" strokeWidth={1.25} strokeOpacity={0.7} />
                  <path d={threads.right[i]} className="stroke-sage" strokeWidth={1.25} strokeOpacity={0.7} />
                </g>
              ))}
              {services.map((s, i) => {
                const on = i === active
                return (
                  <g key={s.id} fill="none" strokeLinecap="round" className="stroke-honey">
                    <path
                      d={threads.left[i]}
                      pathLength={1}
                      strokeWidth={2}
                      strokeDasharray="1 1"
                      className={cn(
                        "transition-[stroke-dashoffset] ease-[cubic-bezier(0.65,0,0.35,1)]",
                        on ? "duration-700 [stroke-dashoffset:0]" : "duration-300 [stroke-dashoffset:1]",
                      )}
                    />
                    <path
                      d={threads.right[i]}
                      pathLength={1}
                      strokeWidth={2}
                      strokeDasharray="1 1"
                      className={cn(
                        "transition-[stroke-dashoffset] ease-[cubic-bezier(0.65,0,0.35,1)]",
                        on ? "delay-500 duration-700 [stroke-dashoffset:0]" : "duration-300 [stroke-dashoffset:1]",
                      )}
                    />
                  </g>
                )
              })}
            </svg>
          )}

          {/* the frame: every photo is there, the chosen one shows */}
          <div
            ref={frame}
            className="relative aspect-[3/2] overflow-hidden rounded-[1rem] bg-paper-2 lg:z-10 lg:col-start-3 lg:row-start-1 lg:aspect-[4/5] lg:self-center lg:rounded-[1.25rem]"
          >
            {services.map((s, i) => {
              const on = i === active
              return (
                <Image
                  key={s.id}
                  src={s.photo}
                  alt={s.alt}
                  aria-hidden={!on}
                  fill
                  // the desktop frame is 4 by 5 and the photos are wide, so a
                  // photo is drawn about twice as wide as the frame
                  sizes="(min-width: 1024px) min(52vw, 48rem), calc(100vw - 2.5rem)"
                  className={cn(
                    "object-cover [object-position:var(--pos)] transition-[opacity,scale] ease-[cubic-bezier(0.22,1,0.36,1)] lg:[object-position:var(--pos-lg)]",
                    on ? "scale-100 opacity-100 duration-[900ms,1600ms]" : "scale-[1.05] opacity-0 duration-[600ms,1600ms]",
                  )}
                  style={{ "--pos": s.pos, "--pos-lg": s.posLg } as CSSProperties}
                />
              )
            })}
          </div>

          {/* on desktop the list spans all five columns under the frame, one
              row per service, as tall together as the frame */}
          <ul className="relative mt-6 grid gap-3 lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:mt-0 lg:grid-cols-subgrid lg:grid-rows-[repeat(3,minmax(min-content,1fr))] lg:gap-x-0 lg:gap-y-3">
            {services.map((s, i) => {
              const on = i === active
              return (
                <li
                  key={s.id}
                  onClick={() => setActive(i)}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse") return
                    window.clearTimeout(hover.current)
                    hover.current = window.setTimeout(() => setActive(i), 120)
                  }}
                  onPointerLeave={() => window.clearTimeout(hover.current)}
                  className={cn(
                    // phones: the whole service is one card
                    "group/svc relative isolate overflow-hidden rounded-[1.1rem] px-5 py-4 transition-[background-color,box-shadow] duration-500",
                    on ? cn("bg-sage-deep", lifted) : cn("bg-[#e1e6d0]", resting),
                    // desktop: a card each side of the frame
                    "lg:col-span-5 lg:grid lg:grid-cols-subgrid lg:items-stretch lg:overflow-visible lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none",
                  )}
                >
                  <Sprig on={on} className="lg:hidden" />
                  <h3 className="relative lg:col-start-1 lg:flex">
                    <button
                      ref={(el) => {
                        names.current[i] = el
                      }}
                      type="button"
                      aria-pressed={on}
                      onFocus={() => setActive(i)}
                      className={cn(
                        // a focused service is always the chosen one: on phones its
                        // ring sits on the deep sage card, on desktop beside it
                        "relative block w-full cursor-pointer rounded-[0.6rem] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-milk lg:focus-visible:outline-sage-ink",
                        "lg:isolate lg:flex lg:flex-col lg:justify-center lg:overflow-hidden lg:rounded-[1.25rem] lg:px-6 lg:py-5 lg:transition-[background-color,box-shadow] lg:duration-500 xl:px-7 xl:py-6",
                        on ? cn("lg:bg-sage-deep", liftedLg) : cn("lg:bg-[#e1e6d0] lg:group-hover/svc:bg-[#d7ddc2]", restingLg),
                      )}
                    >
                      <Sprig on={on} className="hidden xl:block" />
                      <span
                        className={cn(
                          "relative block max-w-[16rem] text-[0.64rem] leading-[1.6] font-semibold tracking-[0.22em] text-balance uppercase transition-colors duration-500",
                          on ? "text-honey-soft" : "text-sage-deep",
                        )}
                      >
                        {s.lead}
                      </span>{" "}
                      <span
                        className={cn(
                          "relative mt-1 block font-display text-[clamp(1.75rem,7.2vw,2.1rem)] leading-[1.05] text-balance transition-colors duration-500 lg:text-[clamp(1.75rem,2.4vw,2.3rem)]",
                          on ? "text-milk" : "text-sage-ink",
                        )}
                      >
                        {s.name}
                      </span>
                    </button>
                  </h3>
                  <p
                    ref={(el) => {
                      lines.current[i] = el
                    }}
                    className={cn(
                      "relative mt-2 max-w-[34rem] text-[0.95rem] leading-[1.6] text-pretty transition-colors duration-500",
                      on ? "text-milk/90" : "text-ink-2",
                      "lg:col-start-5 lg:mt-0 lg:flex lg:max-w-[25rem] lg:items-center lg:rounded-[1.25rem] lg:px-6 lg:py-5 lg:text-[0.98rem] lg:transition-[color,background-color,box-shadow] xl:px-7 xl:py-6",
                      on ? cn("lg:bg-sage-deep", liftedLg) : cn("lg:bg-[#e1e6d0]", restingLg),
                    )}
                  >
                    {s.text}
                  </p>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="mt-9 flex justify-center lg:mt-14">
          <QuoteButton />
        </div>
      </div>
    </section>
  )
}
