import { isAuthorizedCron } from "@/lib/cron-auth"
import { affiliateAdmin } from "@/lib/server/secret"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  if (!isAuthorizedCron(request.headers.get("authorization"), process.env.CRON_SECRET?.trim() || null)) {
    return Response.json({ error: "Not allowed." }, { status: 401 })
  }
  const db = affiliateAdmin()
  if (!db) return Response.json({ error: "unavailable" }, { status: 503 })
  const cutoff = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()
  await db.from("clicks").delete().lt("created_at", cutoff)
  return Response.json({ ok: true })
}
