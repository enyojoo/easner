import { proxyPosthogIngest } from "@/lib/posthog-ingest-proxy"

export const runtime = "nodejs"

async function handle(request: Request) {
  return proxyPosthogIngest(request, [])
}

export const GET = handle
export const POST = handle
export const PUT = handle
export const PATCH = handle
export const DELETE = handle
export const OPTIONS = handle
