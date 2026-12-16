import Image from "next/image"
import { script } from "@/components/site/type"
import { site } from "@/lib/site"
import { BookingForm } from "./booking-form"

// The contact page's top (Saba, 2026-12-14: "photo + form", side by side;
// 2026-12-15: the photo less tall): on the left a photo of their own cart at
// a bridal shower (the cart's SWEET JUNE COFFEE letters in view) with a small
// glass note from Alexis and Zach on it, and every other way to reach them
// under it; on the right the old page's H1, its line "Let Sweet June bring
// the caffeine to you!" in script over it, its "booking form" line and the
// booking form (components/contact/booking-form.tsx, sent by Resend; the
// homepage keeps FlashQuotes). Phones: title, form, then the photo.
export function ContactHero() {
  const link = "font-semibold text-hazelnut underline decoration-hazelnut/30 underline-offset-4 transition-colors hover:decoration-hazelnut"
  return (
    <section aria-labelledby="contact-title" className="px-5 pt-8 pb-16 sm:px-8 lg:px-10 lg:pt-10 lg:pb-24">
      <div className="mx-auto grid max-w-[82rem] gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-14 xl:gap-20">
        {/* the cart, and the two people who answer */}
        <div className="max-lg:order-last">
          <div className="relative aspect-[5/6] overflow-hidden rounded-[1.8rem] bg-oat sm:aspect-auto sm:h-[37rem]">
            <Image
              src="/photos/hero/sweet-june-coffee-cart-at-a-bridal-shower.webp"
              alt="The Sweet June Coffee cart set up for a bridal shower, with its espresso machine, a framed menu, flowers and the cart's raised wooden letters"
              fill
              sizes="(min-width: 1024px) 46vw, 100vw"
              className="object-cover"
              style={{ objectPosition: "50% 86%" }}
            />
            <div className="sj-glass absolute top-3.5 left-3.5 flex max-w-[calc(100%-1.75rem)] items-center gap-3 rounded-[1.1rem] py-2.5 pr-4 pl-2.5 sm:top-4 sm:left-4">
              <span className="relative size-11 shrink-0 overflow-hidden rounded-full ring-1 ring-milk">
                <Image
                  src="/photos/why/alexis-and-zach-of-sweet-june-coffee-on-the-beach.webp"
                  alt=""
                  fill
                  sizes="2.75rem"
                  className="object-cover"
                  style={{ objectPosition: "50% 30%" }}
                />
              </span>
              <div>
                <p className="font-display text-[1.12rem] leading-[1.2] text-espresso">Hi, we’re Alexis and Zach.</p>
                <p className="mt-0.5 text-[0.84rem] leading-[1.4] text-balance text-ink">We’ll get back to you within 24 hours.</p>
              </div>
            </div>
          </div>

          {/* every other way in */}
          <p className="mt-5 text-[0.98rem] leading-[1.8] text-pretty text-ink-2">
            Rather talk it through? Call or text{" "}
            <a href={`tel:${site.phone.tel}`} className={`${link} whitespace-nowrap`}>
              {site.phone.display}
            </a>
            , email{" "}
            <a href={`mailto:${site.email}`} className={link}>
              {site.email}
            </a>{" "}
            or message us on Instagram,{" "}
            <a href={site.socials.instagram} target="_blank" rel="noopener noreferrer" className={link}>
              @sweetjunecoffee
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            . Based in Laguna Niguel, serving all of Southern California.
          </p>
        </div>

        <div>
          <p className={`${script} text-hazelnut`}>Let Sweet June bring the caffeine to you!</p>
          <h1
            id="contact-title"
            className="mt-2 font-display text-[clamp(2.6rem,11.2vw,3.8rem)] leading-[0.98] tracking-[-0.006em] text-balance text-espresso lg:text-[clamp(3rem,4.1vw,4.1rem)]"
          >
            Contact Us to Book Our Mobile Coffee Cart
          </h1>
          <p className="mt-4 max-w-[34rem] text-[1.06rem] leading-[1.65] text-pretty text-ink-2">
            Take a minute to fill out our booking form so we can plan your next event together.
          </p>

          {/* the form: every quote button on this page lands here */}
          <div id="quote" className="mt-8 scroll-mt-28 border-t border-line pt-8">
            <BookingForm />
          </div>
        </div>
      </div>
    </section>
  )
}
