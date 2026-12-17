import { connectConfigured, getPayeeTaxForm, redeemLinkSession } from "@/lib/connect"
import { affiliateAdmin, userFromRequest } from "@/lib/server/secret"
import { captureAffiliateEvent } from "@/lib/server/posthog"

export async function POST(request: Request) {
  const user = await userFromRequest(request)
  if (!user) return Response.json({ error: "Sign in again." }, { status: 401 })
  const db = affiliateAdmin()
  if (!db) return Response.json({ error: "unavailable" }, { status: 503 })
  const body = (await request.json()) as { code?: string; state?: string }
  if (!body.code || !body.state) return Response.json({ error: "code and state are required" }, { status: 400 })
  const { data: affiliate } = await db.from("affiliates").select("id, payee_id").eq("auth_user_id", user.id).maybeSingle()
  if (!affiliate) return Response.json({ error: "No affiliate account." }, { status: 403 })
  const { data: session } = await db
    .from("link_sessions")
    .select("*")
    .eq("affiliate_id", affiliate.id)
    .eq("state", body.state)
    .maybeSingle()
  if (!session) return Response.json({ error: "Unknown state." }, { status: 400 })
  const redeemed = await redeemLinkSession(session.connect_session_id, session.code_verifier, body.code)
  if (redeemed?.account) {
    await db.from("affiliates").update({ linked_account_id: redeemed.account, updated_at: new Date().toISOString() }).eq("id", affiliate.id)
  }
  if (affiliate.payee_id && connectConfigured()) {
    try {
      const form = await getPayeeTaxForm(affiliate.payee_id)
      await db
        .from("affiliates")
        .update({
          tax_form_status: form?.status === "valid" ? "on_file" : "missing",
          tax_form_type: form?.form_type ?? null,
          tax_form_last4: form?.last4 ?? form?.tin_last4 ?? null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", affiliate.id)
    } catch {
      // payee.tax_form.updated remains the source of truth if this read fails.
    }
  }
  await captureAffiliateEvent("affiliate_linked", affiliate.id, { account: redeemed?.account ?? null })
  return Response.json({ ok: true, account: redeemed?.account ?? null })
}
