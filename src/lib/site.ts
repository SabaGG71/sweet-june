// Facts about Sweet June Coffee. Every line here comes from their old site
// (sweetjunecoffee.com, read 2026-12-08), their Google profile or their brand
// guide (2026-12-16, which drops the old "Co." and "Sip the sweet life"). Never
// add a number, a review or a logo that isn't theirs.

export const site = {
  name: "Sweet June Coffee",
  url: "https://www.sweetjunecoffee.com",
  founded: 2024,
  owners: "Alexis & Zach",
  tagline: "Grounded in good things",
  phone: { display: "(949) 371-6795", tel: "+19493716795" },
  email: "sweetjunecoffee@gmail.com",
  socials: {
    instagram: "https://www.instagram.com/sweetjunecoffee/",
    facebook: "https://www.facebook.com/profile.php?id=61573161225081",
  },
  // The quote form the old site embeds on /bookthecart and the homepage.
  flashQuotesFormId: "cmd4zm6gu00htjj07xvmi37hp",
  // Their espresso comes from a local roaster (old homepage, "We proudly feature").
  coffeePartner: { name: "Daily Brew Coffee House", town: "Riverside, CA" },
} as const

// One wording for every quote button (house rule 13). Each one scrolls to the form.
export const QUOTE_LABEL = "Get my Instant Quote"
export const QUOTE_LABEL_SHORT = "Get my Quote"
export const QUOTE_HREF = "/#quote"

export type NavLink = { label: string; href: string }

// The old nav, kept page for page: Who We Are, Menu, FAQs, The Bottled Latte
// Crew and the Service Locations folder (four county pages). Socials moved to
// the footer (house rule 3).
export const nav: NavLink[] = [
  { label: "Who We Are", href: "/aboutus" },
  { label: "Menu", href: "/menu" },
  { label: "Bottled Latte Crew", href: "/bottled-latte-crew" },
  { label: "Where We Serve", href: "/#where-we-serve" },
  { label: "FAQs", href: "/faqs" },
  { label: "Contact", href: "/bookthecart" },
]

export const countyPages: NavLink[] = [
  { label: "Orange County", href: "/orange-county-coffee-catering" },
  { label: "San Diego County", href: "/san-diego-county-coffee-catering" },
  { label: "Inland Empire", href: "/inland-empire-coffee-catering" },
  { label: "San Bernardino County", href: "/san-bernardino-county-coffee-catering" },
]

// Every URL the old site has (its sitemap, 2026-12-08). Each one must keep
// working at launch: rebuilt at the same path, or a 301 with Kent's yes.
export const legacyPaths = [
  "/",
  "/home-page",
  "/aboutus",
  "/menu",
  "/faqs",
  "/quotesubmitted",
  "/bookthecart",
  "/bottled-latte-crew",
  "/orange-county-coffee-catering",
  "/san-diego-county-coffee-catering",
  "/inland-empire-coffee-catering",
  "/san-bernardino-county-coffee-catering",
  "/anaheim-coffee-catering",
  "/costa-mesa-coffee-catering",
  "/huntington-beach-coffee-catering",
  "/irvine-coffee-catering",
  "/san-juan-capistrano-coffee-catering",
  "/san-diego-coffee-catering",
  "/carlsbad-coffee-catering",
  "/del-mar-coffee-catering",
  "/escondido-coffee-catering",
  "/vista-coffee-catering",
  "/riverside-coffee-catering",
  "/temecula-coffee-catering",
  "/murrieta-coffee-catering",
  "/moreno-valley-coffee-catering",
  "/palm-springs-coffee-catering",
  "/san-bernardino-coffee-catering",
  "/redlands-coffee-catering",
  "/ontario-coffee-catering",
  "/rancho-cucamonga-coffee-catering",
  "/yucaipa-coffee-catering",
] as const
