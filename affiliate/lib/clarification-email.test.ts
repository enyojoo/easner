import assert from "node:assert/strict"
import test from "node:test"
import { deliverClarificationEmails } from "./clarification-email.ts"

test("unconfigured SES sends nothing", async () => {
  const sentTo: string[] = []
  const result = await deliverClarificationEmails({
    configured: false,
    affiliates: [{ id: "a1", email: "ada@example.com", clarification_email_sent_at: null }],
    send: async (to) => {
      sentTo.push(to)
      return { ok: true }
    },
    stamp: async () => {},
  })
  assert.equal(result.ok, false)
  if (!result.ok) {
    assert.equal(result.error, "SES is not configured. Nothing was sent.")
    assert.equal(result.sent, 0)
  }
  assert.deepEqual(sentTo, [])
})

test("each approved affiliate is emailed once", async () => {
  const sentTo: string[] = []
  const stamped: string[] = []
  const first = await deliverClarificationEmails({
    configured: true,
    affiliates: [
      { id: "a1", email: "ada@example.com", clarification_email_sent_at: null },
      { id: "a2", email: "bea@example.com", clarification_email_sent_at: "2026-12-21T00:00:00.000Z" },
      { id: "a3", email: null, clarification_email_sent_at: null },
    ],
    send: async (to) => {
      sentTo.push(to)
      return { ok: true }
    },
    stamp: async (id) => {
      stamped.push(id)
    },
  })
  assert.deepEqual(first, { ok: true, sent: 1 })
  assert.deepEqual(sentTo, ["ada@example.com"])
  assert.deepEqual(stamped, ["a1"])

  const second = await deliverClarificationEmails({
    configured: true,
    affiliates: [{ id: "a1", email: "ada@example.com", clarification_email_sent_at: "2026-12-21T12:00:00.000Z" }],
    send: async (to) => {
      sentTo.push(to)
      return { ok: true }
    },
    stamp: async (id) => {
      stamped.push(id)
    },
  })
  assert.deepEqual(second, { ok: true, sent: 0 })
  assert.deepEqual(sentTo, ["ada@example.com"])
})
