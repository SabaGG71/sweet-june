import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"
import { countyPages, nav, site } from "@/lib/site"
import { olivePaint, stripes } from "@/lib/textures"

// The footer (Saba, 2026-12-09), laid out since the brand kit (2026-12-16)
// like the back of their new business card: olive paint, the primary logo
// large in the middle with how to reach them under it, the card's own line of
// services, and its striped strip along the foot. The pages stand either side
// of the logo: the header's, the four county pages the old footer linked, and
// Instagram and Facebook, which live only here (house rule 3). The platform
// credit is gone and "Designed by LocalEyes" links to LocalEyes (house rule
// 20). No quote link: every quote call is a button, and the closing call sits
// right above.
// Where We Serve has its own list there
const explore = nav.filter((l) => l.href !== "/#where-we-serve")
const whatWeDo = [
  { label: "Our Catering Services", href: "/#services" },
  { label: "Gallery", href: "/#gallery" },
  { label: "Where We Serve", href: "/#where-we-serve" },
]

const focus = "focus-visible:rounded-[0.2rem] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oat"
const link = `text-oat underline decoration-transparent underline-offset-4 transition-colors hover:decoration-oat ${focus}`
const head = "font-display text-[1.35rem] leading-[1.1] text-agave"

function Social({ name, href, children }: { name: string; href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-2.5 ${link}`}>
      <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0">
        {children}
      </svg>
      {name}
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  )
}

function Links({ id, title, links }: { id: string; title: string; links: { label: string; href: string }[] }) {
  return (
    <nav aria-labelledby={id}>
      <h2 id={id} className={head}>
        {title}
      </h2>
      <ul className="mt-3.5 space-y-2.5 text-[0.98rem]">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className={link}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function Footer() {
  return (
    <footer className="text-oat" style={olivePaint}>
      <div className="mx-auto max-w-[86rem] px-5 pt-12 pb-6 sm:px-8 lg:px-10 lg:pt-20 lg:pb-7">
        <div className="grid gap-x-6 gap-y-10 md:grid-cols-2 lg:gap-x-12 lg:gap-y-14 xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.08fr)] xl:gap-x-16">
          {/* the card: logo, what they do, how to reach them */}
          <div className="text-center md:col-span-2 xl:col-span-1 xl:col-start-2 xl:row-start-1 xl:w-[23.5rem] min-[1400px]:w-[29rem]">
            <Image
              src="/brand/sweet-june-coffee-cart-southern-california-logo-oat.webp"
              alt={site.name}
              width={1404}
              height={390}
              unoptimized
              className="mx-auto h-auto w-full max-w-[19rem] sm:max-w-[23rem] lg:max-w-[27rem] xl:max-w-none"
            />
            <p className="mx-auto mt-7 max-w-[24rem] text-[1rem] leading-[1.6] text-pretty text-oat/90">
              Handcrafted coffee catering in Southern California, based in Laguna Niguel.
            </p>
            <p className="mt-5 text-[1.06rem] leading-[1.9] font-semibold">
              <a href={`tel:${site.phone.tel}`} className={link}>
                Call {site.phone.display}
              </a>
              <span className="font-normal text-oat/90"> or </span>
              <a href={`sms:${site.phone.tel}`} className={link}>
                text us
              </a>
              <br />
              <a href={`mailto:${site.email}`} className={link}>
                {site.email}
              </a>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 xl:col-start-1 xl:row-start-1 xl:grid-cols-[auto_auto] xl:justify-between xl:pt-2">
            <Links id="footer-explore" title="Explore" links={explore} />
            <Links id="footer-what" title="What We Do" links={whatWeDo} />
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 xl:col-start-3 xl:row-start-1 xl:grid-cols-[auto_auto] xl:justify-between xl:pt-2">
            <Links id="footer-areas" title="Where We Serve" links={countyPages} />
            <div>
              <h2 className={head}>Follow Along</h2>
              <ul className="mt-3.5 space-y-2.5 text-[0.98rem]">
                <li>
                  <Social name="Instagram" href={site.socials.instagram}>
                    <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                    <circle cx="12" cy="12" r="3.9" fill="none" stroke="currentColor" strokeWidth="1.6" />
                    <circle cx="17.1" cy="6.9" r="1.1" fill="currentColor" />
                  </Social>
                </li>
                <li>
                  <Social name="Facebook" href={site.socials.facebook}>
                    <path fill="currentColor" d="M13.4 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.7v3h2.6V21h3.1Z" />
                  </Social>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* the card's own line of what they cater */}
        <ul className="mt-10 flex flex-wrap justify-center gap-x-9 gap-y-1.5 border-t border-oat/20 pt-7 font-display text-[1.25rem] leading-[1.2] sm:text-[1.45rem] lg:mt-16 lg:gap-x-14 lg:text-[1.65rem]">
          {["Weddings", "Private Events", "Corporate", "Brand Activations"].map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>

        <div className="mt-8 flex flex-col-reverse items-center justify-between gap-4 text-center text-[0.86rem] leading-[1.6] text-oat/85 lg:flex-row lg:text-left">
          <p className="text-pretty">
            © {site.name}. Serving Orange, San Diego, Riverside, San Bernardino and Los Angeles counties.
          </p>
          <a
            href="https://www.localeyesgrowth.com"
            target="_blank"
            rel="noopener"
            className="inline-flex shrink-0 items-center rounded-full px-3.5 py-1.5 text-[0.82rem] font-medium text-oat ring-1 ring-oat/35 transition-colors hover:bg-oat/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oat"
          >
            Designed by LocalEyes
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
      </div>
      <div aria-hidden className="h-7 lg:h-9" style={stripes(551)} />
    </footer>
  )
}
