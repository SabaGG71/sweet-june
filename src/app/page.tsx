import type { Metadata } from "next"
import { Header } from "@/components/site/header"
import { Footer } from "@/components/site/footer"
import { Hero } from "@/components/home/hero"
import { ClientLogos } from "@/components/home/client-logos"
import { Reviews } from "@/components/home/reviews"
import { WhySweetJune } from "@/components/home/why-sweet-june"
import { HowItWorks } from "@/components/home/how-it-works"
import { CateringServices } from "@/components/home/catering-services"
import { QuoteSection } from "@/components/home/quote-section"
import { GalleryWall } from "@/components/home/gallery-wall"
import { WhereWeServe } from "@/components/home/where-we-serve"
import { Faq } from "@/components/home/faq"
import { ClosingCta } from "@/components/home/closing-cta"

// Saba, 2026-12-08: header and hero first, design first, then the client
// logos band under the hero, then the reviews, Why Sweet June and How it works;
// 2026-12-09 Our catering services, then Your quote under it (Saba: "this
// should have been below"; it went in under the logos first). Every quote
// button on the page jumps to it. Then the gallery, Where we serve, the FAQ
// and the closing call; then the footer.
// the title and description are the layout's: the old homepage's own
export const metadata: Metadata = { alternates: { canonical: "/" } }

export default function Home() {
  return (
    <>
      <Header />
      <main id="main" className="scroll-mt-28">
        <Hero />
        <ClientLogos />
        <Reviews />
        <WhySweetJune />
        <HowItWorks />
        <CateringServices />
        <QuoteSection />
        <GalleryWall />
        <WhereWeServe />
        <Faq />
        <ClosingCta />
      </main>
      <Footer />
    </>
  )
}
