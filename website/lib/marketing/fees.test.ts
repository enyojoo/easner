import assert from "node:assert/strict"
import test from "node:test"
import {
  GOLD_PUBLIC,
  PUBLIC_FEE_SCHEDULE,
  SELF_SERVE_PLANS,
  computeFee,
  formatRate,
  formatUsdFromCents,
} from "@easner/shared/fees"
import {
  checkoutFeeFaqAnswer,
  comparisonFeeCells,
  connectFeeFaqAnswer,
  whichPlanFaqAnswer,
} from "./public-fee-copy.ts"

const ease = SELF_SERVE_PLANS.ease
const plus = SELF_SERVE_PLANS.ease_plus
const pro = SELF_SERVE_PLANS.ease_pro

test("public test vectors match the fee brief exactly", () => {
  const cases: [number, "transfer" | "deposit" | "expressDeposit" | "checkoutCard" | "checkoutBank" | "connect", [number, number, number]][] = [
    [10_000, "checkoutCard", [470, 450, 430]],
    [10_000, "checkoutBank", [250, 220, 190]],
    [1_000_000, "checkoutBank", [5000, 4000, 3000]],
    [10_000, "connect", [100, 60, 45]],
    [100_000, "connect", [775, 420, 315]],
    [1_000_000, "connect", [2000, 1500, 1000]],
    [100_000, "transfer", [1000, 500, 350]],
    [100_000, "deposit", [700, 550, 400]],
  ]
  for (const [amount, fee, expected] of cases) {
    assert.equal(computeFee(amount, ease[fee]), expected[0], `ease ${fee} ${amount}`)
    assert.equal(computeFee(amount, plus[fee]), expected[1], `plus ${fee} ${amount}`)
    assert.equal(computeFee(amount, pro[fee]), expected[2], `pro ${fee} ${amount}`)
  }
})

test("round half up, cap, and floor", () => {
  assert.equal(computeFee(1, { rateBps: 70 }), 0)
  assert.equal(computeFee(3333, { rateBps: 70 }), 23)
  assert.equal(computeFee(1_000_000, ease.checkoutBank), ease.checkoutBank.capCents)
  assert.equal(computeFee(1, { rateBps: 0, fixedCents: 10, floorCents: 50 }), 50)
})

test("FAQ examples match section 6 wording", () => {
  assert.equal(
    checkoutFeeFaqAnswer,
    "Checkout is priced by plan, and the fee gets lower on each plan. A card payment of $100 costs $4.70 on Ease, $4.50 on Ease Plus and $4.30 on Ease Pro. A bank payment of $100 costs $2.50, $2.20 and $1.90. Bank payments have a cap, so a large payment costs no more than $50 on Ease, $40 on Ease Plus and $30 on Ease Pro. Ease Plus and Ease Pro have a monthly plan fee; see Pricing. On Ease Gold, talk to us.",
  )
  assert.equal(
    connectFeeFaqAnswer,
    "Easner Connect lets a platform pay the people who earn on it, into their own Easner accounts. Each payment costs the platform a small fee, and receiving is free for the person. A $100 payment costs $1.00 on Ease, $0.60 on Ease Plus and $0.45 on Ease Pro. A $1,000 payment costs $7.75, $4.20 and $3.15. Each plan has a cap per payment: $20, $15 and $10. Ease Plus and Ease Pro have a monthly plan fee; see Pricing. Everyone who is paid verifies their own Easner account first.",
  )
  assert.match(whichPlanFaqAnswer, /Ease for a business that is just starting/)
  assert.doesNotMatch(whichPlanFaqAnswer, /payout/i)
})

test("public schedule is live and never includes Gold, White-label, or API rates", () => {
  const json = JSON.stringify(PUBLIC_FEE_SCHEDULE)
  assert.equal(PUBLIC_FEE_SCHEDULE.status, "live")
  assert.equal(PUBLIC_FEE_SCHEDULE.effectiveDate, "2026-12-04")
  assert.equal(GOLD_PUBLIC.fee, "Contract")
  assert.equal(GOLD_PUBLIC.planPrice, "Talk to us")
  assert.doesNotMatch(json, /white-label/i)
  assert.doesNotMatch(json, /"payout"/)
  assert.equal("gold" in PUBLIC_FEE_SCHEDULE.plans, false)
  assert.equal(json.includes("0.15%"), false)
  assert.equal(json.includes("2.90"), false)
  for (const cells of Object.values(comparisonFeeCells)) {
    assert.equal(cells[3], "Talk to us")
  }
})

test("money formatting is dollars and cents", () => {
  assert.equal(formatUsdFromCents(470), "$4.70")
  assert.equal(formatUsdFromCents(45), "$0.45")
  assert.equal(formatUsdFromCents(2000), "$20.00")
  assert.equal(formatRate(100), "1%")
  assert.equal(formatRate(50), "0.5%")
  assert.equal(formatRate(70), "0.70%")
  assert.equal(formatRate(40), "0.40%")
  assert.equal(formatRate(370), "3.70%")
})
