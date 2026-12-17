import assert from "node:assert/strict"
import test from "node:test"
import { signIngest, verifyIngestSignature } from "./hmac.ts"

test("duplicate event ids are a handler concern; signatures still gate the route", () => {
  const secret = "ingest"
  const body = JSON.stringify({ id: "evt_dup", type: "referral.signed_up" })
  const signed = signIngest(secret, body, Math.floor(Date.now() / 1000))
  assert.equal(
    verifyIngestSignature({ rawBody: body, timestamp: signed.timestamp, signature: signed.signature, secret }),
    true,
  )
})
