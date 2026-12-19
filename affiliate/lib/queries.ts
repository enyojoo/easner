"use client"

import { useQuery } from "@tanstack/react-query"
import { useAuth } from "@/lib/auth-context"
import { affiliateDb } from "@/lib/supabase"

/** Query keys for the portal. Every list is cached on this device (`webPersist: "reduced"`) and freshens silently. */
export const portalKeys = {
  all: ["affiliate"] as const,
  dashboard: (affiliateId: string) => ["affiliate", "dashboard", affiliateId] as const,
  referrals: (affiliateId: string) => ["affiliate", "referrals", affiliateId] as const,
  credits: (affiliateId: string) => ["affiliate", "credits", affiliateId] as const,
  assets: () => ["affiliate", "assets"] as const,
}

export type DashboardTotals = {
  clicks: number
  signups: number
  verified: number
  earned: number
  hold: number
  available: number
  paid: number
}

export type ReferralRow = {
  id: string
  account_type: string
  country: string | null
  signed_up_at: string
  status: string
  earned: number
}

export type CreditRow = { id: string; month: string | null; amount_cents: number; status: string; available_at: string | null }

export type AssetRow = { id: string; title: string; body: string | null; url: string | null }

function check<T>(result: { data: T | null; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message)
  return (result.data ?? ([] as unknown)) as T
}

async function fetchDashboard(affiliateId: string): Promise<DashboardTotals> {
  const db = affiliateDb()
  const [clicks, referrals, lines, credits, payouts] = await Promise.all([
    db.from("clicks").select("id", { count: "exact", head: true }).eq("affiliate_id", affiliateId),
    db.from("referrals").select("status").eq("affiliate_id", affiliateId),
    db.from("commission_lines").select("amount_cents").eq("affiliate_id", affiliateId),
    db.from("credits").select("amount_cents, status").eq("affiliate_id", affiliateId),
    db.from("payouts").select("amount_cents, status").eq("affiliate_id", affiliateId),
  ])
  if (clicks.error) throw new Error(clicks.error.message)
  const refs = check<Array<{ status: string }>>(referrals)
  const lineRows = check<Array<{ amount_cents: number | null }>>(lines)
  const creditRows = check<Array<{ amount_cents: number; status: string }>>(credits)
  const payoutRows = check<Array<{ amount_cents: number; status: string }>>(payouts)
  return {
    clicks: clicks.count ?? 0,
    signups: refs.length,
    verified: refs.filter((row) => row.status === "verified" || row.status === "qualified").length,
    earned: lineRows.reduce((sum, row) => sum + (row.amount_cents ?? 0), 0),
    hold: creditRows.filter((row) => row.status === "on_hold" || row.status === "pending").reduce((sum, row) => sum + row.amount_cents, 0),
    available: creditRows.filter((row) => row.status === "available").reduce((sum, row) => sum + row.amount_cents, 0),
    paid: payoutRows.filter((row) => row.status === "completed" || row.status === "paid").reduce((sum, row) => sum + row.amount_cents, 0),
  }
}

async function fetchReferrals(affiliateId: string): Promise<ReferralRow[]> {
  const db = affiliateDb()
  const [referrals, lines] = await Promise.all([
    db
      .from("referrals")
      .select("id, account_type, country, signed_up_at, status")
      .eq("affiliate_id", affiliateId)
      .order("signed_up_at", { ascending: false }),
    db.from("commission_lines").select("referral_id, amount_cents").eq("affiliate_id", affiliateId),
  ])
  const earned = new Map<string, number>()
  for (const line of check<Array<{ referral_id: string | null; amount_cents: number }>>(lines)) {
    if (!line.referral_id) continue
    earned.set(line.referral_id, (earned.get(line.referral_id) ?? 0) + line.amount_cents)
  }
  return check<Array<Omit<ReferralRow, "earned">>>(referrals).map((row) => ({ ...row, earned: earned.get(row.id) ?? 0 }))
}

async function fetchCredits(affiliateId: string): Promise<CreditRow[]> {
  const result = await affiliateDb()
    .from("credits")
    .select("id, month, amount_cents, status, available_at")
    .eq("affiliate_id", affiliateId)
    .order("created_at", { ascending: false })
  return check<CreditRow[]>(result)
}

async function fetchAssets(): Promise<AssetRow[]> {
  const result = await affiliateDb().from("assets").select("id, title, body, url").eq("published", true).order("created_at", { ascending: false })
  return check<AssetRow[]>(result)
}

export function useDashboard() {
  const { affiliate, queriesEnabled } = useAuth()
  const id = affiliate?.id ?? ""
  return useQuery({ queryKey: portalKeys.dashboard(id), queryFn: () => fetchDashboard(id), enabled: queriesEnabled && Boolean(id), meta: { webPersist: "reduced" } })
}

export function useReferrals() {
  const { affiliate, queriesEnabled } = useAuth()
  const id = affiliate?.id ?? ""
  return useQuery({ queryKey: portalKeys.referrals(id), queryFn: () => fetchReferrals(id), enabled: queriesEnabled && Boolean(id), meta: { webPersist: "reduced" } })
}

export function useCredits() {
  const { affiliate, queriesEnabled } = useAuth()
  const id = affiliate?.id ?? ""
  return useQuery({ queryKey: portalKeys.credits(id), queryFn: () => fetchCredits(id), enabled: queriesEnabled && Boolean(id), meta: { webPersist: "reduced" } })
}

export function useAssets() {
  const { queriesEnabled } = useAuth()
  return useQuery({ queryKey: portalKeys.assets(), queryFn: fetchAssets, enabled: queriesEnabled, meta: { webPersist: "reduced" } })
}

/** "Dec 2026" from "2026-12" or an ISO date. Months only: the portal never shows a referral's exact day. */
export function formatMonth(value: string | null | undefined): string {
  if (!value) return "–"
  const match = /^(\d{4})-(\d{2})/.exec(value)
  if (!match) return "–"
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1))
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" })
}

/** "Sep 24" this year, "Sep 24, 2025" otherwise. */
export function formatListDate(value: string | null | undefined): string {
  if (!value) return "–"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "–"
  const sameYear = date.getFullYear() === new Date().getFullYear()
  return date.toLocaleDateString("en-US", sameYear ? { month: "short", day: "numeric" } : { month: "short", day: "numeric", year: "numeric" })
}
