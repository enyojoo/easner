import assert from "node:assert/strict"
import test from "node:test"
import { formatUsdCents, parseUsdToCents } from "./money.ts"

test("formatUsdCents always shows cents with comma thousands", () => {
  assert.equal(formatUsdCents(0), "$0.00")
  assert.equal(formatUsdCents(2000), "$20.00")
  assert.equal(formatUsdCents(123450), "$1,234.50")
  assert.equal(formatUsdCents(1234567890), "$12,345,678.90")
})

test("formatUsdCents uses a true minus before the symbol", () => {
  assert.equal(formatUsdCents(-470), "\u2212$4.70")
})

test("formatUsdCents treats missing values as zero", () => {
  assert.equal(formatUsdCents(null), "$0.00")
  assert.equal(formatUsdCents(undefined), "$0.00")
  assert.equal(formatUsdCents(Number.NaN), "$0.00")
})

test("parseUsdToCents reads typed dollars", () => {
  assert.equal(parseUsdToCents("20"), 2000)
  assert.equal(parseUsdToCents("$1,250.5"), 125050)
  assert.equal(parseUsdToCents("0.07"), 7)
  assert.equal(parseUsdToCents("12.345"), null)
  assert.equal(parseUsdToCents("abc"), null)
  assert.equal(parseUsdToCents("-5"), null)
})
