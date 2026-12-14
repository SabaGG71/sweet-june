"use client"

import Image from "next/image"
import { useState } from "react"
import { QuoteButton } from "@/components/site/quote-button"
import { Stars } from "@/components/site/stars"
import { galleryPhotos, type GalleryPhoto } from "@/lib/gallery"
import { proof } from "@/lib/proof"
import { site } from "@/lib/site"
import { cn } from "@/lib/utils"

// The closing call (Saba, 2026-12-09: "a CTA section, a really great one").
// Two rows of their own event photos drift slowly past each other, edge to
// edge, a living wall of the days they have served, and a frosted card
// floats in the middle with the last word and the one button. The title is
// their own phrase ("happy to travel all over So Cal to caffeinate your next
// event!", old FAQ); the reply time is from their old thank-you page; the
// Google line is the checked rating (lib/proof.ts). The photos are the
// gallery's (lib/gallery.ts), here only as a backdrop, so screen readers
// skip them. They stand still for visitors who ask for less motion, and the
// button in the corner stops and starts them.
// the gallery's first eighteen photos, nine a row, so the band stays light
const wall = galleryPhotos.slice(0, 18)
const top = wall.filter((_, i) => i % 2 === 0)
const bottom = wall.filter((_, i) => i % 2 === 1)

function Row({ photos, reverse, paused }: { photos: GalleryPhoto[]; reverse?: boolean; paused: boolean }) {
  return (
    <div
      className={cn(
        "flex w-max animate-[sj-marquee-third_110s_linear_infinite] motion-reduce:animate-none",
        reverse && "[animation-direction:reverse]",
        paused && "[animation-play-state:paused]",
      )}
    >
      {[0, 1, 2].map((copy) =>
        photos.map((p) => (
          <div
            key={`${copy}-${p.id}`}
            className="relative mr-2.5 h-[10.5rem] shrink-0 overflow-hidden rounded-[0.9rem] bg-paper-2 sm:h-[13rem] lg:mr-3.5 lg:h-[16.5rem] lg:rounded-[1.1rem]"
            style={{ aspectRatio: `${p.w} / ${p.h}` }}
          >
            <Image src={p.src} alt="" fill sizes="(min-width: 1024px) 22rem, (min-width: 640px) 17.5rem, 14rem" className="object-cover" />
          </div>
        )),
      )}
    </div>
  )
}

export function ClosingCta() {
  const [paused, setPaused] = useState(false)
  const google = proof.google
  const link = "font-semibold text-sage-deep underline decoration-sage-deep/30 underline-offset-4 transition-colors hover:decoration-sage-deep"

  return (
    <section aria-labelledby="cta-title" className="relative overflow-hidden pt-6 pb-16 lg:pt-10 lg:pb-28">
      {/* the wall of photos, fading out at both edges */}
      <div
        aria-hidden
        className="flex flex-col gap-2.5 [mask-image:linear-gradient(to_right,transparent,#000_7%,#000_93%,transparent)] lg:gap-3.5"
      >
        <Row photos={top} paused={paused} />
        <Row photos={bottom} paused={paused} reverse />
      </div>

      {/* the card: over the middle of the wall on wide screens, over its
          lower row on phones (where it is taller than the wall) */}
      <div className="relative z-10 -mt-[9.5rem] px-4 sm:-mt-[11rem] lg:pointer-events-none lg:absolute lg:inset-x-0 lg:top-10 lg:bottom-28 lg:mt-0 lg:grid lg:place-items-center">
        <div className="sj-glass pointer-events-auto mx-auto w-full max-w-[36rem] rounded-[1.6rem] px-6 pt-7 pb-7 text-center [--glass-blur:20px] [--glass-tint:0.74] sm:px-10 sm:pt-9 sm:pb-9">
          <Image
            src="/brand/sweet-june-honeysuckle.png"
            alt=""
            aria-hidden
            width={500}
            height={500}
            unoptimized
            className="mx-auto -mt-1 h-12 w-12 select-none sm:h-14 sm:w-14"
          />
          <h2
            id="cta-title"
            className="mt-2 font-display text-[clamp(2rem,8.4vw,2.6rem)] leading-[0.98] tracking-[0.01em] text-balance text-sage-ink uppercase lg:text-[clamp(2.5rem,3.2vw,3rem)]"
          >
            Let’s caffeinate your next event
          </h2>
          <p className="mx-auto mt-4 max-w-[26rem] text-[1.02rem] leading-[1.6] text-pretty text-ink-2">
            Tell us your date and we’ll email you a free quote within 24 hours.
          </p>
          <div className="mt-6 flex justify-center">
            <QuoteButton size="lg" />
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[0.86rem] text-ink-2">
            {google && (
              <span className="inline-flex items-center gap-2">
                <Stars />
                {google.rating.toFixed(1)} on Google · {google.count} reviews
              </span>
            )}
            <span aria-hidden className="hidden text-line sm:inline">
              |
            </span>
            <span>
              or call{" "}
              <a href={`tel:${site.phone.tel}`} className={link}>
                {site.phone.display}
              </a>
            </span>
          </div>
        </div>
      </div>

      {/* stop and start the photos (they move for more than five seconds) */}
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Move the photos again" : "Stop the moving photos"}
        className="sj-glass absolute top-8 right-3 z-20 grid size-10 cursor-pointer place-items-center rounded-full text-sage-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep motion-reduce:hidden lg:top-auto lg:right-8 lg:bottom-[7.6rem]"
      >
        <svg aria-hidden viewBox="0 0 16 16" className="size-3 fill-current">
          {paused ? <path d="M5 3.2v9.6L12.6 8z" /> : <path d="M4 3h2.6v10H4zM9.4 3H12v10H9.4z" />}
        </svg>
      </button>
    </section>
  )
}
