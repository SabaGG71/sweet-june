import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"
import { countyPages, navLeft, site } from "@/lib/site"

// The footer (Saba, 2026-12-09: "let's do the footer, everything else is
// perfect"). The old site's footer, kept and tidied: the brand, the four
// county pages it linked ("Servicing all Southern California counties"),
// Instagram, Facebook and email, plus the phone and the base from the old
// FAQ, and the pages from the header. Socials live only here (house rule 3);
// the platform credit is gone and a small "Designed by LocalEyes" pill
// links to LocalEyes (house rule 20). No quote link: every quote call is a
// button, and the closing call sits right above. Their logo as is.
const explore = [...navLeft, { label: "FAQs", href: "/faqs" }, { label: "Contact", href: "/bookthecart" }]
const whatWeDo = [
  { label: "Our catering services", href: "/#services" },
  { label: "Gallery", href: "/#gallery" },
  { label: "Where we serve", href: "/#where-we-serve" },
]

const link = "text-sage-deep underline decoration-transparent underline-offset-4 transition-colors hover:decoration-sage-deep focus-visible:rounded-[0.2rem] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep"
const head = "text-[0.68rem] font-semibold tracking-[0.22em] text-sage-deep/80 uppercase"

function Social({ name, href, children }: { name: string; href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`group inline-flex items-center gap-2.5 ${link}`}>
      <span className="grid size-8 place-items-center rounded-full bg-milk text-sage-deep ring-1 ring-line/70 transition-colors group-hover:bg-white">
        <svg aria-hidden viewBox="0 0 24 24" className="size-4">
          {children}
        </svg>
      </span>
      {name}
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  )
}

export function Footer() {
  return (
    <footer className="px-3 pb-3 sm:px-4 sm:pb-4">
      <div className="mx-auto max-w-[90rem] rounded-[2rem] bg-sage-mist px-6 pt-12 pb-6 ring-1 ring-line/60 sm:px-10 lg:rounded-[2.4rem] lg:px-14 lg:pt-16">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,2fr)] lg:gap-16">
          {/* the brand and how to reach them */}
          <div>
            <Image
              src="/brand/sweet-june-coffee-logo.png"
              alt={site.name}
              width={962}
              height={339}
              unoptimized
              className="h-[4.25rem] w-auto lg:h-[5rem]"
            />
            <p className="mt-5 max-w-[22rem] text-[1rem] leading-[1.6] text-ink-2">
              Handcrafted coffee catering in Southern California, based in Laguna Niguel.
            </p>
            <ul className="mt-6 space-y-2 text-[1rem] font-semibold">
              <li>
                <a href={`tel:${site.phone.tel}`} className={link}>
                  Call {site.phone.display}
                </a>
                <span className="font-normal text-ink-2"> or </span>
                <a href={`sms:${site.phone.tel}`} className={link}>
                  text us
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className={link}>
                  {site.email}
                </a>
              </li>
            </ul>
          </div>

          {/* where to go next */}
          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4 lg:gap-x-10">
            <nav aria-labelledby="footer-explore">
              <h2 id="footer-explore" className={head}>
                Explore
              </h2>
              <ul className="mt-4 space-y-2.5 text-[0.98rem]">
                {explore.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={link}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-labelledby="footer-page">
              <h2 id="footer-page" className={head}>
                What we do
              </h2>
              <ul className="mt-4 space-y-2.5 text-[0.98rem]">
                {whatWeDo.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={link}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-labelledby="footer-areas">
              <h2 id="footer-areas" className={head}>
                Where we serve
              </h2>
              <ul className="mt-4 space-y-2.5 text-[0.98rem]">
                {countyPages.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={link}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div>
              <h2 className={head}>Follow along</h2>
              <ul className="mt-4 space-y-3 text-[0.98rem]">
                <li>
                  <Social name="Instagram" href={site.socials.instagram}>
                    <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.7" />
                    <circle cx="12" cy="12" r="3.9" fill="none" stroke="currentColor" strokeWidth="1.7" />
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

        <div className="mt-14 flex flex-col-reverse items-start justify-between gap-4 border-t border-line pt-6 text-[0.86rem] text-ink-2 sm:flex-row sm:items-center lg:mt-16">
          <p>© {site.legalName} Serving Orange, San Diego, Riverside, San Bernardino and Los Angeles counties.</p>
          <a
            href="https://www.localeyesgrowth.com"
            target="_blank"
            rel="noopener"
            className="inline-flex shrink-0 items-center rounded-full px-3.5 py-1.5 text-[0.8rem] font-medium text-sage-deep ring-1 ring-sage-deep/35 transition-colors hover:bg-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep"
          >
            Designed by LocalEyes
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
