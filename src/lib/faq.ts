// Frequently asked questions: every answer is Sweet June's own, cut down and
// in plain words. The homepage FAQ (Saba, 2026-12-09) shows nine of them;
// the FAQ page (/faqs, 2026-12-14) shows them all, by topic, the contact
// page (/bookthecart) the ones people ask before they book, and the menu
// page (/menu, 2026-12-16) six about the drinks. Sources:
// - cost: no prices anywhere; their quote form asks guest count, hours and
//   place; the reply time is from the old /quotesubmitted page ("within 24
//   hours or less with a custom quote"), "free custom quote" from the old
//   homepage's booking steps;
// - what comes with the cart and setup: their FlashQuotes packages ("One
//   professional barista & one staff member", "One coffee cart", "Fresh
//   speciality coffee, cups, lids, ice", "Unlimited Drink Service", "Small
//   batch house made syrups", "Whole milk & oat milk", "1 hour set up | 1
//   hour break down"); unlimited means espresso drinks;
// - drinks, syrups, upgrades and the seasonal strawberry matcha: the old
//   /menu page ("an unlimited espresso bar at every booking", "Upon booking
//   you will select three syrup flavors", the six house-made syrups, matcha,
//   cold brew and signature drinks under Upgrades);
// - milk, travel, space and power, customizing: the old /faqs page;
// - branding and add-ons: their FlashQuotes add-ons (branded cart, branded
//   hot and iced cups, latte art printer "perfect for weddings and branding
//   activations", matcha, drip coffee by the gallon), never called included;
// - who they are, the events they serve, the coffee: the old /aboutus and
//   homepage ("We proudly feature Daily Brew Coffee House, a local coffee
//   shop in Riverside", never "they roast");
// - bottled lattes: the old /bottled-latte-crew page.
// The line under the title is the old /faqs page's own H2.
export type Faq = { id: string; q: string; a: string }
export type FaqTopic = { id: string; name: string; faqs: Faq[] }

export const faqTitle = "Frequently asked questions"
export const faqLine = "You have questions, we have the answers!"

export const faqTopics: FaqTopic[] = [
  {
    id: "basics",
    name: "The basics",
    faqs: [
      {
        id: "who",
        q: "Who is Sweet June Coffee?",
        a: "A mobile espresso bar run by Alexis and Zach, based in Laguna Niguel. Zach was a barista, Alexis was his regular, and now they bring the coffee shop experience to your event.",
      },
      {
        id: "events",
        q: "What kinds of events do you serve?",
        a: "Weddings, bridal and baby showers, private parties, corporate events, work retreats, employee appreciation days and brand activations.",
      },
      {
        id: "included",
        q: "What comes with the cart?",
        a: "One professional barista and one staff member, our cart and full espresso bar, fresh specialty coffee, cups, lids and ice, and unlimited espresso drinks, hot or iced, with whole or oat milk and our small batch house-made syrups.",
      },
      {
        id: "coffee",
        q: "Whose coffee do you serve?",
        a: "We proudly feature Daily Brew Coffee House, a local coffee shop in Riverside.",
      },
    ],
  },
  {
    id: "menu",
    name: "On the menu",
    faqs: [
      {
        id: "drinks",
        q: "What drinks are on the menu?",
        a: "Lattes, cappuccinos and americanos, plus masala chai, hot chocolate and decaf herbal teas. Matcha, cold brew and a signature drink of your own are upgrades.",
      },
      {
        id: "unlimited",
        q: "Is the espresso bar unlimited?",
        a: "Yes. Every booking comes with an unlimited espresso bar: espresso, cappuccinos, americanos and lattes, hot or iced.",
      },
      {
        id: "syrups",
        q: "Which syrups can we choose?",
        a: "When you book, you pick three of our house-made syrups for your event: vanilla, caramel, mocha, honey cinnamon, orange cardamom or lavender.",
      },
      {
        id: "milk",
        q: "Do you offer milk alternatives?",
        a: "Yes. We bring whole milk and oat milk to every event.",
      },
      {
        id: "signature",
        q: "Can we have a signature drink?",
        a: "Yes. Create your own from our syrups, milks and flavorings, and we’ll put it on your menu. Signature drinks are an upgrade.",
      },
      {
        id: "seasonal",
        q: "Do you have seasonal drinks?",
        a: "We do. Strawberry matcha is on our seasonal menu.",
      },
    ],
  },
  {
    id: "setup",
    name: "Setup and travel",
    faqs: [
      {
        id: "travel",
        q: "How far do you travel?",
        a: "We’re based in Laguna Niguel and happy to travel all over Southern California, including Riverside, San Diego and LA counties. A travel fee may apply past 60 miles.",
      },
      {
        id: "space",
        q: "How much space and power do you need?",
        a: "We fit almost anywhere, but we need at least a 6 by 8 foot space for the cart and our team, and one dedicated 15-amp circuit for the espresso bar.",
      },
      {
        id: "timing",
        q: "How long do setup and breakdown take?",
        a: "We arrive an hour before service to set up, and take an hour to break down after.",
      },
    ],
  },
  {
    id: "booking",
    name: "Quotes and booking",
    faqs: [
      {
        id: "cost",
        q: "How much does a coffee cart cost?",
        a: "Every quote is custom. It depends on how many guests you have, how many hours you want us to serve and where your event is. Tell us those in our quote form and we’ll email you a free quote within 24 hours.",
      },
      {
        id: "reply",
        q: "How soon will we hear back?",
        a: "Within 24 hours. We email you a free custom quote with everything for your event.",
      },
      {
        id: "book",
        q: "How do we book?",
        a: "Fill out our quote form, then approve the custom quote we email you to book the cart. After that you pick your three syrups, and we take it from there.",
      },
    ],
  },
  {
    id: "extras",
    name: "Make it yours",
    faqs: [
      {
        id: "branding",
        q: "Can you brand the cart or the cups?",
        a: "Yes. We can put your logo on the cart and on our hot and iced cups, add custom menu items, and print your logo on the foam. These are add-ons, so ask for them in your quote.",
      },
      {
        id: "printer",
        q: "Can you print our logo on the lattes?",
        a: "Yes, with our latte art printer, an add-on that’s perfect for weddings and brand activations.",
      },
      {
        id: "addons",
        q: "Can we add matcha or drip coffee?",
        a: "Yes. A matcha latte and drip coffee by the gallon are both add-ons.",
      },
      {
        id: "bottled",
        q: "Do you offer bottled lattes?",
        a: "Yes. The Bottled Latte Crew is our ready-to-sip lattes, handcrafted and bottled fresh with whole or oat milk and delivered locally. Travel fees may apply depending on where you are.",
      },
    ],
  },
]

const byId = new Map(faqTopics.flatMap((t) => t.faqs).map((f) => [f.id, f]))
const pick = (ids: string[]) => ids.map((id) => byId.get(id)!).filter(Boolean)

/** the homepage's nine, in its order */
export const faqs: Faq[] = pick(["cost", "included", "drinks", "syrups", "milk", "branding", "travel", "space", "timing"])

/** what people ask before they book, on the contact page */
export const bookingFaqs: Faq[] = pick(["cost", "reply", "book", "travel", "space", "timing"])

/** the menu page's six: what the menu above them doesn't already say */
export const menuFaqs: Faq[] = pick(["unlimited", "milk", "addons", "printer", "coffee", "bottled"])
