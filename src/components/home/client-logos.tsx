import Image from "next/image"
import { clientLogos, logoHeight } from "@/lib/client-logos"

// "Trusted by wonderful companies", the old homepage's client band, as one
// slow line of one-colour logos on a soft panel (the look Saba pointed at on
// Arbour, 2026-12-08). The list runs twice so the loop never shows a seam;
// for visitors who prefer less motion it stands still and wraps instead.
export function ClientLogos() {
  return (
    <section aria-labelledby="clients-title" className="px-5 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-[86rem] overflow-hidden rounded-[1.6rem] border border-line/70 bg-sage-mist py-9 lg:py-11">
        <h2 id="clients-title" className="text-center text-[0.72rem] font-semibold tracking-[0.24em] text-sage-deep uppercase">
          Trusted by wonderful companies
        </h2>
        <div className="sj-marquee-mask mt-6 [--logo-scale:0.7] sm:[--logo-scale:0.85] lg:mt-9 lg:[--logo-scale:1]">
          <ul className="sj-marquee flex w-max items-center">
            {[0, 1].map((copy) =>
              clientLogos.map((l) => {
                const h = logoHeight(l, 3300)
                return (
                  <li
                    key={`${copy}-${l.name}`}
                    aria-hidden={copy === 1 || undefined}
                    data-copy={copy}
                    className="flex h-12 shrink-0 items-center px-5 sm:px-7 lg:h-16 lg:px-11"
                  >
                    <Image
                      src={l.src}
                      alt={copy === 0 ? l.name : ""}
                      width={l.width}
                      height={l.height}
                      unoptimized
                      loading="lazy"
                      draggable={false}
                      className="w-auto opacity-[0.62]"
                      style={{ height: `calc(${h}px * var(--logo-scale))` }}
                    />
                  </li>
                )
              }),
            )}
          </ul>
        </div>
      </div>
    </section>
  )
}
