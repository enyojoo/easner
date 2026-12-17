import "server-only"
import { createClient, type SupabaseClient } from "@supabase/supabase-js"

export function secretClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const key = process.env.SUPABASE_SECRET_KEY?.trim()
  if (!url || !key) return null
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { "X-Client-Info": "easner-affiliate-server" } },
  })
}

export function affiliateAdmin() {
  const client = secretClient()
  if (!client) return null
  return client.schema("affiliate")
}

export function bearerToken(request: Request): string | null {
  const header = request.headers.get("authorization") ?? ""
  const match = /^Bearer (.+)$/i.exec(header)
  return match ? match[1] : null
}

export async function userFromRequest(request: Request) {
  const token = bearerToken(request)
  const client = secretClient()
  if (!token || !client) return null
  const { data, error } = await client.auth.getUser(token)
  if (error || !data.user) return null
  return data.user
}
