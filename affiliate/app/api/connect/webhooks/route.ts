import { verifyConnectSignature } from "@/lib/hmac"
import { connectConfigured, getPayeeTaxForm } from "@/lib/connect"
import { alertTeam, sendAffiliateEmail } from "@/lib/server/email"
import { affiliateAdmin } from "@/lib/server/secret"
import { captureAffiliateEvent } from "@/lib/server/posthog"

async function storeTaxForm(payeeId: string, fallback?: { status?: string; form_type?: string; last4?: string }) {
  const db = affiliateAdmin()
  if (!db) return
  let status = fallback?.status
  let formType = fallback?.form_type
  let last4 = fallback?.last4 ?? null
  if (connectConfigured()) {
    try {
      const form = await getPayeeTaxForm(payeeId)
      status = form?.status ?? status
      formType = form?.form_type ?? formType
      last4 = form?.last4 ?? form?.tin_last4 ?? last4
    } catch {
      // Keep the webhook fields if the tax-form read is unavailable.
    }
  }
  await db
    .from("affiliates")
    .update({
      tax_form_status: status === "valid" ? "on_file" : "missing",
      tax_form_type: formType ?? null,
      tax_form_last4: last4,
      updated_at: new Date().toISOString(),
    })
    .eq("payee_id", payeeId)
}

export async function POST(request: Request) {
  const rawBody = await request.text()
  const ok = verifyConnectSignature(rawBody, request.headers.get("easner-signature"), process.env.EASNER_WEBHOOK_SECRET?.trim() || null)
  if (!ok) return Response.json({ error: "invalid signature" }, { status: 401 })
  const event = JSON.parse(rawBody) as { id: string; type: string; data?: Record<string, unknown> }
  const db = affiliateAdmin()
  if (!db) return Response.json({ error: "unavailable" }, { status: 503 })

  const { data: existing } = await db.from("connect_events").select("event_id, processed_at").eq("event_id", event.id).maybeSingle()
  if (existing?.processed_at) return Response.json({ ok: true, duplicate: true })
  if (!existing) {
    await db.from("connect_events").insert({ event_id: event.id, type: event.type, payload: event })
  }

  const data = event.data ?? {}
  const payeeId = String(data.payee ?? (String(data.id ?? "").startsWith("pye_") ? data.id : "") ?? "")
  const { data: affiliate } = payeeId
    ? await db.from("affiliates").select("id, email, name, payee_id").eq("payee_id", payeeId).maybeSingle()
    : { data: null }

  if (event.type === "payee.linked" || event.type === "payee.relinked") {
    if (affiliate) {
      await db
        .from("affiliates")
        .update({ linked_account_id: String(data.account ?? ""), updated_at: new Date().toISOString() })
        .eq("id", affiliate.id)
      if (affiliate.payee_id) await storeTaxForm(affiliate.payee_id)
      await captureAffiliateEvent("affiliate_linked", affiliate.id, { account: data.account })
    }
  }
  if (event.type === "payee.unlinked" && affiliate) {
    await db.from("affiliates").update({ linked_account_id: null, updated_at: new Date().toISOString() }).eq("id", affiliate.id)
  }
  if (event.type === "payee.restricted" && affiliate) {
    await db.from("alerts").insert({ kind: "payee.restricted", affiliate_id: affiliate.id, message: `${affiliate.name} is restricted.` })
    await alertTeam("Affiliate payee restricted", `${affiliate.name} (${affiliate.email}) is restricted.`)
  }
  if (event.type === "payee.tax_form.updated") {
    if (payeeId) {
      await storeTaxForm(payeeId, {
        status: data.status ? String(data.status) : undefined,
        form_type: data.form_type ? String(data.form_type) : undefined,
      })
    } else {
      const { data: rows } = await db.from("affiliates").select("payee_id").not("payee_id", "is", null)
      for (const row of rows ?? []) {
        if (row.payee_id) {
          await storeTaxForm(row.payee_id, {
            status: data.status ? String(data.status) : undefined,
            form_type: data.form_type ? String(data.form_type) : undefined,
          })
        }
      }
    }
  }
  if (event.type === "credit.available") {
    const reference = data.reference ? String(data.reference) : null
    if (reference) await db.from("credits").update({ status: "available", updated_at: new Date().toISOString() }).eq("reference", reference)
  }
  if (event.type.startsWith("payout.")) {
    const payoutId = data.id ? String(data.id) : null
    const status = event.type.replace("payout.", "")
    if (payoutId) {
      await db
        .from("payouts")
        .update({ status, reason: data.pending_reason ? String(data.pending_reason) : null, updated_at: new Date().toISOString() })
        .eq("connect_payout_id", payoutId)
    }
    if (event.type === "payout.waiting_for_funds") {
      await db.from("alerts").insert({ kind: event.type, affiliate_id: affiliate?.id ?? null, message: "Connect balance needs topping up." })
      await alertTeam("Connect waiting for funds", "A payout is waiting because the platform balance is short.")
    }
    if (event.type === "payout.failed") {
      await db.from("alerts").insert({ kind: event.type, affiliate_id: affiliate?.id ?? null, message: "A payout failed." })
      await alertTeam("Affiliate payout failed", `Payout ${payoutId} failed.`)
    }
    if (event.type === "payout.waiting_for_tax_form" && affiliate?.email) {
      await sendAffiliateEmail(affiliate.email, "Tax form needed before payout", "Sign a W-9 or W-8BEN in Easner so we can pay your affiliate earnings.")
    }
    if (event.type === "payout.completed" && affiliate) {
      await captureAffiliateEvent("payout_completed", affiliate.id, { payout: payoutId })
    }
  }

  await db.from("connect_events").update({ processed_at: new Date().toISOString() }).eq("event_id", event.id)
  return Response.json({ ok: true })
}
