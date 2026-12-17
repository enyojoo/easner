"use client"

import { PartnerKit } from "@easner/shared/affiliate-kit-ui"
import { Headline } from "@/components/ds/headline"
import { MarketingLink } from "@/components/marketing/marketing-link"
import { affiliatesFaq, AFFILIATE_APPLY_URL, AFFILIATE_TERMS_URL } from "@/lib/marketing/content/affiliates"
import { posthog } from "@/lib/posthog"

export function AffiliatesPage() {
  return (
    <div className="bg-white">
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <Headline level="page">Easner Affiliate Program</Headline>
        <p className="mt-6 text-lg text-web-ink">Earn 20% of what the businesses you refer pay Easner, for 12 months.</p>
        <p className="mt-2 text-lg text-web-ink">Paid monthly in US dollars, straight into your own Easner account.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={AFFILIATE_APPLY_URL}
            className="inline-flex h-12 items-center rounded-full bg-brand-primary px-6 text-sm font-medium text-white"
            onClick={() =>
              posthog.capture("affiliate_apply_clicked", { cta_location: "affiliates_hero", cta_label: "Apply in 2 minutes" })
            }
          >
            Apply in 2 minutes
          </a>
          <a href={AFFILIATE_TERMS_URL} className="inline-flex h-12 items-center rounded-full border border-web-hairline px-6 text-sm font-medium">
            Read the program terms
          </a>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <Headline level="section">How it works</Headline>
        <ol className="mt-6 list-decimal space-y-3 pl-5 text-web-ink">
          <li>Apply. We review every application within 48 hours.</li>
          <li>Share your link or code. Use it in posts, newsletters, videos, client emails or reviews.</li>
          <li>
            Earn. When someone you referred opens an Easner account and pays their first fee, you earn 20% of what they pay
            Easner for the next 12 months.
          </li>
          <li>
            Get paid. Every month, your earnings arrive in your Easner account through Easner Connect. Keep dollars or cash
            out where supported.
          </li>
        </ol>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <Headline level="section">Who it's for</Headline>
        <ul className="mt-6 list-disc space-y-2 pl-5">
          <li>Accountants and bookkeepers who set up banking and payroll for clients</li>
          <li>Agencies and consultants who build for startups and marketplaces</li>
          <li>Creators, writers and communities for freelancers, remote teams and founders</li>
          <li>Review and comparison sites about paying people abroad</li>
          <li>Easner customers who know a business that should be on Easner</li>
        </ul>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <Headline level="section">What your audience gets</Headline>
        <p className="mt-6">
          Easner is stablecoin-native banking and payments for individuals and businesses: account details in your name,
          payments to bank accounts and mobile money in 80+ countries, invoices, payment links, checkout, payroll and
          Connect.
        </p>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <Headline level="section">The terms, in plain words</Headline>
        <ul className="mt-6 list-disc space-y-2 pl-5">
          <li>20% of net revenue from each referred account for 12 months</li>
          <li>90-day tracking window from the last click on your link</li>
          <li>Earnings count once the referred account is verified and pays its first fee</li>
          <li>Paid monthly, 60 days after the month closes, from $20</li>
          <li>Free to join, no traffic minimum</li>
          <li>
            Introduced a company that wants white-label, API or Ease Gold? We pay a one-time finder's fee when it signs.
            Talk to us first.
          </li>
        </ul>
        <p className="mt-6">
          Example: a business on Ease Plus that sends $20,000 a month pays Easner about $149 a month. You'd earn about
          $29.80 a month, or about $358 over 12 months. This is an example, not a promise of earnings.
        </p>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <Headline level="section">The rules</Headline>
        <ul className="mt-6 list-disc space-y-2 pl-5">
          <li>Tell people you earn a commission when you share your link.</li>
          <li>Don't run paid ads on the Easner name.</li>
          <li>Don't refer yourself or businesses you control.</li>
          <li>Only describe Easner the way easner.com does, and don't make claims about stablecoins or crypto.</li>
          <li>Don't give financial advice or fill in anyone's sign-up for them.</li>
        </ul>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <Headline level="section">Partner kit</Headline>
        <div className="mt-6">
          <PartnerKit onCopied={(block) => posthog.capture("partner_kit_copied", { block })} />
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <Headline level="section">Questions</Headline>
        <dl className="mt-6 grid gap-6">
          {affiliatesFaq.map((item) => (
            <div key={item.question}>
              <dt className="font-semibold">{item.question}</dt>
              <dd className="mt-1">{item.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <a
          href={AFFILIATE_APPLY_URL}
          className="inline-flex h-12 items-center rounded-full bg-brand-primary px-6 text-sm font-medium text-white"
          onClick={() => posthog.capture("affiliate_apply_clicked", { cta_location: "affiliates_footer", cta_label: "Apply now" })}
        >
          Apply now
        </a>
        <p className="mt-8 text-sm text-web-ink">
          Program terms apply, and Easner can change or end the program with notice.{" "}
          <MarketingLink href="/white-label">See the White-label page</MarketingLink>.
        </p>
      </section>
    </div>
  )
}
