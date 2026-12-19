import type { AnswerDefinition, FaqItem, HowToStep, IntegrationStep, ProductPageContent } from "./types"
import {
  EASNER_CANONICAL_DEFINITION,
  EASNER_ONE_LINE_THESIS,
  BRAND_BASE_URL,
  CONTACT_EMAIL,
  SUPPORT_EMAIL,
  CONTACT_PATH,
  APP_STORE_URL,
  PLAY_STORE_URL,
  CAL_LINK,
} from "./constants"
import { NAV_SECTIONS } from "@/lib/nav-config"
import { pricingPlans } from "./content/pricing"
import { plainAnswer } from "./answer-text"

const SITE_URL = "https://www.easner.com"
const LOGO_URL = `${BRAND_BASE_URL}/Easner%20Logo.svg`

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "Easner",
    legalName: "Easner Group, Inc.",
    url: SITE_URL,
    logo: LOGO_URL,
    description: EASNER_CANONICAL_DEFINITION,
    sameAs: ["https://x.com/easnerbanking", "https://www.linkedin.com/company/easner/", APP_STORE_URL, PLAY_STORE_URL],
    /** Topics Easner is an authority on – helps generative engines place the brand. */
    knowsAbout: [
      "Stablecoin payments",
      "Cross-border payments",
      "Multi-currency accounts",
      "International money transfers",
      "Business banking",
      "Payroll for international teams",
      "Online checkout and payment links",
      "Paying people on a platform",
      "Invoicing",
      "USDC",
      "USDT",
      "EURC",
      "Embedded finance APIs",
      "White-label payments",
    ],
    /** Machine-readable product catalogue, from the site navigation, for search engines and AI agents. */
    hasOfferCatalog: productCatalogJsonLd(),
    slogan: EASNER_ONE_LINE_THESIS,
    foundingDate: "2025",
    /** Founders as named on /about – helps answer engines resolve the Easner entity. */
    founder: [
      {
        "@type": "Role",
        startDate: "2025",
        roleName: "Founder & CTO",
        founder: { "@type": "Person", name: "Enyo Sam", jobTitle: "Founder & CTO" },
      },
      {
        "@type": "Role",
        startDate: "2026",
        roleName: "Co-founder & CEO",
        founder: { "@type": "Person", name: "Christian Levan", jobTitle: "Co-founder & CEO" },
      },
    ],
    /** Corporate operational address as published in the Privacy Policy. Incorporated in Delaware. */
    address: {
      "@type": "PostalAddress",
      streetAddress: "584 Castro St, Suite 4092",
      addressLocality: "San Francisco",
      addressRegion: "CA",
      postalCode: "94114",
      addressCountry: "US",
    },
    contactPoint: [
      { "@type": "ContactPoint", contactType: "sales", email: CONTACT_EMAIL, url: `${SITE_URL}${CONTACT_PATH}`, availableLanguage: "en" },
      { "@type": "ContactPoint", contactType: "customer support", email: SUPPORT_EMAIL, availableLanguage: "en" },
    ],
  }
}

/** Every Easner product, grouped as in the site navigation (Personal, Business, Build). */
export function productCatalogJsonLd() {
  return {
    "@type": "OfferCatalog",
    name: "Easner products",
    itemListElement: NAV_SECTIONS.map((section) => ({
      "@type": "OfferCatalog",
      name: section.label,
      description: section.intro.body,
      itemListElement: section.items.map((item) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: item.label,
          description: item.description,
          url: `${SITE_URL}${item.href}`,
          provider: { "@id": `${SITE_URL}/#organization` },
        },
      })),
    })),
  }
}

/** Contact page: how to reach Easner, with a booking action an assistant or agent can follow. */
export function contactPageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": `${SITE_URL}${CONTACT_PATH}#contact`,
    name: "Contact Easner",
    url: `${SITE_URL}${CONTACT_PATH}`,
    about: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "ScheduleAction",
      name: "Book a 15-minute call with Easner",
      target: { "@type": "EntryPoint", urlTemplate: `https://cal.com/${CAL_LINK}`, actionPlatform: "https://schema.org/DesktopWebPlatform" },
    },
  }
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "Easner",
    url: SITE_URL,
    description: EASNER_CANONICAL_DEFINITION,
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Easner",
      url: SITE_URL,
    },
  }
}

/** Sender-side rails (US, EU, UK) named in the canonical definition. */
export const GLOBAL_AREA_SERVED = ["US", "EU", "GB"]

/**
 * Full live payout-corridor footprint (ISO 3166-1 alpha-2), sourced from the Office
 * payout_corridors admin panel (confirmed 2026-09-05). This is intentionally broader than
 * EASNER_SUPPORTED_LOCAL_MARKETS, which names only the handful of markets featured in
 * visible page copy. The schema builder narrows this list to those featured markets
 * so structured data matches the page. Update when Office corridor coverage changes.
 */
export const CORRIDOR_AREA_SERVED = [
  // Sender rails
  "US", "GB",
  // Europe / EEA
  "AD", "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IS",
  "IE", "IT", "LV", "LI", "LT", "LU", "MT", "MC", "NL", "NO", "PL", "PT", "RO", "SM", "SK",
  "SI", "ES", "SE", "CH", "VA", "MD", "ME", "MK", "RS",
  // North America
  "CA",
  // Africa
  "BJ", "BW", "CM", "CG", "CI", "CD", "EG", "ET", "GA", "GH", "KE", "ML", "MW", "NG", "RW", "SN", "TG", "ZA",
  "TZ", "UG", "ZM",
  // Middle East
  "IL", "AE",
  // Latin America / Caribbean
  "AR", "BR", "CO", "EC", "SV", "GT", "HT", "JM", "MX", "PE",
  // Asia-Pacific / South Asia
  "BD", "KH", "CN", "HK", "IN", "ID", "MY", "PK", "PH", "SG", "LK", "TH", "VN",
]

interface MobileApplicationInput {
  name: string
  description: string
  path: string
  downloadUrls: string[]
}

/**
 * The Easner app as a MobileApplication entity. Intentionally omits `offers` and
 * `aggregateRating`: neither store price nor review scores are verified here, and
 * inventing either would breach Google's structured-data policies. Adding a verified
 * `offers` block later is what makes this eligible for app rich results.
 */
export function mobileApplicationJsonLd({ name, description, path, downloadUrls }: MobileApplicationInput) {
  return {
    "@context": "https://schema.org",
    "@type": "MobileApplication",
    name,
    description,
    url: `${SITE_URL}${path}`,
    applicationCategory: "FinanceApplication",
    operatingSystem: "iOS, Android",
    downloadUrl: downloadUrls,
    installUrl: `${SITE_URL}${path}`,
    publisher: { "@id": `${SITE_URL}/#organization` },
  }
}

interface FinancialServiceInput {
  name: string
  description: string
  path: string
  serviceType: string
  areaServed?: string[]
}

export function financialServiceJsonLd({ name, description, path, serviceType, areaServed = GLOBAL_AREA_SERVED }: FinancialServiceInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_URL}${path}#service`,
    name,
    description,
    url: `${SITE_URL}${path}`,
    serviceType,
    // Describe the markets featured in visible copy. Payment coverage is not
    // unconditional eligibility for every account or product.
    areaServed: areaServed
      .filter((name) => ["US", "GB", "EU", "NG", "MX", "PH", "IN", "BR"].includes(name))
      .map((name) => ({ "@type": name === "EU" ? "AdministrativeArea" : "Country", name: name === "EU" ? "European Union" : name })),
    provider: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Easner",
      url: SITE_URL,
    },
  }
}

export interface ServedCountry {
  name: string
  /** ISO 3166-1 alpha-2 code, or the code the site uses for it. */
  code: string
}

/**
 * The service on a payout page, with the country it pays into. The country is in the copy already; this puts it in the
 * data too, so a crawler or an answer engine can tell which market the page is about. Unlike financialServiceJsonLd,
 * which lists only a few featured markets, this names exactly the countries the page is for.
 */
export function payoutServiceJsonLd({
  name,
  description,
  path,
  serviceType,
  countries,
}: {
  name: string
  description: string
  path: string
  serviceType: string
  countries: ServedCountry[]
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_URL}${path}#service`,
    name,
    description,
    url: `${SITE_URL}${path}`,
    serviceType,
    areaServed: countries.map((country) => ({ "@type": "Country", name: country.name, identifier: country.code })),
    provider: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Easner",
      url: SITE_URL,
    },
  }
}

interface BreadcrumbSegment {
  name: string
  path: string
}

/** Public business plan prices. Annual is the default, so that is the price on the offer. */
export function pricingOfferCatalogJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "Easner business plans",
    url: `${SITE_URL}/pricing`,
    itemListElement: pricingPlans.map((plan) => {
      const offer: Record<string, unknown> = {
        "@type": "Offer",
        name: plan.name,
        description: `${plan.sentence} ${plan.features.join(". ")}.`,
        url: plan.cta.href.startsWith("/") ? `${SITE_URL}${plan.cta.href}` : `${SITE_URL}/pricing`,
      }
      if (plan.annual.amount !== null) {
        offer.price = String(plan.annual.amount)
        offer.priceCurrency = "USD"
        offer.unitText = plan.annual.interval
      }
      return offer
    }),
  }
}

export function breadcrumbJsonLd(segments: BreadcrumbSegment[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: segments.map((segment, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: segment.name,
      item: `${SITE_URL}${segment.path}`,
    })),
  }
}

export function faqPageJsonLd(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: plainAnswer(item.answer),
      },
    })),
  }
}

export function webPageJsonLd({
  name,
  description,
  path,
  speakable = false,
  dateModified,
}: {
  name: string
  description: string
  path: string
  speakable?: boolean
  /** ISO date the page's facts were last checked. */
  dateModified?: string
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}${path}#webpage`,
    url: `${SITE_URL}${path}`,
    name,
    description,
    inLanguage: "en-US",
    ...(dateModified ? { dateModified } : {}),
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#organization` },
    ...(speakable
      ? {
          speakable: {
            "@type": "SpeakableSpecification",
            cssSelector: [".aeo-answer"],
          },
        }
      : {}),
  }
}

export function definedTermJsonLd({ name, description }: { name: string; description: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    name,
    description: plainAnswer(description),
    inDefinedTermSet: `${SITE_URL}/#glossary`,
  }
}

export function definedTermSetJsonLd(terms: { name: string; description: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    "@id": `${SITE_URL}/#glossary`,
    name: "Easner glossary",
    hasDefinedTerm: terms.map((term) => ({
      "@type": "DefinedTerm",
      name: term.name,
      description: plainAnswer(term.description),
    })),
  }
}

export function howToJsonLd({ name, description, steps }: { name: string; description: string; steps: HowToStep[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name,
    description: plainAnswer(description),
    step: steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.name,
      text: plainAnswer(step.text),
    })),
  }
}

function howToFromProduct(content: ProductPageContent): { name: string; description: string; steps: HowToStep[] } | undefined {
  if (content.integrationSteps && content.integrationSteps.length > 0) {
    return {
      name: content.integrationStepsHeadline ?? `How to get started with ${content.definition?.term ?? "Easner"}`,
      description: plainAnswer(content.definition?.answer ?? content.metadata.description),
      steps: content.integrationSteps.map((step: IntegrationStep) => ({ name: step.title, text: step.description })),
    }
  }
  return undefined
}

/** WebPage + DefinedTerm + optional HowTo. FAQPage stays a separate call so it stays next to the visible FAQ. */
export function answerEngineJsonLd({
  name,
  description,
  path,
  definition,
  glossary,
  howTo,
  speakable = false,
  dateModified,
}: {
  name: string
  description: string
  path: string
  definition?: AnswerDefinition
  glossary?: { name: string; description: string }[]
  howTo?: { name: string; description: string; steps: HowToStep[] }
  speakable?: boolean
  dateModified?: string
}) {
  const schemas: Record<string, unknown>[] = [webPageJsonLd({ name, description, path, speakable, dateModified })]
  if (glossary?.length) {
    schemas.push(definedTermSetJsonLd(glossary))
  } else if (definition) {
    schemas.push(definedTermJsonLd({ name: definition.term, description: definition.answer }))
  }
  if (howTo?.steps.length) {
    schemas.push(howToJsonLd(howTo))
  }
  return schemas
}

export function productAnswerJsonLd(content: ProductPageContent, path: string) {
  return answerEngineJsonLd({
    name: content.metadata.title,
    description: content.metadata.description,
    path,
    definition: content.definition,
    howTo: howToFromProduct(content),
    dateModified: content.lastReviewed,
  })
}

// ---------------------------------------------------------------------------------------------------------------
// Blog
// ---------------------------------------------------------------------------------------------------------------

export interface BlogPersonInput {
  name: string
  /** Path of the author page, e.g. /blog/authors/ada-okafor. */
  path: string
  jobTitle?: string | null
  image?: string | null
  sameAs?: string[]
}

export const blogPersonId = (path: string) => `${SITE_URL}${path}#person`

/** A post's author as a reference that resolves to the author page: `@id`, name and url. */
export function blogAuthorRef({ name, path }: Pick<BlogPersonInput, "name" | "path">) {
  return { "@type": "Person", "@id": blogPersonId(path), name, url: `${SITE_URL}${path}` }
}

export function personJsonLd({ name, path, jobTitle, image, sameAs }: BlogPersonInput) {
  return {
    "@type": "Person",
    "@id": blogPersonId(path),
    name,
    url: `${SITE_URL}${path}`,
    ...(jobTitle ? { jobTitle } : {}),
    ...(image ? { image } : {}),
    ...(sameAs?.length ? { sameAs } : {}),
    worksFor: { "@id": `${SITE_URL}/#organization` },
  }
}

/** Author page: ProfilePage whose main entity is the Person. */
export function profilePageJsonLd(input: BlogPersonInput & { description: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${SITE_URL}${input.path}#webpage`,
    url: `${SITE_URL}${input.path}`,
    name: input.name,
    description: input.description,
    inLanguage: "en-US",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: personJsonLd(input),
  }
}

/** Index, category and author archives: a CollectionPage whose main entity is the ItemList of the visible posts. */
export function collectionPageJsonLd({
  name,
  description,
  path,
  items,
  idSuffix = "webpage",
}: {
  name: string
  description: string
  path: string
  items: { name: string; path: string }[]
  /** Fragment of the node's `@id`. An author page has a ProfilePage at `#webpage`, so its post list uses another one. */
  idSuffix?: string
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}${path}#${idSuffix}`,
    url: `${SITE_URL}${path}`,
    name,
    description,
    inLanguage: "en-US",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${SITE_URL}${item.path}`,
        name: item.name,
      })),
    },
  }
}

export interface BlogPostingInput {
  path: string
  headline: string
  description: string
  /** Cover crops (16:9, 4:3, 1:1), absolute URLs on www.easner.com. */
  images: string[]
  datePublished: string
  dateModified: string
  authors: BlogPersonInput[]
  section: string
  keywords?: string | null
  wordCount: number
  readingMinutes: number
  sources: { title: string; url: string; publisher?: string }[]
}

/**
 * Post markup: the `WebPage` node (same @id pattern as the rest of the site, with the Summary block as the
 * `speakable` selector) plus the `BlogPosting` that points at it.
 */
export function blogPostJsonLd(input: BlogPostingInput & { hasSummary: boolean }) {
  const url = `${SITE_URL}${input.path}`
  return [
    webPageJsonLd({ name: input.headline, description: input.description, path: input.path, speakable: input.hasSummary }),
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      headline: input.headline,
      description: input.description,
      ...(input.images.length ? { image: input.images } : {}),
      datePublished: input.datePublished,
      dateModified: input.dateModified,
      author: input.authors.map(blogAuthorRef),
      publisher: { "@id": `${SITE_URL}/#organization` },
      isPartOf: { "@id": `${SITE_URL}/#website` },
      articleSection: input.section,
      ...(input.keywords ? { keywords: input.keywords } : {}),
      wordCount: input.wordCount,
      timeRequired: `PT${input.readingMinutes}M`,
      inLanguage: "en-US",
      mainEntityOfPage: { "@id": `${url}#webpage` },
      // The Summary block (WebBlogPost): the direct answer voice assistants and answer engines read out.
      ...(input.hasSummary ? { speakable: { "@type": "SpeakableSpecification", cssSelector: [".aeo-answer"] } } : {}),
      ...(input.sources.length
        ? {
            citation: input.sources.map((source) => ({
              "@type": "CreativeWork",
              name: source.title,
              url: source.url,
              ...(source.publisher ? { publisher: { "@type": "Organization", name: source.publisher } } : {}),
            })),
          }
        : {}),
    },
  ]
}

export function jsonLdScript(data: Record<string, unknown> | Record<string, unknown>[]) {
  return {
    __html: JSON.stringify(data).replace(/</g, "\\u003c"),
  }
}
