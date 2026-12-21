import { approveCommissionRun } from "@/lib/server/commission-run"
import { secretClient, userFromRequest } from "@/lib/server/secret"

export async function POST(request: Request) {
  const user = await userFromRequest(request)
  if (!user) return Response.json({ error: "Sign in again." }, { status: 401 })
  const client = secretClient()
  if (!client) return Response.json({ error: "unavailable" }, { status: 503 })
  const { data: member } = await client.from("admin_members").select("role").eq("user_id", user.id).maybeSingle()
  if (member?.role !== "owner") return Response.json({ error: "Owners only." }, { status: 403 })
  const body = (await request.json()) as { month?: string }
  if (!body.month) return Response.json({ error: "month is required" }, { status: 400 })
  try {
    const run = await approveCommissionRun(body.month, user.id)
    return Response.json({ ok: true, run })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Couldn’t approve the run."
    return Response.json({ error: message }, { status: 409 })
  }
}
