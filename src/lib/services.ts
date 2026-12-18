// Our catering services (Saba, 2026-12-09: "Our catering services, I want
// this section designed, that's it"). Turned down the same day: a menu card
// beside one big photo ("you can do a better design") and three photo panels
// where the hovered one opened ("I don't like this style"). Now the names sit
// on cards left of one photo frame and their lines on cards right of it; the
// chosen service shows its photo in the frame. The three names keep the old homepage
// headings that rank ("Mobile Espresso Bar for Private Events", "Coffee
// Catering for Corporate Events", "Specialty Coffee Cart Catering for Brand
// Activations"), the old section heading is the line of script in the
// title's h2, and the lines are cut down from the old cards. Paid add-ons are never called
// included: the branded cart and branded cups are FlashQuotes add-ons. No
// service has its own page yet; link each one when its page exists.
// Since 2026-12-17 Corporate Events comes first and is the one open at the
// start, then Brand Activations (Alexis and Zach: "We want to focus more on
// corporate events!").
// Photos (scripts/images/photos.mjs, services/): manifest nos. 01 and 06, and
// the RYZE cart the client sent on 2026-12-13 (the Vuori photo it replaces
// was also in the hero).
// pos is the object-position in the wide frame below 1024px (3 by 2), posLg in
// the tall frame on desktop (4 by 5).
export type Service = {
  id: string
  /** the small line over the name; with the name it reads as the old heading */
  lead: string
  name: string
  text: string
  photo: string
  alt: string
  pos: string
  posLg: string
}

export const servicesLine = "Handcrafted coffee catering in Southern California"

export const services: Service[] = [
  {
    id: "corporate",
    lead: "Coffee catering for",
    name: "Corporate Events",
    text: "A handcrafted latte ready for your team at annual gatherings, work retreats and employee appreciation days.",
    photo: "/photos/services/alexis-and-zach-behind-the-sweet-june-coffee-cart-in-a-modern-lobby.webp",
    alt: "Alexis and Zach smiling behind the Sweet June coffee cart in a modern lobby with a black steel grid screen",
    pos: "50% 40%",
    posLg: "50% 70%",
  },
  {
    id: "activation",
    lead: "Specialty coffee cart catering for",
    name: "Brand Activations",
    text: "Coffee made to order for your customers and fans, in store or at your event. A branded cart and branded cups are add-ons.",
    photo: "/photos/services/sweet-june-coffee-cart-for-ryze-mushroom-coffee.webp",
    alt: "The Sweet June coffee cart wrapped in an orange RYZE Mushroom Coffee panel, RYZE coffee bags on the counter and a RYZE banner beside it",
    pos: "50% 62%",
    posLg: "50% 50%",
  },
  {
    id: "private",
    lead: "Mobile espresso bar for",
    name: "Private Events",
    text: "Bridal and baby showers, weddings and private parties, with a fully catered coffee bar for your guests.",
    photo: "/photos/services/alexis-and-zach-at-the-sweet-june-espresso-bar-on-a-terrace.webp",
    alt: "Alexis and Zach at the Sweet June espresso bar on a sunny hillside terrace, chatting over an iced drink in a Sweet June cup",
    pos: "50% 50%",
    posLg: "10% 50%",
  },
]
