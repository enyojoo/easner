import { viaEasnerEdge } from "@/lib/visitor-ip"

/**
 * Country for analytics consent.
 * Direct Vercel traffic can use `x-vercel-ip-country`. Behind Finland or the Google
 * load balancer that header describes the proxy. The load balancer stamps
 * `x-easner-client-country` from the visitor IP; that stamp is trusted only on the edge path.
 * Unknown country stays empty and consent fails closed.
 */

function countryCode(raw: string | null): string | null {
  const code = String(raw ?? "").trim().toUpperCase()
  return /^[A-Z]{2}$/.test(code) && code !== "XX" ? code : null
}

export function visitorCountry(headers: Headers): string | null {
  if (viaEasnerEdge(headers)) {
    return countryCode(headers.get("x-easner-client-country"))
  }
  return countryCode(headers.get("x-vercel-ip-country"))
}
