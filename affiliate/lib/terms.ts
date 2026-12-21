/** Version 2 terms, matching affiliate.terms_versions. Used when the database is not reachable. */
export const TERMS_V2 = `Easner Affiliate Program terms (version 2)

The terms, in plain words
- 20% of net revenue from each referred account for 12 months
- 90-day tracking window from the last click on your link
- Earnings count once the referred account is verified and pays its first fee
- Paid monthly, 60 days after the month closes, from $20
- Free to join, no traffic minimum
- Introduced a company that wants white-label, API or Ease Gold? We pay a one-time finder's fee when it signs. Talk to us first.

Net revenue is what Easner earns from the referred account after partner costs, provider costs, refunds and chargebacks are taken out. It is never below zero for a month.

The rules
- Tell people you earn a commission when you share your link.
- Don't run paid ads on the Easner name.
- Don't refer yourself or businesses you control.
- Only describe Easner the way easner.com does, and don't make claims about stablecoins or crypto.
- Don't give financial advice or fill in anyone's sign-up for them.

Every post with your link needs "#ad" or "I earn a commission if you sign up".

Program terms apply, and Easner can change or end the program with notice.`

/** @deprecated Use TERMS_V2. Kept so older imports still resolve. */
export const TERMS_V1 = TERMS_V2

export const TERMS_CLARIFICATION_SUBJECT = "Affiliate program: how net revenue is counted"

export const TERMS_CLARIFICATION_EMAIL = `We've clarified how affiliate commission is counted.

You earn 20% of net revenue from each referred account for 12 months. Net revenue is what Easner earns from that account after partner costs, provider costs, refunds and chargebacks are taken out. It is never below zero for a month.

The rate, the 12 months and payment through Easner Connect are unchanged.

The updated terms are at https://www.easner.com/terms#affiliate-program.
`
