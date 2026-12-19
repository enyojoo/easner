import { affiliateAdmin } from "@/lib/server/secret"
import { captureAffiliateEvent } from "@/lib/server/posthog"
import { affiliateCountry } from "@easner/shared/affiliate-country"

export async function POST(request: Request) {
  const db = affiliateAdmin()
  if (!db) return Response.json({ error: "The portal isn't connected to Supabase." }, { status: 503 })
  const body = (await request.json()) as Record<string, unknown>
  const email = String(body.email ?? "")
    .trim()
    .toLowerCase()
  const name = String(body.name ?? "").trim()
  const rawCountry = String(body.country ?? "").trim()
  if (!email || !name || !rawCountry || body.accepted !== true) {
    return Response.json({ error: "Name, email, country and the terms checkbox are required." }, { status: 400 })
  }
  // Affiliates are paid by Easner Connect into their Easner account, so only countries where a person can open one.
  const country = affiliateCountry(rawCountry)?.code
  if (!country) {
    return Response.json({ error: "Easner can't pay affiliates in that country yet. Choose a country from the list." }, { status: 400 })
  }
  const { data: settings } = await db.from("settings").select("current_terms_id").eq("id", 1).maybeSingle()
  if (!settings?.current_terms_id) return Response.json({ error: "Terms are not published." }, { status: 503 })

  const { data: existing } = await db.from("affiliates").select("id, status").eq("email", email).maybeSingle()
  if (existing) return Response.json({ ok: true, id: existing.id, status: existing.status })

  const { data, error } = await db
    .from("affiliates")
    .insert({
      email,
      name,
      country,
      website: String(body.website ?? "").trim() || null,
      audience_size: String(body.audience_size ?? "").trim() || null,
      promotion: String(body.promotion ?? "").trim() || null,
      terms_version_id: settings.current_terms_id,
      terms_accepted_at: new Date().toISOString(),
      status: "pending",
    })
    .select("id")
    .single()
  if (error) return Response.json({ error: error.message }, { status: 400 })
  await captureAffiliateEvent("affiliate_applied", data.id, { country })
  return Response.json({ ok: true, id: data.id })
}
