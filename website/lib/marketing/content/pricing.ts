import { GOLD_PUBLIC } from "@easner/shared/fees"
import type { AnswerDefinition, FaqItem } from "../types"
import { BUSINESS_SIGNUP_URL, CONTACT_PATH } from "../constants"
import {
  businessPlanPricesSentence,
  checkoutFeeFaqAnswer,
  comparisonFeeCells,
  connectFeeFaqAnswer,
  plusAndProFaqAnswer,
  pricingDefinitionAnswer,
  pricingDefinitionFacts,
  pricingPlanPriceCopy,
  publicFeeLabels,
  underCardsParagraph,
  whichPlanFaqAnswer,
} from "../public-fee-copy"

const { ease, plus, pro } = pricingPlanPriceCopy

export const pricingMetadata = {
  title: "Pricing | Accounts, Payouts, Invoicing & Payroll",
  description:
    "Banking services and essential business tools are always $0 a month – with more plans available as your business grows. Transfer, deposit, Checkout and Easner Connect fees are priced by plan.",
  keywords: [
    "Easner business pricing",
    "Ease plan",
    "Ease Plus",
    "Ease Pro",
    "Ease Gold",
    "business account $0 a month",
    "business banking plans",
    "invoicing plan",
    "payroll plan",
    "business payout pricing",
    "annual business account",
  ],
}

export const pricingDefinition: AnswerDefinition = {
  term: "Easner business plans",
  question: "How much does Easner Business cost?",
  answer: pricingDefinitionAnswer,
  facts: [
    {
      term: "Ease",
      definition: pricingDefinitionFacts.ease,
    },
    {
      term: "Ease Plus",
      definition: pricingDefinitionFacts.plus,
    },
    {
      term: "Ease Pro",
      definition: pricingDefinitionFacts.pro,
    },
    {
      term: "Ease Gold",
      definition: pricingDefinitionFacts.gold,
    },
    {
      term: "Easner Connect",
      definition: pricingDefinitionFacts.connect,
    },
  ],
}

export const pricingFaq: FaqItem[] = [
  {
    question: "How much does an Easner business plan cost?",
    answer: businessPlanPricesSentence,
  },
  {
    question: "What does Ease include?",
    answer: pricingDefinitionFacts.ease,
  },
  {
    question: "What do Ease Plus and Ease Pro add?",
    answer: plusAndProFaqAnswer,
  },
  {
    question: "What does a transfer cost?",
    answer:
      "A $1,000 transfer costs a $10 transfer fee on Ease, $5 on Ease Plus and $3.50 on Ease Pro. Ease Plus and Ease Pro have a monthly plan fee: see the plan prices above. No exchange-rate markup. The fees on this page are the whole cost.",
  },
  {
    question: "How do I choose Ease Gold?",
    answer:
      "Ease Gold is Easner's contracted business plan, for companies that need their own terms. It has everything in Ease Pro, with team, payments, invoicing, payroll and pricing agreed with you in a contract, and you get a named account manager. Talk to us from the pricing page. Opening an account does not pre-select Ease Plus, Ease Pro, or Ease Gold.",
    links: [{ label: "Contact", href: "/contact" }],
  },
  {
    question: "What is the checkout fee?",
    answer: checkoutFeeFaqAnswer,
  },
  {
    question: "What does Easner Connect cost?",
    answer: connectFeeFaqAnswer,
    links: [{ label: "Easner Connect", href: "/connect" }, { label: "Talk to us", href: "/contact" }],
  },
  {
    question: "Which plan should I choose?",
    answer: whichPlanFaqAnswer,
  },
  {
    question: "Can I change plans?",
    answer:
      "Yes. Moving to a higher plan starts straight away. Moving to a lower plan takes effect at your next billing date.",
  },
  {
    question: "Is a personal subscription covered by a business account?",
    answer:
      "Yes. The Ease Plus subscription ($4.79 a month, billed yearly at $57.48 a year, or $5.99 a month) is covered by an Ease Plus account or above — a free Ease account does not cover it. Ease and Ease Plus for personal banking are chosen in the Easner app.",
    links: [{ label: "Personal Banking", href: "/personal" }],
  },
]

export const easeGoldIncludes: { label: string; text: string }[] = [
  { label: "Accounts", text: "USD, EUR and GBP balances with your own account details and stablecoin balances." },
  { label: "Adding money", text: "Bank transfer, card, local bank, mobile money or stablecoin." },
  { label: "Sending money", text: "To bank accounts, mobile money and stablecoin addresses." },
  { label: "Payroll", text: "Unlimited people, with separate preparer and approver." },
  {
    label: "Getting paid",
    text: "Invoices, payment links and Terminal for in-person payments, with volumes set in the contract.",
  },
  { label: "Team", text: "Unlimited users, with roles, approvals and limits." },
  { label: "API keys and webhooks", text: "Included, as on every Business plan." },
  {
    label: "Checkout (optional)",
    text: "Card and bank payments on your own website or app, with the money landing on your Easner balance.",
  },
  {
    label: "Easner Connect (optional)",
    text: "Pay the people who earn on your platform into their own verified Easner accounts, in US dollars, from your balance. Limits are agreed in the contract.",
  },
  { label: "Support", text: "A named account manager." },
  {
    label: "Pricing",
    text: "Agreed in your contract. The plan fee is fixed monthly with no minimum, and fees don't go up during the 12-month initial term, except provider cost changes passed through at cost.",
  },
]

export const planFit: { label: string; text: string }[] = [
  { label: "A business that needs its own terms", text: "Ease Gold, or Ease Pro with custom terms." },
  {
    label: "A self-serve business on Ease, Ease Plus or Ease Pro",
    text: "Sign up online at the published prices.",
  },
  { label: "A company that moves only its own money and wants the API", text: "Ease Gold." },
  { label: "A platform that gives its users accounts", text: "Separate API pricing, through sales." },
  { label: "A White-label operator", text: "Separate White-label pricing." },
]

export const pricingHero = {
  h1: "Pricing that fits your business",
  subhead:
    "Banking services and essential business tools are always $0 a month – with more plans available as your business grows.",
}

export const pricingUnderCards = underCardsParagraph

export type PricingInterval = "annual" | "monthly"

export interface PricingPrice {
  /** Whole dollars. Null is the Talk to us price. */
  amount: number | null
  /** Beside the amount. Omitted when there is no dollar price. */
  interval?: string
  /** Annual savings line. Omitted on monthly. */
  save?: string
  /** Shown under the price. Omitted when the card has no fee line. */
  fee?: string
}

export interface PricingPlan {
  id: string
  name: string
  sentence: string
  features: string[]
  highlighted?: boolean
  cta: { label: string; href: string; external?: boolean; analyticsLocation: string }
  annual: PricingPrice
  monthly: PricingPrice
}

const openAccount = (id: string): PricingPlan["cta"] => ({
  label: "Open account",
  href: BUSINESS_SIGNUP_URL,
  external: true,
  analyticsLocation: `pricing_plan_${id}`,
})

export const pricingPlans: PricingPlan[] = [
  {
    id: "ease",
    name: ease.name,
    sentence: "Accounts, payouts, and collections to get started.",
    features: [
      publicFeeLabels.transfer(ease),
      publicFeeLabels.deposit(ease),
      "1 virtual card",
      "Team of 1",
      "10 invoices a month",
    ],
    cta: openAccount("ease"),
    annual: { amount: 0, interval: "a month" },
    monthly: { amount: 0, interval: "a month" },
  },
  {
    id: "ease_plus",
    name: plus.name,
    sentence: "For a business that invoices and pays a team.",
    features: [
      publicFeeLabels.transfer(plus),
      publicFeeLabels.deposit(plus),
      "Team of 5, with approvals",
      "5 cards, virtual or physical",
      "Unlimited invoices",
    ],
    highlighted: true,
    cta: openAccount("ease_plus"),
    annual: {
      amount: pricingPlanPriceCopy.plusAnnualAmount,
      interval: "a month, billed yearly",
      save: pricingPlanPriceCopy.yearlySavePlus,
    },
    monthly: { amount: pricingPlanPriceCopy.plusMonthlyAmount, interval: "a month" },
  },
  {
    id: "ease_pro",
    name: pro.name,
    sentence: "For a larger team.",
    features: [
      publicFeeLabels.transfer(pro),
      publicFeeLabels.deposit(pro),
      "Unlimited team, with approvals",
      "Unlimited payroll",
      "Priority support",
      "A relationship with Easner",
    ],
    cta: openAccount("ease_pro"),
    annual: {
      amount: pricingPlanPriceCopy.proAnnualAmount,
      interval: "a month, billed yearly",
      save: pricingPlanPriceCopy.yearlySavePro,
    },
    monthly: { amount: pricingPlanPriceCopy.proMonthlyAmount, interval: "a month" },
  },
  {
    id: "ease_gold",
    name: GOLD_PUBLIC.name,
    sentence: "Ease Gold is Easner's contracted business plan, for companies that need their own terms. It has everything in Ease Pro, with team, payments, invoicing, payroll and pricing agreed with you in a contract, and you get a named account manager.",
    features: [
      "Everything in Ease Pro",
      "Checkout and Easner Connect available as options, agreed in your contract",
      "API keys and webhooks included, as on every Business plan",
    ],
    cta: {
      label: "Book a call",
      href: CONTACT_PATH,
      analyticsLocation: "pricing_plan_ease_gold",
    },
    annual: { amount: null },
    monthly: { amount: null },
  },
]

export const pricingPlanNames = ["Ease", "Ease Plus", "Ease Pro", "Ease Gold"] as const

/** Plus, Pro, and Gold each take one existing brand color. Ease stays neutral. */
export const pricingPlanAccent: Record<
  string,
  { name: string; card: string; header: string; mark: string }
> = {
  ease_plus: {
    name: "text-brand-primary",
    card: "border-brand-primary",
    header: "border-b-2 border-brand-primary text-brand-primary",
    mark: "bg-brand-tint-blue shadow-[inset_0_0_0_1.5px_var(--brand-primary)]",
  },
  ease_pro: {
    name: "text-brand-navy",
    card: "border-brand-navy",
    header: "border-b-2 border-brand-navy text-brand-navy",
    mark: "bg-web-band shadow-[inset_0_0_0_1.5px_var(--brand-navy)]",
  },
  ease_gold: {
    name: "text-brand-amber",
    card: "border-brand-amber",
    header: "border-b-2 border-brand-amber text-brand-amber",
    mark: "bg-web-band shadow-[inset_0_0_0_1.5px_var(--brand-amber)]",
  },
}

const accentByName: Record<string, (typeof pricingPlanAccent)[string]> = {
  "Ease Plus": pricingPlanAccent.ease_plus,
  "Ease Pro": pricingPlanAccent.ease_pro,
  "Ease Gold": pricingPlanAccent.ease_gold,
}

export function pricingAccentForName(name: string) {
  return accentByName[name]
}

export interface PricingComparisonRow {
  label: string
  cells: readonly [string, string, string, string]
}

export interface PricingComparisonGroup {
  id: string
  label: string
  rows: PricingComparisonRow[]
}

export const pricingComparison: PricingComparisonGroup[] = [
  {
    id: "accounts",
    label: "Accounts",
    rows: [
      { label: "USD, EUR, GBP, and Stablecoin", cells: ["Yes", "Yes", "Yes", "Yes"] },
      { label: "Transfer fee", cells: comparisonFeeCells.transfer },
      { label: "Deposit fee*", cells: comparisonFeeCells.deposit },
      { label: "Express deposits**", cells: comparisonFeeCells.expressDeposit },
    ],
  },
  {
    id: "cards",
    label: "Cards",
    rows: [{ label: "Cards", cells: ["1 virtual", "5, virtual or physical", "1 per person, virtual or physical", "Contract"] }],
  },
  {
    id: "invoicing-and-checkout",
    label: "Invoicing and checkout",
    rows: [
      { label: "Invoices a month", cells: ["10", "Unlimited", "Unlimited", "Contract"] },
      { label: "Recurring invoices and reminders", cells: ["No", "Yes", "Yes", "Yes"] },
      { label: "Payment links a month", cells: ["10", "Unlimited", "Unlimited", "Contract"] },
      { label: "Websites", cells: ["1", "5", "Unlimited", "Unlimited"] },
      { label: "Subscriptions and customer portal", cells: ["No", "Yes", "Yes", "Yes"] },
      { label: "Checkout, card payments", cells: comparisonFeeCells.checkoutCard },
      { label: "Checkout, bank payments", cells: comparisonFeeCells.checkoutBank },
    ],
  },
  {
    id: "payroll",
    label: "Payroll",
    rows: [{ label: "Payroll people", cells: ["No", "15", "Unlimited", "Contract"] }],
  },
  {
    id: "team",
    label: "Team",
    rows: [
      { label: "Team", cells: ["1 person", "5 people", "Unlimited", "Contract"] },
      { label: "Approvals", cells: ["No", "Yes", "Yes", "Contract"] },
    ],
  },
  {
    id: "connect",
    label: "Easner Connect",
    rows: [
      { label: "Connect, fee on each payment to a payee", cells: comparisonFeeCells.connect },
    ],
  },
  {
    id: "api",
    label: "API",
    rows: [
      { label: "API keys and webhooks", cells: ["Yes", "Yes", "Yes", "Yes"] },
      { label: "Account statements", cells: ["Yes", "Yes", "Yes", "Yes"] },
    ],
  },
  {
    id: "support",
    label: "Support",
    rows: [
      { label: "Support", cells: ["Standard", "Standard", "Priority", "Priority"] },
      { label: "A relationship with Easner", cells: ["No", "No", "Yes", "Yes"] },
    ],
  },
]
