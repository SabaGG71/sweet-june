// How it works (Saba, 2026-12-08: "very creative and beautiful, refined, the
// best design"; the numbered lattes were turned down the same day: "no 1-2-3,
// an illustration or something else"). The playbook's three-step booking
// track (house rule 12): big markers on a track, one line each, vertical on
// phones. The markers are three engravings cut for Sweet June
// (scripts/plates): the quote as a sealed envelope, the three syrups a host
// picks, and two lattes. The old "What to expect" copy is folded into the
// three lines so it stays real HTML.
// Sources: old homepage and /menu booking steps, FlashQuotes package (one hour
// to set up, one to pack up, unlimited espresso drinks), /menu (you pick three
// syrups when you book), /faqs (space, power, travel), FlashQuotes add-ons
// (latte art printer). Reply time: the old /quotesubmitted page, "We will get
// back to you within 24 hours or less with a custom quote" (also in Your quote).
export type HowStep = { title: string; text: string; plate: string }

export const howSteps: HowStep[] = [
  {
    title: "Ask for your quote",
    text: "Fill out our quote form and we email you a free custom quote within 24 hours.",
    plate: "/photos/plates/sealed-envelope-with-a-heart-seal-and-lavender.webp",
  },
  {
    title: "Approve and book",
    text: "Approve your quote to book the cart, then pick your three syrups.",
    plate: "/photos/plates/three-bottles-of-house-made-syrup.webp",
  },
  {
    title: "Sip the sweet life",
    text: "We set up an hour early and pour as many espresso drinks as your guests want.",
    plate: "/photos/plates/two-lattes-with-hearts.webp",
  },
]

export const howNotes = [
  { term: "Space and power", text: "A 6 by 8 foot spot and one dedicated 15-amp circuit." },
  { term: "Travel", text: "Based in Laguna Niguel and happy to travel all over SoCal. A fee may apply past 60 miles." },
  { term: "Latte printer", text: "We can print your logo on the foam. Ask for it as an extra." },
]
