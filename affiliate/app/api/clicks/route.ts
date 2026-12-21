import { createHash } from "node:crypto"
import { isAffiliateCode, normalizeAffiliateCode } from "@easner/shared"
import { affiliateAdmin } from "@/lib/server/secret"
import { visitorIp } from "@/lib/visitor-ip"

const ALLOWED = new Set([
  "https://www.easner.com",
  "https://easner.com",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
])

function cors(request: Request) {
  const origin = request.headers.get("origin") ?? ""
  const headers = new Headers()
  if (ALLOWED.has(origin)) {
    headers.set("Access-Control-Allow-Origin", origin)
    headers.set("Access-Control-Allow-Methods", "POST, OPTIONS")
    headers.set("Access-Control-Allow-Headers", "Content-Type")
  }
  return headers
}

export async function OPTIONS(request: Request) {
  return new Response(null, { status: 204, headers: cors(request) })
}

export async function POST(request: Request) {
  const headers = cors(request)
  const db = affiliateAdmin()
  if (!db) return Response.json({ error: "unavailable" }, { status: 503, headers })
  const body = (await request.json()) as { code?: string; landing_path?: string; distinct_id?: string }
  const code = normalizeAffiliateCode(body.code ?? "")
  if (!isAffiliateCode(code)) return Response.json({ error: "invalid code" }, { status: 400, headers })

  const { data: affiliate } = await db.from("affiliates").select("id, status").eq("code", code).eq("status", "approved").maybeSingle()
  if (!affiliate) return Response.json({ error: "inactive" }, { status: 404, headers })

  const ip = visitorIp(request.headers) || "0.0.0.0"
  const ua = request.headers.get("user-agent") || ""
  const salt = process.env.CLICK_HASH_SALT?.trim() || "dev-click-salt"
  const ipUaHash = createHash("sha256").update(`${salt}:${ip}:${ua}`).digest("hex")

  const since = new Date(Date.now() - 60_000).toISOString()
  const { count } = await db.from("clicks").select("id", { count: "exact", head: true }).eq("ip_ua_hash", ipUaHash).gte("created_at", since)
  if ((count ?? 0) >= 30) return Response.json({ error: "rate limited" }, { status: 429, headers })

  await db.from("clicks").insert({
    affiliate_id: affiliate.id,
    code,
    landing_path: (body.landing_path || "/").slice(0, 200),
    distinct_id: body.distinct_id?.slice(0, 200) ?? null,
    ip_ua_hash: ipUaHash,
  })
  return Response.json({ ok: true }, { headers })
}
