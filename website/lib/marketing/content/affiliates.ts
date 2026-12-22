import type { FaqItem, ProductPageContent } from "../types"

const commissionLine =
  "Earn 20% of net revenue from each referred account, for 12 months. Paid monthly in US dollars, straight into your own Easner account."

export const affiliatesMetadata = {
  title: "Easner Affiliate Program",
  description: commissionLine,
}

export const affiliatesProgramTerms = "Program terms apply, and Easner can change or end the program with notice."

export const AFFILIATE_APPLY_URL = "https://affiliate.easner.com/apply"

const affiliatesFaq: FaqItem[] = [
  {
    question: "What is net revenue?",
    answer:
      "It's what Easner earns from the account after the costs of our banking partners and payment providers, refunds and chargebacks are taken out. You earn 20% of it for 12 months.",
  },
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
    question: "When do I get paid?",
    answer: "Paid monthly, 60 days after the month closes, from $20. Earnings arrive in your Easner account through Easner Connect.",
  },
  {
    question: "How is this different from becoming a white-label partner?",
    answer:
      "Affiliates share a link and Easner serves the customer. White-label partners run Easner under their own brand. See the White-label page.",
    links: [{ label: "See the White-label page", href: "/white-label" }],
  },
]

export const affiliatesContent: ProductPageContent = {
  metadata: affiliatesMetadata,
  lastReviewed: "2026-12-21",
  keyFacts: [
    { label: "Commission", value: "20% of net revenue from each referred account for 12 months" },
    { label: "Tracking", value: "90-day tracking window from the last click on your link" },
    { label: "When it counts", value: "Earnings count once the referred account is verified and pays its first fee" },
    { label: "Payout", value: "Paid monthly, 60 days after the month closes, from $20" },
    { label: "Joining", value: "Free to join, no traffic minimum" },
    {
      label: "Larger deals",
      value:
        "Introduced a company that wants white-label, API or Ease Gold? We pay a one-time finder's fee when it signs. Talk to us first.",
    },
  ],
  hero: {
    h1: "Easner Affiliate Program",
    subhead: commissionLine,
    visualSlot: "mkt-hero-business-01",
    altText: "Easner Business total balance with recent activity: an invoice paid, a local transfer and a payroll run",
    visualCaption: "The businesses you refer run on Easner Business.",
    ctas: [
      { label: "Apply in 2 minutes", href: AFFILIATE_APPLY_URL, external: true, analyticsLocation: "affiliates_hero" },
    ],
  },
  solution: {
    headline: "What your audience gets",
    body: "Easner is stablecoin-native banking and payments for individuals and businesses: account details in your name, payments to bank accounts and mobile money in 80+ countries, invoices, payment links, checkout, payroll and Connect.",
    visualSlot: "mkt-hero-personal-01",
    altText: "The Easner app home screen beside a transfer review showing the fee, rate and amount received",
  },
  integrationStepsHeadline: "How it works",
  integrationSteps: [
    { title: "Apply.", description: "We review every application within 48 hours." },
    {
      title: "Share your link or code.",
      description: "Use it in posts, newsletters, videos, client emails or reviews.",
    },
    {
      title: "Earn.",
      description:
        "When someone you referred opens an Easner account and pays their first fee, you earn 20% of the net revenue Easner makes from that account for 12 months.",
    },
    {
      title: "Get paid.",
      description:
        "Every month, your earnings arrive in your Easner account through Easner Connect. Keep dollars or cash out where supported.",
    },
  ],
  extraSections: [
    {
      headline: "The rules",
      body: "Tell people you earn a commission when you share your link.",
      bullets: [
        "Don't run paid ads on the Easner name.",
        "Don't refer yourself or businesses you control.",
        "Only describe Easner the way easner.com does, and don't make claims about stablecoins or crypto.",
        "Don't give financial advice or fill in anyone's sign-up for them.",
      ],
      visualSlot: "mkt-ui-connect-app",
      altText: "Example of the Earnings screen in the Easner app: paid this year, who pays you, and recent payments",
      visualCaption: "Example. Not a real account or payment.",
    },
  ],
  segmentsHeadline: "Who it's for",
  segments: [
    {
      title: "Accountants and bookkeepers",
      description: "Who set up banking and payroll for clients",
    },
    {
      title: "Agencies and consultants",
      description: "Who build for startups and marketplaces",
    },
    {
      title: "Creators, writers and communities",
      description: "For freelancers, remote teams and founders",
    },
    {
      title: "Review and comparison sites",
      description: "About paying people abroad",
    },
    {
      title: "Easner customers",
      description: "Who know a business that should be on Easner",
    },
  ],
  tierNote: "If Easner makes $100 in net revenue from an account you referred in a month, you earn $20.",
  definition: {
    term: "Easner Affiliate Program",
    question: "What is the Easner Affiliate Program?",
    answer: commissionLine,
  },
  faq: affiliatesFaq,
  complianceNote: affiliatesProgramTerms,
  ctaBand: {
    headline: "Easner Affiliate Program",
    subhead: "Earn 20% of net revenue from each referred account, for 12 months.",
    ctas: [{ label: "Apply now", href: AFFILIATE_APPLY_URL, external: true, analyticsLocation: "affiliates_footer" }],
  },
}
