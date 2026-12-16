// The menu, from the old /menu page (read 2026-12-08, checked again live
// 2026-12-15): the same drinks in the same groups. Each line is the old
// page's own description, cut to what the drink is, so the menu reads at a
// glance. No prices anywhere, as on the old page.

export type Drink = { name: string; text?: string; seasonal?: boolean }
export type MenuPart = {
  id: string
  name: string
  /** the line under the name: what it means for a booking */
  note: string
  drinks: Drink[]
}

/** the old page's opening line */
export const menuIntro =
  "Our coffee cart catering service is a coffee lover’s dream come true, with an unlimited espresso bar at every booking."

export const menuParts: MenuPart[] = [
  {
    id: "espresso-bar",
    name: "Espresso Bar",
    note: "Unlimited at every booking",
    drinks: [
      { name: "Lattes", text: "Rich, smooth espresso and steamed milk with one of our house-made syrups." },
      { name: "Americanos", text: "Bold espresso shots balanced with hot water for a full-bodied flavor." },
      { name: "Cappuccinos", text: "Bold espresso, velvety steamed milk and a frothy foam top." },
    ],
  },
  {
    id: "other-drinks",
    name: "Other Drinks",
    note: "Also on the standard menu",
    drinks: [
      { name: "Masala Chai", text: "Bold black tea, aromatic spices and creamy milk. Comfort with every sip." },
      { name: "Hot Chocolate", text: "Velvety chocolate sauce and steamed milk, rich and indulgent." },
      { name: "Herbal Teas", text: "A soothing, caffeine-free blend of carefully selected botanicals." },
    ],
  },
  {
    id: "upgrades",
    name: "Upgrades",
    note: "Add them to your menu",
    drinks: [
      { name: "Matcha", text: "High-quality green tea powder and milk. Vibrant, smooth and energizing." },
      { name: "Cold Brew", text: "Naturally sweet coffee, steeped for hours. Bold flavor without the acidity." },
      { name: "Strawberry Matcha", seasonal: true, text: "Earthy matcha with the sweet, fruity essence of fresh strawberries." },
    ],
  },
  {
    id: "syrups",
    name: "House-made Syrups",
    note: "You choose three for your event",
    drinks: [
      { name: "Vanilla" },
      { name: "Honey Cinnamon" },
      { name: "Caramel" },
      { name: "Mocha" },
      { name: "Orange Cardamom" },
      { name: "Lavender" },
    ],
  },
]

/** the last part is a photo of its own: the sign they made for a bride and groom */
export const signature = {
  id: "signature-drinks",
  name: "Signature Drinks",
  note: "An upgrade, made just for your day",
  text: "Create your own signature coffee drink from our wide range of syrups, milks and flavorings. We’ll feature it at your event.",
  seen: "On this sign: a vanilla latte for the bride, a honey lavender latte for the groom.",
}
