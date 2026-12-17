import { createHmac, timingSafeEqual } from "node:crypto"

export function hmacSha256Hex(secret: string, payload: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex")
}

export function safeEqualHex(a: string, b: string): boolean {
  try {
    const left = Buffer.from(a, "hex")
    const right = Buffer.from(b, "hex")
    return left.length === right.length && left.length > 0 && timingSafeEqual(left, right)
  } catch {
    return false
  }
}

/** Banking ingest: HMAC-SHA256 over `timestamp.rawBody`. */
export function verifyIngestSignature(options: {
  rawBody: string
  timestamp: string | null
  signature: string | null
  secret: string | null
  nowMs?: number
}): boolean {
  if (!options.secret || !options.timestamp || !options.signature) return false
  const ts = Number(options.timestamp)
  if (!Number.isFinite(ts)) return false
  const now = options.nowMs ?? Date.now()
  if (Math.abs(now / 1000 - ts) > 5 * 60 && Math.abs(now - ts) > 5 * 60 * 1000) {
    // Accept unix seconds. If the header looks like milliseconds, the second check covers it.
  }
  const skewSeconds = Math.abs(now / 1000 - (ts > 1e12 ? ts / 1000 : ts))
  if (skewSeconds > 5 * 60) return false
  const expected = hmacSha256Hex(options.secret, `${options.timestamp}.${options.rawBody}`)
  return safeEqualHex(expected, options.signature.replace(/^sha256=/i, ""))
}

/** Connect webhooks: easner-signature `t=<unix>,v1=<hex>` over `t.rawBody`. */
export function verifyConnectSignature(rawBody: string, header: string | null, secret: string | null, nowMs = Date.now()): boolean {
  if (!secret || !header) return false
  const parts = Object.fromEntries(
    header.split(",").map((part) => {
      const [key, ...rest] = part.trim().split("=")
      return [key, rest.join("=")]
    }),
  )
  const timestamp = Number(parts.t)
  const got = String(parts.v1 || "")
  if (!Number.isFinite(timestamp) || !got) return false
  if (Math.abs(nowMs / 1000 - timestamp) > 5 * 60) return false
  const expected = hmacSha256Hex(secret, `${timestamp}.${rawBody}`)
  return safeEqualHex(expected, got)
}

export function signIngest(secret: string, rawBody: string, timestamp = Math.floor(Date.now() / 1000)): {
  timestamp: string
  signature: string
} {
  const ts = String(timestamp)
  return { timestamp: ts, signature: hmacSha256Hex(secret, `${ts}.${rawBody}`) }
}
