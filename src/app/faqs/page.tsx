import type { Metadata } from "next"
import { ClosingCta } from "@/components/home/closing-cta"
import { AnswerMenu } from "@/components/faq-page/answer-menu"
import { FaqHero } from "@/components/faq-page/faq-hero"
import { StillQuestions } from "@/components/faq-page/still-questions"
import { Footer } from "@/components/site/footer"
import { Header } from "@/components/site/header"
import { faqTopics } from "@/lib/faq"

// /faqs (Saba, 2026-12-14: "the FAQ page next, a cool, different, creative
// design, not a one-section page"). Kept from the old page: the URL, the
// title's words, the meta description's opening and promise, the
// H1 and the H2s ("You have questions, we have the answers!", "Still have
// questions?", "Book Sweet June Coffee!") and "What to Expect:". The page:
// the top with their menu sign, the FAQ menu, still have questions and what
// to expect, the closing photo wall, the footer.
export const metadata: Metadata = {
  title: "Sweet June Coffee FAQs | Your Questions Answered",
  description:
    "Looking for answers about Sweet June Coffee? Discover everything you need to know about our mobile espresso bar: drinks, syrups, setup, travel and booking.",
  alternates: { canonical: "/faqs" },
}

export default function FaqPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqTopics
      .flatMap((t) => t.faqs)
      .map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  }
  return (
    <>
      <Header />
      <main id="main" className="scroll-mt-28">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        <FaqHero />
        <AnswerMenu />
        <StillQuestions />
        <ClosingCta />
      </main>
      <Footer />
    </>
  )
}
