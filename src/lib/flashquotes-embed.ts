// FlashQuotes' own embed script (https://app.flashquotes.com/embed.js, read on
// 2026-12-09: 8,591 bytes, the same file the old Squarespace site loads), line
// for line, for one case only: on a "localhost" page embed.js points the form
// at the page's own origin, so on `next dev` the form would be our own 404.
// Everywhere else (127.0.0.1, a phone on the network, a preview, the live
// site) components/home/flash-quotes.tsx loads the real script.
//
// What it does, as embed.js does: builds the form's iframe, hands the form the
// page it sits on (address, referrer, UTM and ad click ids, the Google
// Analytics client and session ids) so the lead is credited to its source,
// follows the form's redirect after a quote is sent, passes the form's
// analytics events to this page's dataLayer and gtag, and sizes the iframe to
// each step of the form. If FlashQuotes changes embed.js, change this too.
// Never submit a test quote: it lands in Sweet June's pipeline as a real lead.

const ORIGIN = "https://app.flashquotes.com"

const MARKETING_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "gbraid",
  "wbraid",
  "fbclid",
  "msclkid",
  "ttclid",
  "li_fat_id",
  "rdt_cid",
] as const

type Analytics = {
  dataLayer?: Record<string, unknown>[]
  gtag?: (...args: unknown[]) => void
}

function marketingParams(url: string) {
  try {
    const params = new URL(url).searchParams
    const out: Record<string, string> = {}
    for (const key of MARKETING_KEYS) {
      const value = params.get(key)
      if (value) out[key] = value
    }
    return out
  } catch {
    return {}
  }
}

function gaClientId() {
  const cookie = document.cookie.split("; ").find((c) => c.startsWith("_ga="))
  if (!cookie) return undefined
  const parts = cookie.split(".")
  return parts.length < 4 ? undefined : parts.slice(2).join(".")
}

function gaSessionId() {
  const cookie = document.cookie.split("; ").find((c) => c.startsWith("_ga_"))
  if (!cookie) return undefined
  const value = cookie.split("=")[1]
  if (!value) return undefined
  const gs2 = value.match(/(?:^|[.$])s(\d{4,})/)
  if (gs2?.[1]) return gs2[1]
  const parts = value.split(".")
  // GA4's older session cookie: GS1.1.<session id>...
  if (parts.length >= 3 && /^\d{4,}$/.test(parts[2])) return parts[2]
  return parts.find((p) => /^\d{4,}$/.test(p))
}

// Google's click cookies, listed in URL priority (which also breaks ties)
const GOOGLE_CLICK_COOKIES = [
  { name: "_gcl_aw", key: "gclid" },
  { name: "_gcl_ag", key: "gbraid" },
  { name: "_gcl_gb", key: "wbraid" },
] as const

// The newest Google ad click saved by the Google tag, read the way the tag
// writes it
function googleClickIdCookie(): Record<string, string> {
  let newest: { rank: number; id: string; seconds: number } | null = null
  for (const cookie of document.cookie.split("; ")) {
    const eq = cookie.indexOf("=")
    const name = cookie.slice(0, eq)
    const rank = GOOGLE_CLICK_COOKIES.findIndex((c) => c.name === name)
    if (rank === -1) continue
    const parts = cookie.slice(eq + 1).split(".")
    let id: string | undefined = parts[2]
    let time: string | undefined = parts[1]
    if (name === "_gcl_ag") {
      // "2.<n>.k<id>$i<seconds>$...", "$" sometimes written as %24
      if (parts[0] !== "2" || parts.length !== 3) continue
      const fields: Record<string, string> = {}
      for (const field of parts[2].split(/\$|%24/i)) fields[field.charAt(0)] = field.slice(1)
      id = fields.k
      time = fields.i
    } else if (parts[0] !== "GCL") {
      continue
    }
    if (!/^[\w-]+$/.test(id || "") || !/^[1-9]\d*$/.test(time || "")) continue
    const seconds = Number(time)
    if (!newest || seconds > newest.seconds || (seconds === newest.seconds && rank < newest.rank)) {
      newest = { rank, id: id as string, seconds }
    }
  }
  return newest ? { [GOOGLE_CLICK_COOKIES[newest.rank].key]: newest.id } : {}
}

/** Puts the quote form in `host`; returns a function that takes it out again. */
export function mountFlashQuotesEmbed(host: HTMLElement, formId: string, title: string) {
  const embedInstanceId = `fq-embed-${formId}-${Math.random().toString(36).slice(2, 10)}`

  const context = () => {
    const parentUrl = window.location.href
    const params = marketingParams(parentUrl)
    // a click id in the address is this visit's click; the cookie is a fallback
    const clickInUrl = params.gclid || params.gbraid || params.wbraid
    return {
      embedInstanceId,
      parentUrl,
      parentReferrer: document.referrer || undefined,
      parentOrigin: window.location.origin,
      gaClientId: gaClientId(),
      gaSessionId: gaSessionId(),
      ...params,
      ...(clickInUrl ? {} : googleClickIdCookie()),
    }
  }

  const iframe = document.createElement("iframe")
  iframe.src = `${ORIGIN}/forms/public/quote/${formId}`
  iframe.title = title
  Object.assign(iframe.style, {
    border: "none",
    width: "100%",
    minWidth: "316px",
    maxWidth: "400px",
    height: "100%",
    minHeight: "500px",
    backgroundColor: "transparent",
    display: "block",
    margin: "0 auto",
    padding: "0",
  })

  const sendContext = (target: Window | null) => {
    if (!target) return
    try {
      target.postMessage({ type: "FLASHQUOTES_EMBED_CONTEXT", payload: context() }, ORIGIN)
    } catch {
      // still on about:blank; the load event and the form's request send it later
    }
  }

  const onLoad = () => sendContext(iframe.contentWindow)
  iframe.addEventListener("load", onLoad)

  const onMessage = (event: MessageEvent) => {
    if (event.origin !== ORIGIN || event.source !== iframe.contentWindow) return
    const data = event.data as { type?: string; [k: string]: unknown } | null
    if (!data || typeof data !== "object") return
    if (data.type === "FLASHQUOTES_EMBED_CONTEXT_REQUEST") {
      sendContext(event.source as Window)
    } else if (data.type === "REDIRECT") {
      // the thank-you page FlashQuotes sends people to after a quote, if one is set
      const url = String(data.url ?? "")
      if (/^https?:\/\//i.test(url) && window.top) window.top.location.href = url
    } else if (data.type === "FLASHQUOTES_ANALYTICS") {
      const w = window as unknown as Analytics
      const fields = (data.data ?? {}) as Record<string, unknown>
      w.dataLayer = w.dataLayer || []
      w.dataLayer.push({ event: data.event, ...fields })
      if (typeof w.gtag === "function") {
        const params: Record<string, unknown> = { ...fields, transport_type: "beacon" }
        if (data.measurementId) params.send_to = data.measurementId
        w.gtag("event", data.event, params)
      }
    } else if (data.type === "RESIZE" && Number(data.height)) {
      const height = Math.min(Math.max(Number(data.height), 435), 650)
      iframe.style.height = `${height}px`
      iframe.style.minHeight = "435px"
      iframe.style.maxHeight = "650px"
    }
  }
  window.addEventListener("message", onMessage)

  // one early send, in case the form is ready before its load event
  const early = window.setTimeout(() => sendContext(iframe.contentWindow), 0)

  host.appendChild(iframe)

  return () => {
    window.clearTimeout(early)
    window.removeEventListener("message", onMessage)
    iframe.removeEventListener("load", onLoad)
    iframe.remove()
  }
}
