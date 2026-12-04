import {
  GOLD_PUBLIC,
  PUBLIC_FEE_SCHEDULE,
  annualSaveCents,
  computeFee,
  displayedSelfServePlans,
  formatMonthlyPlanPrice,
  formatRate,
  formatRatePlusFixed,
  formatRatePlusFixedCap,
  formatUsdFromCents,
  formatUsdTrimZeros,
  type SelfServePlanFees,
} from "@easner/shared/fees"

const plans = displayedSelfServePlans()
const ease = plans.ease
const plus = plans.ease_plus
const pro = plans.ease_pro

function yearlySaveLine(plan: SelfServePlanFees): string | undefined {
  const save = annualSaveCents(plan.monthlyCents, plan.yearlyMonthlyCents)
  if (save <= 0) return undefined
  return `Saves ${formatUsdFromCents(save).replace(/\.00$/, "")} a year`
}

function planPricePhrase(plan: SelfServePlanFees): string {
  if (plan.yearlyMonthlyCents === 0 && plan.monthlyCents === 0) return formatMonthlyPlanPrice(0)
  return `${formatMonthlyPlanPrice(plan.yearlyMonthlyCents)} billed yearly, or ${formatMonthlyPlanPrice(plan.monthlyCents)}`
}

function formatEffectiveDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number)
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
}

export function feeChangeNotice(): string | null {
  const date = PUBLIC_FEE_SCHEDULE.effectiveDate
  if (!date || PUBLIC_FEE_SCHEDULE.killSwitch || PUBLIC_FEE_SCHEDULE.status !== "live") return null
  return `Fees change from ${formatEffectiveDate(date)} for new customers, and for existing customers at their next renewal.`
}

export const publicFeeLabels = {
  transfer: (plan: SelfServePlanFees) => `Transfer fee ${formatRate(plan.transfer.rateBps)}`,
  deposit: (plan: SelfServePlanFees) => `Deposit fee ${formatRate(plan.deposit.rateBps)}*`,
}

const goldNoFee = GOLD_PUBLIC.planPrice

export const comparisonFeeCells = {
  transfer: [
    formatRate(ease.transfer.rateBps),
    formatRate(plus.transfer.rateBps),
    formatRate(pro.transfer.rateBps),
    goldNoFee,
  ] as const,
  deposit: [
    formatRate(ease.deposit.rateBps),
    formatRate(plus.deposit.rateBps),
    formatRate(pro.deposit.rateBps),
    goldNoFee,
  ] as const,
  expressDeposit: [
    formatRate(ease.expressDeposit.rateBps),
    formatRate(plus.expressDeposit.rateBps),
    formatRate(pro.expressDeposit.rateBps),
    goldNoFee,
  ] as const,
  checkoutCard: [
    formatRatePlusFixed(ease.checkoutCard),
    formatRatePlusFixed(plus.checkoutCard),
    formatRatePlusFixed(pro.checkoutCard),
    goldNoFee,
  ] as const,
  checkoutBank: [
    formatRatePlusFixedCap(ease.checkoutBank),
    formatRatePlusFixedCap(plus.checkoutBank),
    formatRatePlusFixedCap(pro.checkoutBank),
    goldNoFee,
  ] as const,
  connect: [
    formatRatePlusFixedCap(ease.connect),
    formatRatePlusFixedCap(plus.connect),
    formatRatePlusFixedCap(pro.connect),
    goldNoFee,
  ] as const,
}

const card100 = {
  ease: formatUsdFromCents(computeFee(10_000, ease.checkoutCard)),
  plus: formatUsdFromCents(computeFee(10_000, plus.checkoutCard)),
  pro: formatUsdFromCents(computeFee(10_000, pro.checkoutCard)),
}
const bank100 = {
  ease: formatUsdFromCents(computeFee(10_000, ease.checkoutBank)),
  plus: formatUsdFromCents(computeFee(10_000, plus.checkoutBank)),
  pro: formatUsdFromCents(computeFee(10_000, pro.checkoutBank)),
}
const connect100 = {
  ease: formatUsdFromCents(computeFee(10_000, ease.connect)),
  plus: formatUsdFromCents(computeFee(10_000, plus.connect)),
  pro: formatUsdFromCents(computeFee(10_000, pro.connect)),
}
const connect1000 = {
  ease: formatUsdFromCents(computeFee(100_000, ease.connect)),
  plus: formatUsdFromCents(computeFee(100_000, plus.connect)),
  pro: formatUsdFromCents(computeFee(100_000, pro.connect)),
}

export const checkoutFeeFaqAnswer =
  `Checkout is priced by plan, and the fee gets lower on each plan. A card payment of $100 costs ${card100.ease} on ${ease.name}, ${card100.plus} on ${plus.name} and ${card100.pro} on ${pro.name}. A bank payment of $100 costs ${bank100.ease}, ${bank100.plus} and ${bank100.pro}. Bank payments have a cap, so a large payment costs no more than ${formatUsdTrimZeros(ease.checkoutBank.capCents ?? 0)} on ${ease.name}, ${formatUsdTrimZeros(plus.checkoutBank.capCents ?? 0)} on ${plus.name} and ${formatUsdTrimZeros(pro.checkoutBank.capCents ?? 0)} on ${pro.name}. On ${GOLD_PUBLIC.name}, talk to us.`

export const connectFeeFaqAnswer =
  `Easner Connect lets a platform pay the people who earn on it, into their own Easner accounts. Each payment costs the platform a small fee, and receiving is free for the person. A $100 payment costs ${connect100.ease} on ${ease.name}, ${connect100.plus} on ${plus.name} and ${connect100.pro} on ${pro.name}. A $1,000 payment costs ${connect1000.ease}, ${connect1000.plus} and ${connect1000.pro}. Each plan has a cap per payment: ${formatUsdTrimZeros(ease.connect.capCents ?? 0)}, ${formatUsdTrimZeros(plus.connect.capCents ?? 0)} and ${formatUsdTrimZeros(pro.connect.capCents ?? 0)}. Everyone who is paid verifies their own Easner account first.`

export const whichPlanFaqAnswer =
  `${ease.name} for a business that is just starting. ${plus.name} when you invoice and pay a team, from about $6,000 a month in transfers and deposits. ${pro.name} for a larger team and more volume, from about $40,000 a month. ${GOLD_PUBLIC.name} if you need your own terms, with no volume figure.`

export const payeeOnboardingNotice =
  "The person sees who is paying them. They must verify their own Easner account before they can withdraw. Holds may apply."

export const howMuchDoesEasnerCostAnswer =
  `Banking services and essential business tools are always $0 a month, with more plans available as the business grows. ${ease.name} is ${formatMonthlyPlanPrice(ease.monthlyCents)}. ${plus.name} is ${planPricePhrase(plus)}. ${pro.name} is ${planPricePhrase(pro)}. ${GOLD_PUBLIC.name} is agreed in a contract. The transfer fee is ${formatRate(ease.transfer.rateBps)} on ${ease.name}, ${formatRate(plus.transfer.rateBps)} on ${plus.name}, and ${formatRate(pro.transfer.rateBps)} on ${pro.name}. The deposit fee is ${formatRate(ease.deposit.rateBps)} on ${ease.name}, ${formatRate(plus.deposit.rateBps)} on ${plus.name}, and ${formatRate(pro.deposit.rateBps)} on ${pro.name}. Express deposits is ${formatRate(PUBLIC_FEE_SCHEDULE.expressDepositAllPlans.rateBps)} on every plan, by card, Apple Pay, Google Pay, or ACH, quoted before you pay. Your balance is credited when the payment clears; ACH is slower than card and wallets. On ${GOLD_PUBLIC.name} the transfer fee and deposit fee are ${GOLD_PUBLIC.fee}. Fees and exchange rates are shown before a payment is confirmed, including what your recipient gets.`

export const pricingPlanPriceCopy = {
  ease,
  plus,
  pro,
  yearlySavePlus: yearlySaveLine(plus),
  yearlySavePro: yearlySaveLine(pro),
  plusAnnualAmount: plus.yearlyMonthlyCents / 100,
  plusMonthlyAmount: plus.monthlyCents / 100,
  proAnnualAmount: pro.yearlyMonthlyCents / 100,
  proMonthlyAmount: pro.monthlyCents / 100,
}

export const pricingDefinitionFacts = {
  ease: `${formatMonthlyPlanPrice(ease.monthlyCents)}. Transfer fee ${formatRate(ease.transfer.rateBps)}, deposit fee ${formatRate(ease.deposit.rateBps)}, Express deposits ${formatRate(ease.expressDeposit.rateBps)}, checkout card payments ${formatRatePlusFixed(ease.checkoutCard)}, checkout bank payments ${formatRatePlusFixedCap(ease.checkoutBank)}, standard support, USD, EUR, GBP, and Stablecoin, 1 virtual card, a team of 1, 10 invoices a month, and API keys and webhooks.`,
  plus: `${planPricePhrase(plus)}. ${yearlySaveLine(plus)}. Transfer fee ${formatRate(plus.transfer.rateBps)}, deposit fee ${formatRate(plus.deposit.rateBps)}, everything in Ease, a team of 5 with approvals, 5 cards, and unlimited invoices.`,
  pro: `${planPricePhrase(pro)}. ${yearlySaveLine(pro)}. Transfer fee ${formatRate(pro.transfer.rateBps)}, deposit fee ${formatRate(pro.deposit.rateBps)}, checkout card payments ${formatRatePlusFixed(pro.checkoutCard)}, checkout bank payments ${formatRatePlusFixedCap(pro.checkoutBank)}, Connect at ${formatRatePlusFixedCap(pro.connect)}, priority support, a relationship with Easner, an unlimited team, a card for each person, and unlimited payroll.`,
  gold: `${GOLD_PUBLIC.planPrice}. Including Banking API, Connect, Checkout, and White-label. Higher limits for API and webhooks.`,
  connect: `The live fee for paying a payee. Available on every plan. ${formatRatePlusFixedCap(ease.connect)} on ${ease.name}, ${formatRatePlusFixedCap(plus.connect)} on ${plus.name}, ${formatRatePlusFixedCap(pro.connect)} on ${pro.name}. On ${GOLD_PUBLIC.name}, talk to us.`,
}

export const plusAndProFaqAnswer =
  `${plus.name} is for a business that invoices and pays a team: transfer fee ${formatRate(plus.transfer.rateBps)}, deposit fee ${formatRate(plus.deposit.rateBps)}, everything in Ease, a team of 5 with approvals, 5 cards, and unlimited invoices. ${pro.name} is for a larger team: transfer fee ${formatRate(pro.transfer.rateBps)}, deposit fee ${formatRate(pro.deposit.rateBps)}, checkout card payments ${formatRatePlusFixed(pro.checkoutCard)}, checkout bank payments ${formatRatePlusFixedCap(pro.checkoutBank)}, Connect at ${formatRatePlusFixedCap(pro.connect)}, priority support, a relationship with Easner, an unlimited team, a card for each person, and unlimited payroll.`

export const businessPlanPricesSentence =
  `${ease.name} is ${formatMonthlyPlanPrice(ease.monthlyCents)}. ${plus.name} is ${planPricePhrase(plus)}. ${pro.name} is ${planPricePhrase(pro)}. ${GOLD_PUBLIC.name} is agreed in a contract.`

export const pricingDefinitionAnswer =
  `Banking services and essential business tools are always $0 a month, with more plans available as the business grows. ${plus.name} is ${planPricePhrase(plus)}, and saves ${formatUsdFromCents(annualSaveCents(plus.monthlyCents, plus.yearlyMonthlyCents)).replace(/\.00$/, "")} a year on annual billing. ${pro.name} is ${planPricePhrase(pro)}, and saves ${formatUsdFromCents(annualSaveCents(pro.monthlyCents, pro.yearlyMonthlyCents)).replace(/\.00$/, "")} a year. ${GOLD_PUBLIC.name} is agreed in a contract.`

export const connectComparePricingCell =
  `Available on every plan. Receiving is free for the person. ${formatRatePlusFixedCap(ease.connect)} on ${ease.name}, ${formatRatePlusFixedCap(plus.connect)} on ${plus.name}, ${formatRatePlusFixedCap(pro.connect)} on ${pro.name}. On ${GOLD_PUBLIC.name} the fee is ${GOLD_PUBLIC.fee}. See Pricing.`

export const underCardsParagraph =
  "Banking services and essential business tools are always $0 a month. Prices are in USD and exclude taxes."
