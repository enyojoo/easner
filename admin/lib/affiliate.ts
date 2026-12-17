import { supabase } from "@/lib/supabase"

export function affiliateDb() {
  return supabase.schema("affiliate")
}

export function affiliateOrigin() {
  return process.env.NEXT_PUBLIC_AFFILIATE_ORIGIN || "https://affiliate.easner.com"
}

export async function affiliateAdminPost(path: string, body: unknown) {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  const response = await fetch(`${affiliateOrigin()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  })
  const json = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(json.error || "Request failed")
  return json
}
