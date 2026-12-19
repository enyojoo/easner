import assert from "node:assert/strict"
import test from "node:test"
import { getStatusPresentation } from "./affiliate-status.ts"

test("statuses read as words, never raw keys", () => {
  assert.equal(getStatusPresentation("credit", "on_hold").label, "On hold")
  assert.equal(getStatusPresentation("payout", "waiting_for_funds").label, "Waiting for funds")
  assert.equal(getStatusPresentation("referral", "signed_up").label, "Signed up")
  assert.equal(getStatusPresentation("payout", "some_new_state").label, "Some new state")
})

test("tones follow the one status table", () => {
  assert.equal(getStatusPresentation("payout", "completed").tone, "success")
  assert.equal(getStatusPresentation("credit", "on_hold").tone, "warning")
  assert.equal(getStatusPresentation("payout", "failed").tone, "destructive")
  assert.equal(getStatusPresentation("credit", "reversed").tone, "neutral")
  assert.equal(getStatusPresentation("affiliate", "rejected").tone, "destructive")
})

test("an empty status is an en dash", () => {
  assert.equal(getStatusPresentation("run", null).label, "–")
})
