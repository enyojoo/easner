import assert from "node:assert/strict"
import test from "node:test"
import { ABSOLUTE_LIMIT_MS, IDLE_LIMIT_MS, sessionEndReason, sessionEndedMessage } from "./session-timeout.ts"

test("a fresh, active session continues", () => {
  const now = 1_000_000_000
  assert.equal(sessionEndReason(now, now - 60_000, now - 1_000), null)
})

test("8 hours after sign-in ends the session, even while active", () => {
  const now = 1_000_000_000
  assert.equal(sessionEndReason(now, now - ABSOLUTE_LIMIT_MS, now), "absolute")
})

test("60 minutes idle ends the session", () => {
  const now = 1_000_000_000
  assert.equal(sessionEndReason(now, now - 2 * 60 * 60 * 1000, now - IDLE_LIMIT_MS), "idle")
  assert.equal(sessionEndReason(now, null, now - IDLE_LIMIT_MS + 1), null)
})

test("missing times never end a session", () => {
  assert.equal(sessionEndReason(Date.now(), null, null), null)
})

test("the notice says why and that drafts are saved", () => {
  assert.equal(sessionEndedMessage("absolute"), "You were signed out after 8 hours. Your drafts are saved.")
  assert.match(sessionEndedMessage("idle"), /60 minutes/)
})
