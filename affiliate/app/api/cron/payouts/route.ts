import { isAuthorizedCron } from "@/lib/cron-auth"
import { createPayout, getPayeeBalance } from "@/lib/connect"
import { payoutAmount } from "@/lib/commission"
import { PARTNER_COSTS_UNAVAILABLE } from "@/lib/commission"
import { partnerCostsReadyForPayments } from "@/lib/server/commission-run"
import { affiliateAdmin } from "@/lib/server/secret"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  if (!isAuthorizedCron(request.headers.get("authorization"), process.env.CRON_SECRET?.trim() || null)) {
    return Response.json({ error: "Not allowed." }, { status: 401 })
  }
  const db = affiliateAdmin()
  if (!db) return Response.json({ error: "unavailable" }, { status: 503 })
  if (!(await partnerCostsReadyForPayments())) {
    return Response.json({ error: PARTNER_COSTS_UNAVAILABLE }, { status: 409 })
  }
  const { data: settings } = await db.from("settings").select("min_payout_cents").eq("id", 1).maybeSingle()
  const minimum = settings?.min_payout_cents ?? 2000
  const month = new Date().toISOString().slice(0, 7)
  const { data: affiliates } = await db
    .from("affiliates")
    .select("id, payee_id, tax_form_status, status")
    .eq("status", "approved")
    .eq("tax_form_status", "on_file")

  const results = []
  for (const affiliate of affiliates ?? []) {
    if (!affiliate.payee_id) continue
    const balance = await getPayeeBalance(affiliate.payee_id)
    const available = Number(balance?.available ?? 0)
    const amount = payoutAmount(available, minimum)
    if (amount <= 0) {
      results.push({ id: affiliate.id, skipped: true, available })
      continue
    }
    const key = `payout_${affiliate.id}_${month}`
    const payout = await createPayout(affiliate.payee_id, amount, key)
    await db.from("payouts").upsert(
      {
        affiliate_id: affiliate.id,
        idempotency_key: key,
        connect_payout_id: payout.id,
        amount_cents: amount,
        status: payout.status,
        reason: payout.pending_reason ?? null,
        month,
      },
      { onConflict: "idempotency_key" },
    )
    results.push({ id: affiliate.id, amount, status: payout.status })
  }
  return Response.json({ ok: true, results })
}
