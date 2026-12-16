// How it works (Saba, 2026-12-08: "very creative and beautiful, refined";
// the numbered lattes were turned down the same day: "no 1-2-3, an
// illustration or something else"). The playbook's three-step booking track
// (house rule 12): big markers on a track, one line each, vertical on phones.
// The markers are three drawings from Sweet June's brand kit (2026-12-16):
// the mug, the cart, the two cups. The old "What to expect" copy is folded
// into the three lines so it stays real HTML.
// Sources: old homepage and /menu booking steps, FlashQuotes package (one hour
// to set up, one to pack up, unlimited espresso drinks), /menu (you pick three
// syrups when you book), /faqs (space, power, travel), FlashQuotes add-ons
// (latte art printer). Reply time: the old /quotesubmitted page, "We will get
// back to you within 24 hours or less with a custom quote" (also in Your quote).
export type HowStep = {
  title: string
  text: string
  drawing: { src: string; width: number; height: number; /** its height on phones and on desktop */ className: string }
}

export const howSteps: HowStep[] = [
  {
    title: "Ask for Your Quote",
    text: "Fill out our quote form and we email you a free custom quote within 24 hours.",
    drawing: { src: "/brand/drawings/mug-espresso.webp", width: 484, height: 429, className: "h-[4.25rem] lg:h-[6.75rem]" },
  },
  {
    title: "Approve and Book",
    text: "Approve your quote to book the cart, then pick your three syrups.",
    drawing: { src: "/brand/drawings/coffee-cart-espresso.webp", width: 904, height: 1117, className: "h-[7.5rem] lg:h-[14.4rem]" },
  },
  {
    title: "Enjoy Your Event",
    text: "We set up an hour early and pour as many espresso drinks as your guests want.",
    drawing: { src: "/brand/drawings/cheers-espresso.webp", width: 784, height: 557, className: "h-[4.9rem] lg:h-[9.25rem]" },
  },
]

export const howNotes = [
  { term: "Space and power", text: "A 6 by 8 foot spot and one dedicated 15\u00a0amp circuit." },
  { term: "Travel", text: "Based in Laguna Niguel and happy to travel all over SoCal. A fee may apply past 60 miles." },
  { term: "Latte printer", text: "We can print your logo on the foam. Ask for it as an extra." },
]
