import assert from "node:assert/strict"
import test from "node:test"
import { applyTouch, cleanTouch, decodeAttrCookie, encodeAttrCookie } from "./attr-cookie.ts"

test("round trip keeps first and last touch", () => {
  const value = applyTouch(null, { s: "x", m: "social", c: "blog", ct: "b16", ch: "social", lp: "/blog/a", rd: "t.co", d: "2026-12-22" }, "2026-12-22")
  const decoded = decodeAttrCookie(encodeAttrCookie(value))
  assert.equal(decoded?.ft?.ct, "b16")
  assert.equal(decoded?.lt?.s, "x")
})

test("a later touch changes last touch only", () => {
  const first = applyTouch(null, { s: "x", ct: "b16", d: "2026-12-01" }, "2026-12-01")
  const next = applyTouch(first, { s: "linkedin", ct: "b17", d: "2026-12-10" }, "2026-12-10")
  assert.equal(next.ft?.ct, "b16")
  assert.equal(next.lt?.ct, "b17")
})

test("first touch older than 90 days is replaced", () => {
  const first = applyTouch(null, { s: "x", ct: "b16", d: "2026-08-01" }, "2026-08-01")
  const next = applyTouch(first, { s: "reddit", ct: "b20", d: "2026-12-01" }, "2026-12-01")
  assert.equal(next.ft?.ct, "b20")
  assert.equal(next.lt?.ct, "b20")
})

test("malformed cookie is ignored", () => {
  assert.equal(decodeAttrCookie("not-json"), null)
  assert.equal(decodeAttrCookie(encodeURIComponent('{"v":2}')), null)
})

test("oversize values are clipped and the cookie stays under 1 KB", () => {
  const long = "a".repeat(250)
  const value = applyTouch(null, { s: long, m: long, c: long, ct: long, t: long, ch: "social", lp: `/${long}`, rd: long, d: "2026-12-22" }, "2026-12-22")
  assert.equal(cleanTouch({ s: long }).s?.length, 200)
  assert.ok((value.ft?.s?.length ?? 0) <= 200)
  assert.ok(encodeAttrCookie(value).length <= 1024)
})
