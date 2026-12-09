// Frequently asked questions (Saba, 2026-12-09). Every answer is Sweet
// June's own, cut down and in plain words:
// - cost: no prices anywhere; their quote form asks guest count, hours and
//   place; the reply time is from the old /quotesubmitted page ("within 24
//   hours or less with a custom quote"), "free custom quote" from the old
//   homepage's booking steps;
// - what comes with the cart: their FlashQuotes packages ("One professional
//   barista & one staff member", "One coffee cart", "Fresh speciality
//   coffee, cups, lids, ice", "Unlimited Drink Service", "Small batch house
//   made syrups", "Whole milk & oat milk"); unlimited means espresso drinks;
// - drinks, syrups and upgrades: the old /menu page ("Upon booking you will
//   select three syrup flavors"; the six house-made syrups; matcha, cold
//   brew and signature drinks under Upgrades);
// - milk, travel, space and power, customizing: the old /faqs page;
// - branding: their FlashQuotes add-ons (branded cart, branded hot and iced
//   cups, latte art printer), never called included;
// - set up and pack down: their FlashQuotes service "1 hour set up | 1 hour
//   break down".
// The line under the title is the old /faqs page's own H2.
export type Faq = { q: string; a: string }

export const faqTitle = "Frequently asked questions"
export const faqLine = "You have questions, we have the answers!"

export const faqs: Faq[] = [
  {
    q: "How much does a coffee cart cost?",
    a: "Every quote is custom. It depends on how many guests you have, how many hours you want us to serve and where your event is. Tell us those in our quote form and we’ll email you a free quote within 24 hours.",
  },
  {
    q: "What comes with the cart?",
    a: "One professional barista and one staff member, our cart and full espresso bar, fresh specialty coffee, cups, lids and ice, and unlimited espresso drinks, hot or iced, with whole or oat milk and our small batch house-made syrups.",
  },
  {
    q: "What drinks are on the menu?",
    a: "Lattes, cappuccinos and americanos, plus masala chai, hot chocolate and decaf herbal teas. Matcha, cold brew and a signature drink of your own are upgrades.",
  },
  {
    q: "Which syrups can we choose?",
    a: "When you book, you pick three of our house-made syrups for your event: vanilla, caramel, mocha, honey cinnamon, orange cardamom or lavender.",
  },
  {
    q: "Do you offer milk alternatives?",
    a: "Yes. We bring whole milk and oat milk to every event.",
  },
  {
    q: "Can you brand the cart or the cups?",
    a: "Yes. We can put your logo on the cart and on our hot and iced cups, add custom menu items, and print your logo on the foam. These are add-ons, so ask for them in your quote.",
  },
  {
    q: "How far do you travel?",
    a: "We’re based in Laguna Niguel and happy to travel all over Southern California, including Riverside, San Diego and LA counties. A travel fee may apply past 60 miles.",
  },
  {
    q: "How much space and power do you need?",
    a: "We fit almost anywhere, but we need at least a 6 by 8 foot space for the cart and our team, and one dedicated 15-amp circuit for the espresso bar.",
  },
  {
    q: "How long do set up and pack down take?",
    a: "We arrive an hour before service to set up, and take an hour to pack down after.",
  },
]
