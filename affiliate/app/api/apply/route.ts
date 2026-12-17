import { affiliateAdmin } from "@/lib/server/secret"
import { captureAffiliateEvent } from "@/lib/server/posthog"

export async function POST(request: Request) {
  const db = affiliateAdmin()
  if (!db) return Response.json({ error: "The portal isn't connected to Supabase." }, { status: 503 })
  const body = (await request.json()) as Record<string, unknown>
  const email = String(body.email ?? "")
    .trim()
    .toLowerCase()
  const name = String(body.name ?? "").trim()
  const country = String(body.country ?? "").trim()
  if (!email || !name || !country || body.accepted !== true) {
    return Response.json({ error: "Name, email, country and the terms checkbox are required." }, { status: 400 })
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
