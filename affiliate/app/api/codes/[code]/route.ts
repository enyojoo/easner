import { isAffiliateCode, normalizeAffiliateCode } from "@easner/shared"
import { verifyIngestSignature } from "@/lib/hmac"
import { affiliateAdmin } from "@/lib/server/secret"

export async function GET(request: Request, context: { params: Promise<{ code: string }> }) {
  const { code: raw } = await context.params
  const code = normalizeAffiliateCode(raw)
  const rawBody = ""
  const ok = verifyIngestSignature({
    rawBody,
    timestamp: request.headers.get("x-easner-timestamp"),
    signature: request.headers.get("x-easner-signature"),
    secret: process.env.AFFILIATE_INGEST_SECRET?.trim() || null,
  })
  if (!ok) return Response.json({ error: "invalid signature" }, { status: 401 })
  if (!isAffiliateCode(code)) return Response.json({ active: false, linked_account_id: null })
  const db = affiliateAdmin()
  if (!db) return Response.json({ error: "unavailable" }, { status: 503 })
  const { data } = await db.from("affiliates").select("status, linked_account_id, code").eq("code", code).maybeSingle()
  return Response.json({
    active: data?.status === "approved",
    linked_account_id: data?.linked_account_id ?? null,
  })
}
