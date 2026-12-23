-- Affiliate program: schema, settings, terms v1, auth-hook allowlist, RLS.
-- Lives in the easner-website project. Never the banking database.
-- Safe to run more than once. Existing tables, terms, settings and assets are left as they are.

create schema if not exists affiliate;

grant usage on schema affiliate to anon, authenticated, service_role;

create table if not exists affiliate.terms_versions (
  id uuid primary key default gen_random_uuid(),
  version integer not null unique,
  body text not null,
  published_at timestamptz not null default now()
);

create table if not exists affiliate.settings (
  id integer primary key default 1 check (id = 1),
  rate_bps integer not null default 2000 check (rate_bps >= 0 and rate_bps <= 10000),
  window_days integer not null default 90 check (window_days > 0),
  hold_days integer not null default 60 check (hold_days >= 0),
  min_payout_cents integer not null default 2000 check (min_payout_cents >= 0),
  commission_months integer not null default 12 check (commission_months > 0),
  notice_days integer not null default 30 check (notice_days >= 0),
  current_terms_id uuid references affiliate.terms_versions(id),
  rate_notice text,
  updated_at timestamptz not null default now()
);

create table if not exists affiliate.affiliates (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  name text not null,
  country text not null,
  website text,
  audience_size text,
  promotion text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'suspended', 'closed')),
  code text,
  auth_user_id uuid unique references auth.users(id),
  payee_id text,
  linked_account_id text,
  tax_form_status text not null default 'missing' check (tax_form_status in ('missing', 'on_file')),
  tax_form_type text,
  tax_form_last4 text,
  terms_version_id uuid not null references affiliate.terms_versions(id),
  terms_accepted_at timestamptz not null default now(),
  rejection_reason text,
  notes text,
  negative_balance_cents integer not null default 0 check (negative_balance_cents >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists affiliates_email_lower on affiliate.affiliates (lower(email));
create unique index if not exists affiliates_code_lower on affiliate.affiliates (lower(code)) where code is not null;
create index if not exists affiliates_status_idx on affiliate.affiliates (status);
create index if not exists affiliates_linked_account_idx on affiliate.affiliates (linked_account_id) where linked_account_id is not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'affiliates_code_format'
      and conrelid = 'affiliate.affiliates'::regclass
  ) then
    alter table affiliate.affiliates
      add constraint affiliates_code_format
      check (code is null or code ~ '^[a-z0-9-]{3,32}$');
  end if;
end $$;

create table if not exists affiliate.codes (
  id uuid primary key default gen_random_uuid(),
  affiliate_id uuid not null references affiliate.affiliates(id) on delete cascade,
  code text not null check (code ~ '^[a-z0-9-]{3,32}$'),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index if not exists codes_active_lower on affiliate.codes (lower(code)) where active;
create index if not exists codes_affiliate_idx on affiliate.codes (affiliate_id);

create table if not exists affiliate.clicks (
  id uuid primary key default gen_random_uuid(),
  affiliate_id uuid not null references affiliate.affiliates(id) on delete cascade,
  code text not null,
  landing_path text not null,
  distinct_id text,
  ip_ua_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists clicks_affiliate_created_idx on affiliate.clicks (affiliate_id, created_at desc);
create index if not exists clicks_hash_created_idx on affiliate.clicks (ip_ua_hash, created_at desc);
create index if not exists clicks_created_idx on affiliate.clicks (created_at);

create table if not exists affiliate.referrals (
  id uuid primary key default gen_random_uuid(),
  account_id text not null unique,
  account_type text not null check (account_type in ('personal', 'business')),
  country text,
  code text not null,
  affiliate_id uuid not null references affiliate.affiliates(id),
  status text not null default 'signed_up'
    check (status in ('signed_up', 'verified', 'qualified', 'closed', 'fraud', 'dropped')),
  signed_up_at timestamptz not null,
  verified_at timestamptz,
  first_fee_month text,
  window_end text,
  rate_bps integer,
  dropped_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists referrals_affiliate_idx on affiliate.referrals (affiliate_id);
create index if not exists referrals_status_idx on affiliate.referrals (status);

create table if not exists affiliate.revenue_months (
  id uuid primary key default gen_random_uuid(),
  referral_id uuid not null references affiliate.referrals(id) on delete cascade,
  month text not null check (month ~ '^\d{4}-\d{2}$'),
  plan_fees_cents integer not null default 0,
  easner_fees_cents integer not null default 0,
  refunds_cents integer not null default 0,
  chargebacks_cents integer not null default 0,
  provider_fees_cents integer not null default 0,
  net_cents integer not null default 0,
  updated_at timestamptz not null default now(),
  unique (referral_id, month)
);

create table if not exists affiliate.commission_runs (
  id uuid primary key default gen_random_uuid(),
  month text not null unique check (month ~ '^\d{4}-\d{2}$'),
  status text not null default 'draft' check (status in ('draft', 'approved')),
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists affiliate.commission_lines (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references affiliate.commission_runs(id) on delete cascade,
  affiliate_id uuid not null references affiliate.affiliates(id),
  referral_id uuid references affiliate.referrals(id),
  kind text not null default 'revenue' check (kind in ('revenue', 'finder', 'adjustment')),
  net_cents integer not null default 0,
  rate_bps integer,
  amount_cents integer not null,
  created_at timestamptz not null default now()
);
create index if not exists commission_lines_run_idx on affiliate.commission_lines (run_id);
create index if not exists commission_lines_affiliate_idx on affiliate.commission_lines (affiliate_id);

create table if not exists affiliate.credits (
  id uuid primary key default gen_random_uuid(),
  affiliate_id uuid not null references affiliate.affiliates(id),
  run_id uuid references affiliate.commission_runs(id),
  finder_fee_id uuid,
  reference text not null unique,
  connect_credit_id text,
  amount_cents integer not null,
  available_at timestamptz,
  status text not null default 'pending',
  month text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists credits_affiliate_idx on affiliate.credits (affiliate_id);

create table if not exists affiliate.payouts (
  id uuid primary key default gen_random_uuid(),
  affiliate_id uuid not null references affiliate.affiliates(id),
  idempotency_key text not null unique,
  connect_payout_id text,
  amount_cents integer not null,
  status text not null default 'pending',
  reason text,
  month text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists payouts_affiliate_idx on affiliate.payouts (affiliate_id);

create table if not exists affiliate.finder_fees (
  id uuid primary key default gen_random_uuid(),
  affiliate_id uuid not null references affiliate.affiliates(id),
  amount_cents integer not null check (amount_cents > 0),
  note text not null,
  created_by uuid references auth.users(id),
  credit_reference text unique,
  created_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'credits_finder_fee_fk'
      and conrelid = 'affiliate.credits'::regclass
  ) then
    alter table affiliate.credits
      add constraint credits_finder_fee_fk
      foreign key (finder_fee_id) references affiliate.finder_fees(id);
  end if;
end $$;

create table if not exists affiliate.ingest_events (
  id uuid primary key default gen_random_uuid(),
  event_id text not null unique,
  type text not null,
  payload jsonb not null,
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists affiliate.connect_events (
  id uuid primary key default gen_random_uuid(),
  event_id text not null unique,
  type text not null,
  payload jsonb not null,
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists affiliate.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor uuid,
  action text not null,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists affiliate.assets (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('logo', 'copy')),
  title text not null,
  body text,
  url text,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists affiliate.link_sessions (
  id uuid primary key default gen_random_uuid(),
  affiliate_id uuid not null references affiliate.affiliates(id) on delete cascade,
  connect_session_id text not null,
  state text not null unique,
  code_verifier text not null,
  created_at timestamptz not null default now()
);

create table if not exists affiliate.alerts (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  affiliate_id uuid references affiliate.affiliates(id),
  message text not null,
  created_at timestamptz not null default now(),
  seen_at timestamptz
);

insert into affiliate.terms_versions (version, body)
select
  1,
  $terms$Easner Affiliate Program terms (version 1)

The terms, in plain words
- 20% of net revenue from each referred account for 12 months
- 90-day tracking window from the last click on your link
- Earnings count once the referred account is verified and pays its first fee
- Paid monthly, 60 days after the month closes, from $20
- Free to join, no traffic minimum
- Introduced a company that wants white-label, API or Ease Gold? We pay a one-time finder's fee when it signs. Talk to us first.

The rules
- Tell people you earn a commission when you share your link.
- Don't run paid ads on the Easner name.
- Don't refer yourself or businesses you control.
- Only describe Easner the way easner.com does, and don't make claims about stablecoins or crypto.
- Don't give financial advice or fill in anyone's sign-up for them.

Every post with your link needs "#ad" or "I earn a commission if you sign up".

Program terms apply, and Easner can change or end the program with notice.$terms$
where not exists (select 1 from affiliate.terms_versions where version = 1);

insert into affiliate.settings (id, current_terms_id)
select 1, id from affiliate.terms_versions where version = 1
on conflict (id) do nothing;

insert into affiliate.assets (kind, title, body)
select 'copy', 'Disclosure', 'Every post with your link needs "#ad" or "I earn a commission if you sign up".'
where not exists (select 1 from affiliate.assets where title = 'Disclosure');

insert into affiliate.assets (kind, title, body)
select 'copy', 'Partner kit', 'Approved post copy lives in the partner kit on easner.com/affiliates and in this portal.'
where not exists (select 1 from affiliate.assets where title = 'Partner kit');

-- Affiliates may create an auth user once a pending row exists for their email.
create or replace function public.hook_before_user_created(event jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  user_email text := lower(coalesce(event -> 'user' ->> 'email', ''));
begin
  if user_email <> '' and (
    exists (
      select 1 from public.admin_invites i
      where i.email = user_email and i.accepted_at is null and i.revoked_at is null
    )
    or exists (
      select 1 from public.epicenter_invites i
      where i.email = user_email and i.accepted_at is null and i.revoked_at is null
    )
    or exists (
      select 1 from affiliate.affiliates a
      where lower(a.email) = user_email
    )
  ) then
    return '{}'::jsonb;
  end if;
  return jsonb_build_object('error', jsonb_build_object(
    'http_code', 403,
    'message', 'This email doesn''t have access to Easner.'));
end
$$;

create or replace function affiliate.current_affiliate_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select a.id from affiliate.affiliates a where a.auth_user_id = auth.uid()
$$;

create or replace function affiliate.link_auth_user()
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  user_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  found uuid;
begin
  if uid is null or user_email = '' then
    return null;
  end if;
  update affiliate.affiliates
     set auth_user_id = uid, updated_at = now()
   where lower(email) = user_email
     and (auth_user_id is null or auth_user_id = uid)
  returning id into found;
  return found;
end
$$;

revoke all on function affiliate.current_affiliate_id() from public;
revoke all on function affiliate.link_auth_user() from public;
grant execute on function affiliate.current_affiliate_id() to authenticated, service_role;
grant execute on function affiliate.link_auth_user() to authenticated, service_role;

create or replace function affiliate.protect_affiliate_row()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or public.is_blog_editor() or coalesce(auth.role(), '') = 'service_role' then
    return new;
  end if;
  if old.auth_user_id is null and new.auth_user_id = auth.uid()
     and new.status is not distinct from old.status
     and new.code is not distinct from old.code then
    return new;
  end if;
  if new.status is distinct from old.status
     or new.code is distinct from old.code
     or new.payee_id is distinct from old.payee_id
     or new.linked_account_id is distinct from old.linked_account_id
     or new.tax_form_status is distinct from old.tax_form_status
     or new.tax_form_type is distinct from old.tax_form_type
     or new.tax_form_last4 is distinct from old.tax_form_last4
     or new.rejection_reason is distinct from old.rejection_reason
     or new.notes is distinct from old.notes
     or new.negative_balance_cents is distinct from old.negative_balance_cents
     or new.auth_user_id is distinct from old.auth_user_id
     or new.email is distinct from old.email
     or new.terms_version_id is distinct from old.terms_version_id
     or new.terms_accepted_at is distinct from old.terms_accepted_at then
    raise exception 'affiliates may only update profile fields';
  end if;
  return new;
end
$$;

drop trigger if exists affiliates_protect_columns on affiliate.affiliates;
create trigger affiliates_protect_columns
before update on affiliate.affiliates
for each row execute function affiliate.protect_affiliate_row();

-- RLS
alter table affiliate.terms_versions enable row level security;
alter table affiliate.settings enable row level security;
alter table affiliate.affiliates enable row level security;
alter table affiliate.codes enable row level security;
alter table affiliate.clicks enable row level security;
alter table affiliate.referrals enable row level security;
alter table affiliate.revenue_months enable row level security;
alter table affiliate.commission_runs enable row level security;
alter table affiliate.commission_lines enable row level security;
alter table affiliate.credits enable row level security;
alter table affiliate.payouts enable row level security;
alter table affiliate.finder_fees enable row level security;
alter table affiliate.ingest_events enable row level security;
alter table affiliate.connect_events enable row level security;
alter table affiliate.audit_log enable row level security;
alter table affiliate.assets enable row level security;
alter table affiliate.link_sessions enable row level security;
alter table affiliate.alerts enable row level security;

-- Grants: RLS is the guard. Anon gets nothing. Link sessions, ingest and connect events stay service-role only.
grant select on affiliate.terms_versions, affiliate.settings, affiliate.assets to authenticated;
grant select, update on affiliate.affiliates to authenticated;
grant select on affiliate.codes, affiliate.clicks, affiliate.referrals, affiliate.revenue_months,
  affiliate.commission_runs, affiliate.commission_lines, affiliate.credits, affiliate.payouts,
  affiliate.finder_fees, affiliate.audit_log, affiliate.alerts to authenticated;
grant update on affiliate.commission_runs to authenticated;
grant insert on affiliate.finder_fees, affiliate.terms_versions to authenticated;
grant update on affiliate.settings, affiliate.assets, affiliate.alerts to authenticated;
grant insert, update, delete on affiliate.assets to authenticated;
grant select, insert, update, delete on all tables in schema affiliate to service_role;
grant usage, select on all sequences in schema affiliate to service_role;

-- terms, settings, assets: any signed-in affiliate or admin member
drop policy if exists terms_read on affiliate.terms_versions;
create policy terms_read on affiliate.terms_versions for select to authenticated
  using (public.is_admin_member() or affiliate.current_affiliate_id() is not null);
drop policy if exists settings_read on affiliate.settings;
create policy settings_read on affiliate.settings for select to authenticated
  using (public.is_admin_member() or affiliate.current_affiliate_id() is not null);
drop policy if exists settings_owner_update on affiliate.settings;
create policy settings_owner_update on affiliate.settings for update to authenticated
  using (public.is_admin_owner()) with check (public.is_admin_owner());
drop policy if exists assets_read on affiliate.assets;
create policy assets_read on affiliate.assets for select to authenticated
  using (
    public.is_admin_member()
    or (published and affiliate.current_affiliate_id() is not null)
  );
drop policy if exists assets_editor_write on affiliate.assets;
create policy assets_editor_write on affiliate.assets for all to authenticated
  using (public.is_blog_editor()) with check (public.is_blog_editor());

drop policy if exists affiliates_read on affiliate.affiliates;
create policy affiliates_read on affiliate.affiliates for select to authenticated
  using (auth_user_id = auth.uid() or public.is_admin_member());
drop policy if exists affiliates_self_update on affiliate.affiliates;
create policy affiliates_self_update on affiliate.affiliates for update to authenticated
  using (auth_user_id = auth.uid())
  with check (auth_user_id = auth.uid());
drop policy if exists affiliates_editor_update on affiliate.affiliates;
create policy affiliates_editor_update on affiliate.affiliates for update to authenticated
  using (public.is_blog_editor()) with check (public.is_blog_editor());

drop policy if exists codes_read on affiliate.codes;
create policy codes_read on affiliate.codes for select to authenticated
  using (affiliate_id = affiliate.current_affiliate_id() or public.is_admin_member());
drop policy if exists clicks_read on affiliate.clicks;
create policy clicks_read on affiliate.clicks for select to authenticated
  using (affiliate_id = affiliate.current_affiliate_id() or public.is_admin_member());
drop policy if exists referrals_read on affiliate.referrals;
create policy referrals_read on affiliate.referrals for select to authenticated
  using (affiliate_id = affiliate.current_affiliate_id() or public.is_admin_member());
drop policy if exists revenue_read on affiliate.revenue_months;
create policy revenue_read on affiliate.revenue_months for select to authenticated
  using (
    public.is_admin_member()
    or exists (
      select 1 from affiliate.referrals r
      where r.id = referral_id and r.affiliate_id = affiliate.current_affiliate_id()
    )
  );
drop policy if exists runs_read on affiliate.commission_runs;
create policy runs_read on affiliate.commission_runs for select to authenticated
  using (public.is_admin_member() or affiliate.current_affiliate_id() is not null);
drop policy if exists runs_owner_update on affiliate.commission_runs;
create policy runs_owner_update on affiliate.commission_runs for update to authenticated
  using (public.is_admin_owner()) with check (public.is_admin_owner());
drop policy if exists lines_read on affiliate.commission_lines;
create policy lines_read on affiliate.commission_lines for select to authenticated
  using (affiliate_id = affiliate.current_affiliate_id() or public.is_admin_member());
drop policy if exists credits_read on affiliate.credits;
create policy credits_read on affiliate.credits for select to authenticated
  using (affiliate_id = affiliate.current_affiliate_id() or public.is_admin_member());
drop policy if exists payouts_read on affiliate.payouts;
create policy payouts_read on affiliate.payouts for select to authenticated
  using (affiliate_id = affiliate.current_affiliate_id() or public.is_admin_member());
drop policy if exists finder_read on affiliate.finder_fees;
create policy finder_read on affiliate.finder_fees for select to authenticated
  using (affiliate_id = affiliate.current_affiliate_id() or public.is_admin_member());
drop policy if exists finder_owner_insert on affiliate.finder_fees;
create policy finder_owner_insert on affiliate.finder_fees for insert to authenticated
  with check (public.is_admin_owner());
drop policy if exists audit_admin_read on affiliate.audit_log;
create policy audit_admin_read on affiliate.audit_log for select to authenticated
  using (public.is_admin_member());
drop policy if exists alerts_admin on affiliate.alerts;
create policy alerts_admin on affiliate.alerts for select to authenticated
  using (public.is_admin_member());
drop policy if exists alerts_admin_update on affiliate.alerts;
create policy alerts_admin_update on affiliate.alerts for update to authenticated
  using (public.is_admin_member()) with check (public.is_admin_member());

-- Editors may insert terms versions; owners publish via settings.
drop policy if exists terms_editor_insert on affiliate.terms_versions;
create policy terms_editor_insert on affiliate.terms_versions for insert to authenticated
  with check (public.is_admin_owner());
