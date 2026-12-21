/** Allowed UTM values for short links. Visit capture on the site still records whatever arrives. */

export const UTM_SOURCES = [
  "x",
  "linkedin",
  "reddit",
  "quora",
  "hackernews",
  "indiehackers",
  "producthunt",
  "newsletter",
  "outbound",
  "affiliate",
  "blog",
  "email",
] as const

export const UTM_MEDIUMS = ["social", "community", "email", "dm", "referral", "syndication", "lifecycle"] as const

export const UTM_CAMPAIGNS = ["blog", "kit-v3", "affiliates", "show-hn", "product-hunt", "outbound", "activation"] as const

export const SHORT_CODE = /^[a-z0-9-]{1,40}$/
export const CAMPAIGN_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const CONTENT_CODE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export type UtmFields = {
  utm_source: string
  utm_medium: string
  utm_campaign: string
  utm_content: string
}

export function isShortCode(value: string): boolean {
  return SHORT_CODE.test(value)
}

/** Same-site path only: starts with /, not //, no scheme, backslash, or encoded slash. */
export function destinationPathError(path: string): string | null {
  const value = path.trim()
  if (!value.startsWith("/")) return "Destination must be a path on easner.com, starting with /."
  if (value.startsWith("//")) return "Destination cannot start with //."
  if (value.includes("\\")) return "Destination cannot contain a backslash."
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) return "Destination cannot include a scheme."
  if (/%2f/i.test(value) || /%5c/i.test(value)) return "Destination cannot contain an encoded slash."
  if (value.includes("://")) return "Destination cannot include a scheme."
  return null
}

export function utmFieldError(fields: Partial<UtmFields>): string | null {
  const source = (fields.utm_source ?? "").trim()
  const medium = (fields.utm_medium ?? "").trim()
  const campaign = (fields.utm_campaign ?? "").trim()
  const content = (fields.utm_content ?? "").trim()
  if (source !== source.toLowerCase() || !(UTM_SOURCES as readonly string[]).includes(source)) {
    return `utm_source must be one of: ${UTM_SOURCES.join(", ")}.`
  }
  if (medium !== medium.toLowerCase() || !(UTM_MEDIUMS as readonly string[]).includes(medium)) {
    return `utm_medium must be one of: ${UTM_MEDIUMS.join(", ")}.`
  }
  if (!campaign || campaign !== campaign.toLowerCase() || !CAMPAIGN_NAME.test(campaign)) {
    return "utm_campaign must be a lowercase name with hyphens."
  }
  if (!content || content !== content.toLowerCase() || !CONTENT_CODE.test(content)) {
    return "utm_content must be lowercase letters, digits and hyphens."
  }
  return null
}

export function defaultUtmsForChannel(channel: string, code: string): UtmFields {
  const table: Record<string, { source: string; medium: string; campaign: string }> = {
    x: { source: "x", medium: "social", campaign: "blog" },
    linkedin: { source: "linkedin", medium: "social", campaign: "blog" },
    newsletter: { source: "newsletter", medium: "email", campaign: "blog" },
    reddit: { source: "reddit", medium: "community", campaign: "blog" },
  }
  const row = table[channel] ?? { source: channel, medium: "social", campaign: "kit-v3" }
  return {
    utm_source: row.source,
    utm_medium: row.medium,
    utm_campaign: row.campaign,
    utm_content: code,
  }
}

export function taggedPath(path: string, utms: Partial<UtmFields> | null): string {
  if (!utms) return path
  const params = new URLSearchParams()
  if (utms.utm_source) params.set("utm_source", utms.utm_source)
  if (utms.utm_medium) params.set("utm_medium", utms.utm_medium)
  if (utms.utm_campaign) params.set("utm_campaign", utms.utm_campaign)
  if (utms.utm_content) params.set("utm_content", utms.utm_content)
  const query = params.toString()
  return query ? `${path}?${query}` : path
}
