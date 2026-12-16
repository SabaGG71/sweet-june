import Image from "next/image"
import { faqLine, faqTitle, faqTopics } from "@/lib/faq"

// The FAQ page's top: the old page's H1 and H2, one line, and the topics as
// a little menu index (name, a dotted leader, how many questions) that jumps
// down to the FAQ menu; beside them their real checkered menu sign, the
// thing the FAQ menu below is drawn from.
export function FaqHero() {
  return (
    <section aria-labelledby="faq-page-title" className="px-5 pt-8 pb-14 sm:px-8 lg:px-10 lg:pt-14 lg:pb-20">
      <div className="mx-auto grid max-w-[80rem] gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-20">
        <div>
          <h1
            id="faq-page-title"
            className="font-display text-[clamp(2.7rem,11vw,3.4rem)] leading-[0.95] tracking-[0.01em] text-balance text-sage-ink uppercase lg:text-[clamp(3.6rem,5.2vw,5rem)]"
          >
            {faqTitle}
          </h1>
          <h2 className="mt-5 text-[1.2rem] font-medium text-sage-deep">{faqLine}</h2>
          <p className="mt-3 max-w-[32rem] text-[1.04rem] leading-[1.6] text-pretty text-ink-2">
            Everything hosts ask us before they book, from drinks and syrups to space, power and travel.
          </p>

          <nav aria-label="Topics" className="mt-9 max-w-[30rem]">
            <ul className="border-t border-line">
              {faqTopics.map((t) => (
                <li key={t.id} className="border-b border-line">
                  <a
                    href={`#${t.id}`}
                    className="group flex items-end gap-3 rounded-[0.3rem] py-3 text-sage-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep"
                  >
                    <span className="font-display text-[1.25rem] leading-tight transition-colors group-hover:text-sage-deep">{t.name}</span>
                    <span aria-hidden className="mb-[0.4rem] flex-1 border-b-2 border-dotted border-sage/45" />
                    <span className="text-[0.78rem] font-semibold tracking-[0.16em] text-sage-deep uppercase tabular-nums">
                      {t.faqs.length} questions
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <figure className="relative mx-auto w-full max-w-[26rem] lg:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.6rem] bg-paper-2 shadow-[0_40px_80px_-50px_rgba(63,71,45,0.55)]">
            <Image
              src="/photos/gallery/sweet-june-checkered-menu-sign.webp"
              alt="Sweet June’s checkered menu sign on the cart: vanilla latte, hazelnut latte, serving whole or oat milk, iced hibiscus tea, sip the sweet life, with stacks of cups beside it"
              fill
              preload
              sizes="(min-width: 1024px) 34vw, 26rem"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-3 text-center text-[0.7rem] font-semibold tracking-[0.2em] text-sage-deep uppercase">
            Our menu sign, on the cart
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
