import type { Metadata } from "next"
import { BeforeYouBook } from "@/components/contact/before-you-book"
import { ContactHero } from "@/components/contact/contact-hero"
import { WhereWeServe } from "@/components/home/where-we-serve"
import { Footer } from "@/components/site/footer"
import { Header } from "@/components/site/header"

// /bookthecart, the contact page (Saba, 2026-12-14: "make the contact page
// too, not a one-section page, with a great design; you already have FQ").
// Kept from the old page: the URL, the title's words, the meta description,
// the H1 (its "!" moved to the line under it) and "Book Sweet June Coffee! /
// What to Expect:". Every quote button here, the header's included, goes to
// the form on this page (#quote), not to the homepage's.
export const metadata: Metadata = {
  title: "Contact | Book Our Cart Now | SoCal | Sweet June Coffee",
  description:
    "Plan your next event with us! Fill out our custom coffee cart booking form for a free quote and enjoy delicious coffee brewed for your next special occasion.",
  alternates: { canonical: "/bookthecart" },
}

export default function ContactPage() {
  return (
    <>
      <Header quoteHref="#quote" />
      <main id="main" className="scroll-mt-28">
        <ContactHero />
        <BeforeYouBook />
        <WhereWeServe />
      </main>
      <Footer />
    </>
  )
}
