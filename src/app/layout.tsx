import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import { site } from "@/lib/site"
import "./globals.css"

// The three typefaces of Sweet June's brand guide (2026-12-16): CS Calgary
// Drawn for headings, Salt Lake Script for the small line over a heading and
// other accents, Work Sans (SIL Open Font License) for everything else. The
// first two are the client's own copies, turned into woff2 and not changed.
// Windows reads other line metrics from these two files than Macs do, which
// would sit the same heading 6px lower there, so the Mac ones are spelled out.
const calgary = localFont({
  src: [{ path: "./fonts/CalgaryDrawn-Regular.woff2", weight: "400", style: "normal" }],
  variable: "--font-calgary",
  display: "swap",
  declarations: [
    { prop: "ascent-override", value: "91.1%" },
    { prop: "descent-override", value: "22%" },
    { prop: "line-gap-override", value: "0%" },
  ],
})

const saltLake = localFont({
  src: [{ path: "./fonts/SaltLakeScript.woff2", weight: "400", style: "normal" }],
  variable: "--font-salt-lake",
  display: "swap",
  declarations: [
    { prop: "ascent-override", value: "77.1%" },
    { prop: "descent-override", value: "32.8%" },
    { prop: "line-gap-override", value: "0%" },
  ],
})

const work = localFont({
  src: [{ path: "./fonts/WorkSans-latin.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-work",
  display: "swap",
})

// A shared link's picture has to be on the site people opened: the preview's
// own address until launch, their domain once it is added to the project.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL
const shareImage = {
  url: `${host ? `https://${host}` : site.url}/brand/sweet-june-coffee-cart-southern-california.jpg`,
  width: 1200,
  height: 630,
  alt: "Sweet June coffee cart, Southern California, beside an iced latte in a Sweet June Coffee cup",
}

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  // Kept from the old site (SEO preservation): the title and description it ranks with today.
  title: "Coffee Cart Catering | Mobile Espresso Bar | SoCal",
  description:
    "Speciality coffee cart catering providing full mobile espresso bar services. Proudly serving Orange County, Riverside, San Diego, LA & the Inland Empire!",
  // each page's own title and description are filled in by Next
  openGraph: { type: "website", siteName: site.name, locale: "en_US", images: [shareImage] },
  twitter: { card: "summary_large_image", images: [shareImage] },
}

export const viewport: Viewport = {
  themeColor: "#faf6ed",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${calgary.variable} ${saltLake.variable} ${work.variable} antialiased`}>
      <body className="min-h-dvh bg-paper text-ink">
        {/* the first stop for the keyboard, out of sight until it is reached */}
        <a
          href="#main"
          className="fixed top-3 left-3 z-[60] -translate-y-24 rounded-[0.8rem] bg-espresso px-5 py-3 text-[0.98rem] font-medium text-milk focus-visible:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  )
}
