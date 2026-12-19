import assert from "node:assert/strict"
import test from "node:test"
import { formatCountdown, signInErrorMessage } from "./sign-in.ts"

test("countdown reads m:ss", () => {
  assert.equal(formatCountdown(60), "1:00")
  assert.equal(formatCountdown(42), "0:42")
  assert.equal(formatCountdown(-3), "0:00")
})

test("sign-in errors are plain words, never raw provider text", () => {
  assert.equal(signInErrorMessage("For security purposes, you can only request this after 30 seconds.", "send"), "Too many tries. Wait a minute, then send a new code.")
  assert.equal(signInErrorMessage("Token has expired or is invalid", "verify"), "That code has expired. Send a new one.")
  assert.equal(signInErrorMessage("Invalid token", "verify"), "That code didn’t work. Check it, or send a new one.")
  assert.equal(signInErrorMessage("Something odd", "send"), "Couldn’t send the code. Try again.")
})
