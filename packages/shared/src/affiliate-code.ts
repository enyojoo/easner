/** Referral codes: 3–32 characters, lower-case letters, digits and hyphens. Matched without regard to case. */
export const AFFILIATE_CODE_PATTERN = /^[a-z0-9-]{3,32}$/

export const AFFILIATE_SITE_ORIGIN = "https://www.easner.com"

export function normalizeAffiliateCode(value: string): string {
  return value.trim().toLowerCase()
}

export function isAffiliateCode(value: string): boolean {
  return AFFILIATE_CODE_PATTERN.test(normalizeAffiliateCode(value))
}

/** Pull a code out of a bare code or a full easner.com URL. */
export function parseAffiliateCodeInput(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  if (isAffiliateCode(trimmed)) return normalizeAffiliateCode(trimmed)
  try {
    const url = new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`)
    const ref = url.searchParams.get("ref")
    if (ref && isAffiliateCode(ref)) return normalizeAffiliateCode(ref)
  } catch {
    return null
  }
  return null
}

export function buildAffiliateUrl(path: string, code: string, utmCampaign?: string): string {
  const normalized = normalizeAffiliateCode(code)
  const pathname = path.startsWith("/") ? path : `/${path}`
  const url = new URL(pathname === "/" ? "/" : pathname, AFFILIATE_SITE_ORIGIN)
  url.searchParams.set("ref", normalized)
  url.searchParams.set("utm_source", "affiliate")
  url.searchParams.set("utm_medium", "referral")
  if (utmCampaign?.trim()) url.searchParams.set("utm_campaign", utmCampaign.trim())
  return url.toString()
}

export function defaultAffiliateLink(code: string): string {
  return buildAffiliateUrl("/", code)
}
