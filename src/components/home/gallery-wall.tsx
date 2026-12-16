import { h2 } from "@/components/site/type"
import { galleryLine, galleryTitle } from "@/lib/gallery"
import { GalleryGrid } from "./gallery-grid"

// Gallery (Saba, 2026-12-09). Turned down the same day: framed prints on a
// picture rail ("looks very AI generated"), a staggered magazine row, and
// four photos cropped into a grid. Saba asked for a lightbox and "add more
// photos": all their photos, whole, opening into the viewer
// (components/home/gallery-grid.tsx). Which photos and why: lib/gallery.ts.
export function GalleryWall() {
  return (
    <section id="gallery" aria-labelledby="gallery-title" className="scroll-mt-20 px-5 pt-16 pb-20 sm:px-8 lg:scroll-mt-24 lg:px-10 lg:pt-24 lg:pb-28">
      <div className="mx-auto max-w-[86rem]">
        <div className="text-center">
          <h2 id="gallery-title" className={`${h2} mx-auto max-w-[46rem] text-espresso`}>
            {galleryTitle}
          </h2>
          <p className="mt-3 text-[1.04rem] leading-[1.6] text-ink-2">{galleryLine}</p>
        </div>
        <div className="mt-10 lg:mt-14">
          <GalleryGrid />
        </div>
      </div>
    </section>
  )
}
