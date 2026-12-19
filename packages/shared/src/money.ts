/**
 * Money for affiliate surfaces (portal, admin, Overview card): the design system's one format,
 * symbol first, comma thousands, dot decimals, a true minus before the symbol. Balances, tables and
 * breakdowns always show cents: `$1,234.50`, `$20.00`, `−$4.70`.
 */
const MINUS = "\u2212"

function groupThousands(whole: number): string {
  return whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")
}

/** `$1,234.50` from 123450. Missing or non-finite values read as `$0.00`. */
export function formatUsdCents(cents: number | null | undefined): string {
  const value = typeof cents === "number" && Number.isFinite(cents) ? Math.round(cents) : 0
  const sign = value < 0 ? MINUS : ""
  const abs = Math.abs(value)
  const whole = Math.floor(abs / 100)
  const remainder = abs % 100
  return `${sign}$${groupThousands(whole)}.${remainder.toString().padStart(2, "0")}`
}

/** Dollars typed by a person ("1,250.5", "$20") to whole cents, or null when it is not an amount. */
export function parseUsdToCents(input: string): number | null {
  const cleaned = input.replace(/[$,\s]/g, "")
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null
  const [whole, fraction = ""] = cleaned.split(".")
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"))
}
