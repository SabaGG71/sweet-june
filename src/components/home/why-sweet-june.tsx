import Image from "next/image"
import { QuoteButton } from "@/components/site/quote-button"
import { h3 } from "@/components/site/type"
import { whyDetails, whyLine, whyLineText, whyStory } from "@/lib/why"
import { WhyLine } from "./why-line"

// Why Sweet June (Saba, 2026-12-08: "very creative and refined"). One line set
// large with four of their own photos standing in it, each opening whole when
// picked; under it, how it started (as their About page tells it) and the
// details of the bar. No eyebrow, cards, chips or glass: the reviews just
// above already use glass, and the other LE builds' "Why us" sections are
// photo cards, so this one is type and photographs only.
export function WhySweetJune() {
  return (
    <section id="why" aria-labelledby="why-title" className="px-5 pt-16 pb-20 sm:px-8 lg:px-10 lg:pt-24 lg:pb-28">
      <div className="mx-auto max-w-[86rem]">
        <WhyLine line={whyLine} text={whyLineText} />

        <div className="mt-12 grid grid-cols-1 gap-y-12 lg:mt-20 lg:grid-cols-12 lg:gap-x-10">
          <div className="relative lg:col-span-5">
            <h3 className={`${h3} text-espresso`}>How It Started</h3>
            <p className="mt-3.5 max-w-[30rem] text-[1.04rem] leading-[1.7] text-pretty text-ink-2 lg:text-[1.06rem]">{whyStory}</p>
            <div className="mt-8">
              <QuoteButton />
            </div>
            {/* one of the brand's five drawings; each stands once on this page */}
            <Image
              src="/brand/drawings/plant-espresso.webp"
              alt=""
              aria-hidden
              width={604}
              height={1002}
              unoptimized
              className="pointer-events-none absolute right-6 bottom-0 hidden h-[13rem] w-auto select-none lg:block xl:right-12"
            />
          </div>

          <div className="max-w-[44rem] lg:col-span-6 lg:col-start-7">
            <h3 className={`${h3} text-espresso`}>The Details</h3>
            <dl className="mt-4 border-b border-line">
              {whyDetails.map((d) => (
                <div key={d.term} className="grid grid-cols-[6.25rem_1fr] gap-x-5 border-t border-line py-4 sm:grid-cols-[8rem_1fr] sm:gap-x-6 lg:py-[1.1rem]">
                  <dt className="text-[1rem] leading-[1.6] font-semibold text-hazelnut">{d.term}</dt>
                  <dd className="text-[1rem] leading-[1.6] text-pretty text-ink-2">{d.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
