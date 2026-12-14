import type { AnswerDefinition, ProductPageContent } from "../types"
import { BUSINESS_SIGNUP_URL, DEMO_SCREEN_CAPTION } from "../constants"

export const invoicingDefinition: AnswerDefinition = {
  term: "Easner Invoicing",
  question: "What is Easner Invoicing?",
  answer:
    "Easner Invoicing lets businesses create itemized invoices and collect payment by card, bank transfer, or supported stablecoins. Every payment lands in the same Easner Business ledger.",
  facts: [
    {
      term: "How customers pay",
      definition: "Card, Apple Pay or Google Pay, bank transfer, or stablecoins on supported networks, from one hosted invoice page.",
    },
    {
      term: "Invoicing vs Payment Links vs Checkout",
      definition:
        "Invoicing is an itemized bill to a named customer. Payment Links are a no-code page. Checkout embeds on your website.",
    },
  ],
}

export const invoicingContent: ProductPageContent = {
  metadata: {
    title: "Online Invoicing | Send Invoices & Get Paid",
    description:
      "Create and track invoices with Easner Business. Accept online, bank transfer, or supported stablecoin payments from customers in the US and internationally.",
    keywords: [
      "invoice with bank transfer reference",
      "hosted invoice payment page",
      "invoice paid by card or stablecoin",
      "PDF invoice download",
      "international invoicing",
      "invoice online payment",
      "invoice stablecoin pay-in",
      "global B2B collections",
      "cross-border invoice payment",
      "business invoice payments",
      "invoice clients in Nigeria",
      "invoice clients in Mexico",
      "collect payments from China",
      "invoice customers in the Philippines",
      "invoice software for exporters",
    ],
  },
  keyFacts: [
    { label: "What it is", value: "An itemized invoice to a named customer" },
    { label: "How customers pay", value: "Card, Apple Pay or Google Pay, bank transfer, or stablecoin on supported networks" },
    { label: "Customer page", value: "A hosted invoice page where they can pay or download a PDF" },
    { label: "Settles to", value: "Your Easner Business ledger" },
    { label: "Pricing", value: "See plans and fees", href: "/pricing" },
  ],
  lastReviewed: "2026-12-14",
  integrationStepsHeadline: "How it works",
  integrationSteps: [
    { title: "Create the invoice", description: "Create an itemized invoice in Easner Business, with line items for a named customer." },
    { title: "Share the page", description: "Send the hosted invoice page so your customer can pay or download a PDF." },
    { title: "Get paid", description: "Customers pay by card, Apple Pay or Google Pay, bank transfer, or stablecoins on supported networks. Every payment lands in the same Easner Business ledger." },
  ],
  hero: {
    h1: "Send an invoice. Get back to business.",
    subhead:
      "Create and share invoices from Easner Business, on the same stablecoin infrastructure behind every payment. Let customers pay online, by bank transfer, or with supported stablecoins, and track each payment from your dashboard.",
    visualSlot: "mkt-hero-invoicing-01",
    altText: "An invoice beside its Left to pay panel with Apple Pay and card",
    visualCaption: DEMO_SCREEN_CAPTION,
    ctas: [
      { label: "Start invoicing", href: BUSINESS_SIGNUP_URL, external: true, analyticsLocation: "invoicing_hero" },
      { label: "See Business banking", href: "/business", analyticsLocation: "invoicing_hero_business" },
    ],
  },
  featuresLayout: "bento",
  features: [
    {
      title: "Create and send invoices",
      description:
        "Generate branded invoices, add line items, and share a hosted invoice page customers can pay directly.",
      visualSlot: "mkt-ui-invoice-editor",
      altText: "Easner invoice creation screen",
    },
    {
      title: "Pay online",
      description:
        "Customers pay by card, bank debit, or other supported methods on a hosted checkout page – no account details to copy.",
      visualSlot: "mkt-ui-invoice-online-payin",
      altText: "Invoice payment page showing pay-online card checkout",
    },
    {
      title: "Bank pay-in",
      description:
        "Account details on the invoice for USD, EUR, and other currencies where supported.",
      descriptionParts: [
        "Account details on the invoice for ",
        { badge: "USD" },
        ", ",
        { badge: "EUR" },
        ", and other currencies where supported.",
      ],
      visualSlot: "mkt-ui-invoice-bank-payin",
      altText: "Invoice payment page showing bank transfer details",
    },
    {
      title: "Stablecoin pay-in",
      description: "USDC or EURC deposit address and memo – same invoice, clearer customer choice.",
      descriptionParts: [
        { badge: "USDC" },
        " or ",
        { badge: "EURC" },
        " deposit address and memo – same invoice, clearer customer choice.",
      ],
      visualSlot: "mkt-ui-invoice-stablecoin-payin",
      altText: "Invoice stablecoin pay-in with deposit address and memo",
    },
    {
      title: "Customer directory",
      description:
        "Save customer details and payment references so you can invoice repeat clients without starting again.",
      visualSlot: "mkt-ui-invoice-customers",
      altText: "Easner invoice customer directory",
    },
    {
      title: "Know who owes what",
      description:
        "See every open balance aged by due date, and what's coming in each week – so you know which invoices to chase first.",
      visualSlot: "mkt-ui-invoice-owed",
      altText: "Owed to you: open invoice balances aged by due date, with payments expected by week",
    },
  ],
  useCasesHeadline: "Who invoices on Easner Business",
  useCasesSubhead:
    "For businesses billing customers locally and globally, with online, bank, and stablecoin payments together.",
  useCases: [
    {
      title: "Tuition and education",
      description:
        "Collect tuition and fees from families abroad with bank or stablecoin pay-in on one hosted invoice link.",
    },
    {
      title: "Global trade operators",
      description:
        "Bill overseas buyers and track collections with virtual account details or stablecoin pay-in.",
    },
    {
      title: "Agencies and consultancies",
      description:
        "Send retainer and project invoices, track payment status, and save repeat clients for faster collections.",
    },
    {
      title: "Software and SaaS",
      description:
        "Bill customers in USD or EUR across borders, with status tracking and reconciliation on every invoice.",
    },
    {
      title: "Professional services",
      description:
        "Collect cross-border fees from clients with payer references your finance team can reconcile.",
    },
    {
      title: "Marketplaces and platforms",
      description:
        "Invoice international partners or wholesale buyers and collect by bank or stablecoin.",
    },
  ],
  definition: invoicingDefinition,
  faq: [
    {
      question: "Invoicing vs. Checkout vs. Payment Links?",
      answer:
        "Invoicing is for itemized bills to a named customer, with line items and payer records. Easner Payment Links is a no-code shareable page for quick one-time or recurring payments – no invoice needed. Easner Checkout is for embedding payments directly on your own website. All three settle in the same Easner Business ledger.",
    },
    {
      question: "How can customers pay an invoice?",
      answer:
        "By card, Apple Pay or Google Pay, by bank transfer, or with stablecoins on supported networks, all from the same hosted invoice page.",
    },
    {
      question: "How are bank transfers matched to invoices?",
      answer:
        "Each invoice has its own reference. When a customer pays with it, the payment is matched to the invoice automatically.",
    },
    {
      question: "Which currencies can I invoice in?",
      answer:
        "USD and EUR, and other currencies where supported for your business.",
    },
    {
      question: "Can customers download the invoice?",
      answer:
        "Yes. Every hosted invoice page offers a PDF download, so customers can keep it for their records.",
    },
    {
      question: "Where do invoice payments go?",
      links: [{ label: "Business Banking", href: "/business" }],
      answer:
        "Into your Easner Business balance, reconciled alongside your other payments in one ledger.",
    },
    {
      question: "How do I send an invoice and get paid by bank transfer?",
      answer:
        "Create an itemized invoice in Easner Business and send the hosted page. Each invoice has its own reference, and a bank transfer that uses that reference is matched to the invoice. The customer can also download a PDF.",
    },
    {
      question: "Can a customer pay an invoice with USDC?",
      answer:
        "Yes, on supported networks. A stablecoin invoice can show a USDC or EURC deposit address and a memo. The payment lands in the Easner Business balance.",
    },
    {
      question: "Can I send a stablecoin invoice?",
      answer:
        "Yes, on supported networks. The invoice can show a USDC or EURC deposit address and a memo. The payment lands in the Easner Business balance.",
    },
    {
      question: "Where do Easner invoice payments go?",
      answer:
        "Into the Easner Business balance, on the same ledger as Checkout and Payment Links. Ease includes 10 invoices a month. Ease Plus and above include unlimited invoices.",
      links: [{ label: "Pricing", href: "/pricing" }],
    },
    {
      question: "How does Easner Invoicing compare with FreshBooks?",
      answer:
        "Easner Invoicing sits inside Easner Business next to payouts, payroll, and collections. The comparison page sets out the differences with FreshBooks, with a source and a date for every FreshBooks fact.",
      links: [
        { label: "Invoicing vs FreshBooks", href: "/compare/easner-invoicing-vs-freshbooks" },
      ],
    },
  ],
  ctaBand: {
    headline: "Invoice from Easner today",
    subhead: "One invoice flow for online, bank, and stablecoin pay-in, with status tracking and reconciliation.",
    ctas: [{ label: "Start invoicing", href: BUSINESS_SIGNUP_URL, external: true, analyticsLocation: "invoicing_cta_band" }],
  },
}
