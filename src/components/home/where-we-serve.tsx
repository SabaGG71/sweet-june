import { h2 } from "@/components/site/type"
import { serviceLine, serviceTitle } from "@/lib/service-area"
import { ServiceArea } from "./service-area"

// Where we serve (Saba, 2026-12-09), under the gallery: the header's "Where
// we serve" link lands here. The map and the county list: service-area.tsx.
// House rule 16: a real street map with the service ring, the home pin and
// city links, the city list beside it as HTML.
export function WhereWeServe() {
  return (
    <section id="where-we-serve" aria-labelledby="serve-title" className="scroll-mt-20 px-5 pt-16 pb-20 sm:px-8 lg:scroll-mt-24 lg:px-10 lg:pt-24 lg:pb-28">
      <div className="mx-auto max-w-[86rem]">
        <div className="text-center">
          <h2 id="serve-title" className={`${h2} text-espresso`}>
            {serviceTitle}
          </h2>
          <p className="mt-3 text-[1.04rem] leading-[1.6] text-ink-2">{serviceLine}</p>
        </div>
        <div className="mt-10 lg:mt-14">
          <ServiceArea />
        </div>
      </div>
    </section>
  )
}
