import { TERMS_CLARIFICATION_EMAIL, TERMS_CLARIFICATION_SUBJECT } from "@/lib/terms"
import { deliverClarificationEmails } from "@/lib/clarification-email"
import { affiliateEmailConfigured, sendAffiliateEmail } from "@/lib/server/email"
import { affiliateAdmin, secretClient, userFromRequest } from "@/lib/server/secret"

export async function POST(request: Request) {
  const user = await userFromRequest(request)
  if (!user) return Response.json({ error: "Sign in again." }, { status: 401 })
  const client = secretClient()
  const db = affiliateAdmin()
  if (!client || !db) return Response.json({ error: "unavailable" }, { status: 503 })
  const { data: member } = await client.from("admin_members").select("role").eq("user_id", user.id).maybeSingle()
  if (member?.role !== "owner") return Response.json({ error: "Owners only." }, { status: 403 })

  const { data: affiliates, error } = await db
    .from("affiliates")
    .select("id, email, status, clarification_email_sent_at")
    .eq("status", "approved")
    .is("clarification_email_sent_at", null)
  if (error) return Response.json({ error: error.message }, { status: 500 })

  const result = await deliverClarificationEmails({
    configured: affiliateEmailConfigured(),
    affiliates: affiliates ?? [],
    send: (to) => sendAffiliateEmail(to, TERMS_CLARIFICATION_SUBJECT, TERMS_CLARIFICATION_EMAIL),
    stamp: async (id) => {
      const { error: stampError } = await db
        .from("affiliates")
        .update({ clarification_email_sent_at: new Date().toISOString() })
        .eq("id", id)
        .is("clarification_email_sent_at", null)
      if (stampError) throw new Error(stampError.message)
    },
  })

  if (!result.ok) return Response.json({ error: result.error, sent: result.sent }, { status: result.status })

  await db.from("audit_log").insert({ actor: user.id, action: "clarification_email", detail: { sent: result.sent } })
  return Response.json({ ok: true, sent: result.sent })
}
