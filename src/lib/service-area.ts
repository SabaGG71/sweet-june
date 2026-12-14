// Where we serve (Saba, 2026-12-09: "a Where we serve section under the
// gallery, with a Leaflet map, in the brand's style, very cute, refined").
// County first, as the old site groups its pages: each county heads its own
// cities, every one a link to the old site's page for it (kept URLs, see
// site.ts legacyPaths), so the links stay one hop from the homepage.
// Sources: content/cities.json (old location pages: the four hubs and their
// 20 cities; the old "Inland Empire" hub holds the Riverside County cities),
// /faqs ("We are based in Laguna Niguel, CA. We are happy to travel all over
// So Cal ... There may be a fee for locations over 60 miles."). Coordinates
// are each city's centre. Tinted county areas were turned down ("I didn't
// like the division"); the names are written on the map instead.
export type City = { name: string; href: string; lat: number; lng: number }
export type County = {
  id: string
  name: string
  href: string
  /** where its name is written on the map (near its cities, not its middle) */
  label: [number, number]
  /** the link to its own page, when "All of" + name reads wrong */
  all?: string
  cities: City[]
}

/** LA County: named in their FAQ and old H1, drawn and named, no pages yet */
export const losAngeles = { name: "Los Angeles County", label: [34.12, -118.22] as [number, number] }

export const serviceTitle = "Where we serve"
export const serviceLine = "Based in Laguna Niguel, we travel all over Southern California."
export const serviceFee = "A travel fee may apply past 60 miles."

export const home = { name: "Laguna Niguel", lat: 33.5225, lng: -117.7076 }
export const feeMiles = 60

const city = (name: string, slug: string, lat: number, lng: number): City => ({
  name,
  href: `/${slug}-coffee-catering`,
  lat,
  lng,
})

export const counties: County[] = [
  {
    id: "orange",
    name: "Orange County",
    href: "/orange-county-coffee-catering",
    label: [33.79, -117.74],
    cities: [
      city("Irvine", "irvine", 33.6846, -117.8265),
      city("Costa Mesa", "costa-mesa", 33.6411, -117.9187),
      city("Anaheim", "anaheim", 33.8366, -117.9143),
      city("Huntington Beach", "huntington-beach", 33.6603, -117.9992),
      city("San Juan Capistrano", "san-juan-capistrano", 33.5017, -117.6625),
    ],
  },
  {
    id: "san-diego",
    name: "San Diego County",
    href: "/san-diego-county-coffee-catering",
    label: [32.98, -116.86],
    cities: [
      city("San Diego", "san-diego", 32.7157, -117.1611),
      city("Carlsbad", "carlsbad", 33.1581, -117.3506),
      city("Del Mar", "del-mar", 32.9595, -117.2653),
      city("Escondido", "escondido", 33.1192, -117.0864),
      city("Vista", "vista", 33.2, -117.2425),
    ],
  },
  {
    id: "inland-empire",
    name: "Inland Empire",
    href: "/inland-empire-coffee-catering",
    all: "All of the Inland Empire",
    label: [33.72, -116.92],
    cities: [
      city("Riverside", "riverside", 33.9806, -117.3755),
      city("Temecula", "temecula", 33.4936, -117.1484),
      city("Murrieta", "murrieta", 33.5539, -117.2139),
      city("Moreno Valley", "moreno-valley", 33.9425, -117.2297),
      city("Palm Springs", "palm-springs", 33.8303, -116.5453),
    ],
  },
  {
    id: "san-bernardino",
    name: "San Bernardino County",
    href: "/san-bernardino-county-coffee-catering",
    label: [34.21, -116.93],
    cities: [
      city("San Bernardino", "san-bernardino", 34.1083, -117.2898),
      city("Rancho Cucamonga", "rancho-cucamonga", 34.1064, -117.5931),
      city("Ontario", "ontario", 34.0633, -117.6509),
      city("Redlands", "redlands", 34.0556, -117.1825),
      city("Yucaipa", "yucaipa", 34.0336, -117.0431),
    ],
  },
]
