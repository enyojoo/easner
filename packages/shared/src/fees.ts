/**
 * Public self-serve business fee schedule (website-safe).
 *
 * Single source of truth for numbers shown on easner.com. Gold, White-label,
 * and API contract rates must not live here. The app should read the same
 * version id once this file is joined to the app schedule.
 *
 * `killSwitch` rolls public display back to the previous schedule without
 * changing these rates.
 */

export const PUBLIC_FEE_SCHEDULE_VERSION = "easner-public-2026.12"

export type FeeComponent = {
  rateBps: number
  fixedCents?: number
  capCents?: number
  floorCents?: number
}

export type SelfServePlanId = "ease" | "ease_plus" | "ease_pro"

export type SelfServePlanFees = {
  id: SelfServePlanId
  name: string
  monthlyCents: number
  yearlyMonthlyCents: number
  transfer: FeeComponent
  deposit: FeeComponent
  expressDeposit: FeeComponent
  checkoutCard: FeeComponent
  checkoutBank: FeeComponent
  connect: FeeComponent
}

const EXPRESS_DEPOSIT: FeeComponent = { rateBps: 404 }

export const GOLD_PUBLIC = {
  id: "ease_gold",
  name: "Ease Gold",
  planPrice: "Talk to us",
  fee: "Contract",
} as const

export const SELF_SERVE_PLANS: Record<SelfServePlanId, SelfServePlanFees> = {
  ease: {
    id: "ease",
    name: "Ease",
    monthlyCents: 0,
    yearlyMonthlyCents: 0,
    transfer: { rateBps: 100 },
    deposit: { rateBps: 70 },
    expressDeposit: EXPRESS_DEPOSIT,
    checkoutCard: { rateBps: 370, fixedCents: 100 },
    checkoutBank: { rateBps: 150, fixedCents: 100, capCents: 5000 },
    connect: { rateBps: 75, fixedCents: 25, capCents: 2000 },
  },
  ease_plus: {
    id: "ease_plus",
    name: "Ease Plus",
    monthlyCents: 4900,
    yearlyMonthlyCents: 3900,
    transfer: { rateBps: 50 },
    deposit: { rateBps: 55 },
    expressDeposit: EXPRESS_DEPOSIT,
    checkoutCard: { rateBps: 350, fixedCents: 100 },
    checkoutBank: { rateBps: 135, fixedCents: 85, capCents: 4000 },
    connect: { rateBps: 40, fixedCents: 20, capCents: 1500 },
  },
  ease_pro: {
    id: "ease_pro",
    name: "Ease Pro",
    monthlyCents: 19900,
    yearlyMonthlyCents: 15900,
    transfer: { rateBps: 35 },
    deposit: { rateBps: 40 },
    expressDeposit: EXPRESS_DEPOSIT,
    checkoutCard: { rateBps: 330, fixedCents: 100 },
    checkoutBank: { rateBps: 120, fixedCents: 70, capCents: 3000 },
    connect: { rateBps: 30, fixedCents: 15, capCents: 1000 },
  },
}

export const SELF_SERVE_PLAN_ORDER: SelfServePlanId[] = ["ease", "ease_plus", "ease_pro"]

export const PUBLIC_FEE_SCHEDULE = {
  version: PUBLIC_FEE_SCHEDULE_VERSION,
  status: "live" as const,
  effectiveDate: "2026-12-04",
  killSwitch: false,
  currency: "USD",
  taxesExcluded: true,
  plans: SELF_SERVE_PLANS,
  gold: GOLD_PUBLIC,
  expressDepositAllPlans: EXPRESS_DEPOSIT,
}

export const PREVIOUS_PUBLIC_SELF_SERVE_PLANS: Record<SelfServePlanId, SelfServePlanFees> = {
  ease: {
    ...SELF_SERVE_PLANS.ease,
    deposit: { rateBps: 50 },
    checkoutCard: { rateBps: 350, fixedCents: 100 },
    checkoutBank: { rateBps: 140, fixedCents: 100 },
    connect: { rateBps: 0, fixedCents: 0 },
  },
  ease_plus: {
    ...SELF_SERVE_PLANS.ease_plus,
    deposit: { rateBps: 40 },
    checkoutCard: { rateBps: 350, fixedCents: 100 },
    checkoutBank: { rateBps: 140, fixedCents: 100 },
    connect: { rateBps: 0, fixedCents: 0 },
  },
  ease_pro: {
    ...SELF_SERVE_PLANS.ease_pro,
    transfer: { rateBps: 25 },
    deposit: { rateBps: 35 },
    checkoutCard: { rateBps: 330, fixedCents: 100 },
    checkoutBank: { rateBps: 120, fixedCents: 70 },
    connect: { rateBps: 50, fixedCents: 50, capCents: 1500 },
  },
}

export function displayedSelfServePlans(): Record<SelfServePlanId, SelfServePlanFees> {
  return PUBLIC_FEE_SCHEDULE.killSwitch ? PREVIOUS_PUBLIC_SELF_SERVE_PLANS : SELF_SERVE_PLANS
}

/** Round half up to the nearest integer. Amounts are cents; never use floating point for money. */
export function roundHalfUp(numerator: number, denominator: number): number {
  if (denominator <= 0) throw new Error("denominator must be positive")
  if (numerator < 0) throw new Error("numerator must be non-negative")
  return Math.floor((numerator + Math.floor(denominator / 2)) / denominator)
}

/**
 * fee = min(cap, max(floor, rate × amount + fixed)), rounded to the cent once at the end.
 * `rateBps` is basis points (1% = 100).
 */
export function computeFee(amountCents: number, fee: FeeComponent): number {
  if (!Number.isInteger(amountCents) || amountCents < 0) {
    throw new Error("amountCents must be a non-negative integer")
  }
  const ratePart = roundHalfUp(amountCents * fee.rateBps, 10_000)
  let result = ratePart + (fee.fixedCents ?? 0)
  if (fee.floorCents != null) result = Math.max(fee.floorCents, result)
  if (fee.capCents != null) result = Math.min(fee.capCents, result)
  return result
}

export function formatUsdFromCents(cents: number): string {
  const sign = cents < 0 ? "-" : ""
  const abs = Math.abs(cents)
  const dollars = Math.floor(abs / 100)
  const remainder = abs % 100
  return `${sign}$${dollars}.${remainder.toString().padStart(2, "0")}`
}

/** Whole dollars as $50; otherwise $4.70. */
export function formatUsdTrimZeros(cents: number): string {
  if (cents % 100 === 0) return `${cents < 0 ? "-" : ""}$${Math.abs(cents) / 100}`
  return formatUsdFromCents(cents)
}

/** Whole percents as 1%. Ease Plus transfer stays 0.5%. Everything else is two decimals (0.70%, 3.70%). */
export function formatRate(bps: number): string {
  if (bps % 100 === 0) return `${bps / 100}%`
  if (bps === 50) return "0.5%"
  return `${(bps / 100).toFixed(2)}%`
}

export function formatRatePlusFixed(fee: FeeComponent): string {
  const rate = formatRate(fee.rateBps)
  if (fee.fixedCents == null || fee.fixedCents === 0) return rate
  return `${rate} + ${formatUsdFromCents(fee.fixedCents)}`
}

export function formatRatePlusFixedCap(fee: FeeComponent): string {
  const base = formatRatePlusFixed(fee)
  if (fee.capCents == null) return base
  return `${base}, capped at ${formatUsdTrimZeros(fee.capCents)}`
}

export function formatMonthlyPlanPrice(cents: number): string {
  if (cents === 0) return "$0 a month"
  return `${formatUsdFromCents(cents).replace(/\.00$/, "")} a month`
}

export function annualSaveCents(monthlyCents: number, yearlyMonthlyCents: number): number {
  return (monthlyCents - yearlyMonthlyCents) * 12
}
