import assert from "node:assert/strict"
import test from "node:test"
import { destinationPathError, taggedPath, utmFieldError } from "./utm-convention.ts"

test("same-site destinations are accepted", () => {
  assert.equal(destinationPathError("/pricing"), null)
  assert.equal(destinationPathError("/blog/what-is-mobile-money"), null)
})

test("outside, protocol-relative, scheme and encoded-slash destinations are refused", () => {
  assert.ok(destinationPathError("https://evil.example/"))
  assert.ok(destinationPathError("//evil.example"))
  assert.ok(destinationPathError("/\\evil"))
  assert.ok(destinationPathError("/%2f%2fevil.example"))
  assert.ok(destinationPathError("pricing"))
})

test("off-list source and medium are refused", () => {
  assert.ok(utmFieldError({ utm_source: "google", utm_medium: "cpc", utm_campaign: "blog", utm_content: "b16" }))
  assert.equal(utmFieldError({ utm_source: "x", utm_medium: "social", utm_campaign: "blog", utm_content: "b16" }), null)
  assert.equal(utmFieldError({ utm_source: "x", utm_medium: "social", utm_campaign: "kit-v4", utm_content: "en05-1222" }), null)
})

test("tagged path adds the four UTMs", () => {
  assert.equal(
    taggedPath("/connect", { utm_source: "x", utm_medium: "social", utm_campaign: "kit-v3", utm_content: "en05-1222" }),
    "/connect?utm_source=x&utm_medium=social&utm_campaign=kit-v3&utm_content=en05-1222",
  )
})
