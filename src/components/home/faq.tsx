import Image from "next/image"
import Link from "next/link"
import { QuoteButton } from "@/components/site/quote-button"
import { h2Small, script } from "@/components/site/type"
import { faqLine, faqs, faqTitle } from "@/lib/faq"
import { site } from "@/lib/site"
import { FaqList } from "./faq-list"

// Frequently asked questions (Saba, 2026-12-09), under Where we serve. Saba
// asked for the left side "in a background" and the whole section "very
// cute": the title, a way to ask directly and the quote button sit on an
// agave card under the brand's lamp, drawn in olive (the guide's own pair,
// 2026-12-16). It stays in view on desktop while the questions run beside it,
// each on its own soft milk card. On phones the
// card comes first. Answers and their sources:
// lib/faq.ts. The FAQPage schema carries the same words.
export function Faq() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  }
  const link = "font-semibold underline decoration-olive/40 underline-offset-4 transition-colors hover:decoration-olive"

  return (
    <section id="faqs" aria-labelledby="faq-title" className="scroll-mt-20 px-5 pt-12 pb-14 sm:px-8 lg:scroll-mt-24 lg:px-10 lg:pt-24 lg:pb-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div className="mx-auto grid max-w-[86rem] gap-6 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-10">
        {/* an agave card for the title and a way to ask, the lamp standing in
            its corner */}
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-agave px-7 pt-8 pb-9 text-olive sm:px-9 lg:sticky lg:top-28 lg:self-start lg:px-10 lg:pt-11 lg:pb-12">
          <Image
            src="/brand/drawings/lamp-olive.webp"
            alt=""
            aria-hidden
            width={424}
            height={656}
            unoptimized
            className="pointer-events-none absolute right-6 bottom-[8.35rem] -z-10 h-[7.25rem] w-auto select-none max-[21.25rem]:hidden sm:right-9 sm:bottom-9 sm:h-[11rem] lg:max-xl:right-7 lg:max-xl:bottom-[9.1rem] lg:max-xl:h-[7.25rem] xl:bottom-11 xl:h-[12.5rem]"
          />
          <p className={`${script} lg:max-xl:text-[1.5rem]`}>{faqLine}</p>
          <h2 id="faq-title" className={`${h2Small} mt-1.5`}>
            {faqTitle}
          </h2>
          <p className="mt-6 max-w-[min(13.25rem,calc(100%-4.6rem))] text-[0.98rem] leading-[1.7] font-medium max-[21.25rem]:max-w-none sm:max-w-[18.5rem] lg:mt-9 lg:max-xl:max-w-[13.25rem]">
            Something else on your mind?{" "}
            <a href={`tel:${site.phone.tel}`} className={`${link} whitespace-nowrap`}>
              Call {site.phone.display}
            </a>
            {", "}
            <a href={`sms:${site.phone.tel}`} className={`${link} whitespace-nowrap`}>
              text us
            </a>
            {" or "}
            <a href={`mailto:${site.email}`} className={`${link} whitespace-nowrap`}>
              email us
            </a>
            .
          </p>
          <div className="mt-6 flex flex-col items-start gap-4">
            <QuoteButton tone="milk" />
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
