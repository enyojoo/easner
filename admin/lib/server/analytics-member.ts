import "server-only"

import type { SupabaseClient } from "@supabase/supabase-js"
import { verifiedClient } from "@/lib/server/blog-server"

/** A signed-in member of the website admin (any role), or the response to send back. */
export async function memberClient(request: Request): Promise<{ client: SupabaseClient; userId: string } | Response> {
  const auth = await verifiedClient(request)
  if (auth instanceof Response) return auth
  const { data: member } = await auth.client.from("admin_members").select("user_id").eq("user_id", auth.userId).maybeSingle()
  if (!member) return Response.json({ error: "Not allowed." }, { status: 403 })
  return auth
}
