/** Monday funnel: HogQL for one day, grouping, and the suffix strip for post codes. */
import { addDays } from "./paths.ts"
import type { HogQLRunner } from "./posthog.ts"

export type FunnelModel = "first" | "last"

export interface FunnelDailyRow {
  day: string
  model: FunnelModel
  channel: string
  source: string
  medium: string
  campaign: string
  content: string
  attribution_status: string
  visitors: number
  signup_clicks: number
  signups: number
  verified: number
  moved_money: number
}

export interface FunnelCohortRow {
  signup_week: string
  channel: string
  accounts: number
  verified_14d: number
  moved_14d: number
  moved_30d: number
}

export interface FunnelGroupRow {
  key: string
  label: string
  visitors: number
  signup_clicks: number
  signups: number
  verified: number
  moved_money: number
  children?: FunnelGroupRow[]
}

const dayOf = (day: string) => `toDate(timestamp) = toDate('${day}')`
const WEBSITE_HOST = "(properties.$host = 'www.easner.com' or properties.$host = 'easner.com')"
const NOT_INTERNAL = "(person.properties.is_internal is null or person.properties.is_internal = false)"
const SIGNUP_TYPES = "('business_signup', 'personal_app')"

const text = (value: unknown): string => (value === null || value === undefined ? "" : String(value))
const num = (value: unknown): number => {
  const n = typeof value === "number" ? value : Number(value)
  return Number.isFinite(n) ? n : 0
}

/** Drop a trailing -mmdd so en05-1222 and en05-0105 add up under en05. Blog codes like b16 stay as they are. */
export function postCodeFromContent(content: string): string {
  return content.replace(/-\d{4}$/, "")
}

export function lastUtcWeek(today: string): { from: string; to: string } {
  const dow = new Date(`${today}T00:00:00Z`).getUTCDay()
  const daysSinceMonday = (dow + 6) % 7
  const thisMonday = addDays(today, -daysSinceMonday)
  const from = addDays(thisMonday, -7)
  return { from, to: addDays(from, 6) }
}

export function funnelHogqlQueries(day: string): Array<{ name: string; query: string }> {
  const website = `${dayOf(day)} and ${WEBSITE_HOST}`
  return [
    {
      name: "funnel_visitors",
      query: `select properties.utm_source as source, properties.utm_medium as medium, properties.utm_campaign as campaign, properties.utm_content as content, properties.acquisition_channel as channel, count(distinct distinct_id) as visitors from events where event = '$pageview' and ${website} group by source, medium, campaign, content, channel limit 5000`,
    },
    {
      name: "funnel_clicks",
      query: `select properties.utm_source as source, properties.utm_medium as medium, properties.utm_campaign as campaign, properties.utm_content as content, properties.acquisition_channel as channel, count() as n from events where event = 'cta_clicked' and properties.destination_type in ${SIGNUP_TYPES} and ${website} group by source, medium, campaign, content, channel limit 5000`,
    },
    {
      name: "funnel_app_last",
      query: `select person.properties.last_touch_channel as channel, person.properties.last_touch_source as source, person.properties.last_touch_medium as medium, person.properties.last_touch_campaign as campaign, person.properties.last_touch_content as content, person.properties.attribution_status as attribution_status, countIf(event = 'account_created') as signups, countIf(event = 'kyc_approved_server' or event = 'kyb_approved_server') as verified, countIf(event = 'first_money_moved') as moved from events where event in ('account_created', 'kyc_approved_server', 'kyb_approved_server', 'first_money_moved') and ${dayOf(day)} and ${NOT_INTERNAL} group by channel, source, medium, campaign, content, attribution_status limit 5000`,
    },
    {
      name: "funnel_app_first",
      query: `select person.properties.first_touch_channel as channel, person.properties.first_touch_source as source, person.properties.first_touch_medium as medium, person.properties.first_touch_campaign as campaign, person.properties.first_touch_content as content, person.properties.attribution_status as attribution_status, countIf(event = 'account_created') as signups, countIf(event = 'kyc_approved_server' or event = 'kyb_approved_server') as verified, countIf(event = 'first_money_moved') as moved from events where event in ('account_created', 'kyc_approved_server', 'kyb_approved_server', 'first_money_moved') and ${dayOf(day)} and ${NOT_INTERNAL} group by channel, source, medium, campaign, content, attribution_status limit 5000`,
    },
  ]
}

export function funnelCohortQuery(today: string): string {
  const from = addDays(today, -56)
  return `select toStartOfWeek(timestamp, 1) as week, person.properties.last_touch_channel as channel, count() as accounts from events where event = 'account_created' and toDate(timestamp) >= toDate('${from}') and toDate(timestamp) < toDate('${today}') and ${NOT_INTERNAL} group by week, channel limit 500`
}

function keyOf(parts: Array<string | null | undefined>): string {
  return parts.map((part) => part ?? "").join("\u0000")
}

function emptyRow(day: string, model: FunnelModel, channel: string, source: string, medium: string, campaign: string, content: string, attribution_status: string): FunnelDailyRow {
  return { day, model, channel, source, medium, campaign, content, attribution_status, visitors: 0, signup_clicks: 0, signups: 0, verified: 0, moved_money: 0 }
}

function statusFor(source: string, channel: string, given: string): string {
  if (given) return given
  if (!source && (!channel || channel === "direct")) return "direct"
  return ""
}

export function buildFunnelDay(day: string, raw: Record<string, unknown[][]>): FunnelDailyRow[] {
  const map = new Map<string, FunnelDailyRow>()
  const touch = (model: FunnelModel, channel: string, source: string, medium: string, campaign: string, content: string, status: string) => {
    const key = keyOf([model, channel, source, medium, campaign, content, status])
    const row = map.get(key) ?? emptyRow(day, model, channel, source, medium, campaign, content, status)
    map.set(key, row)
    return row
  }

  for (const [source, medium, campaign, content, channel, visitors] of raw.funnel_visitors ?? []) {
    const ch = text(channel) || "direct"
    const src = text(source)
    const status = statusFor(src, ch, "")
    for (const model of ["first", "last"] as FunnelModel[]) {
      touch(model, ch, src, text(medium), text(campaign), text(content), status).visitors += num(visitors)
    }
  }
  for (const [source, medium, campaign, content, channel, n] of raw.funnel_clicks ?? []) {
    const ch = text(channel) || "direct"
    const src = text(source)
    const status = statusFor(src, ch, "")
    for (const model of ["first", "last"] as FunnelModel[]) {
      touch(model, ch, src, text(medium), text(campaign), text(content), status).signup_clicks += num(n)
    }
  }
  const applyApp = (model: FunnelModel, rows: unknown[][]) => {
    for (const [channel, source, medium, campaign, content, status, signups, verified, moved] of rows) {
      const st = text(status) || statusFor(text(source), text(channel), "")
      const row = touch(model, text(channel), text(source), text(medium), text(campaign), text(content), st)
      row.signups += num(signups)
      row.verified += num(verified)
      row.moved_money += num(moved)
    }
  }
  applyApp("last", raw.funnel_app_last ?? [])
  applyApp("first", raw.funnel_app_first ?? [])
  return [...map.values()]
}

export function buildFunnelCohorts(raw: unknown[][]): FunnelCohortRow[] {
  return raw.map(([week, channel, accounts]) => ({
    signup_week: text(week).slice(0, 10),
    channel: text(channel) || "direct",
    accounts: num(accounts),
    verified_14d: 0,
    moved_14d: 0,
    moved_30d: 0,
  }))
}

export async function fetchFunnelDay(run: HogQLRunner, day: string): Promise<FunnelDailyRow[]> {
  const raw: Record<string, unknown[][]> = {}
  for (const query of funnelHogqlQueries(day)) {
    raw[query.name] = (await run(query.name, query.query)).results
  }
  return buildFunnelDay(day, raw)
}

export async function fetchFunnelCohorts(run: HogQLRunner, today: string): Promise<FunnelCohortRow[]> {
  const result = await run("funnel_cohorts", funnelCohortQuery(today))
  return buildFunnelCohorts(result.results)
}

function addGroup(map: Map<string, FunnelGroupRow>, key: string, label: string, row: FunnelDailyRow) {
  const cur = map.get(key) ?? { key, label, visitors: 0, signup_clicks: 0, signups: 0, verified: 0, moved_money: 0 }
  cur.visitors += row.visitors
  cur.signup_clicks += row.signup_clicks
  cur.signups += row.signups
  cur.verified += row.verified
  cur.moved_money += row.moved_money
  map.set(key, cur)
}

export function groupByPost(rows: FunnelDailyRow[]): FunnelGroupRow[] {
  const posts = new Map<string, FunnelGroupRow>()
  const dated = new Map<string, Map<string, FunnelGroupRow>>()
  for (const row of rows.filter((item) => item.model === "last" && item.content)) {
    const code = postCodeFromContent(row.content)
    addGroup(posts, code, code, row)
    if (code !== row.content) {
      const kids = dated.get(code) ?? new Map<string, FunnelGroupRow>()
      addGroup(kids, row.content, row.content, row)
      dated.set(code, kids)
    }
  }
  return [...posts.values()]
    .map((row) => ({ ...row, children: [...(dated.get(row.key)?.values() ?? [])] }))
    .sort((a, b) => b.visitors - a.visitors || a.key.localeCompare(b.key))
}

export function groupByChannel(rows: FunnelDailyRow[], model: FunnelModel): FunnelGroupRow[] {
  const map = new Map<string, FunnelGroupRow>()
  for (const row of rows.filter((item) => item.model === model)) {
    const status = row.attribution_status === "direct" || row.attribution_status === "no_cookie" ? row.attribution_status : ""
    const key = status || [row.channel || "direct", row.source, row.campaign].filter(Boolean).join(" / ")
    addGroup(map, key, key, row)
  }
  return [...map.values()].sort((a, b) => b.visitors - a.visitors || a.key.localeCompare(b.key))
}

export function funnelCsv(rows: FunnelGroupRow[], heading: string): string {
  const lines = [`${heading},visitors,signup_clicks,signups,verified,moved_money`]
  for (const row of rows) {
    lines.push([row.label, row.visitors, row.signup_clicks, row.signups, row.verified, row.moved_money].join(","))
  }
  return lines.join("\n")
}

export function funnelText(title: string, rows: FunnelGroupRow[], appEvents: boolean): string {
  const lines = [title]
  for (const row of rows) {
    const tail = appEvents ? `, ${row.signups} sign-ups, ${row.verified} verified, ${row.moved_money} moved money` : ""
    lines.push(`${row.label}: ${row.visitors} visitors, ${row.signup_clicks} sign-up clicks${tail}`)
  }
  return lines.join("\n")
}

export function appEventsPresent(rows: FunnelDailyRow[]): boolean {
  return rows.some((row) => row.signups + row.verified + row.moved_money > 0)
}
