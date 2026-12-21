/** Pure commission math. Amounts are integer USD cents. Never use floating point for money. */

export const DEFAULT_RATE_BPS = 2000
export const DEFAULT_COMMISSION_MONTHS = 12
export const DEFAULT_HOLD_DAYS = 60
export const DEFAULT_MIN_PAYOUT_CENTS = 2000

export const PARTNER_COSTS_UNAVAILABLE =
  "Partner costs are not available yet. Commission is not paid on the old figure."

export type RevenueParts = {
  planFees: number
  easnerFees: number
  refunds: number
  chargebacks: number
  partnerCosts: number
  providerFees: number
}

/** Integer USD cents, including zero. Missing or fractional values are not a cost figure. */
export function integerCents(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) ? value : null
}

/**
 * Net revenue for one referred account and month.
 * Plan fees plus Easner transaction fees, minus refunds, chargebacks, partner costs and provider costs.
 * Never below zero.
 */
export function netRevenueCents(parts: RevenueParts): number {
  for (const value of Object.values(parts)) {
    if (!Number.isInteger(value)) throw new Error("revenue parts must be integer cents")
  }
  const net =
    parts.planFees +
    parts.easnerFees -
    parts.refunds -
    parts.chargebacks -
    parts.partnerCosts -
    parts.providerFees
  return Math.max(0, net)
}

export function commissionCents(netCents: number, rateBps: number): number {
  if (!Number.isInteger(netCents) || !Number.isInteger(rateBps)) {
    throw new Error("netCents and rateBps must be integers")
  }
  if (rateBps < 0) throw new Error("rateBps must be non-negative")
  if (netCents <= 0) return 0
  return Math.floor((netCents * rateBps) / 10_000)
}

/** `YYYY-MM` of the last month that still earns, inclusive of the first-fee month. */
export function windowEndMonth(firstFeeMonth: string, months = DEFAULT_COMMISSION_MONTHS): string {
  const { year, month } = parseMonth(firstFeeMonth)
  const index = year * 12 + (month - 1) + (months - 1)
  const endYear = Math.floor(index / 12)
  const endMonth = (index % 12) + 1
  return formatMonth(endYear, endMonth)
}

export function monthInWindow(month: string, firstFeeMonth: string, windowEnd: string): boolean {
  return month >= firstFeeMonth && month <= windowEnd
}

/** 60 days after the month ends, at 00:00 UTC. October 2026 → 2026-12-30T00:00:00.000Z. */
export function holdAvailableAt(month: string, holdDays = DEFAULT_HOLD_DAYS): string {
  const { year, month: monthNumber } = parseMonth(month)
  const lastDay = new Date(Date.UTC(year, monthNumber, 0))
  lastDay.setUTCDate(lastDay.getUTCDate() + holdDays)
  return lastDay.toISOString()
}

export function applyNegativeBalance(
  earnedCents: number,
  negativeBalanceCents: number,
): { payableCents: number; remainingNegativeCents: number } {
  if (earnedCents < 0) throw new Error("earnedCents must be non-negative")
  if (negativeBalanceCents < 0) throw new Error("negativeBalanceCents must be non-negative")
  if (earnedCents >= negativeBalanceCents) {
    return { payableCents: earnedCents - negativeBalanceCents, remainingNegativeCents: 0 }
  }
  return { payableCents: 0, remainingNegativeCents: negativeBalanceCents - earnedCents }
}

/** Pay the whole available balance when it is at least the minimum; otherwise roll it over. Never pay below zero. */
export function payoutAmount(availableCents: number, minimumCents = DEFAULT_MIN_PAYOUT_CENTS): number {
  if (availableCents < 0) return 0
  return availableCents >= minimumCents ? availableCents : 0
}

export type ClawbackResult =
  | { kind: "reverse_and_recredit"; reverseCents: number; newCreditCents: number }
  | { kind: "negative_balance"; addNegativeCents: number }

/** While a credit is on hold, reverse it and credit the corrected amount. After the hold, carry a negative balance. */
export function clawback(options: {
  creditOnHold: boolean
  originalCommissionCents: number
  correctedCommissionCents: number
}): ClawbackResult {
  const drop = options.originalCommissionCents - options.correctedCommissionCents
  if (drop <= 0) {
    return options.creditOnHold
      ? { kind: "reverse_and_recredit", reverseCents: 0, newCreditCents: options.correctedCommissionCents }
      : { kind: "negative_balance", addNegativeCents: 0 }
  }
  if (options.creditOnHold) {
    return {
      kind: "reverse_and_recredit",
      reverseCents: options.originalCommissionCents,
      newCreditCents: Math.max(0, options.correctedCommissionCents),
    }
  }
  return { kind: "negative_balance", addNegativeCents: drop }
}

export function parseMonth(value: string): { year: number; month: number } {
  const match = /^(\d{4})-(\d{2})$/.exec(value)
  if (!match) throw new Error(`month must be YYYY-MM, got ${value}`)
  const year = Number(match[1])
  const month = Number(match[2])
  if (month < 1 || month > 12) throw new Error(`month must be YYYY-MM, got ${value}`)
  return { year, month }
}

export function formatMonth(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}`
}

export function monthFromIso(iso: string): string {
  return iso.slice(0, 7)
}

export function previousMonth(now = new Date()): string {
  const year = now.getUTCFullYear()
  const month = now.getUTCMonth() // 0-based; previous month is this value when day is in current month... 
  // getUTCMonth() is 0-11 for current. Previous month number is getUTCMonth() when we want 1-12 of previous:
  // January (0) → previous is December of previous year.
  if (month === 0) return formatMonth(year - 1, 12)
  return formatMonth(year, month)
}
