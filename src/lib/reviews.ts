// Real Google reviews of Sweet June Coffee, word for word, all still live on
// their Google Business Profile (checked 2026-12-08; research and the full
// list in claude-scratch/sweet-june/proof/proof.json). Names as Google shows
// them. `line` is a phrase cut from the review itself: it is what the
// reviews sign shows, and it is underlined inside the full review. Emojis and
// Dana's sign-off are left out; no word is changed. `event` comes from the
// review, or from Sweet June's own reply to it.
export type Review = {
  id: string
  line: string
  name: string
  role?: string
  event: string
  date: string
  text: string[]
}

export type ReviewGroup = { label: string; reviews: Review[] }

// Laid out like the menu sign at their cart: two headings, four lines and three.
export const reviewGroups: ReviewGroup[] = [
  {
    label: "Weddings & showers",
    reviews: [
      {
        id: "dana",
        line: "the highlight of the reception",
        name: "Dana",
        role: "Parent of the bride",
        event: "Daughter's wedding",
        date: "2026-07-02",
        text: [
          "I highly recommend Sweet June Coffee! They were an absolute hit at my daughter's wedding. The coffee was delicious, beautifully presented, and made to order with so many great options for our guests. Zach and Alexis were friendly and professional.",
          "From the planning process to the day of the event, communication was excellent. I didn't have to worry about the set up, as they coordinated with the wedding planner. So many of our guests commented on how much they loved having a specialty coffee bar. Honestly, some of the guests even mentioned it was the highlight of the reception!",
          "If you're looking for a specialty coffee vendor for your wedding or special event, I highly recommend Sweet June Coffee!",
        ],
      },
      {
        id: "amanda-s",
        line: "simply the best",
        name: "Amanda S.",
        event: "Bridal shower",
        date: "2025-08-13",
        text: [
          "I can not say enough positive things about Sweet June Coffee. From the outset, Alexis and Zach were phenomenal to work with. They patiently answered all of my questions, made a custom sign for my bridal shower, and threw in extra drinks like matcha and tea that I hadn't even thought about. They even came early and kindly applied custom stickers to all of the coffee cups for the extra personal touch. And above all, the coffee was absolutely amazing. My guests raved about them. Don't hire anyone else for your coffee needs. Sweet June, Alexis, and Zach are simply the best. I want them at every event!",
        ],
      },
      {
        id: "charlene-n",
        line: "20 out of 10",
        name: "Charlene N.",
        event: "Baby shower",
        date: "2025-11-26",
        text: [
          "Sweet June Coffee is 20 out of 10! They were such a great addition to our baby shower and our guests really appreciated having them there. Their coffee, matcha, and syrups were so exceptionally delicious that I wish they were my local coffee shop too! Also, booking and planning with Alexis was a breeze. I would definitely hire them again for future events and I know my friends plan to as well since trying them at our shower.",
        ],
      },
      {
        id: "daniela-b",
        line: "just perfect",
        name: "Daniela B.",
        event: "Baby shower, Palm Springs area",
        date: "2026-08-26",
        text: [
          "My husband and I were looking for a coffee catering service for our baby shower, and Sweet June was just perfect! :) From the moment we booked, their prices, menu, and offerings were all super transparent. Alexis was so easy to communicate with and was in contact with me leading up to the event on what we wanted. They came out all the way to our home in the Palm Springs area on a hot summer day to help us out which was even more amazing! Our guests absolutely loved their mobile barista cart (I definitely had a couple drinks...sorry baby lol!). I truly cannot recommend them enough and hope to book them again for special life moments (hopefully not in the summer lol!) thanks again for making our special day even that much sweeter :)",
        ],
      },
    ],
  },
  {
    label: "Corporate & birthdays",
    reviews: [
      {
        id: "patricia-o",
        line: "warm and professional",
        name: "Patricia O.",
        event: "Client event",
        date: "2026-08-18",
        text: [
          "We hired Sweet June Coffee to run a coffee pop-up for us at a client event. What a great coffee cart service! They were responsive, showed up on time, friendly with our clients, and super efficient. They were warm and professional. I highly recommend and will definitely keep them in our list of go-to vendors in Southern California.",
        ],
      },
      {
        id: "alexa",
        line: "the perfect pick me up",
        name: "Alexa",
        event: "Corporate event",
        date: "2026-05-19",
        text: [
          "We hired Sweet June Coffee for a corporate event and it went great! They were on time, friendly, professional and the custom latte art and branding was so cute. Coffee was delicious and the perfect pick me up for the team!",
        ],
      },
      {
        id: "jessica-p",
        line: "chefs kiss",
        name: "Jessica P.",
        event: "Niece's first birthday",
        date: "2026-01-11",
        text: [
          "Sweet June was the perfect barista vendor for our niece’s 1st “Farmers Market” Birthday party! Their Honey Cinnamon Latte was chefs kiss",
        ],
      },
    ],
  },
]

// Since 2026-12-17, when Alexis and Zach chose to lead with corporate events,
// the second heading reads Corporate & birthdays with the two corporate
// reviews first, and the sign opens on Patricia's client event (before:
// Charlene's "20 out of 10")
export const firstReview = "patricia-o"

export const googleReviewsUrl = "https://search.google.com/local/reviews?placeid=ChIJL3DQ-JeobAsR-PbeKo64Ekg&q=Sweet+June+Coffee+Orange+County+CA&hl=en&gl=US"
