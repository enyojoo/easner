import assert from "node:assert/strict"
import test from "node:test"
import { hmacSha256Hex, signIngest, verifyConnectSignature, verifyIngestSignature } from "./hmac.ts"

test("ingest rejects a bad signature, an old timestamp, and accepts a fresh one", () => {
  const secret = "test-secret"
  const body = '{"id":"evt_1"}'
  const signed = signIngest(secret, body, 1_700_000_000)
  assert.equal(
    verifyIngestSignature({
      rawBody: body,
      timestamp: signed.timestamp,
      signature: signed.signature,
      secret,
      nowMs: 1_700_000_000_000,
    }),
    true,
  )
  assert.equal(
    verifyIngestSignature({
      rawBody: body,
      timestamp: signed.timestamp,
      signature: "00".repeat(32),
      secret,
      nowMs: 1_700_000_000_000,
    }),
    false,
  )
  assert.equal(
    verifyIngestSignature({
      rawBody: body,
      timestamp: signed.timestamp,
      signature: signed.signature,
      secret,
      nowMs: 1_700_000_000_000 + 6 * 60 * 1000,
    }),
    false,
  )
})

test("connect signature uses t.rawBody", () => {
  const secret = "whsec"
  const body = '{"id":"evt_2"}'
  const t = 1_700_000_100
  const v1 = hmacSha256Hex(secret, `${t}.${body}`)
  assert.equal(verifyConnectSignature(body, `t=${t},v1=${v1}`, secret, t * 1000), true)
  assert.equal(verifyConnectSignature(body, `t=${t},v1=${v1}`, secret, (t + 400) * 1000), false)
})
