import Image from "next/image"
import Link from "next/link"
import { QuoteButton } from "@/components/site/quote-button"
import { WhatToExpect } from "@/components/site/what-to-expect"
import { site } from "@/lib/site"

// "Still have questions?" and "Book Sweet June Coffee! / What to Expect:",
// both from the old /faqs page, side by side: on the left the people who
// answer (their own photo behind the cart) and the ways to reach them, on
// the right what happens once you ask for a quote.
export function StillQuestions() {
  const link = "font-semibold text-sage-deep underline decoration-sage-deep/30 underline-offset-4 transition-colors hover:decoration-sage-deep"
  return (
    <section aria-labelledby="still-title" className="bg-sage-mist px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
      <div className="mx-auto grid max-w-[80rem] gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
        <div>
          <div className="relative aspect-[5/4] overflow-hidden rounded-[1.4rem] bg-paper-2">
            <Image
              src="/photos/hero/alexis-and-zach-behind-the-sweet-june-coffee-cart.webp"
              alt="Alexis and Zach of Sweet June Coffee smiling behind their espresso cart on a sunny terrace with palm trees"
              fill
              sizes="(min-width: 1024px) 36vw, 92vw"
              className="object-cover"
            />
          </div>
          <h2 id="still-title" className="mt-8 font-display text-[clamp(2rem,8vw,2.5rem)] leading-[0.98] tracking-[0.01em] text-sage-ink uppercase lg:text-[clamp(2.3rem,2.8vw,2.7rem)]">
            Still have questions?
          </h2>
          <p className="mt-4 max-w-[28rem] text-[1.02rem] leading-[1.7] text-ink-2">
            Ask Alexis and Zach.{" "}
            <a href={`tel:${site.phone.tel}`} className={`${link} whitespace-nowrap`}>
              Call {site.phone.display}
            </a>
            {", "}
            <a href={`sms:${site.phone.tel}`} className={link}>
              text us
            </a>
            {" or "}
            <a href={`mailto:${site.email}`} className={link}>
              email us
            </a>
            , or send your questions with your quote request.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
            <QuoteButton />
            <Link href="/bookthecart" className={link}>
              Contact us
            </Link>
          </div>
        </div>

        <WhatToExpect className="lg:pt-2" />
      </div>
    </section>
  )
}
