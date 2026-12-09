import { QuoteButton } from "@/components/site/quote-button"
import { Stars } from "@/components/site/stars"
import { heroSlides } from "@/lib/hero-slides"
import { proof } from "@/lib/proof"
import { HeroSlider } from "./hero-slider"

// Split hero (house rule 10): the words on the paper, Sweet June's own event
// photos on the right as a slideshow that blooms from one photo to the next.
// H1 as Saba set it (2026-12-08); the other areas from the old H1 stay in the
// line below it. The hero never links off the page (house rule 1): one button
// down to the form, the Google rating as plain text, one real review.
export function Hero() {
  const google = proof.google
  return (
    <section aria-labelledby="hero-title" className="relative">
      <div className="mx-auto grid max-w-[86rem] grid-cols-1 gap-x-10 gap-y-10 px-5 pt-6 pb-14 sm:px-8 lg:grid-cols-12 lg:px-10 lg:pt-4 lg:pb-16 xl:gap-x-14">
        <div className="flex flex-col lg:col-span-6 lg:pt-[clamp(2.5rem,8.75svh,6rem)]">
          <h1
            id="hero-title"
            className="font-display text-[clamp(1.85rem,8.15vw,3.2rem)] leading-[0.96] tracking-[0.006em] text-sage-ink uppercase lg:text-[clamp(3.2rem,4.6vw,4.125rem)]"
          >
            <span className="block">Mobile coffee </span>
            <span className="block">cart catering </span>
            <span className="block">in Orange County</span>
          </h1>

          <p className="mt-6 max-w-[31rem] text-[1.04rem] leading-[1.65] text-ink-2 lg:mt-9 lg:text-[1.1rem]">
            A handcrafted espresso bar for weddings, showers, corporate events and brand activations. We bring the
            coffee shop to you across Orange County, LA, San Diego, Riverside and the Inland Empire.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4 lg:mt-11">
            <QuoteButton size="lg" />
            {google && (
              <p className="flex items-center gap-2.5 text-[0.92rem] whitespace-nowrap text-ink-2">
                <Stars />
                <span>
                  <span className="font-semibold text-ink">{google.rating.toFixed(1)}</span> on Google
                  <span className="mx-1.5 text-ink-3">·</span>
                  {google.count} reviews
                </span>
              </p>
            )}
          </div>

          {/* one real review, verbatim and live on Google (checked 2026-12-08); only
              on screens tall enough to keep it clear of the button */}
          <blockquote className="mt-auto hidden max-w-[27rem] border-t border-line pt-6 lg:[@media(min-height:781px)]:block">
            <p className="font-display text-[1.6rem] leading-[1.2] text-sage-ink">
              &ldquo;They were an absolute hit at my daughter&rsquo;s wedding.&rdquo;
            </p>
            <footer className="mt-3 text-[0.86rem] text-ink-3">Dana, Google review</footer>
          </blockquote>
        </div>

        <HeroSlider slides={heroSlides} className="lg:col-span-6" />
      </div>
    </section>
  )
}
