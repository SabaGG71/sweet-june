import { QuoteButton } from "@/components/site/quote-button"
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
          <div className="lg:col-span-5">
            <h3 className="text-[0.72rem] font-semibold tracking-[0.24em] text-sage-deep uppercase">How it started</h3>
            <p className="mt-4 max-w-[30rem] text-[1.06rem] leading-[1.72] text-pretty text-ink-2 lg:text-[1.1rem]">{whyStory}</p>
            <div className="mt-8">
              <QuoteButton />
            </div>
          </div>

          <div className="max-w-[44rem] lg:col-span-6 lg:col-start-7">
            <h3 className="text-[0.72rem] font-semibold tracking-[0.24em] text-sage-deep uppercase">The details</h3>
            <dl className="mt-4 border-b border-line">
              {whyDetails.map((d) => (
                <div key={d.term} className="grid grid-cols-[6.25rem_1fr] gap-x-5 border-t border-line py-4 sm:grid-cols-[8.5rem_1fr] sm:gap-x-6 lg:py-[1.1rem]">
                  <dt className="pt-[0.3rem] text-[0.7rem] font-semibold tracking-[0.2em] text-sage-deep uppercase">{d.term}</dt>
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
