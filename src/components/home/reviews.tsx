import { proof } from "@/lib/proof"
import { firstReview, googleReviewsUrl, reviewGroups } from "@/lib/reviews"
import { ReviewsBoard } from "./reviews-board"

// Reviews (Saba, 2026-12-08: real reviews, creative). Their menu sign as a
// pane of glass that lists phrases from real Google reviews; the whole review
// shows beside it. Rating and count from proof.ts, never rounded up.
export function Reviews() {
  const google = proof.google
  if (!google) return null
  return (
    <section aria-labelledby="reviews-title" className="px-5 pt-16 pb-20 sm:px-8 lg:px-10 lg:pt-24 lg:pb-28">
      <div className="mx-auto max-w-[86rem]">
        <ReviewsBoard
          groups={reviewGroups}
          first={firstReview}
          google={{ rating: google.rating, count: google.count, url: googleReviewsUrl }}
        />
      </div>
    </section>
  )
}
