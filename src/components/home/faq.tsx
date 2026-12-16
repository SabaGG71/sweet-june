import Image from "next/image"
import Link from "next/link"
import { QuoteButton } from "@/components/site/quote-button"
import { faqLine, faqs, faqTitle } from "@/lib/faq"
import { site } from "@/lib/site"
import { FaqList } from "./faq-list"

// Frequently asked questions (Saba, 2026-12-09), under Where we serve. Saba
// asked for the left side "in a background" and the whole section "very
// cute": the title, a way to ask directly and the quote button sit on a
// butter card with the honeysuckle, which stays in view on desktop while the
// questions run beside it, each on its own soft milk card. On phones the
// card comes first. Answers and their sources:
// lib/faq.ts. The FAQPage schema carries the same words.
export function Faq() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  }
  const link = "font-semibold text-sage-deep underline decoration-sage-deep/30 underline-offset-4 transition-colors hover:decoration-sage-deep"

  return (
    <section id="faqs" aria-labelledby="faq-title" className="scroll-mt-20 px-5 pt-12 pb-14 sm:px-8 lg:scroll-mt-24 lg:px-10 lg:pt-24 lg:pb-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div className="mx-auto grid max-w-[86rem] gap-6 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-10">
        {/* a butter card for the title and a way to ask, the honeysuckle
            from their logo (as is) tucked in its corner */}
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-honey-soft px-7 pt-8 pb-9 sm:px-9 lg:sticky lg:top-28 lg:self-start lg:px-10 lg:pt-11 lg:pb-12">
          <Image
            src="/brand/sweet-june-honeysuckle.png"
            alt=""
            aria-hidden
            width={500}
            height={500}
            unoptimized
            className="pointer-events-none absolute -right-12 -bottom-[4.75rem] -z-10 w-[12.5rem] rotate-[-24deg] select-none lg:-right-[4.5rem] lg:-bottom-[4.5rem] xl:-right-14 xl:-bottom-12 xl:w-[15rem]"
          />
          <h2
            id="faq-title"
            className="font-display text-[clamp(2.2rem,9vw,2.8rem)] leading-[0.98] tracking-[0.01em] text-balance text-sage-ink uppercase lg:text-[clamp(2.5rem,3.1vw,3rem)]"
          >
            {faqTitle}
          </h2>
          <p className="mt-4 text-[1.04rem] leading-[1.6] text-ink-2">{faqLine}</p>
          <p className="mt-7 max-w-[18rem] text-[0.95rem] leading-[1.7] text-ink-2 lg:mt-10 lg:max-w-[20rem]">
            Something else on your mind?{" "}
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
            .
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
            <QuoteButton />
            <Link href="/faqs" className={link}>
              See every question
            </Link>
          </div>
        </div>

        <FaqList />
      </div>
    </section>
  )
}
