/** Acquisition channels used by easner.com events and the admin rollup. Keep one implementation. */

export type AcquisitionChannel =
  | "search"
  | "ai"
  | "social"
  | "email"
  | "paid"
  | "referral"
  | "direct"
  | "outbound"
  | "affiliate"

export const AI_DOMAINS = [
  "chatgpt.com",
  "chat.openai.com",
  "perplexity.ai",
  "gemini.google.com",
  "copilot.microsoft.com",
  "claude.ai",
]
const SEARCH = ["google.", "bing.com", "duckduckgo.com", "ecosia.org", "yahoo.com", "brave.com", "baidu.com", "yandex."]
const SOCIAL = [
  "x.com",
  "twitter.com",
  "t.co",
  "linkedin.com",
  "lnkd.in",
  "facebook.com",
  "instagram.com",
  "whatsapp.com",
  "wa.me",
  "reddit.com",
  "slack.com",
  "youtube.com",
  "tiktok.com",
  "threads.net",
  "telegram.org",
  "t.me",
]
const SHARE_NETWORKS = ["x", "twitter", "linkedin", "whatsapp", "facebook", "copy", "native"]
const EMAIL_SOURCES = ["newsletter", "email", "dispatch", "mailchimp"]

const matches = (domain: string, list: string[]) =>
  list.some((entry) => (entry.endsWith(".") ? domain.includes(entry) : domain === entry || domain.endsWith(`.${entry}`)))

export function isAiDomain(domain: string): boolean {
  return matches(domain.toLowerCase(), AI_DOMAINS)
}

/**
 * One visit's channel from its referring domain, UTMs, and whether the visit carried an affiliate ref.
 * Order matches the funnel brief: outbound, affiliate, email, community, then the earlier rules.
 */
export function classifyChannel(
  referringDomain: string | null | undefined,
  utmSource?: string | null,
  utmMedium?: string | null,
  hasAffiliateRef = false,
): AcquisitionChannel {
  const medium = (utmMedium ?? "").toLowerCase()
  const source = (utmSource ?? "").toLowerCase()
  const domain = (referringDomain ?? "").toLowerCase().replace(/^www\./, "")

  if (source === "outbound") return "outbound"
  if (source === "affiliate" || hasAffiliateRef) return "affiliate"
  if (medium === "email" || medium === "lifecycle" || EMAIL_SOURCES.includes(source)) return "email"
  if (medium === "community") return "social"
  if (["cpc", "ppc", "paid", "paidsocial", "paid_social", "display"].includes(medium)) return "paid"
  if (medium === "share" || medium === "social" || (source && SHARE_NETWORKS.includes(source) && medium !== "")) return "social"
  if (AI_DOMAINS.some((entry) => source === entry.split(".")[0]) || matches(domain, AI_DOMAINS)) return "ai"
  if (domain && domain !== "$direct") {
    if (matches(domain, SEARCH)) return "search"
    if (matches(domain, SOCIAL)) return "social"
    return "referral"
  }
  if (source) return "referral"
  return "direct"
}

/** Shared cases both the site and the admin rollup must classify the same way. */
export const CHANNEL_CASES: Array<{
  domain: string | null
  source?: string
  medium?: string
  ref?: boolean
  channel: AcquisitionChannel
}> = [
  { domain: "www.google.com", channel: "search" },
  { domain: "chatgpt.com", channel: "ai" },
  { domain: "gemini.google.com", channel: "ai" },
  { domain: "t.co", channel: "social" },
  { domain: "$direct", channel: "direct" },
  { domain: null, channel: "direct" },
  { domain: "some-blog.com", channel: "referral" },
  { domain: "$direct", source: "linkedin", medium: "share", channel: "social" },
  { domain: "mail.google.com", source: "dispatch", medium: "email", channel: "email" },
  { domain: "www.google.com", source: "google", medium: "cpc", channel: "paid" },
  { domain: "$direct", source: "partner-x", medium: "", channel: "referral" },
  { domain: "$direct", source: "outbound", medium: "email", channel: "outbound" },
  { domain: "$direct", source: "outbound", medium: "dm", channel: "outbound" },
  { domain: "$direct", source: "affiliate", medium: "referral", channel: "affiliate" },
  { domain: "easner.com", ref: true, channel: "affiliate" },
  { domain: "$direct", source: "email", medium: "lifecycle", channel: "email" },
  { domain: "$direct", source: "newsletter", medium: "email", channel: "email" },
  { domain: "$direct", source: "mailchimp", medium: "email", channel: "email" },
  { domain: "reddit.com", source: "reddit", medium: "community", channel: "social" },
  { domain: "news.ycombinator.com", source: "hackernews", medium: "community", channel: "social" },
]
