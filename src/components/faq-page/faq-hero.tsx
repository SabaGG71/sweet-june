import Image from "next/image"
import { script } from "@/components/site/type"
import { faqLine, faqTitle, faqTopics } from "@/lib/faq"

// The FAQ page's top: the old page's H1 and H2, one line, and the topics as
// a little menu index (name, a dotted leader, how many questions) that jumps
// down to the FAQ menu; beside them the cup with the new logo from the brand
// guide (their checkered sign that stood here says the old "Sip the sweet
// life"; it is still in the gallery). The old H2 is the line of script over
// the title; in the page it comes after it.
export function FaqHero() {
  return (
    <section aria-labelledby="faq-page-title" className="px-5 pt-8 pb-14 sm:px-8 lg:px-10 lg:pt-14 lg:pb-20">
      <div className="mx-auto grid max-w-[80rem] gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-20">
        <div>
          <div className="flex flex-col-reverse">
            <h1
              id="faq-page-title"
              className="mt-2 font-display text-[clamp(2.75rem,12.6vw,4.2rem)] leading-[0.98] tracking-[-0.006em] text-balance text-espresso lg:mt-3 lg:text-[clamp(4rem,5.8vw,5.4rem)]"
            >
              {faqTitle}
            </h1>
            <h2 className={`${script} text-hazelnut`}>{faqLine}</h2>
          </div>
          <p className="mt-5 max-w-[32rem] text-[1.04rem] leading-[1.6] text-pretty text-ink-2">
            Everything hosts ask us before they book, from drinks and syrups to space, power and travel.
          </p>

          <nav aria-label="Topics" className="mt-9 max-w-[30rem]">
            <ul className="border-t border-line">
              {faqTopics.map((t) => (
                <li key={t.id} className="border-b border-line">
                  <a
                    href={`#${t.id}`}
                    className="group flex items-end gap-3 rounded-[0.3rem] py-3 text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hazelnut"
                  >
                    <span className="font-display text-[1.4rem] leading-tight transition-colors group-hover:text-hazelnut">{t.name}</span>
                    <span aria-hidden className="mb-[0.4rem] flex-1 border-b-2 border-dotted border-agave/60" />
                    <span className="text-[0.92rem] whitespace-nowrap text-ink-2">
                      {t.faqs.length} questions
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mx-auto w-full max-w-[26rem] lg:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.6rem] bg-oat">
            <Image
              src="/photos/brand/sweet-june-coffee-cup-beside-a-monstera.webp"
              alt="An iced latte in a clear Sweet June Coffee cup, grounded in good things, in the sun beside a monstera"
              fill
              preload
              sizes="(min-width: 1024px) 42rem, 34rem"
              className="object-cover"
              style={{ objectPosition: "72% 50%" }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
