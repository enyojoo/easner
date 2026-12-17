import assert from "node:assert/strict"
import test from "node:test"
import {
  decodeRefCookie,
  encodeRefCookie,
  lastClickWins,
  readRefFromSearch,
  shouldSetRefCookie,
  signupRefQuery,
  stripRefFromUrl,
  withSignupRef,
} from "./affiliate-ref.ts"

test("reads a well-formed ref and ignores junk", () => {
  assert.equal(readRefFromSearch("?ref=Ada-Lee"), "ada-lee")
  assert.equal(readRefFromSearch("?ref=x"), null)
  assert.equal(readRefFromSearch("?utm_source=google"), null)
})

test("strips ref from the address bar and keeps other params", () => {
  assert.equal(stripRefFromUrl("https://www.easner.com/business?ref=ada&utm_source=x"), "/business?utm_source=x")
  assert.equal(stripRefFromUrl("https://www.easner.com/?ref=ada"), "/")
})

test("with consent a cookie is set; EU without consent uses the session query param", () => {
  assert.equal(shouldSetRefCookie(true), true)
  assert.equal(shouldSetRefCookie(false), false)
  assert.equal(signupRefQuery("ada", false), "ada")
  assert.equal(signupRefQuery("ada", true), null)
  assert.equal(withSignupRef("https://business.easner.com/auth/signup", "ada"), "https://business.easner.com/auth/signup?ref=ada")
})

test("last click wins", () => {
  const first = decodeRefCookie(encodeRefCookie("ada", 100))
  const second = { code: "bea", clickedAt: 200 }
  assert.deepEqual(lastClickWins(first, second), second)
  assert.deepEqual(lastClickWins(second, { code: "ada", clickedAt: 150 }), second)
})
