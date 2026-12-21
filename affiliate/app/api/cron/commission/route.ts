import { isAuthorizedCron } from "@/lib/cron-auth"
import { draftCommissionRun } from "@/lib/server/commission-run"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  if (!isAuthorizedCron(request.headers.get("authorization"), process.env.CRON_SECRET?.trim() || null)) {
    return Response.json({ error: "Not allowed." }, { status: 401 })
  }
  try {
    const run = await draftCommissionRun()
    return Response.json({ ok: true, run })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Couldn’t draft the commission run."
    return Response.json({ error: message }, { status: 409 })
  }
}
