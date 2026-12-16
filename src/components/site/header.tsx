import Image from "next/image"
import Link from "next/link"
import { navLeft, navRight, site } from "@/lib/site"
import { QuoteButton } from "./quote-button"
import { HeaderShell } from "./header-shell"
import { MobileMenu } from "./mobile-menu"

// Boutique header: the official logo in the middle, the old nav split on both
// sides, one quote button. Links are deep sage (house rule 2), no socials
// (house rule 3).
export function Header({ quoteHref }: { quoteHref?: string } = {}) {
  return (
    <HeaderShell>
      <div className="mx-auto grid h-full max-w-[86rem] grid-cols-[1fr_auto_1fr] items-center gap-6 px-5 sm:px-8 lg:gap-4 lg:px-6 xl:gap-6 xl:px-10">
        <nav aria-label="Main" className="row-start-1 hidden items-center gap-4 lg:flex xl:gap-8">
          {navLeft.map((l) => (
            <NavItem key={l.href} {...l} />
          ))}
        </nav>
        <Link href="/" className="col-start-1 row-start-1 flex justify-self-start lg:col-start-2 lg:justify-self-center" aria-label={`${site.name}, home`}>
          <Image
            src="/brand/sweet-june-coffee-logo.png"
            alt={site.name}
            width={962}
            height={339}
            loading="eager"
            unoptimized
            className="h-[3.25rem] w-auto max-w-none -translate-y-[0.5625rem] sm:h-[3.375rem] lg:h-[4.25rem] lg:-translate-x-3 lg:-translate-y-[0.78125rem]"
          />
        </Link>

        <div className="col-start-3 row-start-1 flex items-center justify-end gap-6 lg:gap-4 xl:gap-8">
          <nav aria-label="More" className="hidden items-center gap-4 lg:flex xl:gap-8">
            {navRight.map((l) => (
              <NavItem key={l.href} {...l} />
            ))}
          </nav>
          <QuoteButton size="sm" href={quoteHref} className="hidden sm:inline-flex" />
          <MobileMenu quoteHref={quoteHref} />
        </div>
      </div>
    </HeaderShell>
  )
}

function NavItem({ label, href }: { label: string; href: string }) {
  return (
    <Link
      href={href}
      className="relative text-[0.94rem] font-medium lg:max-xl:text-[0.85rem] whitespace-nowrap text-sage-deep transition-colors hover:text-sage-ink after:absolute after:inset-x-0 after:-bottom-1.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100 focus-visible:after:scale-x-100 outline-none"
    >
      {label}
    </Link>
  )
}
