import type { Metadata } from "next"
import { ClosingCta } from "@/components/home/closing-cta"
import { MenuQuestions } from "@/components/menu-page/menu-questions"
import { MenuSign } from "@/components/menu-page/menu-sign"
import { Footer } from "@/components/site/footer"
import { Header } from "@/components/site/header"
import { menuParts, signature } from "@/lib/menu"
import { site } from "@/lib/site"

// /menu (Saba, 2026-12-15: "take the info from the old menu page", then
// "simpler and interesting"). Kept from the old page: the URL, the title's
// and the H1's words, the meta description, every drink, the syrups and the
// signature drink. The page is one screen, their own menu sign that prints
// each part of the menu, then a small FAQ about the drinks (Saba, 2026-12-16),
// the closing photo wall and the footer.
export const metadata: Metadata = {
  title: "Coffee Cart Catering | Sweet June Menu | Sweet June Coffee",
  description:
    "Elevate your event with Sweet June’s customizable coffee cart. Enjoy our unlimited espresso bar, personalized menu items, all featuring house-made syrups.",
  alternates: { canonical: "/menu" },
}

export default function MenuPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: "Sweet June Coffee menu",
    url: `${site.url}/menu`,
    hasMenuSection: [
      ...menuParts.map((p) => ({
        "@type": "MenuSection",
        name: p.name,
        description: p.note,
        hasMenuItem: p.drinks.map((d) => {
          const text = [d.seasonal && "Seasonal.", d.text].filter(Boolean).join(" ")
          return { "@type": "MenuItem", name: d.name, ...(text && { description: text }) }
        }),
      })),
      { "@type": "MenuSection", name: signature.name, description: `${signature.note}. ${signature.text}` },
    ],
  }
  return (
    <>
      <Header />
      <main id="main" className="scroll-mt-28">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        <MenuSign>
          <MenuQuestions />
        </MenuSign>
        <ClosingCta />
      </main>
      <Footer />
    </>
  )
}
