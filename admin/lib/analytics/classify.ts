import { classifyChannel, isAiDomain as sharedIsAiDomain, AI_DOMAINS as SHARED_AI_DOMAINS } from "@easner/shared/classify-channel"
import type { Channel } from "./types.ts"

/** Referrer domains grouped as "AI answers" (plan §4: AEO is a goal, so these are not lumped into Referral). */
export const AI_DOMAINS = SHARED_AI_DOMAINS

export function isAiDomain(domain: string): boolean {
  return sharedIsAiDomain(domain)
}

/** One visit's channel from its referring domain and UTMs. UTMs win over the referrer. */
export function classifySource(
  referringDomain: string | null | undefined,
  utmSource?: string | null,
  utmMedium?: string | null,
  hasAffiliateRef = false,
): Channel {
  return classifyChannel(referringDomain, utmSource, utmMedium, hasAffiliateRef)
}

export const CHANNEL_LABELS: Record<Channel, string> = {
  search: "Google and search",
  ai: "AI answers",
  social: "Social",
  email: "Email",
  paid: "Paid",
  referral: "Referral",
  direct: "Direct",
  outbound: "Outbound",
  affiliate: "Affiliates",
}
