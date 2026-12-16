import Image from "next/image"
import Link from "next/link"
import { FaqList } from "@/components/home/faq-list"
import { WhatToExpect } from "@/components/site/what-to-expect"
import { bookingFaqs } from "@/lib/faq"

// Under the contact page's form (Saba: "not a one-section page, add FAQ to
// contact or something like that"): what happens after you send the form,
// beside their bride-and-groom signature drinks sign, then the questions
// people ask before they book, with the way to all of them on /faqs.
export function BeforeYouBook() {
  return (
    <>
      <section aria-label="What to expect" className="px-5 pb-16 sm:px-8 lg:px-10 lg:pb-24">
        <div className="mx-auto grid max-w-[80rem] gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-20">
          <WhatToExpect />
          <figure className="relative mx-auto w-full max-w-[24rem] lg:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.6rem] bg-paper-2">
              <Image
                src="/photos/gallery/signature-drinks-sign-for-the-bride-and-groom.webp"
                alt="A round Signature Drinks sign on the Sweet June cart, The Bride and The Groom with a latte each, a cup with latte art beside it"
                fill
                sizes="(min-width: 1024px) 30vw, 24rem"
                className="object-cover"
                style={{ objectPosition: "50% 35%" }}
              />
            </div>
            <figcaption className="mt-3 text-center text-[0.7rem] font-semibold tracking-[0.2em] text-sage-deep uppercase">
              Signature drinks for the bride and groom
            </figcaption>
          </figure>
        </div>
      </section>

      <section aria-labelledby="before-title" className="bg-sage-mist px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
        <div className="mx-auto grid max-w-[80rem] gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2
              id="before-title"
              className="font-display text-[clamp(2rem,8vw,2.5rem)] leading-[0.98] tracking-[0.01em] text-sage-ink uppercase lg:text-[clamp(2.3rem,2.8vw,2.7rem)]"
            >
              Before you book
            </h2>
            <p className="mt-4 max-w-[24rem] text-[1.02rem] leading-[1.65] text-ink-2">The questions hosts ask us most often, answered.</p>
            <Link
              href="/faqs"
              className="mt-5 inline-flex font-semibold text-sage-deep underline decoration-sage-deep/30 underline-offset-4 transition-colors hover:decoration-sage-deep"
            >
              See every question
            </Link>
            <figure className="mt-10 hidden lg:block">
              <div className="relative aspect-[4/5] max-w-[22rem] overflow-hidden rounded-[1.4rem] bg-paper-2">
                <Image
                  src="/photos/gallery/zach-at-a-custom-lexs-coffee-club-cart.webp"
                  alt="Zach at the Sweet June cart, its front branded Lex's Coffee Club, with flowers and a small menu on the counter"
                  fill
                  sizes="22rem"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-3 max-w-[22rem] text-center text-[0.7rem] font-semibold tracking-[0.2em] text-sage-deep uppercase">
                A custom Lex’s Coffee Club cart
              </figcaption>
            </figure>
          </div>
          <FaqList items={bookingFaqs} />
        </div>
      </section>
    </>
  )
}
