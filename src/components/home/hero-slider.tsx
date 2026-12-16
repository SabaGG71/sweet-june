"use client"

import Image from "next/image"
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { cn } from "@/lib/utils"
import type { HeroSlide } from "@/lib/hero-slides"
import { createBloom, type Bloom } from "./bloom-gl"

const HOLD = 6800 // ms each photo stays, its bloom included

// The hero's photo slideshow, in a plain frame with soft corners (no arch:
// Saba, 2026-12-16). Every photo is a real <img> (the first one is
// server-rendered and preloaded, so it is the LCP); a WebGL canvas on top
// blooms each new photo in (bloom-gl.ts). Without WebGL, or for visitors who prefer less
// motion, the photos simply crossfade and nothing plays by itself. Autoplay
// pauses on hover, on keyboard focus, off screen and with the pause button
// (WCAG 2.2.2). Swipe on touch, arrow keys on the controls, which sit on the
// photo in a small pane of glass.
export function HeroSlider({ slides, className }: { slides: HeroSlide[]; className?: string }) {
  const n = slides.length
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hover, setHover] = useState(false)
  const [keyboard, setKeyboard] = useState(false)
  const [inView, setInView] = useState(true)
  const [pageVisible, setPageVisible] = useState(true)
  const [reduced, setReduced] = useState(false)
  const [gl, setGl] = useState(false)

  const frameRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgs = useRef<(HTMLImageElement | null)[]>([])
  const bloom = useRef<Bloom | null>(null)
  const indexRef = useRef(0)
  const swipe = useRef<{ x: number; y: number } | null>(null)

  // the pause button freezes the progress line where it is; less motion means no autoplay at all
  const autoplay = !reduced
  const running = autoplay && !paused && !hover && !keyboard && inView && pageVisible

  const go = useCallback((i: number) => setIndex(((i % n) + n) % n), [n])
  const next = useCallback(() => setIndex((i) => (i + 1) % n), [n])
  const prev = useCallback(() => setIndex((i) => (i - 1 + n) % n), [n])

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const syncMotion = () => setReduced(mq.matches)
    const syncPage = () => setPageVisible(!document.hidden)
    syncMotion()
    mq.addEventListener("change", syncMotion)
    document.addEventListener("visibilitychange", syncPage)
    return () => {
      mq.removeEventListener("change", syncMotion)
      document.removeEventListener("visibilitychange", syncPage)
    }
  }, [])

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.2 })
    io.observe(frame)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const frame = frameRef.current
    if (reduced || !canvas || !frame) return
    const b = createBloom(
      canvas,
      slides.map((s, i) => ({ img: () => imgs.current[i], focus: s.focus })),
      { onFirstFrame: () => setGl(true), onLost: () => setGl(false) },
    )
    if (!b) return
    bloom.current = b
    if (indexRef.current) b.show(indexRef.current)
    const ro = new ResizeObserver(([e]) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const box = e.contentBoxSize?.[0]
      b.resize((box?.inlineSize ?? frame.clientWidth) * dpr, (box?.blockSize ?? frame.clientHeight) * dpr)
    })
    ro.observe(frame)
    return () => {
      ro.disconnect()
      b.destroy()
      bloom.current = null
      setGl(false)
    }
  }, [reduced, slides])

  useEffect(() => {
    indexRef.current = index
    bloom.current?.show(index)
  }, [index])

  useEffect(() => {
    bloom.current?.setAwake(inView && pageVisible)
  }, [inView, pageVisible, gl])

  const slide = slides[index]

  return (
    <figure
      aria-roledescription="carousel"
      aria-label="Sweet June Coffee at real events"
      className={cn("flex min-w-0 flex-col", className)}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHover(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setKeyboard(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setKeyboard(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") next()
        else if (e.key === "ArrowLeft") prev()
      }}
    >
      <div
        ref={frameRef}
        className="relative aspect-[4/5] w-full touch-pan-y overflow-hidden rounded-[1.35rem] bg-oat select-none lg:aspect-auto lg:h-[clamp(32rem,calc(100svh-12.75rem),50rem)] lg:rounded-[1.6rem]"
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, y: e.clientY }
        }}
        onPointerUp={(e) => {
          const s = swipe.current
          swipe.current = null
          if (!s) return
          const dx = e.clientX - s.x
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.2) (dx < 0 ? next : prev)()
        }}
        onPointerCancel={() => (swipe.current = null)}
      >
        {slides.map((s, i) => (
          <Image
            key={s.src}
            ref={(el) => {
              imgs.current[i] = el
            }}
            src={s.src}
            alt={s.alt}
            fill
            sizes="(min-width: 1024px) 46vw, 92vw"
            draggable={false}
            {...(i === 0 ? { preload: true, fetchPriority: "high" as const } : { loading: "lazy" as const, fetchPriority: "low" as const })}
            aria-hidden={i !== index}
            className={cn(
              "object-cover transition-opacity duration-1000 ease-out",
              i === index ? "opacity-100" : "opacity-0",
            )}
            style={{ objectPosition: `${s.focus[0] * 100}% ${s.focus[1] * 100}%` }}
          />
        ))}
        <canvas
          ref={canvasRef}
          aria-hidden
          className={cn("pointer-events-none absolute inset-0 size-full", gl ? "opacity-100" : "opacity-0")}
        />

        {/* the controls float on the photo in a pane of glass, so the bloom shows through them */}
        <div className="sj-glass absolute right-3 bottom-3 z-10 flex items-center gap-0.5 rounded-full p-1 [--glass-tint:0.46] sm:right-4 sm:bottom-4">
          <Control label="Previous photo" onClick={prev}>
            <path d="M13 8H3M7 4 3 8l4 4" />
          </Control>
          <Control label={paused ? "Play slideshow" : "Pause slideshow"} onClick={() => setPaused((p) => !p)} hidden={reduced}>
            {paused ? <path d="M5 3.5v9l7-4.5z" /> : <path d="M5.5 3.5v9M10.5 3.5v9" />}
          </Control>
          <Control label="Next photo" onClick={next}>
            <path d="M3 8h10M9 4l4 4-4 4" />
          </Control>
        </div>
      </div>

      {/* one segment per photo; the current one fills while it holds */}
      <ol className="mt-3.5 flex gap-1.5" aria-label="Photos">
        {slides.map((s, i) => (
          <li key={s.src} className="flex-1">
            <button
              type="button"
              onClick={() => go(i)}
              aria-label={`Photo ${i + 1} of ${n}: ${s.caption}`}
              aria-current={i === index ? "true" : undefined}
              className="group relative block h-4 w-full rounded-[0.25rem] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-hazelnut"
            >
              <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-hazelnut/20 transition-colors group-hover:bg-hazelnut/35" />
              <span
                key={i === index ? `on-${index}` : "off"}
                onAnimationEnd={i === index && autoplay ? next : undefined}
                className={cn(
                  "absolute inset-x-0 top-1/2 h-[2px] origin-left -translate-y-1/2 rounded-full bg-hazelnut",
                  i === index ? (autoplay ? "sj-progress" : "") : "scale-x-0",
                )}
                style={i === index && autoplay ? { animationDuration: `${HOLD}ms`, animationPlayState: running ? "running" : "paused" } : undefined}
              />
            </button>
          </li>
        ))}
      </ol>

      <figcaption className="mt-2.5 flex items-center gap-4">
        <p aria-live={running ? "off" : "polite"} className="flex min-w-0 items-baseline gap-3 sm:gap-4">
          <span className="shrink-0 whitespace-nowrap tabular-nums">
            <span className="font-display text-[1.45rem] leading-none text-espresso">{String(index + 1).padStart(2, "0")}</span>
            <span className="ml-1.5 text-[0.8rem] text-ink-3">/ {String(n).padStart(2, "0")}</span>
          </span>
          {/* every caption keeps its place here unseen, so the longest one sets the
              height and the page under the photo never moves as they change */}
          <span className="grid min-w-0 text-[0.95rem] leading-snug text-pretty text-ink-2">
            {slides.map((s) => (
              <span key={s.src} aria-hidden className="invisible col-start-1 row-start-1">
                {s.caption}
              </span>
            ))}
            <span key={index} className="sj-caption-in col-start-1 row-start-1">
              {slide.caption}
            </span>
          </span>
        </p>
      </figcaption>
    </figure>
  )
}

function Control({ label, onClick, hidden, children }: { label: string; onClick: () => void; hidden?: boolean; children: ReactNode }) {
  if (hidden) return null
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-9 place-items-center rounded-full text-espresso transition-colors outline-none hover:bg-white/60 focus-visible:bg-white/60 focus-visible:ring-2 focus-visible:ring-hazelnut/50 sm:size-10"
    >
      <svg viewBox="0 0 16 16" aria-hidden className="size-[1.05rem] fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </button>
  )
}
