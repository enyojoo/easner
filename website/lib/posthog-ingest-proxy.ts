import { visitorIp } from "@/lib/visitor-ip"

const MAX_BODY = 1024 * 1024

function posthogOrigin(): string {
  try {
    return new URL(process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com").origin
  } catch {
    return "https://us.i.posthog.com"
  }
}

function posthogUrl(path: string[]): URL {
  const joined = path.map((part) => part.replace(/^\/+|\/+$/g, "")).filter(Boolean).join("/")
  const origin = posthogOrigin()
  if (joined === "static" || joined.startsWith("static/")) {
    const assets = origin.replace(".i.posthog.com", "-assets.i.posthog.com")
    return new URL(joined.slice("static".length).replace(/^\//, "") || "/", `${assets}/`)
  }
  return new URL(joined || "/", `${origin}/`)
}

function stampCaptureIp(raw: string, ip: string): string {
  const trimmed = raw.trim()
  if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) return raw
  try {
    const parsed = JSON.parse(trimmed) as unknown
    const stamp = (event: unknown) => {
      if (!event || typeof event !== "object" || Array.isArray(event)) return event
      const row = event as { properties?: Record<string, unknown> }
      return {
        ...row,
        properties: { ...(row.properties ?? {}), $ip: ip },
      }
    }
    if (Array.isArray(parsed)) return JSON.stringify(parsed.map(stamp))
    if (parsed && typeof parsed === "object" && Array.isArray((parsed as { batch?: unknown }).batch)) {
      const body = parsed as { batch: unknown[] }
      return JSON.stringify({ ...body, batch: body.batch.map(stamp) })
    }
    return JSON.stringify(stamp(parsed))
  } catch {
    return raw
  }
}

export async function proxyPosthogIngest(request: Request, path: string[]): Promise<Response> {
  const ip = visitorIp(request.headers)
  const url = posthogUrl(path)
  url.search = new URL(request.url).search
  const method = request.method.toUpperCase()
  let body: ArrayBuffer | string | undefined
  let contentType = request.headers.get("content-type")
  const contentEncoding = request.headers.get("content-encoding")
  if (method !== "GET" && method !== "HEAD") {
    const buf = await request.arrayBuffer()
    if (buf.byteLength > MAX_BODY) return new Response("Payload too large", { status: 413 })
    const encoding = (contentEncoding ?? "").trim().toLowerCase()
    const gzip = encoding === "gzip" || (buf.byteLength >= 2 && new Uint8Array(buf)[0] === 0x1f && new Uint8Array(buf)[1] === 0x8b)
    if (ip && !gzip && (!encoding || encoding === "identity")) {
      body = stampCaptureIp(new TextDecoder().decode(buf), ip)
      contentType = contentType || "application/json"
    } else {
      body = buf
    }
  }
  const headers = new Headers()
  if (contentType) headers.set("content-type", contentType)
  if (contentEncoding) headers.set("content-encoding", contentEncoding)
  const accept = request.headers.get("accept")
  if (accept) headers.set("accept", accept)
  if (ip) {
    headers.set("X-Forwarded-For", ip)
    headers.set("X-Real-IP", ip)
  }
  const res = await fetch(url, { method, headers, body, redirect: "manual" })
  const out = new Headers()
  const resType = res.headers.get("content-type")
  if (resType) out.set("content-type", resType)
  const cache = res.headers.get("cache-control")
  if (cache) out.set("cache-control", cache)
  return new Response(res.body, { status: res.status, headers: out })
}
