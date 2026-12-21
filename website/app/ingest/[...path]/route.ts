import { proxyPosthogIngest } from "@/lib/posthog-ingest-proxy"

export const runtime = "nodejs"

async function handle(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params
  return proxyPosthogIngest(request, path ?? [])
}

export const GET = handle
export const POST = handle
export const PUT = handle
export const PATCH = handle
export const DELETE = handle
export const OPTIONS = handle
