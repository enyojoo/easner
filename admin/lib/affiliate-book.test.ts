import { test } from "node:test"
import assert from "node:assert/strict"
import {
  appendNote,
  countByStatus,
  filterAffiliates,
  formatMonth,
  fraudFlags,
  overviewTotals,
  periodAffiliateCounts,
  suggestCode,
  summarizeAffiliate,
  type AffiliateActivity,
  type AffiliateAdminRow,
} from "./affiliate-book.ts"

function affiliate(id: string, patch: Partial<AffiliateAdminRow> = {}): AffiliateAdminRow {
  return {
    id,
    name: `Affiliate ${id}`,
    email: `${id}@example.com`,
    country: "US",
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
    terms_accepted_at: null,
    created_at: "2026-12-01T00:00:00Z",
    ...patch,
  }
}

const empty: AffiliateActivity = { clicks: [], referrals: [], lines: [], credits: [], payouts: [] }

test("summarizeAffiliate adds up one affiliate only", () => {
  const activity: AffiliateActivity = {
    ...empty,
    clicks: [{ affiliate_id: "a", ip_ua_hash: "x" }, { affiliate_id: "a", ip_ua_hash: "y" }, { affiliate_id: "b", ip_ua_hash: "x" }],
    lines: [{ affiliate_id: "a", run_id: "r", amount_cents: 2980, referral_id: null }, { affiliate_id: "b", run_id: "r", amount_cents: 100, referral_id: null }],
    credits: [
      { id: "1", affiliate_id: "a", amount_cents: 1000, status: "on_hold", month: "2026-11", created_at: "" },
      { id: "2", affiliate_id: "a", amount_cents: 500, status: "available", month: "2026-10", created_at: "" },
    ],
    payouts: [
      { id: "p", affiliate_id: "a", amount_cents: 700, status: "completed", reason: null, month: null, created_at: "" },
      { id: "q", affiliate_id: "a", amount_cents: 900, status: "failed", reason: null, month: null, created_at: "" },
    ],
  }
  assert.deepEqual(summarizeAffiliate("a", activity), { clicks: 2, signups: 0, verified: 0, earned: 2980, onHold: 1000, available: 500, paid: 700 })
})

test("fraudFlags finds self-referrals, clusters and unusual ratios", () => {
  const affiliates = [affiliate("a", { linked_account_id: "acct-1" }), affiliate("b")]
  const clicks = [
    ...Array.from({ length: 20 }, () => ({ affiliate_id: "a", ip_ua_hash: "same" })),
    ...Array.from({ length: 50 }, (_, i) => ({ affiliate_id: "b", ip_ua_hash: `h${i}` })),
  ]
  const referrals = [
    { id: "r1", affiliate_id: "a", account_id: "acct-1", account_type: "personal", country: null, status: "signed_up", dropped_reason: null, signed_up_at: "" },
    ...Array.from({ length: 21 }, (_, i) => ({ id: `b${i}`, affiliate_id: "b", account_id: `x${i}`, account_type: "business", country: null, status: "signed_up", dropped_reason: null, signed_up_at: "" })),
  ]
  const kinds = fraudFlags(affiliates, { clicks, referrals }).map((flag) => `${flag.kind}:${flag.affiliateId}`).sort()
  assert.deepEqual(kinds, ["click_cluster:a", "self_referral:a", "unusual_ratio:b"])
})

test("periodAffiliateCounts keeps clicks and sign-ups inside the range", () => {
  const counts = periodAffiliateCounts(
    {
      clicks: [
        { affiliate_id: "a", ip_ua_hash: "x", created_at: "2026-11-10T12:00:00Z" },
        { affiliate_id: "a", ip_ua_hash: "y", created_at: "2026-11-01T12:00:00Z" },
        { affiliate_id: "b", ip_ua_hash: "z" },
      ],
      referrals: [
        { id: "r1", affiliate_id: "a", account_id: null, account_type: "personal", country: null, status: "signed_up", dropped_reason: null, signed_up_at: "2026-11-12T00:00:00Z" },
        { id: "r2", affiliate_id: "a", account_id: null, account_type: "personal", country: null, status: "signed_up", dropped_reason: null, signed_up_at: "2026-10-12T00:00:00Z" },
      ],
    },
    { from: "2026-11-08", to: "2026-11-14" },
  )
  assert.deepEqual(counts, { clicks: 1, signups: 1 })
})

test("overviewTotals counts paid payouts only", () => {
  const totals = overviewTotals(
    { ...empty, payouts: [{ id: "p", affiliate_id: "a", amount_cents: 700, status: "completed", reason: null, month: null, created_at: "" }, { id: "q", affiliate_id: "a", amount_cents: 300, status: "pending", reason: null, month: null, created_at: "" }] },
    3,
  )
  assert.equal(totals.paid, 700)
  assert.equal(totals.pendingApplications, 3)
})

test("filterAffiliates matches status and search", () => {
  const rows = [affiliate("ada", { name: "Ada Okafor" }), affiliate("tom", { status: "suspended" })]
  assert.equal(filterAffiliates(rows, "all", "okafor").length, 1)
  assert.equal(filterAffiliates(rows, "suspended", "").length, 1)
  assert.deepEqual(countByStatus(rows), { all: 2, approved: 1, suspended: 1 })
})

test("small helpers", () => {
  assert.equal(appendNote(null, "one"), "one")
  assert.equal(appendNote("one", "two"), "one\ntwo")
  assert.equal(formatMonth("2026-12"), "Dec 2026")
  assert.equal(suggestCode("Ada Okafor-Lee!"), "ada-okafor-lee")
  assert.equal(suggestCode("Jo"), "")
})
