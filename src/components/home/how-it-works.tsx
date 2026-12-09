import { QuoteButton } from "@/components/site/quote-button"
import { howNotes, howSteps } from "@/lib/how-it-works"
import { PlateTrack } from "./plate-track"

// How it works (Saba, 2026-12-08: "very creative, beautiful, refined"; no
// numbers). Three engravings cut for Sweet June in their sage ink and honey,
// standing on one line (house rule 12): the quote, the three syrups, the
// lattes. Under the track, the practical answers hosts ask first, then the
// one button.
export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="px-5 pt-16 pb-20 sm:px-8 lg:px-10 lg:pt-24 lg:pb-28">
      <div className="mx-auto max-w-[86rem]">
        <h2
          id="how-title"
          className="font-display text-[clamp(2.2rem,9vw,2.8rem)] leading-[0.98] tracking-[0.01em] text-sage-ink uppercase lg:text-center lg:text-[clamp(2.6rem,3.4vw,3.2rem)]"
        >
          How it works
        </h2>

        <div className="mt-10 lg:mt-16">
          <PlateTrack steps={howSteps} />
        </div>

        <dl className="mt-14 grid grid-cols-1 border-t border-line sm:grid-cols-3 lg:mt-20">
          {howNotes.map((n) => (
            <div key={n.term} className="border-b border-line py-5 sm:border-b-0 sm:py-6 sm:pr-8 sm:not-first:border-l sm:not-first:pl-8">
              <dt className="text-[0.7rem] font-semibold tracking-[0.2em] text-sage-deep uppercase">{n.term}</dt>
              <dd className="mt-2 text-[0.98rem] leading-[1.6] text-pretty text-ink-2">{n.text}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 flex lg:mt-12 lg:justify-center">
          <QuoteButton size="lg" />
        </div>
      </div>
    </section>
  )
}
