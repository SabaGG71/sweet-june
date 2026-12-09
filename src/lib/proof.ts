// Proof printed on the site. Filled only from sources we can point to
// (house rule 11: short, true, never invented). Google numbers: read from the
// business profile, with the date they were read.
export type GoogleProof = { rating: number; count: number; checked: string; url?: string }

export const proof: { google: GoogleProof | null } = {
  // Sweet June Coffee's Google Business Profile, read 2026-12-08: 5.0 from 58
  // reviews (57 five-star, 1 four-star). Say "58 reviews", never "58 five-star".
  google: { rating: 5, count: 58, checked: "2026-12-08" },
}
