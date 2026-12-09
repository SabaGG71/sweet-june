import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import "./globals.css"

// Display: Gambarino (Fontshare, ITF Free Font License), a soft 70s serif
// that sits beside the retro SWEET JUNE wordmark without copying it.
// Text: General Sans (Fontshare, same licence). Swap both here when the
// client's new brand kit arrives with its own fonts.
const gambarino = localFont({
  src: [{ path: "./fonts/Gambarino-400.woff2", weight: "400", style: "normal" }],
  variable: "--font-gambarino",
  display: "swap",
})

const generalSans = localFont({
  src: [
    { path: "./fonts/GeneralSans-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/GeneralSans-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/GeneralSans-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/GeneralSans-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-general",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL("https://www.sweetjunecoffee.com"),
  // Kept from the old site (SEO preservation): the title and description it ranks with today.
  title: "Coffee Cart Catering | Mobile Espresso Bar | SoCal",
  description:
    "Speciality coffee cart catering providing full mobile espresso bar services. Proudly serving Orange County, Riverside, San Diego, LA & the Inland Empire!",
}

export const viewport: Viewport = {
  themeColor: "#f7f3ea",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${gambarino.variable} ${generalSans.variable} antialiased`}>
      <body className="min-h-dvh bg-paper text-ink">{children}</body>
    </html>
  )
}
