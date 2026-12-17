/**
 * Real routes of the marketing site (website/app/(marketing)), without the blog.
 * Dynamic pages (country guides, comparisons, answers, use cases) are listed too, or a real link fails the publish check.
 */
const STATIC_PATHS = [
  "/", "/about", "/answers", "/app", "/business", "/cards", "/checkout", "/compare", "/compliance", "/connect", "/contact",
  "/delete-account", "/developers", "/invoicing", "/legal", "/legal/disclosures", "/legal/disclosures/business-banking",
  "/legal/disclosures/digital-assets", "/legal/disclosures/personal-banking", "/legal/law-enforcement",
  "/legal/lightspark-eut", "/legal/partners", "/partners", "/payment-links", "/payroll", "/personal", "/pricing",
  "/privacy", "/stablecoin", "/terms", "/white-label", "/affiliates",
]

/** /answers/<product>, from website/lib/marketing/content/ai.ts (home stays on /answers). */
const ANSWER_PATHS = [
  "/answers/about", "/answers/business", "/answers/cards", "/answers/checkout", "/answers/connect", "/answers/contact",
  "/answers/developers", "/answers/invoicing", "/answers/payment-links", "/answers/payroll", "/answers/personal",
  "/answers/pricing", "/answers/stablecoin", "/answers/white-label",
]

/** Use-case pages that are not country guides. Country guides are listed below. */
const USE_CASE_PATHS = [
  "/business/get-paid-by-international-customers",
  "/business/pay-overseas-suppliers",
  "/connect/creator-and-affiliate-payouts",
  "/connect/freelance-and-gig-payouts",
  "/connect/marketplace-seller-payouts",
]

/** /business/pay-contractors-in-<place>, one page per guide in website/lib/marketing/corridor-guides.ts. */
const CORRIDOR_PATHS = [
  "/business/pay-contractors-in-andorra",
  "/business/pay-contractors-in-argentina",
  "/business/pay-contractors-in-austria",
  "/business/pay-contractors-in-belgium",
  "/business/pay-contractors-in-benin",
  "/business/pay-contractors-in-botswana",
  "/business/pay-contractors-in-brazil",
  "/business/pay-contractors-in-bulgaria",
  "/business/pay-contractors-in-cambodia",
  "/business/pay-contractors-in-cameroon",
  "/business/pay-contractors-in-colombia",
  "/business/pay-contractors-in-cote-divoire",
  "/business/pay-contractors-in-croatia",
  "/business/pay-contractors-in-cyprus",
  "/business/pay-contractors-in-czechia",
  "/business/pay-contractors-in-denmark",
  "/business/pay-contractors-in-ecuador",
  "/business/pay-contractors-in-el-salvador",
  "/business/pay-contractors-in-estonia",
  "/business/pay-contractors-in-ethiopia",
  "/business/pay-contractors-in-europe",
  "/business/pay-contractors-in-finland",
  "/business/pay-contractors-in-france",
  "/business/pay-contractors-in-germany",
  "/business/pay-contractors-in-ghana",
  "/business/pay-contractors-in-greece",
  "/business/pay-contractors-in-hungary",
  "/business/pay-contractors-in-iceland",
  "/business/pay-contractors-in-india",
  "/business/pay-contractors-in-indonesia",
  "/business/pay-contractors-in-ireland",
  "/business/pay-contractors-in-italy",
  "/business/pay-contractors-in-kenya",
  "/business/pay-contractors-in-latvia",
  "/business/pay-contractors-in-liechtenstein",
  "/business/pay-contractors-in-lithuania",
  "/business/pay-contractors-in-luxembourg",
  "/business/pay-contractors-in-malawi",
  "/business/pay-contractors-in-mali",
  "/business/pay-contractors-in-malta",
  "/business/pay-contractors-in-mexico",
  "/business/pay-contractors-in-moldova",
  "/business/pay-contractors-in-monaco",
  "/business/pay-contractors-in-montenegro",
  "/business/pay-contractors-in-nigeria",
  "/business/pay-contractors-in-north-macedonia",
  "/business/pay-contractors-in-norway",
  "/business/pay-contractors-in-peru",
  "/business/pay-contractors-in-poland",
  "/business/pay-contractors-in-portugal",
  "/business/pay-contractors-in-romania",
  "/business/pay-contractors-in-rwanda",
  "/business/pay-contractors-in-san-marino",
  "/business/pay-contractors-in-senegal",
  "/business/pay-contractors-in-serbia",
  "/business/pay-contractors-in-slovakia",
  "/business/pay-contractors-in-slovenia",
  "/business/pay-contractors-in-south-africa",
  "/business/pay-contractors-in-spain",
  "/business/pay-contractors-in-sri-lanka",
  "/business/pay-contractors-in-sweden",
  "/business/pay-contractors-in-switzerland",
  "/business/pay-contractors-in-tanzania",
  "/business/pay-contractors-in-thailand",
  "/business/pay-contractors-in-the-netherlands",
  "/business/pay-contractors-in-the-philippines",
  "/business/pay-contractors-in-the-republic-of-the-congo",
  "/business/pay-contractors-in-the-united-kingdom",
  "/business/pay-contractors-in-the-united-states",
  "/business/pay-contractors-in-togo",
  "/business/pay-contractors-in-uganda",
  "/business/pay-contractors-in-vatican-city",
  "/business/pay-contractors-in-zambia",
]

/** /compare/<slug>, from website/lib/marketing/content/compare.ts. */
const COMPARE_PATHS = [
  "/compare/easner-banking-api-vs-wise-platform",
  "/compare/easner-business-vs-airwallex",
  "/compare/easner-business-vs-payoneer",
  "/compare/easner-business-vs-wise-business",
  "/compare/easner-checkout-vs-paddle",
  "/compare/easner-connect-vs-paypal-payouts",
  "/compare/easner-connect-vs-stripe-connect",
  "/compare/easner-connect-vs-tipalti",
  "/compare/easner-connect-vs-trolley",
  "/compare/easner-invoicing-vs-freshbooks",
  "/compare/easner-payment-links-vs-square",
  "/compare/easner-payroll-vs-deel",
  "/compare/easner-personal-banking-vs-wise",
  "/compare/easner-stablecoin-vs-bvnk",
  "/compare/easner-white-label-vs-wise-platform",
]

export const KNOWN_SITE_PATHS: string[] = [
  ...STATIC_PATHS,
  ...ANSWER_PATHS,
  ...USE_CASE_PATHS,
  ...CORRIDOR_PATHS,
  ...COMPARE_PATHS,
]

const BLOG_SECTIONS = ["/blog", "/blog/authors", "/blog/categories"]

function normalise(path: string): string {
  const p = path.split(/[?#]/)[0] || "/"
  return p.length > 1 ? p.replace(/\/+$/, "") : p
}

/** A path the site serves: a page above, a blog section, or `/blog/<slug>` of a published post. */
export function isKnownPath(path: string, publishedSlugs: readonly string[] = []): boolean {
  const p = normalise(path)
  if (KNOWN_SITE_PATHS.includes(p) || BLOG_SECTIONS.includes(p)) return true
  const m = /^\/blog\/([^/]+)$/.exec(p)
  return Boolean(m && publishedSlugs.includes(m[1]))
}
