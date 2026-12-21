import { blogSource } from "@/lib/blog/config"
import type { PublicShortLink } from "@/lib/go-links"

export async function getPublicShortLinks(): Promise<PublicShortLink[]> {
  const source = blogSource()
  if (source !== "supabase") return []
  const base = (process.env.SUPABASE_URL ?? "").replace(/\/$/, "")
  const key = process.env.SUPABASE_PUBLISHABLE_KEY ?? ""
  const response = await fetch(`${base}/rest/v1/rpc/short_links_public`, {
    method: "POST",
    headers: {
      apikey: key,
      ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}),
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: "{}",
    cache: "no-store",
  })
  if (response.status === 404) return []
  if (!response.ok) throw new Error(`short_links_public read failed: ${response.status}`)
  return (await response.json()) as PublicShortLink[]
}
