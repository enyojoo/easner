import type { StaticImageData } from "next/image"
import type { FeatureDescriptionPart } from "./currency-assets"

export interface Cta {
  label: string
  href: string
  external?: boolean
  store?: "download" | "app-store" | "google-play"
  action?: "open-account"
  /** PostHog cta_location; registers outbound attribution for app/business destinations. */
  analyticsLocation?: string
}

export interface Founder {
  name: string
  title: string
  tagline: string
  /** Full bio shown in the read-more dialog. */
  bio: string[]
  image: StaticImageData
  linkedin: string
  x?: string
}

export interface FaqItem {
  question: string
  answer: string
  links?: { label: string; href: string }[]
}

/** Visible, query-shaped answer used for AEO / AIO. Schema must quote this exact text. */
export interface AnswerFact {
  term: string
  definition: string
}

export interface HowToStep {
  name: string
  text: string
}

export interface AnswerDefinition {
  /** DefinedTerm name, e.g. "Easner Personal Banking". */
  term: string
  /** Question-shaped H2, e.g. "What is Easner Personal Banking?" */
  question: string
  /** 40–70 word answer; the first sentence must stand alone. */
  answer: string
  facts?: AnswerFact[]
  stepsHeadline?: string
  steps?: HowToStep[]
}

export interface Feature {
  title: string
  description: string
  descriptionParts?: FeatureDescriptionPart[]
  visualSlot?: string
  altText?: string
}

export interface CardItem {
  title: string
  description: string
  icon?: string
  /** Country code for a round flag above the title (see CurrencyFlag). */
  flag?: string
  link?: string
}

export interface PageMetadata {
  title: string
  description: string
  keywords?: string[]
}

export interface HeroNote {
  lead: string
  linkLabel: string
  href: string
  trail: string
}

export interface HeroContent {
  h1: string
  subhead: string
  visualSlot: string
  altText: string
  /** Small caption under the hero screen, for demo screens that show invented companies and balances. */
  visualCaption?: string
  badge?: string
  ctas: Cta[]
  /** Shown above download / web-app CTAs when present. */
  ctaDescription?: string
  /** One line under the subhead, with a single link. */
  note?: HeroNote
}

export interface ProblemContent {
  headline: string
  body: string
  stat?: string
}

export interface SolutionContent {
  headline: string
  body: string
  visualSlot: string
  altText: string
  visualCaption?: string
  bullets?: string[]
  reverse?: boolean
}

export interface CtaBandContent {
  headline: string
  subhead?: string
  ctas: Cta[]
}

export interface IntegrationStep {
  title: string
  description: string
}

/** One line of the "at a glance" box. Plain facts only; fees stay on /pricing. */
export interface KeyFact {
  label: string
  value: string
  href?: string
}

export interface ProductPageContent {
  metadata: PageMetadata
  /** Plain-text facts shown under the hero for readers and answer engines. */
  keyFacts?: KeyFact[]
  /** ISO date (YYYY-MM-DD) the key facts and steps were last checked. Shown on the page and sent as dateModified. */
  lastReviewed?: string
  hero: HeroContent
  problem?: ProblemContent
  solution?: SolutionContent
  features?: Feature[]
  featuresLayout?: "alternating" | "bento"
  featuresHeadline?: string
  featuresSubhead?: string
  extraSections?: SolutionContent[]
  integrationSteps?: IntegrationStep[]
  integrationStepsHeadline?: string
  integrationStepsFootnote?: string
  tiers?: "personal" | "business"
  useCases?: CardItem[]
  useCasesHeadline?: string
  useCasesSubhead?: string
  /** Columns for the use-case cards. Defaults to 3. */
  useCasesColumns?: 2 | 3 | 4
  /** Several labelled grids of cards, one after another (the country hub, grouped by region). */
  cardGroups?: { headline: string; subhead?: string; items: CardItem[]; columns?: 2 | 3 | 4 }[]
  /** A second grid of cards, for pages that point to their siblings (other countries). */
  relatedCards?: { headline: string; subhead?: string; items: CardItem[]; footerLinks?: { label: string; href: string }[] }
  /** Jobs that have their own page, shown as links under the use cases ("Run payroll →"). */
  useCaseLinks?: { label: string; href: string }[]
  tierNote?: string
  statusBanner?: string
  commercialModels?: CardItem[]
  /** Overrides the partner-programme heading, sub-line and contact-link analytics on the commercial models block. */
  commercialModelsSection?: { headline: string; subhead?: string; analyticsLocation?: string }
  capabilities?: CardItem[]
  segments?: CardItem[]
  /** Overrides the "Who it's for" heading above the segments. */
  segmentsHeadline?: string
  ctaBand: CtaBandContent
  /** Always-visible definition used for answer engines and FAQ schema. */
  definition?: AnswerDefinition
  faq?: FaqItem[]
  complianceNote?: string
}
