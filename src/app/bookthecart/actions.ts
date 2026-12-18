"use server"

import { Resend } from "resend"
import { site } from "@/lib/site"
import { bookingErrors, bookingSchema, longDate, readBooking, type Booking, type BookingResult } from "@/lib/booking"

// Sends a booking request from the contact page to Sweet June by Resend.
// Set in Vercel (and .env.local to try it locally):
//   RESEND_API_KEY      the Resend API key
//   BOOKING_TO_EMAIL    where requests go (comma-separate several); without
//                       it they go to the site's own email, the address
//                       Alexis and Zach asked for on 2026-12-17
//   BOOKING_FROM_EMAIL  a sender on a domain verified in Resend, such as
//                       "Sweet June Coffee <bookings@sweetjunecoffee.com>";
//                       without it Resend's test sender is used, which only
//                       delivers to the Resend account's own address
// With no key in development the request is only logged, so the form can be
// tried without sending anything; on the live site it says it failed and
// points to the phone number and email instead.
// Every request is checked again here with the form's own schema; the hidden
// "website" field and a form filled in under three seconds mark a bot, which
// is told "sent" and nothing goes out.
export async function sendBooking(fd: FormData): Promise<BookingResult> {
  const filledIn = Number(fd.get("t"))
  if (String(fd.get("website") ?? "").trim() || !(filledIn >= 3000)) return { status: "sent" }

  const parsed = bookingSchema.safeParse(readBooking(fd))
  if (!parsed.success) return { status: "invalid", errors: bookingErrors(parsed.error) }
  const b = parsed.data

  const key = process.env.RESEND_API_KEY
  const to = (process.env.BOOKING_TO_EMAIL?.trim() || site.email).split(",").map((s) => s.trim()).filter(Boolean)
  if (!key || !to.length) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[booking] Resend is not set up yet, so nothing was sent:", b)
      return { status: "sent", preview: true }
    }
    console.error("[booking] RESEND_API_KEY is missing, a booking request was not sent")
    return { status: "failed" }
  }

  try {
    const { error } = await new Resend(key).emails.send({
      from: process.env.BOOKING_FROM_EMAIL || `${site.name} <onboarding@resend.dev>`,
      to,
      replyTo: b.email,
      subject: `Booking request: ${b.eventType}, ${longDate(b.date)}, ${b.guests} guests (${b.name})`,
      html: html(b),
      text: rows(b)
        .map(([k, v]) => `${k}: ${v}`)
        .join("\n"),
    })
    if (error) {
      console.error("[booking] Resend refused the email:", error)
      return { status: "failed" }
    }
    return { status: "sent" }
  } catch (e) {
    console.error("[booking] Resend could not be reached:", e)
    return { status: "failed" }
  }
}

function rows(b: Booking): [string, string][] {
  const all: [string, string][] = [
    ["Name or company", b.name],
    ["Email", b.email],
    ["Phone", b.phone],
    ["Event", b.eventType],
    ["Date", longDate(b.date)],
    ["Guests", String(b.guests)],
    ["Location", b.location],
    ["About the day", b.message],
  ]
  return all.filter(([, v]) => v)
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

function html(b: Booking) {
  const body = rows(b)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:10px 16px 10px 0;color:#78604f;font-size:13px;vertical-align:top;white-space:nowrap">${esc(k)}</td>` +
        `<td style="padding:10px 0;color:#3a1f15;font-size:15px;line-height:1.5;white-space:pre-wrap">${esc(v)}</td></tr>`,
    )
    .join("")
  return (
    `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;background:#faf6ed;padding:24px">` +
    `<div style="max-width:560px;margin:0 auto;background:#fffcf6;border:1px solid #ddd2c2;border-radius:14px;padding:24px 28px">` +
    `<p style="margin:0 0 4px;color:#6b492e;font-size:14px;font-weight:600">New booking request</p>` +
    `<h1 style="margin:0 0 16px;color:#3a1f15;font-size:22px;font-weight:600">${esc(b.name)}, ${esc(b.eventType)}</h1>` +
    `<table style="border-collapse:collapse;width:100%">${body}</table>` +
    `<p style="margin:20px 0 0;color:#78604f;font-size:13px">Reply to this email to answer ${esc(b.name)} directly.</p>` +
    `</div></div>`
  )
}
