import Image from "next/image"
import { h2Small } from "@/components/site/type"
import { quoteLine } from "@/lib/quote"
import { site } from "@/lib/site"
import { olivePaint, stripes } from "@/lib/textures"
import { CartIncludes } from "./cart-includes"
import { FlashQuotes } from "./flash-quotes"
import { QuoteFields } from "./quote-fields"

// Your quote (Saba, 2026-12-09), the section every quote button jumps to
// (#quote), under Our catering services (it went in under the client logos
// first; Saba: "this should have been below"). A plain two-column form block
// was turned down the same day ("a different design from the other
// sections, not an ordinary one"). So the section is paper on a desk, and
// since the brand kit (2026-12-16) the desk is laid the way its guide lays
// one: olive paint, a print of the cup with the new logo and the agave oval
// as a sticker. On the left, the quote people get, printed on Sweet June's
// letterhead (the primary logo, centred), with what comes with the cart marked
// Included, the add-ons, and how to reach Alexis and Zach in its footer; lying
// over its right edge, the live FlashQuotes form people fill in, with
// everything the old site's embed does (components/home/flash-quotes.tsx).
// What you send, and what you get back. The sheet's blanks (date, place,
// guests, hours) are drawn over in honey once someone starts on the form. No
// prices anywhere. On phones the title comes first, then the form, then the
// rest of the sheet. At 1440 by 900 the title and the form's whole first step
// show together. Copy: lib/quote.ts.
export function QuoteSection() {
  const link = "text-hazelnut underline decoration-hazelnut/35 underline-offset-4 transition-colors hover:decoration-hazelnut"
  return (
    <section
      id="quote"
      aria-labelledby="quote-title"
      className="scroll-mt-18 overflow-x-clip px-5 pt-12 pb-14 sm:px-8 lg:scroll-mt-22 lg:px-10 lg:py-16"
      style={olivePaint}
    >
      <div className="relative isolate mx-auto grid max-w-[38rem] grid-cols-1 lg:max-w-[61rem] lg:grid-cols-[minmax(0,1fr)_21.5rem] lg:grid-rows-[auto_auto]">
        {/* the sheet's paper on desktop, under both of its halves, striped
            along its foot like their business card */}
        <div
          aria-hidden
          className="pointer-events-none hidden flex-col justify-end overflow-hidden rounded-[0.6rem] bg-milk shadow-[0_2px_4px_rgba(0,0,0,0.2),0_34px_60px_-30px_rgba(0,0,0,0.65)] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:flex"
        >
          <div className="h-6" style={stripes(420)} />
        </div>

        {/* a print of the new cup, its edge under the sheet, and the sticker */}
        <div aria-hidden className="pointer-events-none absolute top-[41%] -left-[8.5rem] -z-10 hidden w-[14rem] -rotate-[5deg] select-none xl:block min-[1400px]:-left-[11rem] min-[1400px]:w-[16rem]">
          <div className="relative aspect-[4/5] overflow-hidden bg-oat shadow-[0_24px_44px_-20px_rgba(0,0,0,0.7)] ring-[1.5px] ring-oat">
            <Image
              src="/photos/brand/sweet-june-coffee-cup-beside-a-monstera.webp"
              alt=""
              fill
              sizes="22rem"
              className="object-cover"
              style={{ objectPosition: "66% 50%" }}
            />
          </div>
        </div>
        <Image
          src="/brand/sweet-june-oval-logo-olive-on-agave.webp"
          alt=""
          aria-hidden
          width={760}
          height={872}
          unoptimized
          className="pointer-events-none absolute -top-3 right-0 w-[4.75rem] rotate-[7deg] select-none lg:-top-5 lg:right-auto lg:-left-7 lg:z-10 lg:w-[6.5rem] lg:-rotate-[8deg] lg:drop-shadow-[0_8px_10px_rgba(40,24,10,0.3)] xl:top-3 xl:-left-[4.4rem] xl:w-[7.25rem]"
        />

        {/* the top of the sheet: letterhead, title, the blanks */}
        <div className="lg:col-start-1 lg:row-start-1 lg:pt-9 lg:pr-[7.5rem] lg:pl-11">
          <Image
            src="/brand/sweet-june-coffee-cart-southern-california-logo-espresso.webp"
            alt={site.name}
            width={1104}
            height={307}
            unoptimized
            className="mx-auto hidden h-[4.1rem] w-auto lg:block"
          />
          <h2 id="quote-title" className={`${h2Small} max-lg:pr-20 text-oat lg:mt-7 lg:text-espresso`}>
            Your Custom Quote
          </h2>
          <p className="mt-2.5 max-w-[26rem] text-[1.02rem] leading-[1.6] text-pretty text-oat/90 lg:text-ink-2">{quoteLine}</p>
          <div className="mt-6 hidden lg:block">
            <QuoteFields />
          </div>
        </div>

        {/* the form, lying over the sheet's right edge */}
        <div className="relative z-10 mt-7 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:-ml-[5rem] lg:w-[26.5rem] lg:self-center">
          <div className="rounded-[1.25rem] bg-agave p-2.5 shadow-[0_2px_4px_rgba(0,0,0,0.2),0_40px_70px_-30px_rgba(0,0,0,0.7)] max-[379px]:-mx-2 sm:p-3">
            <p className="px-2.5 pt-1 pb-2.5 font-display text-[1.4rem] leading-[1.1] text-olive sm:pt-1.5 sm:pb-3">Your Details</p>
            <div className="overflow-hidden rounded-[0.8rem] bg-white">
              <FlashQuotes formId={site.flashQuotesFormId} title="Sweet June Coffee quote form" />
            </div>
          </div>
        </div>

        {/* the rest of the sheet: what comes with the cart, add-ons, footer */}
        <div className="mt-6 rounded-[0.6rem] bg-milk px-5 pt-2 pb-6 sm:px-7 lg:col-start-1 lg:row-start-2 lg:mt-0 lg:rounded-none lg:bg-transparent lg:pt-7 lg:pr-[7.5rem] lg:pb-14 lg:pl-11">
          <CartIncludes />

          <div className="mt-2 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-t border-line pt-4 lg:mt-5">
            <div>
              <p className="text-[0.92rem] text-ink-2">Rather talk it through?</p>
              <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[0.95rem] font-semibold">
                <a href={`tel:${site.phone.tel}`} className={link}>
                  Call {site.phone.display}
                </a>
                <a href={`sms:${site.phone.tel}`} className={link}>
                  Text us
                </a>
                <a href={`mailto:${site.email}`} className={link}>
                  {site.email}
                </a>
              </p>
            </div>
            <p className="font-display text-[1.3rem] leading-none text-espresso">Alexis and Zach</p>
          </div>
        </div>
      </div>
    </section>
  )
}
