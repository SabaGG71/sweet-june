import { QuoteButton } from "@/components/site/quote-button"
import { Stars } from "@/components/site/stars"
import { heroSlides } from "@/lib/hero-slides"
import { proof } from "@/lib/proof"
import { HeroSlider } from "./hero-slider"

// Split hero (house rule 10): the words on the paper, Sweet June's own event
// photos on the right as a slideshow that blooms from one photo to the next.
// H1 as Saba set it (2026-12-08); the other areas from the old H1 stay in the
// line below it. The heading is set the way the brand guide sets one
// (2026-12-16): their new tagline as a line of script, the heading in Calgary
// Drawn under it, Work Sans below. The hero never links off the page (house
// rule 1): one button down to the form, the Google rating as plain text, one
// real review.
export function Hero() {
  const google = proof.google
  return (
    <section aria-labelledby="hero-title" className="relative">
      <div className="mx-auto grid max-w-[96rem] grid-cols-1 gap-x-10 gap-y-10 px-5 pt-6 pb-14 sm:px-8 lg:grid-cols-12 lg:px-10 lg:pt-4 lg:pb-16 xl:gap-x-14">
        <div className="flex flex-col lg:col-span-6 lg:pt-[clamp(1.5rem,6.2svh,4.25rem)]">
          <p className="font-script text-[clamp(1.25rem,6.4vw,2rem)] leading-[1.2] text-hazelnut lg:text-[clamp(1.75rem,2.35vw,2.15rem)]">
            Grounded in good things
          </p>
          <h1
            id="hero-title"
            className="mt-2 font-display text-[clamp(2.1rem,10.6vw,4rem)] leading-[0.98] tracking-[-0.008em] text-espresso lg:mt-2.5 lg:text-[clamp(3.6rem,min(5.35vw,9.6svh),5.4rem)]"
          >
            <span className="block">Mobile Coffee </span>
            <span className="block">Cart Catering </span>
            <span className="block">in Orange County</span>
          </h1>

          <p className="mt-6 max-w-[31rem] text-[1.04rem] leading-[1.65] text-pretty text-ink-2 lg:mt-8 lg:text-[1.08rem] xl:max-w-[39rem]">
            A handcrafted espresso bar for corporate events, brand activations, weddings and showers. We bring the
            coffee shop to you across Orange County, LA, San Diego, Riverside and the Inland Empire.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4 lg:mt-10">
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

          {/* one real review, verbatim and live on Google (checked 2026-12-08), from a
              corporate event since Alexis and Zach chose to lead with those
              (2026-12-17); only on screens tall enough for it, always clear of the button */}
          <div className="mt-auto hidden pt-9 lg:[@media(min-height:860px)]:block xl:[@media(min-height:781px)]:block">
            <blockquote className="max-w-[27rem] border-t border-line pt-6">
              <p className="font-display text-[1.6rem] leading-[1.2] text-espresso">
                &ldquo;We hired Sweet June Coffee for a corporate event and it went great!&rdquo;
              </p>
              <footer className="mt-3 text-[0.86rem] text-ink-3">Alexa, Google review</footer>
            </blockquote>
          </div>
        </div>

        <HeroSlider slides={heroSlides} className="lg:col-span-6" />
      </div>
    </section>
  )
}
