/**
 * Partner-kit copy affiliates may paste. Keep this file free of stablecoin, crypto, USDC, USDT and GENIUS:
 * affiliates may not make those claims. The marketing page itself may still describe Easner that way.
 */
import {
  GOLD_PUBLIC,
  SELF_SERVE_PLAN_ORDER,
  displayedSelfServePlans,
  formatMonthlyPlanPrice,
  formatRate,
  formatUsdFromCents,
} from "./fees"
import { AFFILIATE_SITE_ORIGIN, buildAffiliateUrl } from "./affiliate-code"

export const KIT_PLACEHOLDER_CODE = "yourcode"
export const KIT_PLACEHOLDER_LINK = `${AFFILIATE_SITE_ORIGIN}/?ref=${KIT_PLACEHOLDER_CODE}`

export const KIT_DISCLOSURE =
  'Every post with your link needs "#ad" or "I earn a commission if you sign up" next to it.'

export const KIT_INTRO =
  "Copy, links and posts you can use in a review, a newsletter or a client email today. You earn 20% of net revenue from each referred account for 12 months."

export const KIT_LINK_HINT =
  "Paste your own link or code, and every piece below updates to use it. Approved affiliates find their link in the affiliate portal."

export const KIT_ABOUT_HEADING = "About Easner, in 80 words"

export const KIT_ABOUT = `Easner is banking and payments for businesses that pay people abroad, and for apps that pay
their users. A business gets account details in its own name, holds US dollars, and pays bank
accounts and mobile money in 80+ countries. It can send invoices and payment links, take
payments at checkout and run payroll. Platforms use Easner Connect to pay creators, sellers
and contractors straight into their own Easner accounts. Plans start free.
Learn more: {link}`

export const KIT_ONE_LINERS = [
  "Get paid, hold dollars and pay people in 80+ countries, from one Easner account.",
  "Pay your team abroad without opening a bank account in every country.",
  "Easner Connect lets your app pay the people who earn on it.",
] as const

export const KIT_HEADLINES = [
  "How to pay contractors abroad from a US dollar account",
  "The easiest ways to pay a remote team in 2027",
  "How creator platforms can pay their creators",
  "Easner review: banking for businesses that pay people abroad",
  "What a small business needs to pay people in 80+ countries",
] as const

export const KIT_POSTS = [
  {
    id: "x",
    label: "X",
    body: `If you pay people outside your country, look at Easner. One account to get paid, hold dollars
and pay bank accounts or mobile money in 80+ countries. Plans start free. #ad {link}`,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    body: `A lot of the founders and finance teams I work with pay contractors in several countries,
and it usually means a different provider for each one. Easner puts it in one account: account
details in your company's name, US dollar balances, and payments to bank accounts and mobile
money in 80+ countries, plus invoices and payroll. Plans start free.
I earn a commission if you sign up with my link: {link}`,
  },
  {
    id: "newsletter",
    label: "Newsletter",
    body: `Tool of the week: Easner. If your business pays people abroad, it gives you one account to get
paid, hold dollars and pay bank accounts or mobile money in 80+ countries, with invoicing and
payroll built in. Plans start free. {link} (affiliate link: I earn a commission if you sign up)`,
  },
] as const

export const KIT_PRICING_FOOTER = `Full prices and other fees: ${AFFILIATE_SITE_ORIGIN}/pricing`

export const KIT_WHITE_LABEL_NOTE =
  "Firms that want Easner under their own brand are large deals: talk to us before you introduce them."

/** Marketing routes affiliates may point to. Leave out /stablecoin, /white-label and legal pages. */
export const KIT_PAGES = [
  { path: "/", audience: "Anyone new to Easner" },
  { path: "/business", audience: "Businesses that pay people abroad" },
  { path: "/personal", audience: "People who get paid from abroad" },
  { path: "/payroll", audience: "Teams with staff or contractors abroad" },
  { path: "/invoicing", audience: "Freelancers and agencies who bill clients" },
  { path: "/payment-links", audience: "Anyone who takes payments online" },
  { path: "/checkout", audience: "Shops and apps that take card and bank payments" },
  { path: "/connect", audience: "Platforms that pay creators, sellers and contractors" },
  { path: "/developers", audience: "Developers building on the Easner API" },
  { path: "/pricing", audience: "Anyone comparing plans" },
  { path: "/compare", audience: "Readers weighing Easner against other providers" },
] as const

export type KitPlanRow = { plan: string; price: string; transferFee: string }

function kitPlanPrice(monthlyCents: number, yearlyMonthlyCents: number): string {
  if (monthlyCents === 0 && yearlyMonthlyCents === 0) return "Free"
  const yearly = formatUsdFromCents(yearlyMonthlyCents).replace(/\.00$/, "")
  const monthly = formatUsdFromCents(monthlyCents).replace(/\.00$/, "")
  return `${yearly} a month billed yearly, or ${monthly} monthly`
}

/** Plans table built from the public fee schedule, never typed in. */
export function kitPlanRows(): KitPlanRow[] {
  const plans = displayedSelfServePlans()
  const rows: KitPlanRow[] = SELF_SERVE_PLAN_ORDER.map((id) => {
    const plan = plans[id]
    return {
      plan: plan.name,
      price: kitPlanPrice(plan.monthlyCents, plan.yearlyMonthlyCents),
      transferFee: formatRate(plan.transfer.rateBps),
    }
  })
  rows.push({
    plan: GOLD_PUBLIC.name,
    price: GOLD_PUBLIC.planPrice === "Talk to us" ? "Custom contract" : GOLD_PUBLIC.planPrice,
    transferFee: GOLD_PUBLIC.fee === "Contract" ? "Custom" : GOLD_PUBLIC.fee,
  })
  return rows
}

export function kitPlansTableMarkdown(rows: KitPlanRow[] = kitPlanRows()): string {
  const header = "| Plan | Price | Fee on transfers |\n|---|---|---|"
  const body = rows.map((row) => `| ${row.plan} | ${row.price} | ${row.transferFee} |`).join("\n")
  return `${header}\n${body}\n\n${KIT_PRICING_FOOTER}`
}

export function rewriteKitText(text: string, link: string, code: string): string {
  return text.split("{link}").join(link).split(`?ref=${KIT_PLACEHOLDER_CODE}`).join(`?ref=${code}`)
}

export function kitPageUrl(path: string, code: string): string {
  return buildAffiliateUrl(path, code)
}

export function kitPagesTable(code: string): string {
  const header = "| Page | Who it's for |\n|---|---|"
  const body = KIT_PAGES.map((page) => `| ${kitPageUrl(page.path, code)} | ${page.audience} |`).join("\n")
  return `${header}\n${body}`
}

/** Every string affiliates copy. Used by the forbidden-words test. */
export function allKitStrings(): string[] {
  return [
    KIT_DISCLOSURE,
    KIT_INTRO,
    KIT_LINK_HINT,
    KIT_ABOUT_HEADING,
    KIT_ABOUT,
    ...KIT_ONE_LINERS,
    ...KIT_HEADLINES,
    ...KIT_POSTS.map((post) => post.body),
    KIT_PRICING_FOOTER,
    KIT_WHITE_LABEL_NOTE,
    kitPlansTableMarkdown(),
    ...KIT_PAGES.flatMap((page) => [page.path, page.audience]),
  ]
}

export const KIT_FORBIDDEN = /stablecoin|crypto|USDC|USDT|GENIUS/i

export function kitContainsForbiddenWords(strings: string[] = allKitStrings()): string[] {
  return strings.filter((value) => KIT_FORBIDDEN.test(value))
}

export { formatMonthlyPlanPrice }
