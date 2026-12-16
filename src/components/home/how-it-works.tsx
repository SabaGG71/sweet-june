import { QuoteButton } from "@/components/site/quote-button"
import { howNotes, howSteps } from "@/lib/how-it-works"
import { h2 } from "@/components/site/type"
import { StepTrack } from "./step-track"

// How it works (Saba, 2026-12-08: "very creative, beautiful, refined"; no
// numbers). Three drawings from Sweet June's brand kit in front of its painted
// stripes, the way the guide shows them (house rule 12, the track): the mug,
// the cart, the two cups. Under them the three steps, then the practical
// answers hosts ask first and the one button.
export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="px-5 pt-16 pb-20 sm:px-8 lg:px-10 lg:pt-20 lg:pb-20">
      <div className="mx-auto max-w-[86rem]">
        <h2 id="how-title" className={`${h2} text-espresso lg:text-center`}>
          How It Works
        </h2>

        <div className="mt-7 lg:mt-9">
          <StepTrack steps={howSteps} />
        </div>

        <dl className="mt-10 grid grid-cols-1 border-t border-line sm:grid-cols-3 lg:mt-9">
          {howNotes.map((n) => (
            <div key={n.term} className="border-b border-line py-5 sm:border-b-0 sm:py-6 sm:pr-8 sm:not-first:border-l sm:not-first:pl-8">
              <dt className="text-[1rem] font-semibold text-hazelnut">{n.term}</dt>
              <dd className="mt-1 text-[0.98rem] leading-[1.6] text-pretty text-ink-2">{n.text}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-9 flex lg:mt-7 lg:justify-center">
          <QuoteButton size="lg" />
        </div>
      </div>
    </section>
  )
}
