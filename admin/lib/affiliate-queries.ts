"use client"

import { useQuery } from "@tanstack/react-query"
import { affiliateDb } from "@/lib/affiliate"
import type { AffiliateActivity, AffiliateAdminRow, CreditAdminRow, LineRow, PayoutAdminRow, ReferralAdminRow, ClickRow } from "@/lib/affiliate-book"
import { useAuth } from "@/lib/auth-context"

/**
 * Affiliate data for the admin, cache first: every query is persisted on this device (`webPersist: "reduced"`), so
 * the Affiliates screens and Overview paint at once and freshen silently.
 */
export const affiliateKeys = {
  all: ["admin", "affiliates"] as const,
  list: () => ["admin", "affiliates", "list"] as const,
  activity: () => ["admin", "affiliates", "activity"] as const,
  runs: () => ["admin", "affiliates", "runs"] as const,
  runLines: (runId: string) => ["admin", "affiliates", "run-lines", runId] as const,
  alerts: () => ["admin", "affiliates", "alerts"] as const,
  finderFees: () => ["admin", "affiliates", "finder-fees"] as const,
  settings: () => ["admin", "affiliates", "settings"] as const,
}

const AFFILIATE_COLUMNS =
  "id, name, email, country, website, audience_size, promotion, status, code, payee_id, linked_account_id, tax_form_status, tax_form_type, tax_form_last4, rejection_reason, notes, negative_balance_cents, terms_accepted_at, created_at"

function rows<T>(result: { data: unknown; error: { message: string } | null }): T[] {
  if (result.error) throw new Error(result.error.message)
  return (result.data ?? []) as T[]
}

export async function fetchAffiliates(): Promise<AffiliateAdminRow[]> {
  return rows<AffiliateAdminRow>(await affiliateDb().from("affiliates").select(AFFILIATE_COLUMNS).order("created_at", { ascending: false }))
}

export async function fetchActivity(): Promise<AffiliateActivity> {
  const db = affiliateDb()
  const [clicks, referrals, lines, credits, payouts] = await Promise.all([
    db.from("clicks").select("affiliate_id, ip_ua_hash, created_at"),
    db.from("referrals").select("id, affiliate_id, account_id, account_type, country, status, dropped_reason, signed_up_at").order("signed_up_at", { ascending: false }),
    db.from("commission_lines").select("affiliate_id, run_id, amount_cents, referral_id"),
    db.from("credits").select("id, affiliate_id, amount_cents, status, month, created_at").order("created_at", { ascending: false }),
    db.from("payouts").select("id, affiliate_id, amount_cents, status, reason, month, created_at").order("created_at", { ascending: false }),
  ])
  return {
    clicks: rows<ClickRow>(clicks),
    referrals: rows<ReferralAdminRow>(referrals),
    lines: rows<LineRow>(lines),
    credits: rows<CreditAdminRow>(credits),
    payouts: rows<PayoutAdminRow>(payouts),
  }
}

export type RunRow = { id: string; month: string; status: string; approved_at: string | null; created_at: string }
export type RunLineRow = { id: string; affiliate_id: string; amount_cents: number; net_cents: number; kind: string; rate_bps: number | null }
export type AlertRow = { id: string; kind: string; affiliate_id: string | null; message: string; created_at: string; seen_at: string | null }
export type FinderFeeRow = { id: string; affiliate_id: string; amount_cents: number; note: string; created_at: string; credit_reference: string | null }
export type SettingsRow = {
  rate_bps: number
  window_days: number
  hold_days: number
  min_payout_cents: number
  commission_months: number
  notice_days: number
  current_terms_id: string | null
  updated_at: string | null
}
export type SettingsBundle = { settings: SettingsRow | null; terms: { id: string; version: number; body: string; published_at: string } | null }

async function fetchRuns(): Promise<RunRow[]> {
  return rows<RunRow>(await affiliateDb().from("commission_runs").select("id, month, status, approved_at, created_at").order("month", { ascending: false }))
}

async function fetchRunLines(runId: string): Promise<RunLineRow[]> {
  return rows<RunLineRow>(
    await affiliateDb().from("commission_lines").select("id, affiliate_id, amount_cents, net_cents, kind, rate_bps").eq("run_id", runId).order("amount_cents", { ascending: false }),
  )
}

async function fetchAlerts(): Promise<AlertRow[]> {
  return rows<AlertRow>(await affiliateDb().from("alerts").select("id, kind, affiliate_id, message, created_at, seen_at").order("created_at", { ascending: false }).limit(200))
}

async function fetchFinderFees(): Promise<FinderFeeRow[]> {
  return rows<FinderFeeRow>(await affiliateDb().from("finder_fees").select("id, affiliate_id, amount_cents, note, created_at, credit_reference").order("created_at", { ascending: false }))
}

async function fetchSettings(): Promise<SettingsBundle> {
  const db = affiliateDb()
  const { data, error } = await db
    .from("settings")
    .select("rate_bps, window_days, hold_days, min_payout_cents, commission_months, notice_days, current_terms_id, updated_at")
    .eq("id", 1)
    .maybeSingle()
  if (error) throw new Error(error.message)
  const settings = (data as SettingsRow | null) ?? null
  let terms: SettingsBundle["terms"] = null
  if (settings?.current_terms_id) {
    const result = await db.from("terms_versions").select("id, version, body, published_at").eq("id", settings.current_terms_id).maybeSingle()
    if (result.error) throw new Error(result.error.message)
    terms = (result.data as SettingsBundle["terms"]) ?? null
  }
  return { settings, terms }
}

const persisted = { webPersist: "reduced" as const }

export function useAffiliates() {
  const { adminQueriesEnabled } = useAuth()
  return useQuery({ queryKey: affiliateKeys.list(), queryFn: fetchAffiliates, enabled: adminQueriesEnabled, meta: persisted })
}

export function useAffiliateActivity() {
  const { adminQueriesEnabled } = useAuth()
  return useQuery({ queryKey: affiliateKeys.activity(), queryFn: fetchActivity, enabled: adminQueriesEnabled, meta: persisted })
}

export function useRuns() {
  const { adminQueriesEnabled } = useAuth()
  return useQuery({ queryKey: affiliateKeys.runs(), queryFn: fetchRuns, enabled: adminQueriesEnabled, meta: persisted })
}

export function useRunLines(runId: string | null) {
  const { adminQueriesEnabled } = useAuth()
  return useQuery({
    queryKey: affiliateKeys.runLines(runId ?? "none"),
    queryFn: () => fetchRunLines(runId!),
    enabled: adminQueriesEnabled && Boolean(runId),
    meta: persisted,
  })
}

export function useAlerts() {
  const { adminQueriesEnabled } = useAuth()
  return useQuery({ queryKey: affiliateKeys.alerts(), queryFn: fetchAlerts, enabled: adminQueriesEnabled, meta: persisted })
}

export function useFinderFees() {
  const { adminQueriesEnabled } = useAuth()
  return useQuery({ queryKey: affiliateKeys.finderFees(), queryFn: fetchFinderFees, enabled: adminQueriesEnabled, meta: persisted })
}

export function useAffiliateSettings() {
  const { adminQueriesEnabled } = useAuth()
  return useQuery({ queryKey: affiliateKeys.settings(), queryFn: fetchSettings, enabled: adminQueriesEnabled, meta: persisted })
}

/** Name lookup for tables that only carry an affiliate id. */
export function useAffiliateNames(): Map<string, AffiliateAdminRow> {
  const { data } = useAffiliates()
  return new Map((data ?? []).map((row) => [row.id, row]))
}
