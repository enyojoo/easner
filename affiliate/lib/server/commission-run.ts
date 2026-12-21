import "server-only"
import {
  PARTNER_COSTS_UNAVAILABLE,
  applyNegativeBalance,
  clawback,
  commissionCents,
  holdAvailableAt,
  monthInWindow,
  previousMonth,
} from "@/lib/commission"
import { batchCredits, connectConfigured, reverseCredit } from "@/lib/connect"
import { affiliateAdmin } from "@/lib/server/secret"
import { captureAffiliateEvent } from "@/lib/server/posthog"

export async function partnerCostsReadyForMonth(month: string): Promise<boolean> {
  const db = affiliateAdmin()
  if (!db) throw new Error("Supabase is not configured")
  const { data, error } = await db.from("revenue_months").select("id").eq("month", month).eq("partner_costs_known", false).limit(1)
  if (error) throw error
  return (data ?? []).length === 0
}

export async function assertPartnerCostsReady(month: string) {
  if (!(await partnerCostsReadyForMonth(month))) {
    throw new Error(PARTNER_COSTS_UNAVAILABLE)
  }
}

/** True when any stored revenue month is missing partner costs, so a payout would rest on the old figure. */
export async function partnerCostsReadyForPayments(): Promise<boolean> {
  const db = affiliateAdmin()
  if (!db) throw new Error("Supabase is not configured")
  const { data, error } = await db.from("revenue_months").select("id").eq("partner_costs_known", false).limit(1)
  if (error) throw error
  return (data ?? []).length === 0
}

export async function draftCommissionRun(month = previousMonth()) {
  const db = affiliateAdmin()
  if (!db) throw new Error("Supabase is not configured")

  await assertPartnerCostsReady(month)

  const { data: existing } = await db.from("commission_runs").select("id, status").eq("month", month).maybeSingle()
  if (existing?.status === "approved") return existing

  let runId = existing?.id
  if (!runId) {
    const { data: created, error } = await db.from("commission_runs").insert({ month, status: "draft" }).select("id").single()
    if (error) throw error
    runId = created.id
  } else {
    await db.from("commission_lines").delete().eq("run_id", runId)
  }

  const { data: referrals } = await db.from("referrals").select("*").eq("status", "qualified")
  for (const referral of referrals ?? []) {
    if (!referral.first_fee_month || !referral.window_end || !referral.rate_bps) continue
    if (!monthInWindow(month, referral.first_fee_month, referral.window_end)) continue
    const { data: revenue } = await db
      .from("revenue_months")
      .select("net_cents, partner_costs_known")
      .eq("referral_id", referral.id)
      .eq("month", month)
      .maybeSingle()
    if (revenue && revenue.partner_costs_known === false) throw new Error(PARTNER_COSTS_UNAVAILABLE)
    const net = revenue?.net_cents ?? 0
    const amount = commissionCents(net, referral.rate_bps)
    await db.from("commission_lines").insert({
      run_id: runId,
      affiliate_id: referral.affiliate_id,
      referral_id: referral.id,
      kind: "revenue",
      net_cents: net,
      rate_bps: referral.rate_bps,
      amount_cents: amount,
    })
  }
  return { id: runId, month, status: "draft" }
}

export async function approveCommissionRun(month: string, actorId: string) {
  const db = affiliateAdmin()
  if (!db) throw new Error("Supabase is not configured")
  const { data: run } = await db.from("commission_runs").select("*").eq("month", month).maybeSingle()
  if (!run) throw new Error("No draft run for that month")
  if (run.status === "approved") return run

  await assertPartnerCostsReady(month)

  if (connectConfigured()) await sendRunCredits(run.id, month)

  await db
    .from("commission_runs")
    .update({ status: "approved", approved_by: actorId, approved_at: new Date().toISOString() })
    .eq("id", run.id)
  await db.from("audit_log").insert({ actor: actorId, action: "commission_run_approved", detail: { month } })
  await captureAffiliateEvent("commission_run_approved", actorId, { month })
  return { ...run, status: "approved" }
}

export async function sendRunCredits(runId: string, month: string) {
  const db = affiliateAdmin()
  if (!db) throw new Error("Supabase is not configured")
  const { data: settings } = await db.from("settings").select("hold_days").eq("id", 1).maybeSingle()
  const { data: lines } = await db.from("commission_lines").select("affiliate_id, amount_cents").eq("run_id", runId)
  const byAffiliate = new Map<string, number>()
  for (const line of lines ?? []) {
    byAffiliate.set(line.affiliate_id, (byAffiliate.get(line.affiliate_id) ?? 0) + line.amount_cents)
  }

  const credits: Array<{ payee: string; amount: number; reference: string; available_at: string }> = []
  const rows: Array<{ affiliate_id: string; amount: number; reference: string }> = []

  for (const [affiliateId, earned] of byAffiliate) {
    const { data: affiliate } = await db.from("affiliates").select("id, payee_id, negative_balance_cents").eq("id", affiliateId).maybeSingle()
    if (!affiliate?.payee_id) continue
    const netted = applyNegativeBalance(Math.max(0, earned), affiliate.negative_balance_cents ?? 0)
    await db.from("affiliates").update({ negative_balance_cents: netted.remainingNegativeCents }).eq("id", affiliateId)
    if (netted.payableCents <= 0) continue
    const reference = `comm_${affiliateId}_${month}`
    credits.push({
      payee: affiliate.payee_id,
      amount: netted.payableCents,
      reference,
      available_at: holdAvailableAt(month, settings?.hold_days ?? 60),
    })
    rows.push({ affiliate_id: affiliateId, amount: netted.payableCents, reference })
  }

  if (credits.length === 0) return
  const count = credits.length
  const total = credits.reduce((sum, credit) => sum + credit.amount, 0)
  if (count !== credits.length) throw new Error("Batch count mismatch")
  const result = await batchCredits(credits, `run_${month}`)
  const created = (result?.credits ?? result?.data ?? []) as Array<{ id: string; reference: string; on_hold?: boolean }>
  for (const row of rows) {
    const match = created.find((credit) => credit.reference === row.reference)
    await db.from("credits").upsert(
      {
        affiliate_id: row.affiliate_id,
        run_id: runId,
        reference: row.reference,
        connect_credit_id: match?.id ?? null,
        amount_cents: row.amount,
        available_at: holdAvailableAt(month, settings?.hold_days ?? 60),
        status: match?.on_hold === false ? "available" : "on_hold",
        month,
      },
      { onConflict: "reference" },
    )
  }
  void total
}

export async function creditFinderFee(finderFeeId: string) {
  const db = affiliateAdmin()
  if (!db) throw new Error("Supabase is not configured")
  const { data: fee } = await db.from("finder_fees").select("*").eq("id", finderFeeId).maybeSingle()
  if (!fee) throw new Error("Finder fee not found")
  const { data: affiliate } = await db.from("affiliates").select("payee_id").eq("id", fee.affiliate_id).maybeSingle()
  if (!affiliate?.payee_id || !connectConfigured()) return
  const reference = fee.credit_reference || `finder_${fee.id}`
  const result = await batchCredits(
    [{ payee: affiliate.payee_id, amount: fee.amount_cents, reference, description: fee.note }],
    reference,
  )
  const created = (result?.credits ?? [])[0]
  await db.from("finder_fees").update({ credit_reference: reference }).eq("id", fee.id)
  await db.from("credits").upsert(
    {
      affiliate_id: fee.affiliate_id,
      finder_fee_id: fee.id,
      reference,
      connect_credit_id: created?.id ?? null,
      amount_cents: fee.amount_cents,
      status: created?.on_hold ? "on_hold" : "available",
    },
    { onConflict: "reference" },
  )
}

/** Restated revenue after a run was approved: reverse an on-hold credit, or carry a negative balance. */
export async function clawbackRestatedMonth(referralId: string, month: string) {
  const db = affiliateAdmin()
  if (!db) throw new Error("Supabase is not configured")
  const { data: run } = await db.from("commission_runs").select("id, status").eq("month", month).maybeSingle()
  if (!run || run.status !== "approved") return

  const { data: referral } = await db.from("referrals").select("id, affiliate_id, rate_bps").eq("id", referralId).maybeSingle()
  if (!referral?.rate_bps) return
  const { data: revenue } = await db
    .from("revenue_months")
    .select("net_cents, partner_costs_known")
    .eq("referral_id", referralId)
    .eq("month", month)
    .maybeSingle()
  if (revenue && revenue.partner_costs_known === false) return
  const { data: line } = await db
    .from("commission_lines")
    .select("id, amount_cents")
    .eq("run_id", run.id)
    .eq("referral_id", referralId)
    .maybeSingle()
  if (!line) return

  const corrected = commissionCents(revenue?.net_cents ?? 0, referral.rate_bps)
  if (corrected === line.amount_cents) return
  await db.from("commission_lines").update({ amount_cents: corrected, net_cents: revenue?.net_cents ?? 0 }).eq("id", line.id)

  const { data: lines } = await db.from("commission_lines").select("amount_cents").eq("run_id", run.id).eq("affiliate_id", referral.affiliate_id)
  const newTotal = (lines ?? []).reduce((sum, row) => sum + row.amount_cents, 0)
  const { data: credit } = await db
    .from("credits")
    .select("*")
    .eq("affiliate_id", referral.affiliate_id)
    .eq("month", month)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()
  if (!credit) return

  const onHold = credit.status === "on_hold" || credit.status === "pending"
  const result = clawback({
    creditOnHold: onHold,
    originalCommissionCents: credit.amount_cents,
    correctedCommissionCents: Math.max(0, newTotal),
  })

  if (result.kind === "negative_balance") {
    if (result.addNegativeCents <= 0) return
    const { data: affiliate } = await db.from("affiliates").select("negative_balance_cents").eq("id", referral.affiliate_id).maybeSingle()
    await db
      .from("affiliates")
      .update({
        negative_balance_cents: (affiliate?.negative_balance_cents ?? 0) + result.addNegativeCents,
        updated_at: new Date().toISOString(),
      })
      .eq("id", referral.affiliate_id)
    return
  }

  if (!connectConfigured() || !credit.connect_credit_id) return
  if (result.reverseCents > 0) {
    await reverseCredit(credit.connect_credit_id, `rev_${credit.reference}`, `rev_${credit.reference}`)
    await db.from("credits").update({ status: "reversed", updated_at: new Date().toISOString() }).eq("id", credit.id)
  }
  if (result.newCreditCents <= 0) return
  const { data: affiliate } = await db.from("affiliates").select("payee_id").eq("id", referral.affiliate_id).maybeSingle()
  if (!affiliate?.payee_id) return
  const reference = `${credit.reference}_adj`
  const created = await batchCredits(
    [{ payee: affiliate.payee_id, amount: result.newCreditCents, reference, available_at: credit.available_at ?? undefined }],
    reference,
  )
  const next = (created?.credits ?? [])[0]
  await db.from("credits").upsert(
    {
      affiliate_id: referral.affiliate_id,
      run_id: run.id,
      reference,
      connect_credit_id: next?.id ?? null,
      amount_cents: result.newCreditCents,
      available_at: credit.available_at,
      status: next?.on_hold === false ? "available" : "on_hold",
      month,
    },
    { onConflict: "reference" },
  )
}
