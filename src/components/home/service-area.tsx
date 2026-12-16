"use client"

import "leaflet/dist/leaflet.css"
import type * as Leaflet from "leaflet"
import { Fragment, useCallback, useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { toneMap } from "@/lib/map-tone"
import { counties, feeMiles, home, losAngeles, serviceFee, type County } from "@/lib/service-area"

// The map and its county list for Where we serve (lib/service-area.ts).
// A real street map (Leaflet, keyless OpenStreetMap tiles, credited) toned
// into the brand's cream land and Marine water (lib/map-tone.ts), so their own
// marks carry it: home in Laguna Niguel as their oval logo, the agave sticker
// from the brand guide, the 60-mile line from their FAQ as a dashed ring, and
// a Honey dot for every city they have a page for. On desktop the county list
// lies on the map as a glass card; on phones it follows the map. Pointing at,
// tapping or tabbing to a county flies the map to it and its cities open up
// with their names (each a link); "All counties" shows them all again. The map
// never takes the page's scroll, has its own zoom buttons, and loads only
// when the section comes near.
const ESPRESSO = "#3a1f15"
const HAZELNUT = "#6b492e"
const HONEY = "#907243"
const M_PER_MILE = 1609.344

type L = typeof Leaflet

// home, every city and every county's name (LA's too): the whole area in view
const allPoints = (): [number, number][] => [
  [home.lat, home.lng],
  losAngeles.label,
  ...counties.flatMap((c) => [c.label, ...c.cities.map((x) => [x.lat, x.lng] as [number, number])]),
]

// a paper halo, so names stay readable over roads and other names
const HALO = "0 0 2px #faf6ed, 0 0 5px #faf6ed, 0 0 9px #faf6ed"

// a city's honey dot, and its name (a link); where the name
// sits round the dot is worked out after every zoom (placeNames)
function cityIcon(Lf: L, name: string, href: string) {
  return Lf.divIcon({
    className: "",
    iconSize: [14, 14],
    iconAnchor: [7, 7],
    html: `<div aria-hidden="true" data-on="false" data-dim="false" data-hot="false" data-show="true" class="group/pin relative size-3.5">
      <span class="absolute inset-0 rounded-full shadow-[0_1px_3px_rgba(58,31,21,0.35)] ring-2 ring-milk transition-[scale,opacity] duration-500 group-data-[dim=true]/pin:opacity-40 group-data-[on=true]/pin:scale-[1.3] group-data-[hot=true]/pin:scale-[1.65]" style="background:${HONEY}"></span>
      <a href="${href}" tabindex="-1" style="color:${ESPRESSO};left:18px;top:-1px" class="absolute rounded-[0.35rem] bg-milk/90 px-1.5 py-[3px] font-sans text-[11.5px] leading-none font-semibold whitespace-nowrap shadow-[0_1px_6px_-2px_rgba(58,31,21,0.35)] transition-opacity duration-300 group-data-[dim=true]/pin:opacity-45 group-data-[show=false]/pin:pointer-events-none group-data-[show=false]/pin:opacity-0 group-data-[hot=true]/pin:opacity-100">${name}</a>
    </div>`,
  })
}

type Pin = { county: string; el: HTMLElement; name: HTMLElement; at: [number, number] }
type Rect = { x: number; y: number; w: number; h: number }
const hits = (a: Rect, b: Rect) => a.x < b.x + b.w + 3 && b.x < a.x + a.w + 3 && a.y < b.y + b.h + 2 && b.y < a.y + a.h + 2

// where a county name may slide to clear a city dot, nearest first (a step
// up or down costs a little more than the same step sideways)
const slides: [number, number][] = [-48, -36, -24, -12, 0, 12, 24, 36, 48]
  .flatMap((sx) => [-30, -24, -18, -12, -6, 0, 6, 12, 18, 24, 30].map((sy): [number, number] => [sx, sy]))
  .sort((a, b) => Math.abs(a[0]) * 0.8 + Math.abs(a[1]) - (Math.abs(b[0]) * 0.8 + Math.abs(b[1])))

export function ServiceArea() {
  const mapEl = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const map = useRef<Leaflet.Map | null>(null)
  const lib = useRef<L | null>(null)
  const pins = useRef(new Map<string, Pin>()) // city href -> its pin
  const names = useRef(new Map<string, HTMLElement>()) // county id -> its name on the map
  const laName = useRef<HTMLElement | null>(null)
  const zoomBox = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const fixed = useRef<HTMLElement[]>([]) // the home badge and the ring's name: city names keep clear
  const chosen = useRef<string | null>(null)
  const hover = useRef<number | undefined>(undefined)
  const [active, setActive] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const wide = () => window.matchMedia("(min-width: 1024px)").matches

  // room on the left for the glass card on desktop, and at the bottom right
  // for the zoom buttons and the map credit
  const padding = (): Leaflet.FitBoundsOptions => {
    const card = wide() ? (panel.current?.offsetWidth ?? 0) + 48 : 28
    return { paddingTopLeft: [card, 36], paddingBottomRight: [64, 80] }
  }

  // The county names first: each is nudged back inside the map (and off the
  // card on desktop) and hidden where it would sit under the zoom buttons or
  // the map credit. Then every city's name goes right of its dot, else left,
  // above or below, wherever it stays inside the map and clears the other
  // dots and names, the county names, the home badge, the card, the zoom
  // buttons and the credit; with no room it waits for a closer zoom. The
  // chosen county's cities go first.
  const placeNames = useCallback(() => {
    const m = map.current
    if (!m) return
    const container = m.getContainer()
    const box = container.getBoundingClientRect()
    const rel = (el: Element): Rect => {
      const r = el.getBoundingClientRect()
      return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height }
    }
    const inside = (r: Rect) => r.x >= 4 && r.y >= 4 && r.x + r.w <= box.width - 4 && r.y + r.h <= box.height - 4
    const card = wide() && panel.current ? rel(panel.current) : null
    const furniture: Rect[] = []
    if (card) furniture.push(card)
    if (zoomBox.current) furniture.push(rel(zoomBox.current))
    const credit = container.querySelector(".leaflet-control-attribution")
    if (credit) furniture.push(rel(credit))
    const marks = fixed.current.map(rel)
    const taken: Rect[] = [...furniture, ...marks]
    const list = [...pins.current.values()]
    const dots = list.map((pin) => {
      const p = m.latLngToContainerPoint(pin.at)
      return { x: p.x - 8, y: p.y - 8, w: 16, h: 16 }
    })

    const countyNames = [...names.current.values(), laName.current].filter((x): x is HTMLElement => Boolean(x))
    const placed: Rect[] = []
    for (const el of countyNames) {
      el.style.marginLeft = "0px"
      el.style.marginTop = "0px"
      el.style.visibility = ""
      let r = rel(el)
      let dx = 0
      let dy = 0
      if (card && hits(card, r)) dx = card.x + card.w + 8 - r.x
      else if (r.x < 4) dx = 4 - r.x
      if (r.x + dx + r.w > box.width - 4) dx = box.width - 4 - (r.x + r.w)
      if (r.y < 4) dy = 4 - r.y
      else if (r.y + r.h > box.height - 4) dy = box.height - 4 - (r.y + r.h)
      // a county name never sits on a city dot: slide it the shortest way
      // until it clears them; where the dots are packed too tight for that
      // (Orange County on a phone), to wherever it covers the least of them
      const solid = [...furniture, ...marks, ...placed]
      const covered = (s: Rect) =>
        dots.reduce((sum, d) => {
          const w = Math.min(s.x + s.w, d.x + d.w + 3) - Math.max(s.x, d.x - 3)
          const h = Math.min(s.y + s.h, d.y + d.h + 2) - Math.max(s.y, d.y - 2)
          return sum + (w > 0 && h > 0 ? w * h : 0)
        }, 0)
      let slide: [number, number] | undefined
      let least = Infinity
      for (const [sx, sy] of slides) {
        const s = { ...r, x: r.x + dx + sx, y: r.y + dy + sy }
        if (!inside(s) || solid.some((o) => hits(o, s))) continue
        const c = covered(s)
        if (c === 0) {
          slide = [sx, sy]
          break
        }
        // a small overlap close by beats a smaller one far from its county
        const score = c + 2 * (Math.abs(sx) * 0.8 + Math.abs(sy))
        if (score < least) {
          least = score
          slide = [sx, sy]
        }
      }
      if (slide) {
        dx += slide[0]
        dy += slide[1]
      }
      if (dx || dy) {
        el.style.marginLeft = `${dx}px`
        el.style.marginTop = `${dy}px`
        r = { ...r, x: r.x + dx, y: r.y + dy }
      }
      if (!inside(r) || furniture.some((f) => hits(f, r))) {
        el.style.visibility = "hidden"
        continue
      }
      placed.push(r)
      taken.push(r)
    }

    taken.push(...dots)
    list.sort((a, b) => Number(b.county === chosen.current) - Number(a.county === chosen.current))
    for (const pin of list) {
      const p = m.latLngToContainerPoint(pin.at)
      const w = pin.name.offsetWidth
      const h = pin.name.offsetHeight
      const spots: [number, number][] = [
        [11, -h / 2],
        [-11 - w, -h / 2],
        [-w / 2, -11 - h],
        [-w / 2, 11],
      ]
      const spot = spots.find(([dx, dy]) => {
        const r = { x: p.x + dx, y: p.y + dy, w, h }
        return inside(r) && !taken.some((t) => hits(t, r))
      })
      if (spot) {
        taken.push({ x: p.x + spot[0], y: p.y + spot[1], w, h })
        pin.name.style.left = `${7 + spot[0]}px`
        pin.name.style.top = `${7 + spot[1]}px`
      }
      pin.el.dataset.show = String(Boolean(spot))
    }
  }, [])

  // load Leaflet and draw the map once the section is near
  useEffect(() => {
    const el = mapEl.current
    const pinMap = pins.current
    const nameMap = names.current
    if (!el) return
    let cancelled = false
    const near = new IntersectionObserver(
      async (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        near.disconnect()
        const mod = await import("leaflet")
        const Lf = ((mod as unknown as { default?: L }).default ?? mod) as L
        if (cancelled || map.current) return
        lib.current = Lf

        const m = Lf.map(el, {
          zoomControl: false,
          scrollWheelZoom: false,
          // on touch screens one finger scrolls the page, two fingers zoom
          dragging: !window.matchMedia("(pointer: coarse)").matches,
          zoomSnap: 0.25,
          zoomDelta: 0.5,
          maxZoom: 13,
          attributionControl: true,
        })
        // a view first, so layers draw at once
        m.fitBounds(Lf.latLngBounds(allPoints()), padding())
        m.options.minZoom = Math.max(6, m.getZoom() - 1)
        m.attributionControl.setPrefix(false)

        // the streets, each tile recoloured as it arrives. A tile is 256 px and
        // reaches 1 px over its neighbours with its edge drawn twice, so no
        // hairline shows between them when the zoom isn't whole
        class Streets extends Lf.GridLayer {
          createTile({ x, y, z }: Leaflet.Coords, done: Leaflet.DoneCallback) {
            const tile = document.createElement("canvas")
            tile.width = tile.height = 258
            Object.assign(tile.style, { margin: "-1px", minWidth: "258px", minHeight: "258px" })
            const img = new Image()
            img.crossOrigin = "anonymous"
            img.src = `https://tile.openstreetmap.org/${z}/${x}/${y}.png`
            // decode(), not "load": Safari draws nothing from a picture it hasn't decoded
            img.decode().then(
              () => {
                const c = tile.getContext("2d", { willReadFrequently: true })
                if (!c) return done(new Error("no canvas"), tile)
                c.drawImage(img, 1, 1)
                const picture = c.getImageData(1, 1, 256, 256)
                toneMap(picture.data)
                c.putImageData(picture, 1, 1)
                c.drawImage(tile, 1, 1, 256, 1, 1, 0, 256, 1)
                c.drawImage(tile, 1, 256, 256, 1, 1, 257, 256, 1)
                c.drawImage(tile, 1, 0, 1, 258, 0, 0, 1, 258)
                c.drawImage(tile, 256, 0, 1, 258, 257, 0, 1, 258)
                done(undefined, tile)
              },
              (e: Error) => done(e, tile),
            )
            return tile
          }
        }
        new Streets({
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
        }).addTo(m)

        // the counties' names, written on the map near their cities (Saba
        // turned down tinted county areas: "I didn't like the division")
        const nameIcon = (text: string, extra = "") =>
          Lf.divIcon({
            className: "",
            iconSize: [0, 0],
            html: `<span aria-hidden="true" class="absolute block w-max max-w-[7.5rem] -translate-x-1/2 -translate-y-1/2 text-center font-display text-[15px] leading-[1] sm:max-w-[9.5rem] sm:text-[20px] ${extra}" style="color:${HAZELNUT};text-shadow:${HALO}">${text}</span>`,
          })
        const la = Lf.marker(losAngeles.label, {
          interactive: false,
          keyboard: false,
          icon: nameIcon(losAngeles.name),
        }).addTo(m)
        for (const county of counties) {
          const label = Lf.marker(county.label, {
            keyboard: false,
            icon: nameIcon(county.name, "cursor-pointer transition-opacity duration-500 data-[dim=true]:opacity-35"),
          })
            .on("click", () => setActive(county.id))
            .addTo(m)
          const labelEl = label.getElement()?.firstElementChild as HTMLElement | null
          if (labelEl) nameMap.set(county.id, labelEl)
        }
        laName.current = la.getElement()?.firstElementChild as HTMLElement | null

        // the 60-mile line from their FAQ, its name on its east side (always in view)
        Lf.circle([home.lat, home.lng], {
          radius: feeMiles * M_PER_MILE,
          color: ESPRESSO,
          weight: 1.5,
          opacity: 0.5,
          dashArray: "2 7",
          lineCap: "round",
          fill: false,
          interactive: false,
        }).addTo(m)
        const ring = Lf.marker([home.lat, home.lng + (feeMiles * M_PER_MILE) / (111_320 * Math.cos((home.lat * Math.PI) / 180))], {
          interactive: false,
          keyboard: false,
          icon: Lf.divIcon({
            className: "",
            iconSize: [0, 0],
            html: `<span aria-hidden="true" class="absolute -translate-x-1/2 -translate-y-1/2 rounded-[0.4rem] bg-paper px-2 py-[4px] font-sans text-[12px] leading-none font-semibold whitespace-nowrap" style="color:${HAZELNUT}">${feeMiles} miles</span>`,
          }),
        }).addTo(m)

        // home: their oval logo, olive on agave, as the guide prints its
        // sticker. On phones it is smaller and its name stands out over the
        // sea, so neither covers the cities along the coast.
        const small = m.getContainer().clientWidth < 560
        const [pinW, pinH] = small ? [44, 50] : [64, 73]
        const where = small
          ? "top-1/2 right-full mr-1.5 -translate-y-1/2"
          : "top-full left-1/2 mt-1.5 -translate-x-1/2"
        const homeMarker = Lf.marker([home.lat, home.lng], {
          keyboard: false,
          interactive: false,
          zIndexOffset: 1000,
          icon: Lf.divIcon({
            className: "",
            iconSize: [pinW, pinH],
            iconAnchor: [pinW / 2, pinH / 2],
            html: `<div aria-hidden="true" class="relative size-full">
              <img src="/brand/sweet-june-oval-logo-olive-on-agave.webp" alt="" class="block size-full max-w-none drop-shadow-[0_5px_7px_rgba(58,31,21,0.35)]" />
              <span class="absolute ${where} rounded-[0.4rem] bg-espresso px-2 py-[4px] font-sans text-[11.5px] leading-[1.15] font-semibold whitespace-nowrap text-milk shadow-[0_2px_8px_-3px_rgba(58,31,21,0.4)]">${small ? "Home" : `Home, ${home.name}`}</span>
            </div>`,
          }),
        }).addTo(m)

        for (const county of counties) {
          for (const c of county.cities) {
            const marker = Lf.marker([c.lat, c.lng], { keyboard: false, icon: cityIcon(Lf, c.name, c.href) }).addTo(m)
            const pin = marker.getElement()?.firstElementChild as HTMLElement | null
            const name = pin?.querySelector("a")
            if (pin && name) pinMap.set(c.href, { county: county.id, el: pin, name, at: [c.lat, c.lng] })
          }
        }

        const homeEl = homeMarker.getElement()?.firstElementChild as HTMLElement | null
        fixed.current = [homeEl, ...(homeEl ? [...homeEl.children] : []), ring.getElement()?.firstElementChild].filter(
          (x): x is HTMLElement => x instanceof HTMLElement,
        )
        m.on("zoomend moveend", placeNames)
        map.current = m
        placeNames()
        setReady(true)
      },
      { rootMargin: "700px 0px" },
    )
    near.observe(el)
    const onResize = () => placeNames()
    window.addEventListener("resize", onResize)
    return () => {
      cancelled = true
      near.disconnect()
      window.removeEventListener("resize", onResize)
      window.clearTimeout(hover.current)
      map.current?.remove()
      map.current = null
      pinMap.clear()
      nameMap.clear()
    }
    // padding reads the card's size when it runs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placeNames])

  // the chosen county: its cities and name stay, the rest fade, and the map
  // flies to it; none chosen: the whole area in view
  useEffect(() => {
    const m = map.current
    const Lf = lib.current
    if (!m || !Lf || !ready) return
    chosen.current = active
    for (const { county, el } of pins.current.values()) {
      el.dataset.on = String(county === active)
      el.dataset.dim = String(active !== null && county !== active)
    }
    for (const [id, el] of names.current) el.setAttribute("data-dim", String(active !== null && id !== active))
    const county = counties.find((c) => c.id === active)
    const points: [number, number][] = county
      ? [
          county.label,
          ...county.cities.map((x) => [x.lat, x.lng] as [number, number]),
          ...(county.id === "orange" ? [[home.lat, home.lng] as [number, number]] : []),
        ]
      : allPoints()
    const bounds = Lf.latLngBounds(points)
    const opts = { ...padding(), maxZoom: county ? 10.25 : 9 }
    if (still()) m.fitBounds(bounds, { ...opts, animate: false })
    else m.flyToBounds(bounds, { ...opts, duration: 1.1 })
    // padding reads the card's size when it runs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, ready])

  const choose = (id: string) => {
    window.clearTimeout(hover.current)
    setActive(id)
  }
  // on phones the list sits under the map: bring the map up if most of it is out of view
  const showMap = () => {
    const f = frame.current
    if (!f || wide()) return
    const r = f.getBoundingClientRect()
    const seen = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 72)
    if (seen < r.height / 2) f.scrollIntoView({ block: "start", behavior: still() ? "auto" : "smooth" })
  }
  const lean = (id: string) => {
    window.clearTimeout(hover.current)
    hover.current = window.setTimeout(() => setActive(id), 160)
  }
  const zoom = (step: 1 | -1) => {
    if (step > 0) map.current?.zoomIn()
    else map.current?.zoomOut()
  }
  const glow = (href: string, on: boolean) => {
    const pin = pins.current.get(href)
    if (pin) pin.el.dataset.hot = String(on)
  }

  return (
    <div className="relative">
      <div
        ref={frame}
        className="relative isolate scroll-mt-24 overflow-hidden rounded-[1.6rem] bg-oat-soft ring-1 ring-line/70 has-[.leaflet-container:focus-visible]:ring-2 has-[.leaflet-container:focus-visible]:ring-hazelnut">
        <div
          ref={mapEl}
          role="region"
          aria-label="Map of the counties and cities Sweet June serves, around Laguna Niguel"
          className="h-[20rem] w-full sm:h-[28rem] lg:h-[clamp(36rem,44vw,41rem)]"
          // until the tiles arrive; Leaflet's own grey would win over a class
          style={{ background: "#f4ede1" }}
        />
        <div ref={zoomBox} className="absolute right-4 bottom-9 z-[1000] flex flex-col overflow-hidden rounded-[0.8rem] bg-milk shadow-[0_8px_20px_-10px_rgba(58,31,21,0.5)] ring-1 ring-line/70">
          {(
            [
              ["Zoom in", "M8 3.5v9M3.5 8h9", 1],
              ["Zoom out", "M3.5 8h9", -1],
            ] as const
          ).map(([label, d, step]) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              onClick={() => zoom(step)}
              className="grid size-10 cursor-pointer place-items-center text-espresso transition-colors not-first:border-t not-first:border-line/70 hover:bg-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-hazelnut"
            >
              <svg aria-hidden viewBox="0 0 16 16" className="size-4">
                <path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          ))}
        </div>
      </div>

      {/* the counties: a glass card on the map on desktop, under it on phones */}
      <div
        ref={panel}
        className="sj-glass mt-5 rounded-[1.25rem] px-5 py-4 [--glass-tint:0.72] lg:absolute lg:top-5 lg:left-5 lg:z-10 lg:mt-0 lg:w-[23.5rem] lg:px-6 lg:py-5"
      >
        <ul className="divide-y divide-line/80">
          {counties.map((county: County) => {
            const on = active === county.id
            return (
              <li
                key={county.id}
                onPointerEnter={(e) => e.pointerType === "mouse" && lean(county.id)}
                onPointerLeave={() => window.clearTimeout(hover.current)}
                onFocusCapture={(e) => (e.target as HTMLElement).matches(":focus-visible") && choose(county.id)}
                className="py-3 first:pt-0.5 last:pb-1.5"
              >
                <h3>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      choose(county.id)
                      showMap()
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-[0.4rem] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hazelnut"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "size-2.5 shrink-0 rounded-full ring-2 transition-colors duration-300",
                        on ? "bg-honey ring-honey/30" : "bg-agave/50 ring-transparent",
                      )}
                    />
                    <span className="font-display text-[1.3rem] leading-tight text-espresso">{county.name}</span>
                  </button>
                </h3>
                <p className="mt-1 pl-5 text-[0.88rem] leading-[1.6] text-ink-2">
                  {county.cities.map((c, i) => (
                    <Fragment key={c.href}>
                      <a
                        href={c.href}
                        onPointerEnter={() => glow(c.href, true)}
                        onPointerLeave={() => glow(c.href, false)}
                        onFocus={() => glow(c.href, true)}
                        onBlur={() => glow(c.href, false)}
                        className="text-hazelnut underline decoration-agave/35 underline-offset-[3px] transition-colors hover:decoration-hazelnut"
                      >
                        {c.name}
                      </a>
                      {i < county.cities.length - 1 ? ", " : null}
                    </Fragment>
                  ))}
                  <br />
                  <a
                    href={county.href}
                    className="text-[0.82rem] font-semibold text-hazelnut underline decoration-agave/35 underline-offset-[3px] hover:decoration-hazelnut"
                  >
                    {county.all ?? `All of ${county.name}`}
                  </a>
                </p>
              </li>
            )
          })}
        </ul>
        <div className="mt-1.5 flex items-center justify-between gap-4 border-t border-line/80 pt-3">
          <p className="text-[0.82rem] text-ink-2">{serviceFee}</p>
          {active && (
            <button
              type="button"
              onClick={() => setActive(null)}
              className="shrink-0 cursor-pointer rounded-[0.3rem] text-[0.82rem] font-semibold text-hazelnut underline decoration-agave/35 underline-offset-[3px] hover:decoration-hazelnut focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hazelnut"
            >
              All areas
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
