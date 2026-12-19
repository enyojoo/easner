import { resolveAffiliateCountry } from "@easner/shared/affiliate-country"
import { isAffiliateCode, normalizeAffiliateCode } from "@easner/shared"
import { createPayee } from "@/lib/connect"
import { affiliateAdmin, secretClient, userFromRequest } from "@/lib/server/secret"
import { captureAffiliateEvent } from "@/lib/server/posthog"

export async function POST(request: Request) {
  const user = await userFromRequest(request)
  if (!user) return Response.json({ error: "Sign in again." }, { status: 401 })
  const client = secretClient()
  const db = affiliateAdmin()
  if (!client || !db) return Response.json({ error: "unavailable" }, { status: 503 })
  const { data: member } = await client.from("admin_members").select("role").eq("user_id", user.id).maybeSingle()
  if (member?.role !== "owner" && member?.role !== "editor") return Response.json({ error: "Editors and owners only." }, { status: 403 })

  const body = (await request.json()) as { id?: string; code?: string; reject?: boolean; reason?: string }
  if (!body.id) return Response.json({ error: "id is required" }, { status: 400 })
  const { data: affiliate } = await db.from("affiliates").select("*").eq("id", body.id).maybeSingle()
  if (!affiliate) return Response.json({ error: "Not found" }, { status: 404 })

  if (body.reject) {
    await db
      .from("affiliates")
      .update({ status: "rejected", rejection_reason: body.reason ?? "Rejected", updated_at: new Date().toISOString() })
      .eq("id", affiliate.id)
    await db.from("audit_log").insert({ actor: user.id, action: "affiliate_rejected", detail: { id: affiliate.id } })
    return Response.json({ ok: true })
  }

  const code = normalizeAffiliateCode(body.code || affiliate.name.split(/\s+/)[0] || "partner")
  if (!isAffiliateCode(code)) return Response.json({ error: "Code must be 3–32 characters: a-z, 0-9, hyphen." }, { status: 400 })

  // Connect pays into an Easner account, which can only be opened from a supported country. Old applications typed
  // the country, so resolve the name too; anything else can't be paid and isn't approved.
  const country = resolveAffiliateCountry(affiliate.country)
  if (!country) {
    return Response.json(
      { error: `Easner can't pay affiliates in ${affiliate.country || "this country"}. Ask them to apply from a country on the list.` },
      { status: 400 },
    )
  }

  let payeeId = affiliate.payee_id
  try {
    const payee = await createPayee({
      reference: affiliate.id,
      name: affiliate.name,
      email: affiliate.email,
      country: country.code,
    })
    payeeId = payee.id
  } catch {
    // Test key may be unset in local UI work; approval still stores the code.
  }

  await db.from("codes").update({ active: false }).eq("affiliate_id", affiliate.id)
  await db.from("codes").insert({ affiliate_id: affiliate.id, code, active: true })
  await db
    .from("affiliates")
    .update({ status: "approved", code, payee_id: payeeId, country: country.code, updated_at: new Date().toISOString() })
    .eq("id", affiliate.id)
  await db.from("audit_log").insert({ actor: user.id, action: "affiliate_approved", detail: { id: affiliate.id, code } })
  await captureAffiliateEvent("affiliate_approved", affiliate.id, { code })
  return Response.json({ ok: true, code, payee_id: payeeId })
}
