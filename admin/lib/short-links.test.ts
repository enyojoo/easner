import assert from "node:assert/strict"
import test from "node:test"
import { previewShortLinkCsv, shortLinkError } from "./short-links.ts"

test("outside, protocol-relative, scheme and encoded-slash destinations are refused", () => {
  const base = {
    code: "en05-1222",
    channel: "x",
    destination_path: "/connect",
    utm_source: "x",
    utm_medium: "social",
    utm_campaign: "kit-v3",
    utm_content: "en05-1222",
  }
  assert.equal(shortLinkError(base), null)
  assert.ok(shortLinkError({ ...base, destination_path: "https://evil.example" }))
  assert.ok(shortLinkError({ ...base, destination_path: "//evil.example" }))
  assert.ok(shortLinkError({ ...base, destination_path: "/\\evil" }))
  assert.ok(shortLinkError({ ...base, destination_path: "/%2f%2fevil.example" }))
})

test("UTM values off the list are refused", () => {
  assert.ok(
    shortLinkError({
      code: "en05-1222",
      channel: "x",
      destination_path: "/connect",
      utm_source: "google",
      utm_medium: "cpc",
      utm_campaign: "kit-v3",
      utm_content: "en05-1222",
    }),
  )
})

test("CSV preview reports row errors before save", () => {
  const csv = [
    "code,channel,path,source,medium,campaign,content",
    "en05-1222,x,/connect,x,social,kit-v3,en05-1222",
    "bad,x,https://evil.example,x,social,kit-v3,bad",
    "off,x,/connect,google,cpc,kit-v3,off",
  ].join("\n")
  const preview = previewShortLinkCsv(csv)
  assert.equal(preview.error, null)
  assert.equal(preview.rows[0].error, null)
  assert.ok(preview.rows[1].error)
  assert.ok(preview.rows[2].error)
})
