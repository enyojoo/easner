import assert from "node:assert/strict"
import test from "node:test"
import {
  applyNegativeBalance,
  clawback,
  commissionCents,
  holdAvailableAt,
  monthInWindow,
  payoutAmount,
  windowEndMonth,
} from "./commission.ts"

test("Ease Plus worked example: $149.00 net → $29.80 commission", () => {
  assert.equal(commissionCents(14900, 2000), 2980)
})

test("commission rounds down to the cent", () => {
  assert.equal(commissionCents(1, 2000), 0)
  assert.equal(commissionCents(5, 2000), 1)
  assert.equal(commissionCents(0, 2000), 0)
  assert.equal(commissionCents(-100, 2000), 0)
})

test("12-month window is inclusive of the first-fee month", () => {
  assert.equal(windowEndMonth("2026-01"), "2026-12")
  assert.equal(windowEndMonth("2026-03"), "2027-02")
  assert.equal(monthInWindow("2026-01", "2026-01", "2026-12"), true)
  assert.equal(monthInWindow("2026-12", "2026-01", "2026-12"), true)
  assert.equal(monthInWindow("2027-01", "2026-01", "2026-12"), false)
})

test("hold ends 60 days after the month ends", () => {
  assert.equal(holdAvailableAt("2026-10"), "2026-12-30T00:00:00.000Z")
  assert.equal(holdAvailableAt("2026-01"), "2026-04-01T00:00:00.000Z")
  assert.equal(holdAvailableAt("2026-02"), "2026-04-29T00:00:00.000Z")
})

test("$20 minimum pays in full; smaller balances roll over", () => {
  assert.equal(payoutAmount(1999), 0)
  assert.equal(payoutAmount(2000), 2000)
  assert.equal(payoutAmount(2500), 2500)
  assert.equal(payoutAmount(-10), 0)
})

test("negative balance is netted and never pays below zero", () => {
  assert.deepEqual(applyNegativeBalance(5000, 1200), { payableCents: 3800, remainingNegativeCents: 0 })
  assert.deepEqual(applyNegativeBalance(800, 1200), { payableCents: 0, remainingNegativeCents: 400 })
  assert.deepEqual(applyNegativeBalance(0, 500), { payableCents: 0, remainingNegativeCents: 500 })
})

test("clawback reverses an on-hold credit and otherwise adds a negative balance", () => {
  assert.deepEqual(clawback({ creditOnHold: true, originalCommissionCents: 2980, correctedCommissionCents: 1000 }), {
    kind: "reverse_and_recredit",
    reverseCents: 2980,
    newCreditCents: 1000,
  })
  assert.deepEqual(clawback({ creditOnHold: false, originalCommissionCents: 2980, correctedCommissionCents: 1000 }), {
    kind: "negative_balance",
    addNegativeCents: 1980,
  })
})
