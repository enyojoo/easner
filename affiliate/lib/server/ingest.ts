import "server-only"
import { isAffiliateCode, normalizeAffiliateCode } from "@easner/shared"
import { commissionCents, integerCents, monthFromIso, netRevenueCents, windowEndMonth } from "@/lib/commission"
import { affiliateAdmin } from "@/lib/server/secret"
import { captureAffiliateEvent } from "@/lib/server/posthog"
import { clawbackRestatedMonth } from "@/lib/server/commission-run"

type IngestEvent = {
  id: string
  type: string
  account_id?: string
  account_type?: "personal" | "business"
  country?: string
  code?: string
  signed_up_at?: string
  verified_at?: string
  month?: string
  plan_fees?: number
  easner_fees?: number
  refunds?: number
  chargebacks?: number
  provider_fees?: number
  partner_costs?: number
  net?: number
  closed_at?: string
  reason?: string
}

export async function processIngestEvent(event: IngestEvent): Promise<{ duplicate?: boolean }> {
  const db = affiliateAdmin()
  if (!db) throw new Error("Supabase is not configured")

  const { data: existing } = await db.from("ingest_events").select("event_id, processed_at").eq("event_id", event.id).maybeSingle()
  if (existing?.processed_at) return { duplicate: true }
  if (!existing) {
    const { error } = await db.from("ingest_events").insert({ event_id: event.id, type: event.type, payload: event })
    if (error && !error.message.includes("duplicate")) throw error
  }

  if (event.type === "referral.signed_up") await onSignedUp(event)
  else if (event.type === "referral.verified") await onVerified(event)
  else if (event.type === "referral.revenue") await onRevenue(event)
  else if (event.type === "referral.adjustment") await onAdjustment(event)
  else if (event.type === "referral.closed") await onClosed(event)

  await db.from("ingest_events").update({ processed_at: new Date().toISOString() }).eq("event_id", event.id)
  return {}
}

async function onSignedUp(event: IngestEvent) {
  const db = affiliateAdmin()!
  const code = normalizeAffiliateCode(event.code ?? "")
  if (!event.account_id || !isAffiliateCode(code) || !event.account_type || !event.signed_up_at) return

  const { data: affiliate } = await db
    .from("affiliates")
    .select("id, status, linked_account_id")
    .eq("code", code)
    .eq("status", "approved")
    .maybeSingle()
  if (!affiliate) return
  if (affiliate.linked_account_id && affiliate.linked_account_id === event.account_id) {
    await db.from("referrals").upsert(
      {
        account_id: event.account_id,
        account_type: event.account_type,
        country: event.country ?? null,
        code,
        affiliate_id: affiliate.id,
        status: "dropped",
        dropped_reason: "self_referral",
        signed_up_at: event.signed_up_at,
      },
      { onConflict: "account_id" },
    )
    return
  }

  await db.from("referrals").upsert(
    {
      account_id: event.account_id,
      account_type: event.account_type,
      country: event.country ?? null,
      code,
      affiliate_id: affiliate.id,
      status: "signed_up",
      signed_up_at: event.signed_up_at,
    },
    { onConflict: "account_id" },
  )
  await captureAffiliateEvent("referral_signed_up", affiliate.id, { account_type: event.account_type, country: event.country })
}

async function onVerified(event: IngestEvent) {
  const db = affiliateAdmin()!
  if (!event.account_id || !event.verified_at) return
  const { data: referral } = await db.from("referrals").select("*").eq("account_id", event.account_id).maybeSingle()
  if (!referral || referral.status === "dropped" || referral.status === "fraud") return
  await db
    .from("referrals")
    .update({ status: referral.first_fee_month ? "qualified" : "verified", verified_at: event.verified_at, updated_at: new Date().toISOString() })
    .eq("id", referral.id)
  await maybeQualify(referral.id)
  await captureAffiliateEvent("referral_verified", referral.affiliate_id, { account_id: event.account_id })
}

async function onRevenue(event: IngestEvent) {
  const db = affiliateAdmin()!
  if (!event.account_id || !event.month) return
  const { data: referral } = await db.from("referrals").select("*").eq("account_id", event.account_id).maybeSingle()
  if (!referral || referral.status === "dropped" || referral.status === "fraud" || referral.status === "closed") return

  const planFees = integerCents(event.plan_fees) ?? 0
  const easnerFees = integerCents(event.easner_fees) ?? 0
  const refunds = integerCents(event.refunds) ?? 0
  const chargebacks = integerCents(event.chargebacks) ?? 0
  const providerFees = integerCents(event.provider_fees) ?? 0
  const partnerCosts = integerCents(event.partner_costs)
  const partnerCostsKnown = partnerCosts !== null && partnerCosts >= 0
  // Compute from the parts. A single `net` from banking is ignored, and a missing partner-cost figure is not treated as zero.
  const net = partnerCostsKnown
    ? netRevenueCents({
        planFees,
        easnerFees,
        refunds,
        chargebacks,
        partnerCosts,
        providerFees,
      })
    : 0

  await db.from("revenue_months").upsert(
    {
      referral_id: referral.id,
      month: event.month,
      plan_fees_cents: planFees,
      easner_fees_cents: easnerFees,
      refunds_cents: refunds,
      chargebacks_cents: chargebacks,
      provider_fees_cents: providerFees,
      partner_costs_cents: partnerCosts,
      partner_costs_known: partnerCostsKnown,
      net_cents: net,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "referral_id,month" },
  )

  if (!referral.first_fee_month && planFees + easnerFees > 0) {
    await db.from("referrals").update({ first_fee_month: event.month, updated_at: new Date().toISOString() }).eq("id", referral.id)
  }
  await maybeQualify(referral.id)
  await clawbackRestatedMonth(referral.id, event.month)
}

async function onAdjustment(event: IngestEvent) {
  await onRevenue(event)
}

async function onClosed(event: IngestEvent) {
  const db = affiliateAdmin()!
  if (!event.account_id) return
  const fraud = /fraud/i.test(event.reason ?? "")
  await db
    .from("referrals")
    .update({ status: fraud ? "fraud" : "closed", dropped_reason: event.reason ?? "closed", updated_at: new Date().toISOString() })
    .eq("account_id", event.account_id)
}

async function maybeQualify(referralId: string) {
  const db = affiliateAdmin()!
  const { data: referral } = await db.from("referrals").select("*").eq("id", referralId).maybeSingle()
  if (!referral || !referral.verified_at || !referral.first_fee_month) return
  if (referral.status === "dropped" || referral.status === "fraud" || referral.status === "closed") return
  const { data: settings } = await db.from("settings").select("rate_bps, commission_months").eq("id", 1).maybeSingle()
  const rate = referral.rate_bps ?? settings?.rate_bps ?? 2000
  const months = settings?.commission_months ?? 12
  await db
    .from("referrals")
    .update({
      status: "qualified",
      rate_bps: rate,
      window_end: windowEndMonth(referral.first_fee_month, months),
      updated_at: new Date().toISOString(),
    })
    .eq("id", referralId)
}

export { commissionCents, monthFromIso }
