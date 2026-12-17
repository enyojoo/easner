import { createLinkSession } from "@/lib/connect"
import { createPkce } from "@/lib/pkce"
import { affiliateAdmin, userFromRequest } from "@/lib/server/secret"

export async function POST(request: Request) {
  const user = await userFromRequest(request)
  if (!user) return Response.json({ error: "Sign in again." }, { status: 401 })
  const db = affiliateAdmin()
  if (!db) return Response.json({ error: "unavailable" }, { status: 503 })
  const { data: affiliate } = await db.from("affiliates").select("id, payee_id, status").eq("auth_user_id", user.id).maybeSingle()
  if (!affiliate || affiliate.status !== "approved" || !affiliate.payee_id) {
    return Response.json({ error: "Connect is available after approval." }, { status: 403 })
  }
  const pkce = createPkce()
  const origin = process.env.AFFILIATE_PUBLIC_ORIGIN?.trim() || "http://localhost:3020"
  const session = await createLinkSession({
    payee: affiliate.payee_id,
    code_challenge: pkce.challenge,
    state: pkce.state,
    redirect_uri: `${origin}/payouts`,
  })
  await db.from("link_sessions").insert({
    affiliate_id: affiliate.id,
    connect_session_id: session.id,
    state: pkce.state,
    code_verifier: pkce.verifier,
  })
  return Response.json({ client_secret: session.client_secret })
}
