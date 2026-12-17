import { verifyIngestSignature } from "@/lib/hmac"
import { processIngestEvent } from "@/lib/server/ingest"

export async function POST(request: Request) {
  const rawBody = await request.text()
  const ok = verifyIngestSignature({
    rawBody,
    timestamp: request.headers.get("x-easner-timestamp"),
    signature: request.headers.get("x-easner-signature"),
    secret: process.env.AFFILIATE_INGEST_SECRET?.trim() || null,
  })
  if (!ok) return Response.json({ error: "invalid signature" }, { status: 401 })
  let event: { id?: string; type?: string }
  try {
    event = JSON.parse(rawBody)
  } catch {
    return Response.json({ error: "invalid json" }, { status: 400 })
  }
  if (!event.id || !event.type) return Response.json({ error: "id and type are required" }, { status: 400 })
  const result = await processIngestEvent(event as { id: string; type: string })
  return Response.json({ ok: true, duplicate: Boolean(result.duplicate) })
}
