import { z } from "zod"

// The contact page's booking form (Saba, 2026-12-14: "a form with Resend,
// use zod", then "too big"): only what a quote needs, taken from the old
// site's booking form (Name/Company, Email, Phone, Type of Event, Event
// Location, Date, Number of Guests, Message). One schema checks it twice: in
// the browser before sending, and again in the server action
// (app/bookthecart/actions.ts) that emails it by Resend.

// corporate first since 2026-12-17 (Alexis and Zach want more corporate bookings)
export const eventTypes = [
  "Corporate or office event",
  "Brand activation",
  "Conference or expo",
  "Wedding",
  "Baby or bridal shower",
  "Private party",
  "School or college",
  "Non-profit",
  "Church event",
  "Retail",
  "Other",
] as const

// a day's grace, so an evening in California never reads as "yesterday" to
// a server on UTC
const notPast = (iso: string) => iso >= new Date(Date.now() - 36 * 3600 * 1000).toISOString().slice(0, 10)
const digits = (s: string) => s.replace(/\D/g, "").length

export const bookingSchema = z.object({
  name: z.string().trim().min(2, { error: "Please add your name." }).max(120, { error: "That name is a little long." }),
  eventType: z.enum(eventTypes, { error: "Please pick the kind of event." }),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Please pick a date." })
    .refine(notPast, { error: "Please pick a date still to come." }),
  guests: z.coerce
    .number({ error: "Please add a guest count." })
    .int({ error: "Please use a whole number of guests." })
    .min(1, { error: "Please add a guest count." })
    .max(10000, { error: "Please check the guest count." }),
  location: z.string().trim().min(2, { error: "Please add a city or zip code." }).max(200, { error: "Please keep the place short." }),
  email: z.email({ error: "Please add a working email." }).max(200),
  phone: z
    .string()
    .trim()
    .max(30, { error: "That phone number is a little long." })
    .refine((v) => !v || (digits(v) >= 7 && digits(v) <= 15), { error: "Please check the phone number." }),
  message: z.string().trim().max(2000, { error: "Please keep the note under 2,000 characters." }),
})

export type Booking = z.infer<typeof bookingSchema>
export type BookingField = keyof Booking
export type BookingErrors = Partial<Record<BookingField, string>>

/** the fields in the order they sit on the page */
export const bookingOrder = Object.keys(bookingSchema.shape) as BookingField[]

export type BookingResult =
  | { status: "sent"; preview?: boolean }
  | { status: "invalid"; errors: BookingErrors }
  | { status: "failed" }

/** the form's values, as the schema reads them */
export function readBooking(fd: FormData) {
  const text = (k: string) => String(fd.get(k) ?? "")
  return {
    name: text("name"),
    eventType: text("eventType"),
    date: text("date"),
    guests: text("guests").trim(),
    location: text("location"),
    email: text("email").trim(),
    phone: text("phone"),
    message: text("message"),
  }
}

/** the first message for every field that failed */
export function bookingErrors(error: z.ZodError): BookingErrors {
  const out: BookingErrors = {}
  for (const issue of error.issues) {
    const key = issue.path[0] as BookingField | undefined
    if (key && !out[key]) out[key] = issue.message
  }
  return out
}

/** "Saturday, June 13, 2027" */
export function longDate(iso: string) {
  const d = new Date(`${iso}T12:00:00`)
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })
}
