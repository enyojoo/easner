import type { FaqItem } from "../types"

export const affiliatesMetadata = {
  title: "Easner Affiliate Program",
  description: "Earn 20% of what the businesses you refer pay Easner, for 12 months. Paid monthly in US dollars, straight into your own Easner account.",
}

export const affiliatesFaq: FaqItem[] = [
  {
    question: "Can I join if I live outside the US?",
    answer: "Yes, wherever you can open an Easner account. You'll need one to join, because that's where we pay you.",
  },
  {
    question: "Do I need to be an Easner customer?",
    answer: "No. You'll be asked to open an Easner account to receive your earnings.",
  },
  {
    question: "What tax forms do I need?",
    answer: "You sign a W-9 or W-8BEN once in the Easner app before your first payment.",
  },
  {
    question: "How is this different from becoming a white-label partner?",
    answer:
      "Affiliates share a link and Easner serves the customer. White-label partners run Easner under their own brand. See the White-label page.",
  },
]

export const AFFILIATE_APPLY_URL = "https://affiliate.easner.com/apply"
export const AFFILIATE_TERMS_URL = "https://affiliate.easner.com/terms"
