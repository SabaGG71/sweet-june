import Image from "next/image"
import Link from "next/link"
import { site } from "@/lib/site"
import { HeaderShell } from "./header-shell"
import { MobileMenu } from "./mobile-menu"
import { NavLinks } from "./nav-links"
import { QuoteButton } from "./quote-button"

// Logo on the left, links and the one quote button on the right, exactly as
// wide as the hero: the logo stands over the H1's edge, the button over the
// photo's (Saba, 2026-12-16; it was a centred logo between two halves of the
// nav). The logo is the kit's horizontal one, for where there is little room
// (the guide: the primary one everywhere else; it is in the footer and on the
// quote sheet). Under 1200px the links are in the menu. No socials here (house
// rule 3).
export function Header({ quoteHref }: { quoteHref?: string } = {}) {
  return (
    <HeaderShell>
      <div className="mx-auto flex h-full max-w-[96rem] items-center justify-between gap-6 px-5 sm:px-8 lg:px-10">
        <Link
          href="/"
          aria-label={`${site.name}, home`}
          className="flex shrink-0 rounded-[0.4rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hazelnut"
        >
          <Image
            src="/brand/sweet-june-coffee-cart-logo-espresso.webp"
            alt={site.name}
            width={804}
            height={223}
            loading="eager"
            unoptimized
            className="h-[2.6rem] w-auto max-w-none sm:h-[2.75rem] lg:h-[3.3rem] xl:h-[3.6rem]"
          />
        </Link>
        <div className="flex items-center gap-2 sm:gap-4 min-[75rem]:gap-[clamp(1.75rem,2.3vw,2.5rem)]">
          <NavLinks className="hidden min-[75rem]:block" />
          <QuoteButton size="sm" href={quoteHref} className="hidden sm:inline-flex" />
          <MobileMenu quoteHref={quoteHref} />
        </div>
      </div>
    </HeaderShell>
  )
}
