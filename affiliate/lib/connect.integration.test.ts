import assert from "node:assert/strict"
import test from "node:test"

const key = process.env.EASNER_CONNECT_SECRET_KEY || ""

test("Connect tests never run against a live key", () => {
  assert.equal(key.startsWith("easner_sk_live_"), false)
})

test("test-mode Connect key, when present, is a test key", { skip: !key }, () => {
  assert.equal(key.startsWith("easner_sk_test_"), true)
})
