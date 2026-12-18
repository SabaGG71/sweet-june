// The menu, from the old /menu page (read 2026-12-08, checked again live
// 2026-12-15): the same drinks in the same groups. Each line is the old
// page's own description, cut to what the drink is, so the menu reads at a
// glance. No prices anywhere, as on the old page.
// Alexis and Zach's changes (2026-12-17): the seasonal strawberry matcha is
// gone (matcha stays an upgrade), and hot chocolate and herbal teas are off
// the menu: they only make those when someone asks.
// The syrups will change with the seasons. Change them here only: the sign,
// the FAQ and Why Sweet June all read this list, and a syrup marked
// seasonal: true shows the word Seasonal beside it on the menu page.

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
    ],
  },
  {
    id: "upgrades",
    name: "Upgrades",
    note: "Add them to your menu",
    drinks: [
      { name: "Matcha", text: "High-quality green tea powder and milk. Vibrant, smooth and energizing." },
      { name: "Cold Brew", text: "Naturally sweet coffee, steeped for hours. Bold flavor without the acidity." },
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

/** the syrups on the menu now, as a sentence names them: "vanilla, caramel
    or lavender" (last = "or"), or "... and lavender" */
export function syrupList(last: "and" | "or") {
  const names = menuParts.find((p) => p.id === "syrups")!.drinks.map((d) => d.name.toLowerCase())
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} ${last} ${names[names.length - 1]}` : names.join("")
}

/** the last part is a photo of its own: the sign they made for a bride and groom */
export const signature = {
  id: "signature-drinks",
  name: "Signature Drinks",
  note: "An upgrade, made just for your day",
  text: "Create your own signature coffee drink from our wide range of syrups, milks and flavorings. We’ll feature it at your event.",
  seen: "On this sign: a vanilla latte for the bride, a honey lavender latte for the groom.",
}
