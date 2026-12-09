"use client"

import Image from "next/image"
import { Fragment, useEffect, useRef, useState } from "react"
import type { WhyPhoto } from "@/lib/why"

// The Why Sweet June sentence, set large, with four of their own photos
// standing in it like words. A photo opens whole when it is clicked or tapped
// (or picked with the keyboard): it grows out of its place in the line into a
// plain view with a caption, and Esc, the close button or a click outside
// puts it back. Nothing moves until then; with less motion it simply appears.
export function WhyLine({ line, text }: { line: (string | WhyPhoto | "break")[]; text: string }) {
  const [open, setOpen] = useState<WhyPhoto | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const figure = useRef<HTMLElement>(null)
  const tiles = useRef(new Map<string, HTMLButtonElement>())

  useEffect(() => {
    const d = dialog.current
    const fig = figure.current
    if (!open || !d || !fig) return
    if (!d.open) d.showModal()
    const tile = tiles.current.get(open.id)
    if (!tile || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    // grow out of the tile: start where the tile sits, at its width, cut to
    // the tile's shape and fully opaque (so no text shows through), and settle
    const a = tile.getBoundingClientRect()
    const b = fig.getBoundingClientRect()
    const k = a.width / b.width
    const dx = a.left + a.width / 2 - (b.left + b.width / 2)
    const dy = a.top + a.height / 2 - (b.top + b.height / 2)
    const band = Math.max(0, (b.height - a.height / k) / 2)
    const round = (parseFloat(getComputedStyle(tile).borderTopLeftRadius) || 0) / k
    fig.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${k})`, clipPath: `inset(${band}px 0px ${band}px 0px round ${round}px)` },
        { transform: "none", clipPath: "inset(-64px -64px -64px -64px round 0px)" },
      ],
      { duration: 520, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
    )
  }, [open])

  // each photo is glued to the word before it (white-space: nowrap), so a
  // photo never starts a line on its own; the last phrase ("to your day")
  // stays whole with its photo, so a line never ends on "day [photo]."
  const words = line.map((part, i) => {
    if (part === "break") return <br key={i} />
    if (typeof part !== "string") return null
    const next = line[i + 1]
    const lead = i === 0 || part === "." ? "" : " "
    if (!next || typeof next === "string") return <Fragment key={i}>{lead}{part}</Fragment>
    const cut = line[i + 2] === "." ? -1 : part.lastIndexOf(" ")
    return (
      <Fragment key={i}>
        {lead}
        {cut > 0 && part.slice(0, cut + 1)}
        <span className="whitespace-nowrap">
          {part.slice(cut + 1)}{" "}
          <button
            type="button"
            ref={(el) => {
              if (el) tiles.current.set(next.id, el)
              else tiles.current.delete(next.id)
            }}
            onClick={() => setOpen(next)}
            aria-haspopup="dialog"
            aria-label={`See the photo: ${next.caption}`}
            className="sj-tile"
          >
            <Image src={next.tile} alt="" fill sizes="(min-width: 1024px) 132px, 72px" draggable={false} className="object-cover" />
          </button>
        </span>
      </Fragment>
    )
  })

  return (
    <>
      <h2
        id="why-title"
        aria-label={text}
        className="font-display text-[clamp(2.1rem,9.2vw,2.9rem)] leading-[1.18] tracking-[-0.006em] text-balance text-sage-ink lg:text-[clamp(3rem,4.9vw,4.5rem)] lg:leading-[1.12]"
      >
        {words}
      </h2>

      <dialog
        ref={dialog}
        aria-label={open?.caption}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="sj-photo-dialog"
      >
        {open && (
          <figure
            ref={figure}
            className="mx-auto"
            style={{ width: `min(calc(100vw - 2.5rem), 44rem, calc((100svh - clamp(5.5rem, 18svh, 9rem)) * ${open.width / open.height}))` }}
          >
            <Image
              src={open.src}
              alt={open.alt}
              width={open.width}
              height={open.height}
              sizes="(min-width: 768px) 44rem, 92vw"
              className="block h-auto w-full rounded-[1.2rem] bg-paper-2 shadow-[0_30px_60px_-30px_rgb(44_48_38/0.55)]"
            />
            <figcaption className="mt-3 flex items-center justify-between gap-4 text-[0.95rem] text-ink-2">
              {open.caption}
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                className="-mr-3 rounded-full px-3 py-1.5 text-[0.9rem] font-medium text-sage-deep underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-sage-deep focus-visible:outline-hidden"
              >
                Close
              </button>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  )
}
