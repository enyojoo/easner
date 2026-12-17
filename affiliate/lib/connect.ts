import "server-only"

const API = process.env.EASNER_CONNECT_API?.trim() || "https://api.easner.com"

export function connectKey(): string | null {
  const key = process.env.EASNER_CONNECT_SECRET_KEY?.trim() || ""
  if (!key.startsWith("easner_sk_test_")) return null
  return key
}

export function connectConfigured(): boolean {
  return Boolean(connectKey())
}

async function connectFetch(path: string, init: RequestInit & { idempotencyKey?: string } = {}) {
  const key = connectKey()
  if (!key) {
    const error = new Error("Connect test key is not configured. Live keys are refused.")
    ;(error as Error & { status: number }).status = 503
    throw error
  }
  const headers = new Headers(init.headers)
  headers.set("Authorization", `Bearer ${key}`)
  headers.set("Content-Type", "application/json")
  if (init.idempotencyKey) headers.set("Idempotency-Key", init.idempotencyKey)
  const response = await fetch(`${API}${path}`, { ...init, headers })
  const text = await response.text()
  const json = text ? JSON.parse(text) : null
  if (!response.ok) {
    const error = new Error(json?.error?.message || json?.message || `Connect ${response.status}`)
    ;(error as Error & { status: number; body: unknown }).status = response.status
    ;(error as Error & { body: unknown }).body = json
    throw error
  }
  return json
}

export function createPayee(input: { reference: string; name: string; email: string; country: string }) {
  return connectFetch("/v1/payees", { method: "POST", body: JSON.stringify(input) })
}

export function createLinkSession(input: {
  payee: string
  code_challenge: string
  state: string
  redirect_uri: string
}) {
  return connectFetch("/v1/link_sessions", {
    method: "POST",
    body: JSON.stringify({ ...input, tax_form: true }),
  })
}

export function redeemLinkSession(id: string, code_verifier: string, code: string) {
  return connectFetch(`/v1/link_sessions/${id}/redeem`, {
    method: "POST",
    body: JSON.stringify({ code_verifier, code }),
  })
}

export function getPayeeBalance(payeeId: string) {
  return connectFetch(`/v1/payees/${payeeId}/balance`)
}

export function batchCredits(
  credits: Array<{ payee: string; amount: number; reference: string; available_at?: string; description?: string }>,
  idempotencyKey: string,
) {
  const count = credits.length
  const total = credits.reduce((sum, credit) => sum + credit.amount, 0)
  if (count !== credits.length || total !== credits.reduce((sum, credit) => sum + credit.amount, 0)) {
    throw new Error("Batch control totals do not match.")
  }
  return connectFetch("/v1/credits/batch", {
    method: "POST",
    idempotencyKey,
    body: JSON.stringify({ count, total, credits }),
  })
}

export function reverseCredit(creditId: string, reference: string, idempotencyKey: string) {
  return connectFetch(`/v1/credits/${creditId}/reversals`, {
    method: "POST",
    idempotencyKey,
    body: JSON.stringify({ reference }),
  })
}

export function getPayeeTaxForm(payeeId: string) {
  return connectFetch(`/v1/payees/${payeeId}/tax_form`)
}

export function createPayout(payee: string, amount: number, idempotencyKey: string) {
  return connectFetch("/v1/payouts", {
    method: "POST",
    idempotencyKey,
    body: JSON.stringify({ payee, amount, source: "payee_balance" }),
  })
}

export function testFund(amount: number) {
  return connectFetch("/v1/test/fund", { method: "POST", body: JSON.stringify({ amount }) })
}

export function testApproveLink(payeeId: string) {
  return connectFetch(`/v1/test/payees/${payeeId}/approve_link`, { method: "POST", body: JSON.stringify({}) })
}

export function testUnlink(payeeId: string) {
  return connectFetch(`/v1/test/payees/${payeeId}/unlink`, { method: "POST", body: JSON.stringify({}) })
}

export function testSettle() {
  return connectFetch("/v1/test/settle", { method: "POST", body: JSON.stringify({}) })
}
