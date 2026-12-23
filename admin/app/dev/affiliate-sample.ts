import type { AffiliateActivity, AffiliateAdminRow } from "@/lib/affiliate-book"
import type { AlertRow, RunRow } from "@/lib/affiliate-queries"

const ago = (days: number, hours = 0) => new Date(Date.now() - days * 86_400_000 - hours * 3_600_000).toISOString()

function affiliate(id: string, patch: Partial<AffiliateAdminRow> = {}): AffiliateAdminRow {
  return {
    id,
    name: `Affiliate ${id}`,
    email: `${id}@example.com`,
    country: "NG",
    website: null,
    audience_size: null,
    promotion: null,
    status: "approved",
    code: id,
    payee_id: null,
    linked_account_id: null,
    tax_form_status: "missing",
    tax_form_type: null,
    tax_form_last4: null,
    rejection_reason: null,
    notes: null,
    negative_balance_cents: 0,
    terms_accepted_at: ago(40),
    created_at: ago(40),
    ...patch,
  }
}

export const SAMPLE_AFFILIATES: AffiliateAdminRow[] = [
  affiliate("ada", { name: "Ada Okafor", email: "ada.okafor@example.com", code: "ada", tax_form_status: "verified" }),
  affiliate("wanjiru", { name: "Wanjiru Kamau", email: "wanjiru@example.com", code: "wanjiru", country: "KE" }),
  affiliate("pending", { name: "Kojo Mensah", email: "kojo@example.com", status: "pending", code: null, created_at: ago(2) }),
]

export const SAMPLE_AFFILIATE_ACTIVITY: AffiliateActivity = {
  clicks: [
    ...Array.from({ length: 18 }, (_, i) => ({ affiliate_id: "ada", ip_ua_hash: `ada-${i}`, created_at: ago(3 + (i % 10)) })),
    ...Array.from({ length: 9 }, (_, i) => ({ affiliate_id: "wanjiru", ip_ua_hash: `wan-${i}`, created_at: ago(5 + (i % 8)) })),
    { affiliate_id: "ada", ip_ua_hash: "old", created_at: ago(50) },
  ],
  referrals: [
    { id: "r1", affiliate_id: "ada", account_id: "acct-1", account_type: "personal", country: "NG", status: "qualified", dropped_reason: null, signed_up_at: ago(12) },
    { id: "r2", affiliate_id: "ada", account_id: "acct-2", account_type: "business", country: "NG", status: "verified", dropped_reason: null, signed_up_at: ago(8) },
    { id: "r3", affiliate_id: "wanjiru", account_id: "acct-3", account_type: "personal", country: "KE", status: "signed_up", dropped_reason: null, signed_up_at: ago(4) },
    { id: "r4", affiliate_id: "ada", account_id: "acct-4", account_type: "personal", country: "GH", status: "verified", dropped_reason: null, signed_up_at: ago(45) },
  ],
  lines: [
    { affiliate_id: "ada", run_id: "run-1", amount_cents: 18400, referral_id: "r1" },
    { affiliate_id: "wanjiru", run_id: "run-1", amount_cents: 4200, referral_id: null },
  ],
  credits: [
    { id: "c1", affiliate_id: "ada", amount_cents: 18400, status: "available", month: "2026-11", created_at: ago(10) },
  ],
  payouts: [
    { id: "p1", affiliate_id: "ada", amount_cents: 12000, status: "completed", reason: null, month: "2026-10", created_at: ago(20) },
  ],
}

export const SAMPLE_AFFILIATE_RUNS: RunRow[] = [
  { id: "run-2", month: "2026-12", status: "draft", approved_at: null, created_at: ago(1) },
  { id: "run-1", month: "2026-11", status: "approved", approved_at: ago(8), created_at: ago(12) },
]

export const SAMPLE_AFFILIATE_ALERTS: AlertRow[] = [
  { id: "al1", kind: "payout_failed", affiliate_id: "wanjiru", message: "A payout to Wanjiru Kamau failed.", created_at: ago(1), seen_at: null },
]
