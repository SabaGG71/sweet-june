"use client"

import Image from "next/image"
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react"
import { Stars } from "@/components/site/stars"
import { WavyFrame } from "@/components/site/wavy-frame"
import type { Review, ReviewGroup } from "@/lib/reviews"
import { cn } from "@/lib/utils"

const PHOTO = "/photos/reviews/iced-matcha-and-iced-latte-in-sweet-june-coffee-cups.webp"
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

type Google = { rating: number; count: number; url: string }

// The reviews section. Sweet June's own menu sign (wavy line, caps, two
// headings) remade as a frosted acrylic sign that reads REVIEWS, standing
// over their own photo of two drinks in Sweet June cups. Each line on the
// sign is a phrase from a real Google review; picking one circles it in
// honey and shows that whole review beside the sign, the phrase underlined.
// One review at a time. The sign is a radio group: arrow keys move along it.
// The reviews move on by themselves every six seconds (Saba, 2026-12-09:
// "switch automatically, in 6 seconds or so"): a honey ring round the pause
// button fills while a review shows, then the next one comes. It waits while
// the pointer or the keyboard is on the reviews, while the section is out of
// view and while the tab is hidden; picking a review starts its six seconds
// over; the button stops and starts it. With less motion it starts stopped.
const DWELL = 6000
const REDUCED = "(prefers-reduced-motion: reduce)"
function watchReducedMotion(change: () => void) {
  const query = window.matchMedia(REDUCED)
  query.addEventListener("change", change)
  return () => query.removeEventListener("change", change)
}

export function ReviewsBoard({ groups, first, google }: { groups: ReviewGroup[]; first: string; google: Google }) {
  const all = useMemo(() => groups.flatMap((g) => g.reviews), [groups])
  const [index, setIndex] = useState(() => Math.max(0, all.findIndex((r) => r.id === first)))
  // nothing animates until the visitor picks a line (no reveal on scroll)
  const [moved, setMoved] = useState(false)
  const radios = useRef<(HTMLButtonElement | null)[]>([])
  const stage = useRef<HTMLDivElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const timer = useRef<SVGCircleElement>(null)
  const clock = useRef<Animation | null>(null)
  const review = all[index]
  const n = all.length

  // moving on by itself: on, unless the visitor asked for less motion,
  // until they press the button
  const reduced = useSyncExternalStore(watchReducedMotion, () => window.matchMedia(REDUCED).matches, () => false)
  const [choice, setChoice] = useState<boolean | null>(null)
  const playing = choice ?? !reduced
  const [hovered, setHovered] = useState(false) // a mouse over the reviews
  const [focused, setFocused] = useState(false) // keyboard focus in the reviews (a tap doesn't count)
  const held = hovered || focused
  const [seen, setSeen] = useState(false) // the section is on screen and the tab is showing
  const running = playing && !held && seen
  const runningNow = useRef(running)

  const pick = useCallback(
    (i: number, how?: { focus?: boolean; reveal?: boolean }) => {
      const next = ((i % n) + n) % n
      setIndex(next)
      setMoved(true)
      if (how?.focus) radios.current[next]?.focus()
      // on phones the review sits under the sign: bring it up if it is out of sight
      const el = stage.current
      if (how?.reveal && el && window.matchMedia("(max-width: 1023.98px)").matches) {
        const top = el.getBoundingClientRect().top
        if (top > window.innerHeight * 0.72) {
          const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
          el.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" })
        }
      }
    },
    [n],
  )

  useEffect(() => {
    runningNow.current = running
    const a = clock.current
    if (a) {
      if (running) a.play()
      else a.pause()
    }
  }, [running])

  // watch the section and the tab
  useEffect(() => {
    const el = root.current
    if (!el) return
    let onScreen = false
    const update = () => setSeen(onScreen && document.visibilityState === "visible")
    const watch = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting
        update()
      },
      { threshold: 0.3 },
    )
    watch.observe(el)
    document.addEventListener("visibilitychange", update)
    return () => {
      watch.disconnect()
      document.removeEventListener("visibilitychange", update)
    }
  }, [])

  // each review's six seconds: the ring fills, then the next review
  useEffect(() => {
    const ring = timer.current
    if (!ring || !playing) return
    const a = ring.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: DWELL, easing: "linear", fill: "forwards" })
    if (!runningNow.current) a.pause()
    a.onfinish = () => pick(index + 1)
    clock.current = a
    return () => {
      a.onfinish = null
      a.cancel()
      if (clock.current === a) clock.current = null
    }
  }, [index, playing, pick])

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (step) pick(index + step, { focus: true })
    else if (e.key === "Home") pick(0, { focus: true })
    else if (e.key === "End") pick(n - 1, { focus: true })
    else return
    e.preventDefault()
  }

  return (
    <div
      ref={root}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
      onFocusCapture={(e) => setFocused((e.target as HTMLElement).matches(":focus-visible"))}
      onBlurCapture={(e) => {
        if (!root.current?.contains(e.relatedTarget as Node | null)) setFocused(false)
      }}
      className="grid grid-cols-1 gap-x-14 gap-y-10 lg:grid-cols-12 xl:gap-x-20"
    >
      {/* the sign, over their photo */}
      <div className="relative isolate min-w-0 overflow-hidden rounded-[1.35rem] bg-sage-mist lg:col-span-6 lg:rounded-[1.6rem]">
        <Image
          src={PHOTO}
          alt="An iced matcha and an iced latte in clear cups with round Sweet June Coffee Co. stickers, on a brick ledge in front of green leaves"
          fill
          sizes="(min-width: 1024px) 46vw, 92vw"
          className="object-cover"
          style={{ objectPosition: "50% 78%" }}
        />
        <div className="relative px-5 py-10 sm:px-12 sm:py-14 lg:px-[clamp(2rem,4.6vw,4.5rem)] lg:py-[clamp(3.5rem,5.2vw,5.25rem)]">
          <div className="sj-glass mx-auto max-w-[26.5rem] rounded-[1.15rem] px-5 pt-8 pb-6 text-center [--glass-blur:18px] [--glass-tint:0.78] sm:px-8 lg:pt-7">
            <WavyFrame inset={10} amplitude={2.3} wavelength={26} radius={10} strokeWidth={1.3} className="text-honey" />

            <h2 id="reviews-title" className="font-display text-[2.05rem] leading-none tracking-[0.12em] text-sage-ink uppercase">
              Reviews
            </h2>

            <div
              role="radiogroup"
              aria-labelledby="reviews-title"
              aria-describedby="reviews-hint"
              onKeyDown={onKeyDown}
              className="mt-5 space-y-5"
            >
              {groups.map((g) => (
                <div key={g.label}>
                  <p aria-hidden className="text-[0.7rem] font-semibold tracking-[0.24em] text-sage-ink uppercase">
                    {g.label}
                  </p>
                  <div className="mt-2 flex flex-col items-center">
                    {g.reviews.map((r) => {
                      const i = all.indexOf(r)
                      const on = i === index
                      return (
                        <button
                          key={r.id}
                          ref={(el) => {
                            radios.current[i] = el
                          }}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          aria-label={`“${r.line}”, ${r.name}, ${r.event}`}
                          tabIndex={on ? 0 : -1}
                          onClick={() => pick(i, { reveal: true })}
                          className={cn(
                            "rounded-md px-3 py-[0.3rem] font-display text-[1.04rem] leading-[1.22] tracking-[0.05em] text-sage-ink uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep lg:text-[1.06rem]",
                          )}
                        >
                          <span className="relative inline-block max-w-[22rem] text-balance">
                            &ldquo;{r.line}&rdquo;
                            {on && <Ring key={`${r.id}-${moved}`} draw={moved} />}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>

            <p id="reviews-hint" className="mt-6 text-[0.66rem] font-semibold tracking-[0.22em] text-ink-2 uppercase">
              Pick a line to read the review
            </p>
            <p className="mt-1 text-[0.66rem] tracking-[0.22em] text-ink-2 uppercase">
              {google.rating.toFixed(1)} on Google · {google.count} reviews
            </p>
            <p className="mt-3 font-display text-[0.84rem] tracking-[0.18em] text-sage-ink uppercase">Sweet June Coffee</p>
          </div>
        </div>
      </div>

      {/* the whole review */}
      <div ref={stage} className="flex min-w-0 scroll-mt-24 flex-col lg:col-span-6 lg:pt-[clamp(1rem,3.2vw,3.25rem)]">
        {/* announced when a visitor moves it, not every six seconds */}
        {/* every review sits in the same cell, so the box keeps the tallest one's
            height and nothing below jumps when they change by themselves; only
            the one on show is visible, read and announced */}
        <div aria-live={running ? "off" : "polite"} className="grid">
          {all.map((r) =>
            r.id === review.id ? (
              <div key={`${r.id}-shown`} className="[grid-area:1/1]">
                <ReviewText review={r} animate={moved} />
              </div>
            ) : (
              <div key={`${r.id}-held`} aria-hidden inert className="invisible [grid-area:1/1]">
                <ReviewText review={r} animate={false} />
              </div>
            ),
          )}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-line pt-5">
          <a
            href={google.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 rounded-[0.3rem] text-[0.95rem] font-semibold text-sage-deep hover:text-sage-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep"
          >
            <span className="underline-offset-4 group-hover:underline">Read all {google.count} reviews on Google</span>
            <svg viewBox="0 0 16 16" aria-hidden className="size-3.5 fill-none stroke-current" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 11 11 5M6 5h5v5" />
            </svg>
            <span className="sr-only">(opens Google in a new tab)</span>
          </a>
          <div className="-mr-2 flex items-center gap-1">
            <span className="mr-1 text-[0.82rem] whitespace-nowrap text-ink-3 tabular-nums">
              {String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => setChoice(!playing)}
              aria-label={playing ? "Stop moving through the reviews" : "Move through the reviews by themselves"}
              className="relative grid size-10 cursor-pointer place-items-center rounded-full text-sage-deep transition-colors hover:bg-sage-deep/[0.07] hover:text-sage-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep"
            >
              {/* the six seconds, filling round the button */}
              <svg aria-hidden viewBox="0 0 40 40" className="absolute inset-0 size-full -rotate-90">
                <circle cx="20" cy="20" r="17.5" fill="none" className="stroke-line" strokeWidth="1.5" />
                <circle
                  ref={timer}
                  cx="20"
                  cy="20"
                  r="17.5"
                  fill="none"
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset={1}
                  strokeLinecap="round"
                  className={cn("stroke-honey", !playing && "opacity-0")}
                  strokeWidth="1.75"
                />
              </svg>
              <svg aria-hidden viewBox="0 0 16 16" className="relative size-3 fill-current">
                {playing ? <path d="M4 3h2.6v10H4zM9.4 3H12v10H9.4z" /> : <path d="M5 3.2v9.6L12.6 8z" />}
              </svg>
            </button>
            <StepButton label="Previous review" onClick={() => pick(index - 1)}>
              <path d="M13 8H3M7 4 3 8l4 4" />
            </StepButton>
            <StepButton label="Next review" onClick={() => pick(index + 1)}>
              <path d="M3 8h10M9 4l4 4-4 4" />
            </StepButton>
          </div>
        </div>
      </div>
    </div>
  )
}

function ReviewText({ review, animate }: { review: Review; animate: boolean }) {
  const length = review.text.join(" ").length
  const size =
    length <= 180
      ? "text-[clamp(1.55rem,2.5vw,2.3rem)] leading-[1.18]"
      : length <= 450
        ? "text-[clamp(1.18rem,1.6vw,1.55rem)] leading-[1.4]"
        : "text-[clamp(1.04rem,1.2vw,1.2rem)] leading-[1.58]"
  const [y, m] = review.date.split("-")
  return (
    <article className={animate ? "sj-review-in" : undefined}>
      <p className="flex flex-wrap items-baseline gap-x-2.5 text-[0.74rem] font-semibold tracking-[0.2em] text-sage-deep uppercase">
        <span>{review.event}</span>
        <span aria-hidden className="text-line">
          ·
        </span>
        <span className="font-medium text-ink-3">
          {MONTHS[Number(m) - 1]} {y}
        </span>
      </p>
      <blockquote className={cn("mt-5 font-display text-pretty text-ink-2", size)}>
        {review.text.map((para, k) => (
          <p key={k} className={k ? "mt-[0.65em]" : undefined}>
            {underline(para, review.line, animate)}
          </p>
        ))}
      </blockquote>
      <footer className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
        <p className="text-[0.98rem] text-ink">
          <span className="font-semibold">{review.name}</span>
          {review.role && <span className="text-ink-3">, {review.role.toLowerCase()}</span>}
        </p>
        <p className="flex items-center gap-2 text-[0.86rem] text-ink-3">
          <Stars />
          Google review
        </p>
      </footer>
    </article>
  )
}

// the words the sign quotes, underlined in honey where they sit in the review
function underline(para: string, line: string, animate: boolean): ReactNode {
  const at = para.toLowerCase().indexOf(line.toLowerCase())
  if (at < 0) return para
  return (
    <>
      {para.slice(0, at)}
      <span className={cn("sj-quoted text-sage-ink", animate && "sj-quoted-in")}>{para.slice(at, at + line.length)}</span>
      {para.slice(at + line.length)}
    </>
  )
}

// A honey ring round the chosen line, like a pen circling a choice on a
// menu: one loose oval that overshoots where it started. Drawn in when the
// visitor picks a line; already there on first paint.
function Ring({ draw }: { draw: boolean }) {
  const ref = useRef<SVGSVGElement>(null)
  const [box, setBox] = useState<{ w: number; h: number } | null>(null)
  useLayoutEffect(() => {
    const el = ref.current?.parentElement
    if (!el) return
    const measure = () => setBox((b) => (b && b.w === el.offsetWidth && b.h === el.offsetHeight ? b : { w: el.offsetWidth, h: el.offsetHeight }))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const px = 15
  const py = 8
  const W = (box?.w ?? 0) + px * 2
  const H = (box?.h ?? 0) + py * 2
  return (
    <svg
      ref={ref}
      aria-hidden
      width={W}
      height={H}
      className="pointer-events-none absolute -rotate-[2.5deg] overflow-visible text-honey"
      style={{ left: -px, top: -py }}
    >
      {box && (
        <path
          d={ringPath(W, H)}
          pathLength={1}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          className={draw ? "sj-ring" : undefined}
        />
      )}
    </svg>
  )
}

function ringPath(W: number, H: number) {
  const cx = W / 2
  const cy = H / 2
  const rx = W / 2 - 2
  const ry = H / 2 - 2
  const start = (198 * Math.PI) / 180 // low on the left
  const sweep = ((360 + 32) * Math.PI) / 180 // once round, and a little past
  const N = 48
  const pts: [number, number][] = []
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const a = start + sweep * t
    const wobble = 1 + 0.03 * Math.sin(2 * a + 0.8) - 0.018 * Math.cos(3 * a)
    const grow = 0.955 + 0.075 * t // spirals out a touch so the two ends don't meet
    pts.push([cx + rx * Math.cos(a) * wobble * grow, cy + ry * Math.sin(a) * wobble * grow])
  }
  const f = (v: number) => v.toFixed(1)
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(pts.length - 1, i + 2)]
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`
  }
  return d
}

function StepButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-10 place-items-center rounded-full text-sage-deep transition-colors hover:bg-sage-deep/[0.07] hover:text-sage-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep"
    >
      <svg viewBox="0 0 16 16" aria-hidden className="size-[1.05rem] fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </button>
  )
}
