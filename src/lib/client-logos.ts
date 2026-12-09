// The companies on the old homepage's "Trusted by wonderful Companies" band,
// in the old order. Files come from scripts/images/logos.mjs (one colour,
// trimmed). scale evens out marks that read too light or too heavy at the
// shared size.
export type ClientLogo = { name: string; src: string; width: number; height: number; scale?: number }

export const clientLogos: ClientLogo[] = [
  { name: "RYZE Mushroom Coffee", src: "/logos/clients/ryze.png", width: 322, height: 72, scale: 1.22 },
  { name: "Reddit", src: "/logos/clients/reddit.png", width: 464, height: 160 },
  { name: "Disney", src: "/logos/clients/disney.png", width: 381, height: 160, scale: 1.05 },
  { name: "General Motors", src: "/logos/clients/general-motors.png", width: 599, height: 160, scale: 1.12 },
  { name: "Sweet James", src: "/logos/clients/sweet-james.png", width: 396, height: 122, scale: 1.04 },
  { name: "Snapdragon", src: "/logos/clients/snapdragon.png", width: 850, height: 160 },
  { name: "SDG&E", src: "/logos/clients/sdge.png", width: 592, height: 160, scale: 0.95 },
  { name: "Madewell", src: "/logos/clients/madewell.png", width: 677, height: 160 },
  { name: "Vuori", src: "/logos/clients/vuori.png", width: 314, height: 73, scale: 0.82 },
  { name: "Aston Martin", src: "/logos/clients/aston-martin.png", width: 405, height: 160, scale: 1.12 },
  { name: "Health Net", src: "/logos/clients/health-net.png", width: 572, height: 122 },
]

// same visual weight for wide and tall marks: height from a shared area
export function logoHeight(l: ClientLogo, area: number) {
  const h = Math.sqrt(area / (l.width / l.height)) * (l.scale ?? 1)
  return Math.round(Math.min(Math.max(h, 18), 58))
}
