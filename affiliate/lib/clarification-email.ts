/** Owner-triggered net-revenue clarification. Each approved affiliate is emailed once. */

export type ClarificationAffiliate = {
  id: string
  email: string | null
  clarification_email_sent_at: string | null
}

export type ClarificationSendResult =
  | { ok: true; sent: number }
  | { ok: false; error: string; sent: number; status: number }

export async function deliverClarificationEmails(options: {
  configured: boolean
  affiliates: ClarificationAffiliate[]
  send: (to: string) => Promise<{ ok: boolean; reason?: string }>
  stamp: (id: string) => Promise<void>
}): Promise<ClarificationSendResult> {
  if (!options.configured) {
    return { ok: false, error: "SES is not configured. Nothing was sent.", sent: 0, status: 503 }
  }

  let sent = 0
  for (const affiliate of options.affiliates) {
    if (affiliate.clarification_email_sent_at) continue
    if (!affiliate.email) continue
    let result: { ok: boolean; reason?: string }
    try {
      result = await options.send(affiliate.email)
    } catch {
      return { ok: false, error: "Could not send the clarification email.", sent, status: 502 }
    }
    if (!result.ok) {
      const unconfigured = result.reason === "unconfigured"
      return {
        ok: false,
        error: unconfigured ? "SES is not configured. Nothing was sent." : "Could not send the clarification email.",
        sent: unconfigured ? 0 : sent,
        status: unconfigured ? 503 : 502,
      }
    }
    try {
      await options.stamp(affiliate.id)
    } catch {
      return { ok: false, error: "The email was sent but the send log could not be saved.", sent, status: 500 }
    }
    sent += 1
  }

  return { ok: true, sent }
}
