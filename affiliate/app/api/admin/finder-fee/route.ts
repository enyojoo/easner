import { creditFinderFee } from "@/lib/server/commission-run"
import { affiliateAdmin, secretClient, userFromRequest } from "@/lib/server/secret"

export async function POST(request: Request) {
  const user = await userFromRequest(request)
  if (!user) return Response.json({ error: "Sign in again." }, { status: 401 })
  const client = secretClient()
  const db = affiliateAdmin()
  if (!client || !db) return Response.json({ error: "unavailable" }, { status: 503 })
  const { data: member } = await client.from("admin_members").select("role").eq("user_id", user.id).maybeSingle()
  if (member?.role !== "owner") return Response.json({ error: "Owners only." }, { status: 403 })
  const body = (await request.json()) as { affiliate_id?: string; id?: string }
  let id = body.id
  if (!id && body.affiliate_id) {
    const { data } = await db.from("finder_fees").select("id").eq("affiliate_id", body.affiliate_id).order("created_at", { ascending: false }).limit(1).maybeSingle()
    id = data?.id
  }
  if (!id) return Response.json({ error: "finder fee not found" }, { status: 404 })
  await creditFinderFee(id)
  return Response.json({ ok: true })
}
