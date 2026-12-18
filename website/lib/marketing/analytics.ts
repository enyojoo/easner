import { BLOG_RESERVED_SLUGS } from "@easner/blog-content"
import { posthog } from "@/lib/posthog"
import { isBusinessEasnerUrl } from "./business-signup-url"
import { isPersonalEasnerUrl } from "./personal-app-url"

export type CtaDestinationType =
  | "internal"
  | "external"
  | "business_signup"
  | "personal_app"
  | "download"
  | "dialog"
  | "mailto"
  | "chat"
  | "anchor"

let lastClickAt = 0
let lastFormAt = 0

/** A component already reported this click, so the document listener should not report it again. */
export function wasClickJustTracked() {
  return typeof performance !== "undefined" && performance.now() - lastClickAt < 50
}

export function wasFormJustTracked() {
  return typeof performance !== "undefined" && performance.now() - lastFormAt < 50
}

const PAGE_NAMES: Record<string, string> = {
  "/": "home",
  "/about": "about",
  "/personal": "personal",
  "/business": "business",
  "/cards": "cards",
  "/invoicing": "invoicing",
  "/stablecoin": "stablecoin",
  "/white-label": "white-label",
  "/developers": "developers",
  "/contact": "contact",
  "/app": "download",
  "/compliance": "compliance",
  "/privacy": "privacy",
  "/delete-account": "delete_account",
  "/terms": "terms",
  "/access": "access",
  "/pricing": "pricing",
  "/affiliates": "affiliates",
  "/connect": "connect",
  "/checkout": "checkout",
  "/payroll": "payroll",
  "/payment-links": "payment-links",
  "/answers": "answers",
  "/blog": "blog",
  "/legal": "legal",
  "/contact": "contact",
}

export function getMarketingPageName(pathname: string): string {
  if (PAGE_NAMES[pathname]) return PAGE_NAMES[pathname]
  const post = blogPostSlug(pathname)
  if (post) return `blog:${post}`
  return pathname.replace(/^\//, "") || "home"
}

export function getCurrentPageContext(): { page_path: string; page_name: string } {
  if (typeof window === "undefined") {
    return { page_path: "", page_name: "unknown" }
  }
  const page_path = window.location.pathname
  return { page_path, page_name: getMarketingPageName(page_path) }
}

export function inferDestinationType(
  href: string,
  options?: { external?: boolean; action?: string }
): CtaDestinationType {
  if (options?.action === "open-account") return "dialog"
  if (href.startsWith("mailto:")) return "mailto"
  if (href.startsWith("#")) return "anchor"
  if (isBusinessEasnerUrl(href)) return "business_signup"
  if (isPersonalEasnerUrl(href)) return "personal_app"
  if (href.includes("/app") || href.includes("apps.apple.com") || href.includes("play.google.com")) {
    return "download"
  }
  if (options?.external) return "external"
  return "internal"
}

export function captureAffiliateApplyClicked(location: string, label: string, destination: string) {
  if (typeof window === "undefined") return
  posthog.capture("affiliate_apply_clicked", {
    ...getCurrentPageContext(),
    cta_location: location,
    cta_label: label,
    destination,
  })
}

export function isAffiliateApplyUrl(href: string) {
  try {
    const url = new URL(href, "https://www.easner.com")
    return url.pathname === "/apply" && (url.hostname === "affiliate.easner.com" || url.hostname === "localhost")
  } catch {
    return href.includes("/apply")
  }
}

export function captureCtaClicked(properties: {
  cta_location: string
  cta_label?: string
  destination: string
  destination_type?: CtaDestinationType
  page_path?: string
  page_name?: string
}) {
  if (typeof window === "undefined") return

  lastClickAt = performance.now()
  const pageContext = getCurrentPageContext()
  posthog.capture("cta_clicked", {
    ...pageContext,
    ...properties,
    page_path: properties.page_path ?? pageContext.page_path,
    page_name: properties.page_name ?? pageContext.page_name,
  })
}

export function captureMarketingPageViewed(pathname: string) {
  if (typeof window === "undefined") return

  const page_name = getMarketingPageName(pathname)
  posthog.capture("marketing_page_viewed", {
    page_path: pathname,
    page_name,
    $current_url: window.location.href,
  })

  if (pathname === "/pricing" || pathname.startsWith("/pricing/")) {
    posthog.capture("pricing_page_viewed", { page_path: pathname, page_name })
  }

  const slug = blogPostSlug(pathname)
  if (slug) {
    posthog.capture("blog_post_viewed", { slug, page_path: pathname })
  }
}

/** Sections under /blog that are not posts (plan §3 reserved slugs). */
const BLOG_SECTIONS = new Set<string>(BLOG_RESERVED_SLUGS)

/** The slug when `pathname` is a single post, e.g. /blog/how-to-get-paid. Null for the index and archives. */
export function blogPostSlug(pathname: string): string | null {
  const match = pathname.match(/^\/blog\/([^/]+)\/?$/)
  return match && !BLOG_SECTIONS.has(match[1]) ? match[1] : null
}

export type BlogShareNetwork = "copy" | "x" | "linkedin" | "whatsapp" | "native"

/** A share button was used. The visit it brings back arrives with `utm_source=<network>&utm_medium=share`. */
export function capturePostShared(slug: string, network: BlogShareNetwork) {
  if (typeof window === "undefined") return
  posthog.capture("post_shared", { slug, network, page_path: `/blog/${slug}` })
}

/** How far down a post a reader got: 25, 50, 75 or 100 (each once per page view). */
export type BlogReadDepth = 25 | 50 | 75 | 100
export function captureBlogReadDepth(slug: string, depth: BlogReadDepth) {
  if (typeof window === "undefined") return
  posthog.capture("blog_read_depth", { slug, depth, page_path: `/blog/${slug}` })
}

export function capturePersonaTabSelected(personaId: string, personaLabel: string) {
  if (typeof window === "undefined") return
  posthog.capture("persona_tab_selected", {
    persona_id: personaId,
    persona_label: personaLabel,
    ...getCurrentPageContext(),
  })
}

export function captureNavClick(label: string, href: string) {
  captureCtaClicked({
    cta_location: `nav_${slugify(label)}`,
    cta_label: label,
    destination: href,
    destination_type: inferDestinationType(href),
  })
}

export function captureSupportChatOpened(location: string) {
  if (typeof window === "undefined") return
  posthog.capture("support_chat_opened", {
    cta_location: location,
    ...getCurrentPageContext(),
  })
  captureCtaClicked({
    cta_location: location,
    cta_label: "Support chat",
    destination: "intercom",
    destination_type: "chat",
  })
}

export function captureFaqExpanded(question: string, index: number) {
  if (typeof window === "undefined") return
  const pageContext = getCurrentPageContext()
  posthog.capture("faq_expanded", {
    ...pageContext,
    faq_location: `${pageContext.page_name}_faq`,
    question,
    question_index: index,
  })
}

export function captureBookingCompleted(properties: {
  uid?: string
  title?: string
  startTime?: string
  eventTypeId?: number | null
}) {
  if (typeof window === "undefined") return
  posthog.capture("booking_completed", {
    ...getCurrentPageContext(),
    cta_location: "contact_booking",
    ...properties,
  })
  captureCtaClicked({
    cta_location: "contact_booking_completed",
    cta_label: "Book a call",
    destination: "cal.com",
    destination_type: "external",
  })
}

export function captureFormSubmitted(
  formName: string,
  properties?: Record<string, string | number | boolean | null>
) {
  if (typeof window === "undefined") return
  lastFormAt = performance.now()
  posthog.capture("form_submitted", {
    form_name: formName,
    ...getCurrentPageContext(),
    ...properties,
  })
}

/** How far down a page a visitor scrolled: 25, 50, 75 or 100. Blog posts use `blog_read_depth` instead. */
export function captureScrollDepth(depth: 25 | 50 | 75 | 100) {
  if (typeof window === "undefined") return
  posthog.capture("scroll_depth", {
    depth,
    ...getCurrentPageContext(),
  })
}

export function trackLinkClick(
  analyticsLocation: string,
  ctaLabel: string,
  destination: string,
  options?: { external?: boolean; destination_type?: CtaDestinationType }
) {
  captureCtaClicked({
    cta_location: analyticsLocation,
    cta_label: ctaLabel,
    destination,
    destination_type:
      options?.destination_type ?? inferDestinationType(destination, { external: options?.external }),
  })
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
}
