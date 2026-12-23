/**
 * Pure helpers behind the admin's Affiliates screens: per-affiliate totals, fraud flags, Overview totals and list
 * filtering. No Supabase here, so `node --test` covers them.
 */

export type AffiliateStatus = "pending" | "approved" | "rejected" | "suspended" | "closed"

export type AffiliateAdminRow = {
  id: string
  name: string
  email: string
  country: string
  website: string | null
  audience_size: string | null
  promotion: string | null
  status: AffiliateStatus
  code: string | null
  payee_id: string | null
  linked_account_id: string | null
  tax_form_status: string
  tax_form_type: string | null
  tax_form_last4: string | null
  rejection_reason: string | null
  notes: string | null
  negative_balance_cents: number
  terms_accepted_at: string | null
  created_at: string
}

export type ClickRow = { affiliate_id: string; ip_ua_hash: string | null; created_at?: string }
export type ReferralAdminRow = {
  id: string
  affiliate_id: string
  account_id: string | null
  account_type: string
  country: string | null
  status: string
  dropped_reason: string | null
  signed_up_at: string
}
export type LineRow = { affiliate_id: string; run_id: string | null; amount_cents: number; referral_id: string | null }
export type CreditAdminRow = { id: string; affiliate_id: string; amount_cents: number; status: string; month: string | null; created_at: string }
export type PayoutAdminRow = {
  id: string
  affiliate_id: string
  amount_cents: number
  status: string
  reason: string | null
  month: string | null
  created_at: string
}

export type AffiliateActivity = {
  clicks: ClickRow[]
  referrals: ReferralAdminRow[]
  lines: LineRow[]
  credits: CreditAdminRow[]
  payouts: PayoutAdminRow[]
}

export type AffiliateSummary = {
  clicks: number
  signups: number
  verified: number
  earned: number
  onHold: number
  available: number
  paid: number
}

const PAID = new Set(["completed", "paid"])

export function summarizeAffiliate(affiliateId: string, activity: AffiliateActivity): AffiliateSummary {
  const referrals = activity.referrals.filter((row) => row.affiliate_id === affiliateId)
  const credits = activity.credits.filter((row) => row.affiliate_id === affiliateId)
  return {
    clicks: activity.clicks.filter((row) => row.affiliate_id === affiliateId).length,
    signups: referrals.length,
    verified: referrals.filter((row) => row.status === "verified" || row.status === "qualified").length,
    earned: activity.lines.filter((row) => row.affiliate_id === affiliateId).reduce((sum, row) => sum + row.amount_cents, 0),
    onHold: credits.filter((row) => row.status === "on_hold" || row.status === "pending").reduce((sum, row) => sum + row.amount_cents, 0),
    available: credits.filter((row) => row.status === "available").reduce((sum, row) => sum + row.amount_cents, 0),
    paid: activity.payouts
      .filter((row) => row.affiliate_id === affiliateId && PAID.has(row.status))
      .reduce((sum, row) => sum + row.amount_cents, 0),
  }
}

export type OverviewTotals = {
  clicks: number
  signups: number
  verified: number
  qualified: number
  owed: number
  paid: number
  pendingApplications: number
}

export function overviewTotals(activity: AffiliateActivity, pendingApplications: number): OverviewTotals {
  return {
    clicks: activity.clicks.length,
    signups: activity.referrals.length,
    verified: activity.referrals.filter((row) => row.status === "verified" || row.status === "qualified").length,
    qualified: activity.referrals.filter((row) => row.status === "qualified").length,
    owed: activity.lines.reduce((sum, row) => sum + row.amount_cents, 0),
    paid: activity.payouts.filter((row) => PAID.has(row.status)).reduce((sum, row) => sum + row.amount_cents, 0),
    pendingApplications,
  }
}

/** UTC calendar day of an ISO timestamp, or empty when the value is missing. */
export function utcDay(iso: string | undefined): string {
  return iso ? iso.slice(0, 10) : ""
}

export function dayInRange(iso: string | undefined, range: { from: string; to: string }): boolean {
  const day = utcDay(iso)
  return Boolean(day) && day >= range.from && day <= range.to
}

/** Affiliate clicks and sign-ups whose timestamps fall in `range`. */
export function periodAffiliateCounts(
  activity: Pick<AffiliateActivity, "clicks" | "referrals">,
  range: { from: string; to: string },
): { clicks: number; signups: number } {
  return {
    clicks: activity.clicks.filter((row) => dayInRange(row.created_at, range)).length,
    signups: activity.referrals.filter((row) => dayInRange(row.signed_up_at, range)).length,
  }
}

/** A load error that means PostgREST cannot see schema `affiliate`. */
export function affiliateSchemaMissing(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? "")
  return /invalid schema:\s*affiliate/i.test(message) || /schema must be one of/i.test(message)
}

export type FraudKind = "self_referral" | "fraud_closure" | "click_cluster" | "unusual_ratio"
export type FraudFlag = { key: string; kind: FraudKind; affiliateId: string; detail: string }

export const FRAUD_KIND_LABEL: Record<FraudKind, string> = {
  self_referral: "Self-referral",
  fraud_closure: "Closed for fraud",
  click_cluster: "Click cluster",
  unusual_ratio: "Unusual sign-up rate",
}

/** Clicks from one IP and browser hash at or above this count are a cluster. */
export const CLICK_CLUSTER_MIN = 20
/** Ratio checks start once an affiliate has this many clicks. */
export const RATIO_MIN_CLICKS = 50
/** More than this share of clicks turning into sign-ups is unusual. */
export const RATIO_MAX = 0.4

export function fraudFlags(affiliates: Pick<AffiliateAdminRow, "id" | "name" | "linked_account_id">[], activity: Pick<AffiliateActivity, "clicks" | "referrals">): FraudFlag[] {
  const flags: FraudFlag[] = []
  const byId = new Map(affiliates.map((row) => [row.id, row]))
  for (const referral of activity.referrals) {
    const affiliate = byId.get(referral.affiliate_id)
    if (affiliate?.linked_account_id && referral.account_id && affiliate.linked_account_id === referral.account_id) {
      flags.push({
        key: `self:${referral.id}`,
        kind: "self_referral",
        affiliateId: referral.affiliate_id,
        detail: "A referred account is the affiliate’s own linked account.",
      })
    } else if (referral.status === "fraud" || referral.dropped_reason === "self_referral") {
      flags.push({
        key: `closure:${referral.id}`,
        kind: "fraud_closure",
        affiliateId: referral.affiliate_id,
        detail: referral.dropped_reason === "self_referral" ? "A referral was dropped as a self-referral." : "A referred account was closed for fraud.",
      })
    }
  }
  const clusters = new Map<string, { affiliateId: string; count: number }>()
  for (const click of activity.clicks) {
    if (!click.ip_ua_hash) continue
    const key = `${click.affiliate_id}:${click.ip_ua_hash}`
    const current = clusters.get(key)
    clusters.set(key, { affiliateId: click.affiliate_id, count: (current?.count ?? 0) + 1 })
  }
  for (const [key, cluster] of clusters) {
    if (cluster.count >= CLICK_CLUSTER_MIN) {
      flags.push({
        key: `cluster:${key}`,
        kind: "click_cluster",
        affiliateId: cluster.affiliateId,
        detail: `${cluster.count.toLocaleString("en-US")} clicks from one device and network.`,
      })
    }
  }
  const clicksBy = new Map<string, number>()
  const signupsBy = new Map<string, number>()
  for (const click of activity.clicks) clicksBy.set(click.affiliate_id, (clicksBy.get(click.affiliate_id) ?? 0) + 1)
  for (const referral of activity.referrals) signupsBy.set(referral.affiliate_id, (signupsBy.get(referral.affiliate_id) ?? 0) + 1)
  for (const affiliate of affiliates) {
    const clicks = clicksBy.get(affiliate.id) ?? 0
    const signups = signupsBy.get(affiliate.id) ?? 0
    if (clicks >= RATIO_MIN_CLICKS && signups / clicks > RATIO_MAX) {
      flags.push({
        key: `ratio:${affiliate.id}`,
        kind: "unusual_ratio",
        affiliateId: affiliate.id,
        detail: `${signups.toLocaleString("en-US")} sign-ups from ${clicks.toLocaleString("en-US")} clicks (${Math.round((signups / clicks) * 100)}%).`,
      })
    }
  }
  return flags
}

export type AffiliateFilter = "all" | AffiliateStatus

export function filterAffiliates(rows: AffiliateAdminRow[], status: AffiliateFilter, query: string): AffiliateAdminRow[] {
  const q = query.trim().toLowerCase()
  return rows.filter((row) => {
    if (status !== "all" && row.status !== status) return false
    if (!q) return true
    return [row.name, row.email, row.code ?? "", row.country].some((value) => value.toLowerCase().includes(q))
  })
}

export function countByStatus(rows: { status: string }[]): Record<string, number> {
  const counts: Record<string, number> = { all: rows.length }
  for (const row of rows) counts[row.status] = (counts[row.status] ?? 0) + 1
  return counts
}

/** "Dec 18, 2026 · Suspended by Ada: reason" appended under any earlier notes. */
export function appendNote(existing: string | null, line: string): string {
  const trimmed = (existing ?? "").trim()
  return trimmed ? `${trimmed}\n${line}` : line
}

/** "Dec 2026" from "2026-12". */
export function formatMonth(value: string | null | undefined): string {
  if (!value) return "–"
  const match = /^(\d{4})-(\d{2})/.exec(value)
  if (!match) return "–"
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1))
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" })
}

/** A code suggestion from a name: lowercase letters, digits and hyphens, 3–32 characters. */
export function suggestCode(name: string): string {
  const base = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32)
    .replace(/-+$/g, "")
  return base.length >= 3 ? base : ""
}
