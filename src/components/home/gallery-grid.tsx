"use client"

import Image from "next/image"
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { galleryFirst, galleryPhotos, type GalleryPhoto } from "@/lib/gallery"
import { cn } from "@/lib/utils"

// The gallery's photos and their viewer (Saba, 2026-12-09: "when you click
// it should open like a lightbox", "add more photos"). Every tile is the
// same size ("all one size, that is better"), four across on desktop,
// the first eight (six on phones) showing until "Show all photos". The tile
// crops a little; the viewer shows the whole photo. Each is a button: opening
// one grows it out of its spot into the middle of the screen over the
// blurred page; closing shrinks it back. Arrows, the arrow keys, a swipe or
// the small photos along the bottom move between them; Esc, the close button
// or a click on the backdrop close it. With less motion it simply fades.
const photos = galleryPhotos

type Box = { left: number; top: number; width: number; height: number }

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)"

function ratio(p: GalleryPhoto) {
  return p.w / p.h
}

// the largest box of the photo's shape that fits the stage
function stageBox(p: GalleryPhoto): Box {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const wide = vw >= 768
  const sideRoom = wide ? 120 : 16
  const top = wide ? 76 : 64
  const bottom = wide ? 140 : 80 // the caption, and on wide screens the small photos
  const maxW = vw - sideRoom * 2
  const maxH = vh - top - bottom
  const r = ratio(p)
  let width = maxW
  let height = width / r
  if (height > maxH) {
    height = maxH
    width = height * r
  }
  return { left: (vw - width) / 2, top: top + (maxH - height) / 2, width, height }
}

function boxOf(el: Element | null | undefined): Box | null {
  if (!el) return null
  const r = el.getBoundingClientRect()
  return { left: r.left, top: r.top, width: r.width, height: r.height }
}

const px = (b: Box) => ({ left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px` })

// a tile is 4 by 5: a wider photo is drawn wider than its tile, so ask for that width
function tileSizes(p: GalleryPhoto) {
  const k = Math.max(1, p.w / p.h / 0.8)
  return `(min-width: 1024px) ${Math.ceil(25 * k)}vw, (min-width: 640px) ${Math.ceil(33 * k)}vw, ${Math.ceil(50 * k)}vw`
}

// the page behind the open viewer stays put
function lockPage(on: boolean) {
  document.documentElement.style.overflow = on ? "hidden" : ""
}

export function GalleryGrid() {
  const [index, setIndex] = useState<number | null>(null)
  const [all, setAll] = useState(false)
  const list = useRef<HTMLUListElement>(null)
  const listId = useId()
  const [fade, setFade] = useState(false) // the photo changed inside the open viewer: fade the new one in
  const tiles = useRef<(HTMLButtonElement | null)[]>([])
  const dialog = useRef<HTMLDialogElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const caption = useRef<HTMLParagraphElement>(null)
  const shade = useRef<HTMLDivElement>(null)
  const box = useRef<Box | null>(null) // where the open photo sits now
  const closing = useRef(false)
  const opened = useRef<number | null>(null) // the index the open animation starts from
  const opener = useRef(0) // the tile that opened the viewer
  const swipe = useRef<number | null>(null)

  const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

  // put the open photo (and its caption under it) in a box
  const placeAt = useCallback((b: Box) => {
    box.current = b
    if (frame.current) Object.assign(frame.current.style, px(b))
    if (caption.current) caption.current.style.top = `${b.top + b.height + 14}px`
  }, [])

  const open = (i: number) => {
    closing.current = false
    opened.current = i
    opener.current = i
    setFade(false)
    setIndex(i)
    dialog.current?.showModal()
    lockPage(true)
  }

  const show = useCallback((i: number) => {
    setFade(true)
    setIndex(i)
  }, [])

  const close = useCallback(() => {
    if (index === null || closing.current) return
    closing.current = true
    const end = () => {
      dialog.current?.close()
      lockPage(false)
      // the tile is hidden while its photo is open: show it, then focus it
      flushSync(() => setIndex(null))
      // back to the photo's own tile, or the one that opened it if that tile is folded away
      const t = tiles.current[index]
      ;(t?.offsetParent ? t : tiles.current[opener.current])?.focus({ preventScroll: true })
      box.current = null
      closing.current = false
    }
    const tile = boxOf(tiles.current[index])
    const f = frame.current
    const from = box.current
    // a tile folded away under "Show all" has no size: fade out instead
    if (!f || !from || !tile || !tile.width || still()) {
      shade.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" })
      if (f) f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" }).finished.then(end)
      else end()
      return
    }
    const radius = getComputedStyle(tiles.current[index]!).borderRadius
    caption.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" })
    shade.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: EASE, fill: "forwards" })
    f.animate([{ ...px(from), borderRadius: "1rem" }, { ...px(tile), borderRadius: radius }], {
      duration: 460,
      easing: EASE,
      fill: "forwards",
    }).finished.then(end)
  }, [index])

  const go = useCallback(
    (step: number) => {
      if (index !== null) show((index + step + photos.length) % photos.length)
    },
    [index, show],
  )

  // grow out of the tile on open; move to the new photo's shape on change
  useLayoutEffect(() => {
    if (index === null) return
    const target = stageBox(photos[index])
    const f = frame.current
    const first = opened.current === index
    const from = first ? boxOf(tiles.current[index]) : box.current
    opened.current = null
    placeAt(target)
    if (!f) return
    if (still()) {
      if (first) shade.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: "forwards" })
      return
    }
    if (first && from) {
      const radius = getComputedStyle(tiles.current[index]!).borderRadius
      shade.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 480, easing: EASE, fill: "forwards" })
      caption.current?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: 620 })
      f.animate([{ ...px(from), borderRadius: radius }, { ...px(target), borderRadius: "1rem" }], { duration: 620, easing: EASE })
    } else if (from) {
      f.animate([px(from), px(target)], { duration: 420, easing: EASE })
    }
  }, [index, placeAt])

  // keys and resizing while open
  useEffect(() => {
    if (index === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1)
      else if (e.key === "ArrowLeft") go(-1)
    }
    const onResize = () => placeAt(stageBox(photos[index]))
    window.addEventListener("keydown", onKey)
    window.addEventListener("resize", onResize)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("resize", onResize)
    }
  }, [index, go, placeAt])

  // never leave the page locked if this unmounts while open
  useEffect(() => () => lockPage(false), [])

  const current = index === null ? null : photos[index]

  return (
    <>
      <ul ref={list} id={listId} className="scroll-mt-28 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 lg:gap-3.5">
        {photos.map((p, i) => (
          <li
            key={p.id}
            className={cn(
              "relative aspect-[4/5]",
              !all && i >= galleryFirst.phone && "hidden",
              !all && i >= galleryFirst.phone && i < galleryFirst.wide && "lg:block",
            )}
          >
            <button
              ref={(el) => {
                tiles.current[i] = el
              }}
              type="button"
              onClick={() => open(i)}
              aria-label={`Open photo: ${p.caption}`}
              className={cn(
                "group/tile absolute inset-0 cursor-zoom-in overflow-hidden rounded-[1rem] bg-paper-2 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-sage-deep",
                index === i && "invisible",
              )}
            >
              <Image
                src={p.src}
                alt={p.alt}
                fill
                sizes={tileSizes(p)}
                style={p.pos ? { objectPosition: p.pos } : undefined}
                className="object-cover transition-[scale] duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none [@media(hover:hover)]:group-hover/tile:scale-[1.04]"
              />
              {/* the caption on a glass slip, on hover and on keyboard focus */}
              <span className="sj-glass pointer-events-none absolute bottom-3 left-3 rounded-full [--glass-tint:0.85] px-3.5 py-1.5 text-left text-[0.8rem] leading-tight font-medium text-sage-ink opacity-0 transition-[opacity,translate] duration-500 group-focus-visible/tile:translate-y-0 group-focus-visible/tile:opacity-100 [@media(hover:hover)]:translate-y-1 [@media(hover:hover)]:group-hover/tile:translate-y-0 [@media(hover:hover)]:group-hover/tile:opacity-100">
                {p.caption}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {/* stays after opening, so the grid can fold back (Saba liked the button) */}
      <div className="mt-8 flex justify-center lg:mt-10">
        <button
          type="button"
          aria-expanded={all}
          aria-controls={listId}
          onClick={() => {
            if (all) list.current?.scrollIntoView({ block: "start", behavior: still() ? "auto" : "smooth" })
            setAll(!all)
          }}
          className="inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-[0.8rem] bg-milk px-5.5 text-[0.98rem] font-medium text-sage-ink ring-1 ring-line transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep"
        >
          {all ? "Show fewer photos" : `Show all ${photos.length} photos`}
          <svg aria-hidden viewBox="0 0 16 16" className="size-3.5">
            <path
              d={all ? "M3.5 10 8 5.5l4.5 4.5" : "M3.5 6 8 10.5 12.5 6"}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <dialog
        ref={dialog}
        aria-label="Photos"
        onCancel={(e) => {
          e.preventDefault()
          close()
        }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden border-0 bg-transparent p-0 backdrop:bg-transparent"
      >
        {current && (
          <>
            <div ref={shade} onClick={close} className="absolute inset-0 bg-paper/80 backdrop-blur-xl" />

            <p className="absolute top-6 left-5 text-[0.7rem] font-semibold tracking-[0.2em] text-sage-deep uppercase tabular-nums md:left-8">
              {index! + 1} / {photos.length}
            </p>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="absolute top-4 right-4 grid size-11 cursor-pointer place-items-center rounded-full bg-milk text-sage-ink shadow-[0_8px_20px_-10px_rgba(44,48,38,0.45)] ring-1 ring-line/70 transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep md:right-6"
            >
              <svg aria-hidden viewBox="0 0 16 16" className="size-4">
                <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>

            <div
              ref={frame}
              onPointerDown={(e) => (swipe.current = e.clientX)}
              onPointerUp={(e) => {
                if (swipe.current === null) return
                const dx = e.clientX - swipe.current
                swipe.current = null
                if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
              }}
              className="absolute touch-pan-y overflow-hidden rounded-[1rem] bg-paper-2 shadow-[0_40px_90px_-40px_rgba(44,48,38,0.55)]"
            >
              <Image
                key={current.id}
                src={current.src}
                alt={current.alt}
                fill
                sizes={`(min-width: 768px) calc((100vh - 216px) * ${(current.w / current.h).toFixed(3)}), 94vw`}
                className={cn("object-cover select-none", fade && "animate-[sj-fade-in_420ms_ease-out] motion-reduce:animate-none")}
                draggable={false}
              />
            </div>

            <p ref={caption} className="absolute inset-x-16 text-center text-[0.95rem] text-ink-2 md:inset-x-5">
              {current.caption}
            </p>
            <p className="sr-only" aria-live="polite">
              Photo {index! + 1} of {photos.length}: {current.caption}
            </p>

            {(
              [
                [-1, "Previous photo", "left-3 md:left-8", "M10 3.5 5.5 8l4.5 4.5"],
                [1, "Next photo", "right-3 md:right-8", "M6 3.5 10.5 8 6 12.5"],
              ] as const
            ).map(([step, label, side, d]) => (
              <button
                key={label}
                type="button"
                onClick={() => go(step)}
                aria-label={label}
                className={cn(
                  "absolute bottom-5 grid size-11 cursor-pointer place-items-center rounded-full bg-milk text-sage-ink shadow-[0_8px_20px_-10px_rgba(44,48,38,0.45)] ring-1 ring-line/70 transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep md:top-1/2 md:bottom-auto md:size-12 md:-translate-y-1/2",
                  side,
                )}
              >
                <svg aria-hidden viewBox="0 0 16 16" className="size-4">
                  <path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            ))}

            <div className="absolute inset-x-0 bottom-7 hidden justify-center gap-2 md:flex">
              {photos.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => i !== index && show(i)}
                  aria-label={`Show photo: ${p.caption}`}
                  aria-current={i === index}
                  className={cn(
                    "relative size-11 cursor-pointer overflow-hidden rounded-[0.5rem] transition-[opacity,box-shadow] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep xl:size-13",
                    i === index ? "opacity-100 ring-2 ring-sage-deep ring-offset-2 ring-offset-paper" : "opacity-55 hover:opacity-90",
                  )}
                >
                  <Image src={p.src} alt="" fill sizes="56px" className="object-cover" />
                </button>
              ))}
            </div>
          </>
        )}
      </dialog>
    </>
  )
}
