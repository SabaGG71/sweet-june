"use client"

import Image from "next/image"
import { useRef, useState, useTransition, type ReactNode } from "react"
import { sendBooking } from "@/app/bookthecart/actions"
import {
  bookingErrors,
  bookingSchema,
  eventTypes,
  longDate,
  readBooking,
  type BookingErrors,
  type BookingField,
  type BookingResult,
} from "@/lib/booking"
import { site } from "@/lib/site"
import { cn } from "@/lib/utils"

// The contact page's booking form (Saba, 2026-12-14: Resend + zod; after a
// narrow column, a long form and a letter, Saba picked "photo + form": a big
// photo of the cart beside a simple, roomy form). Labels above the fields,
// two to a row, only what a quote needs (lib/booking.ts). Nothing is flagged
// while you type; on send every problem shows under its field, the first
// takes focus, and a flagged field is checked again as you fix it. The same
// zod schema checks it on the server, which emails it by Resend
// (app/bookthecart/actions.ts); once sent the form gives way to a thank-you.

// the fields in the order they sit here, so focus goes to the first problem
const onPage: BookingField[] = ["name", "email", "phone", "eventType", "date", "guests", "location", "message"]

// how long the form took to fill in, from the first focus (a bot is quicker)
const clock = () => Date.now()

const ERROR = "#9c4426"
const control =
  "mt-2 block w-full rounded-[0.85rem] border border-line bg-milk px-4 text-[1rem] text-ink shadow-[0_1px_2px_rgba(58,31,21,0.04)] transition-colors placeholder:text-ink-3/70 hover:border-agave/70 focus-visible:border-hazelnut focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-hazelnut aria-[invalid=true]:border-[#9c4426] aria-[invalid=true]:bg-[#fdf6f2]"

const check = (fd: FormData): BookingErrors => {
  const parsed = bookingSchema.safeParse(readBooking(fd))
  return parsed.success ? {} : bookingErrors(parsed.error)
}

export function BookingForm() {
  const form = useRef<HTMLFormElement>(null)
  const started = useRef(0)
  const [errors, setErrors] = useState<BookingErrors>({})
  const [result, setResult] = useState<BookingResult | null>(null)
  const [sent, setSent] = useState<{ email: string; date: string } | null>(null)
  const [pending, start] = useTransition()

  const focusFirst = (found: BookingErrors) => {
    const first = onPage.find((f) => found[f])
    if (first) requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus())
  }

  // a field that has been flagged is checked again as it changes
  const onChange = (e: React.FormEvent<HTMLFormElement>) => {
    const name = (e.target as HTMLInputElement).name as BookingField
    if (!form.current || !(name in errors)) return
    const now = check(new FormData(form.current))
    setErrors((prev) => {
      const next = { ...prev }
      if (now[name]) next[name] = now[name]
      else delete next[name]
      return next
    })
  }

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (pending) return
    const fd = new FormData(e.currentTarget)
    const found = check(fd)
    setErrors(found)
    setResult(null)
    if (Object.keys(found).length) {
      focusFirst(found)
      return
    }
    fd.set("t", String(started.current ? clock() - started.current : 0))
    start(async () => {
      const res = await sendBooking(fd)
      if (res.status === "invalid") {
        setErrors(res.errors)
        focusFirst(res.errors)
      }
      if (res.status === "sent") setSent({ email: String(fd.get("email")), date: String(fd.get("date")) })
      setResult(res)
    })
  }

  const field = (name: BookingField) => ({
    id: `booking-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `booking-${name}-error` : undefined,
  })

  if (result?.status === "sent" && sent) return <ThankYou email={sent.email} date={sent.date} preview={Boolean(result.preview)} />

  return (
    <form
      ref={form}
      method="post"
      noValidate
      onSubmit={onSubmit}
      onChange={onChange}
      onFocus={() => {
        if (!started.current) started.current = clock()
      }}
      aria-label="Booking form"
      className="relative grid gap-x-5 gap-y-5 sm:grid-cols-2"
    >
      <Field label="Name or company" name="name" error={errors.name} className="sm:col-span-2">
        <input {...field("name")} type="text" autoComplete="name" required className={cn(control, "h-[3.25rem]")} />
      </Field>
      <Field label="Email" name="email" error={errors.email}>
        <input {...field("email")} type="email" inputMode="email" autoComplete="email" spellCheck={false} required className={cn(control, "h-[3.25rem]")} />
      </Field>
      <Field label="Phone" optional name="phone" error={errors.phone}>
        <input {...field("phone")} type="tel" autoComplete="tel" className={cn(control, "h-[3.25rem]")} />
      </Field>
      <Field label="Type of event" name="eventType" error={errors.eventType}>
        <div className="relative">
          <select
            {...field("eventType")}
            required
            defaultValue=""
            className={cn(control, "h-[3.25rem] cursor-pointer appearance-none pr-11 invalid:text-ink-3/80 [&>option]:bg-milk [&>option]:text-ink")}
          >
            <option value="" disabled>
              Pick one
            </option>
            {eventTypes.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <svg aria-hidden viewBox="0 0 16 16" className="pointer-events-none absolute right-4 bottom-[1.2rem] size-3.5 text-hazelnut">
            <path d="M3.5 6 8 10.5 12.5 6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </Field>
      <Field label="Date of event" name="date" error={errors.date}>
        <input
          {...field("date")}
          type="date"
          required
          className={cn(control, "h-[3.25rem] appearance-none [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-50")}
        />
      </Field>
      <Field label="Number of guests" name="guests" error={errors.guests}>
        <input {...field("guests")} type="number" inputMode="numeric" min={1} step={1} placeholder="About how many?" autoComplete="off" required className={cn(control, "h-[3.25rem]")} />
      </Field>
      <Field label="Event location" name="location" error={errors.location}>
        <input {...field("location")} type="text" placeholder="City or zip code" autoComplete="off" required className={cn(control, "h-[3.25rem]")} />
      </Field>
      <Field label="Tell us about your event" optional name="message" error={errors.message} className="sm:col-span-2">
        <textarea
          {...field("message")}
          rows={3}
          placeholder="Timing, a signature drink, branded cups…"
          className={cn(control, "min-h-[6.5rem] resize-y py-3.5 leading-[1.55]")}
        />
      </Field>

      {/* left empty by people; bots fill it in */}
      <div aria-hidden className="absolute left-[-9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {result?.status === "failed" && (
        <p role="alert" className="rounded-[0.85rem] bg-[#f6e6dc] px-4 py-3 text-[0.93rem] leading-[1.55] text-[#7d3820] sm:col-span-2">
          Sorry, your request didn’t go through. Please try again, or call or text{" "}
          <a href={`tel:${site.phone.tel}`} className="font-semibold whitespace-nowrap underline underline-offset-2">
            {site.phone.display}
          </a>{" "}
          or email{" "}
          <a href={`mailto:${site.email}`} className="font-semibold underline underline-offset-2">
            {site.email}
          </a>
          .
        </p>
      )}

      <div className="mt-1 flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:gap-5">
        <button
          type="submit"
          aria-disabled={pending || undefined}
          className="group/send inline-flex h-14 shrink-0 items-center justify-center gap-2.5 rounded-[0.85rem] bg-hazelnut px-7 text-[1.02rem] font-medium whitespace-nowrap text-milk max-[22rem]:px-4 transition-[background-color,transform] duration-200 hover:bg-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hazelnut active:translate-y-px aria-disabled:cursor-progress aria-disabled:bg-espresso max-sm:w-full"
        >
          {pending ? "Sending your request…" : "Send my booking request"}
          {!pending && (
            <svg aria-hidden viewBox="0 0 16 16" className="size-3.5 transition-transform duration-200 group-hover/send:translate-x-0.5">
              <path d="M2.5 8h10M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>
        <p className="text-[0.92rem] leading-[1.5] text-balance text-ink-2 max-sm:text-center">We’ll email you a free custom quote within 24 hours.</p>
      </div>
      <p className="sr-only" aria-live="polite">
        {pending ? "Sending your request" : ""}
      </p>
    </form>
  )
}

function Field({
  label,
  name,
  optional,
  error,
  className,
  children,
}: {
  label: string
  name: BookingField
  optional?: boolean
  error?: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={`booking-${name}`} className="text-[0.92rem] font-medium text-espresso">
          {label}
        </label>
        {optional && <span className="text-[0.8rem] text-ink-3">Optional</span>}
      </div>
      {children}
      {error && (
        <p id={`booking-${name}-error`} className="mt-1.5 flex items-start gap-1.5 text-[0.86rem] leading-snug" style={{ color: ERROR }}>
          <svg aria-hidden viewBox="0 0 16 16" className="mt-[0.15rem] size-3.5 shrink-0">
            <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <path d="M8 4.6v4.2M8 11.2v.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          {error}
        </p>
      )}
    </div>
  )
}

function ThankYou({ email, date, preview }: { email: string; date: string; preview: boolean }) {
  return (
    <div className="rounded-[1.6rem] bg-milk px-6 py-10 text-center ring-1 ring-line/70 sm:px-10" role="status">
      <Image src="/brand/drawings/cheers-espresso.webp" alt="" aria-hidden width={784} height={557} unoptimized className="mx-auto h-[5.5rem] w-auto" />
      <h2 ref={(el) => el?.focus()} tabIndex={-1} className="mt-4 font-display text-[clamp(2.4rem,4.6vw,3.1rem)] leading-[1.05] text-espresso outline-none">
        Thank You!
      </h2>
      <p className="mx-auto mt-4 max-w-[30rem] text-[1.05rem] leading-[1.7] text-pretty text-ink-2">
        We have your request for {longDate(date)}. Your custom quote will be ready in 24 hours or less, and we’ll email it to{" "}
        <span className="font-semibold break-all text-espresso">{email}</span>.
      </p>
      <p className="mt-3 text-[0.98rem] leading-[1.6] text-ink-2">
        Questions in the meantime? Call or text{" "}
        <a href={`tel:${site.phone.tel}`} className="font-semibold whitespace-nowrap text-hazelnut underline decoration-hazelnut/30 underline-offset-4 hover:decoration-hazelnut">
          {site.phone.display}
        </a>
        .
      </p>
      <p className="mt-6 font-display text-[1.35rem] text-espresso">Alexis &amp; Zach</p>
      {preview && (
        <p className="mx-auto mt-5 max-w-88 rounded-[0.7rem] bg-honey-soft/60 px-3 py-2 text-[0.8rem] text-ink-2">
          Preview only: Resend isn’t connected yet, so no email went out.
        </p>
      )}
    </div>
  )
}
