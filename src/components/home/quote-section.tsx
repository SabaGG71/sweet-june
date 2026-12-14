import Image from "next/image"
import { site } from "@/lib/site"
import { quoteBase, quoteLine } from "@/lib/quote"
import { CartIncludes } from "./cart-includes"
import { FlashQuotes } from "./flash-quotes"
import { QuoteFields } from "./quote-fields"

// Your quote (Saba, 2026-12-09), the section every quote button jumps to
// (#quote), under Our catering services (it went in under the client logos
// first; Saba: "this should have been below"). A plain two-column form block
// was turned down the same day ("a different design from the other
// sections, not an ordinary one"). So the section is two pieces of paper on
// a desk: on the left, the
// quote people get, printed on Sweet June's letterhead (their logo as is),
// with what comes with the cart marked Included, the add-ons, and how to
// reach Alexis and Zach in its footer; lying over its right edge, the live
// FlashQuotes form people fill in, with everything the old site's embed does
// (components/home/flash-quotes.tsx). What you send, and what you get back.
// The sheet's blanks (date, place, guests, hours) are drawn over in honey
// once someone starts on the form. No prices anywhere. On phones the title
// comes first, then the form, then the rest of the sheet. At 1440 by 900 the
// title and the form's whole first step show together. Copy: lib/quote.ts.
export function QuoteSection() {
  const link = "text-sage-deep underline decoration-sage/50 underline-offset-4 transition-colors hover:decoration-sage-deep"
  return (
    <section
      id="quote"
      aria-labelledby="quote-title"
      className="scroll-mt-20 overflow-x-clip bg-paper-2 px-5 pt-12 pb-14 sm:px-8 lg:scroll-mt-24 lg:px-10 lg:py-14"
    >
      <div className="relative isolate mx-auto grid max-w-[38rem] grid-cols-1 lg:max-w-[61rem] lg:grid-cols-[minmax(0,1fr)_21.5rem] lg:grid-rows-[auto_auto]">
        {/* the sheet's paper on desktop, under both of its halves */}
        <div
          aria-hidden
          className="pointer-events-none hidden rounded-[0.9rem] bg-milk shadow-[0_1px_2px_rgba(63,71,45,0.08),0_30px_60px_-36px_rgba(63,71,45,0.38)] ring-1 ring-line/60 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:block"
        />

        {/* the honeysuckle from their logo, lying on the desk with its stem under the sheet */}
        <Image
          src="/brand/sweet-june-honeysuckle.png"
          alt=""
          aria-hidden
          width={500}
          height={500}
          unoptimized
          className="pointer-events-none absolute top-[46%] -left-[7.5rem] -z-10 hidden w-[12rem] rotate-[-68deg] select-none xl:block min-[1400px]:-left-[9.5rem] min-[1400px]:w-[14rem]"
        />

        {/* the top of the sheet: letterhead, title, the blanks */}
        <div className="lg:col-start-1 lg:row-start-1 lg:pt-8 lg:pr-[7.5rem] lg:pl-11">
          <div className="hidden items-center justify-between gap-6 border-b border-line pb-4 lg:flex">
            <Image
              src="/brand/sweet-june-coffee-logo.png"
              alt={site.name}
              width={962}
              height={339}
              unoptimized
              className="h-[2.35rem] w-auto"
            />
            <span className="text-[0.6rem] font-semibold tracking-[0.2em] text-sage-deep uppercase">{quoteBase}</span>
          </div>
          <h2
            id="quote-title"
            className="font-display text-[clamp(2.2rem,9vw,2.8rem)] leading-[0.98] tracking-[0.01em] text-sage-ink uppercase lg:mt-5 lg:text-[clamp(2.3rem,2.8vw,2.7rem)]"
          >
            Your custom quote
          </h2>
          <p className="mt-2.5 max-w-[26rem] text-[1.04rem] leading-[1.6] text-pretty text-ink-2">{quoteLine}</p>
          <div className="mt-6 hidden lg:block">
            <QuoteFields />
          </div>
        </div>

        {/* the form, lying over the sheet's right edge */}
        <div className="relative z-10 mt-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:-ml-[5rem] lg:w-[26.5rem] lg:self-center">
          <div className="rounded-[1.6rem] bg-sage-deep p-2.5 shadow-[0_2px_4px_rgba(63,71,45,0.14),0_40px_70px_-34px_rgba(63,71,45,0.6)] max-[379px]:-mx-2 sm:p-3">
            <p className="px-2 pt-1.5 pb-3 text-[0.62rem] font-semibold tracking-[0.22em] text-honey-soft uppercase sm:pt-2">
              Your details
            </p>
            <div className="overflow-hidden rounded-[1.05rem] bg-white">
              <FlashQuotes formId={site.flashQuotesFormId} title="Sweet June Coffee quote form" />
            </div>
          </div>
        </div>

        {/* the rest of the sheet: what comes with the cart, add-ons, footer */}
        <div className="mt-8 rounded-[0.9rem] bg-milk px-5 pt-2 pb-6 shadow-[0_1px_2px_rgba(63,71,45,0.08),0_24px_48px_-32px_rgba(63,71,45,0.35)] ring-1 ring-line/60 sm:px-7 lg:col-start-1 lg:row-start-2 lg:mt-0 lg:rounded-none lg:bg-transparent lg:pt-7 lg:pr-[7.5rem] lg:pb-8 lg:pl-11 lg:shadow-none lg:ring-0">
          <CartIncludes />

          <div className="mt-2 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-t border-line pt-4 lg:mt-5">
            <div>
              <p className="text-[0.9rem] text-ink-2">Rather talk it through?</p>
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
            <p className="font-display text-[1.05rem] leading-none text-sage-ink">Alexis and Zach</p>
          </div>
        </div>
      </div>
    </section>
  )
}
