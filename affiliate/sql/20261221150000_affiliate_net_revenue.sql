-- Net revenue also takes out partner costs. Existing months stay unknown until banking sends partner_costs.
-- Safe to run more than once.

alter table affiliate.revenue_months
  add column if not exists partner_costs_cents integer,
  add column if not exists partner_costs_known boolean not null default false;

-- Affiliates see commission, not Easner's partner or provider costs.
drop policy if exists revenue_read on affiliate.revenue_months;
create policy revenue_read on affiliate.revenue_months for select to authenticated
  using (public.is_admin_member());

insert into affiliate.terms_versions (version, body)
select
  2,
  $terms$Easner Affiliate Program terms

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

Program terms apply, and Easner can change or end the program with notice.$terms$
where not exists (select 1 from affiliate.terms_versions where version = 2);

update affiliate.settings
set current_terms_id = (select id from affiliate.terms_versions where version = 2),
    updated_at = now()
where id = 1;
