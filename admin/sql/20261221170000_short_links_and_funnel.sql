-- Short links, blog post codes, and the Monday funnel rollup.

alter table public.blog_posts
  add column if not exists post_code text;

create unique index if not exists blog_posts_post_code_uidx
  on public.blog_posts (post_code)
  where post_code is not null;

alter table public.blog_posts
  drop constraint if exists blog_posts_post_code_format;
alter table public.blog_posts
  add constraint blog_posts_post_code_format
  check (post_code is null or post_code ~ '^[a-z0-9-]{1,40}$');

create table if not exists public.short_link_channels (
  channel text primary key check (channel ~ '^[a-z0-9-]{1,40}$'),
  utm_source text not null,
  utm_medium text not null,
  utm_campaign text not null default 'blog',
  sort_order integer not null default 0,
  archived_at timestamptz,
  created_at timestamptz not null default now()
);

insert into public.short_link_channels (channel, utm_source, utm_medium, utm_campaign, sort_order)
values
  ('x', 'x', 'social', 'blog', 10),
  ('linkedin', 'linkedin', 'social', 'blog', 20),
  ('newsletter', 'newsletter', 'email', 'blog', 30),
  ('reddit', 'reddit', 'community', 'blog', 40)
on conflict (channel) do nothing;

create table if not exists public.short_links (
  id uuid primary key default gen_random_uuid(),
  code text not null check (code ~ '^[a-z0-9-]{1,40}$'),
  channel text check (channel is null or channel ~ '^[a-z0-9-]{1,40}$'),
  kind text not null check (kind in ('blog', 'manual')),
  post_id uuid references public.blog_posts (id) on delete cascade,
  destination_path text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  archived_at timestamptz,
  check (
    (kind = 'blog' and post_id is not null and destination_path is null)
    or (kind = 'manual' and post_id is null and destination_path is not null)
  )
);

create unique index if not exists short_links_code_channel_uidx
  on public.short_links (code, coalesce(channel, ''));

create index if not exists short_links_post_idx on public.short_links (post_id) where post_id is not null;
create index if not exists short_links_active_idx on public.short_links (code) where archived_at is null;

create or replace function public.short_link_path_ok(path text)
returns boolean
language sql
immutable
as $$
  select path is not null
    and path like '/%'
    and path not like '//%'
    and position('\' in path) = 0
    and position('://' in path) = 0
    and path !~* '%2f'
    and path !~* '%5c';
$$;

create or replace function public.next_blog_post_code()
returns text
language plpgsql
as $$
declare
  n integer;
  candidate text;
begin
  select coalesce(max(substring(post_code from 2)::integer), 0) + 1
    into n
  from public.blog_posts
  where post_code ~ '^b[0-9]+$';
  loop
    candidate := 'b' || n::text;
    exit when not exists (select 1 from public.blog_posts where post_code = candidate)
      and not exists (select 1 from public.short_links where code = candidate);
    n := n + 1;
  end loop;
  return candidate;
end;
$$;

create or replace function public.ensure_blog_short_links(p_post_id uuid, p_code text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  ch record;
begin
  for ch in
    select channel, utm_source, utm_medium, utm_campaign
    from public.short_link_channels
    where archived_at is null
  loop
    if not exists (
      select 1 from public.short_links
      where post_id = p_post_id and channel = ch.channel and archived_at is null
    ) then
      insert into public.short_links (code, channel, kind, post_id, utm_source, utm_medium, utm_campaign, utm_content)
      values (p_code, ch.channel, 'blog', p_post_id, ch.utm_source, ch.utm_medium, ch.utm_campaign, p_code);
    end if;
  end loop;
end;
$$;

create or replace function public.blog_posts_assign_code()
returns trigger
language plpgsql
as $$
begin
  if new.post_code is null or new.post_code = '' then
    new.post_code := public.next_blog_post_code();
  else
    new.post_code := lower(new.post_code);
  end if;
  if new.post_code !~ '^[a-z0-9-]{1,40}$' then
    raise exception 'Post code must be lowercase letters, digits and hyphens.';
  end if;
  if exists (select 1 from public.short_links where code = new.post_code and (new.id is null or post_id is distinct from new.id)) then
    raise exception 'That code is already used by a short link.';
  end if;
  return new;
end;
$$;

drop trigger if exists blog_posts_assign_code on public.blog_posts;
create trigger blog_posts_assign_code
  before insert on public.blog_posts
  for each row execute function public.blog_posts_assign_code();

create or replace function public.blog_posts_after_insert_links()
returns trigger
language plpgsql
as $$
begin
  perform public.ensure_blog_short_links(new.id, new.post_code);
  return new;
end;
$$;

drop trigger if exists blog_posts_after_insert_links on public.blog_posts;
create trigger blog_posts_after_insert_links
  after insert on public.blog_posts
  for each row execute function public.blog_posts_after_insert_links();

create or replace function public.blog_posts_lock_code()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.post_code is distinct from old.post_code then
    -- A published post may receive its first code (migration backfill). After that the code is locked.
    if old.published_at is not null and old.post_code is not null then
      raise exception 'The post code locks after the first publish.';
    end if;
    -- Migration backfill and the service role have no signed-in editor.
    if auth.uid() is not null and not public.is_blog_editor() then
      raise exception 'Only editors and owners can change the post code.';
    end if;
    new.post_code := lower(new.post_code);
    if new.post_code !~ '^[a-z0-9-]{1,40}$' then
      raise exception 'Post code must be lowercase letters, digits and hyphens.';
    end if;
    if exists (select 1 from public.blog_posts where post_code = new.post_code and id <> new.id) then
      raise exception 'That post code is already used.';
    end if;
    if exists (select 1 from public.short_links where code = new.post_code and post_id is distinct from new.id) then
      raise exception 'That code is already used by a short link.';
    end if;
    update public.short_links
      set code = new.post_code, utm_content = new.post_code
      where post_id = new.id and kind = 'blog';
  end if;
  return new;
end;
$$;

drop trigger if exists blog_posts_lock_code on public.blog_posts;
create trigger blog_posts_lock_code
  before update on public.blog_posts
  for each row execute function public.blog_posts_lock_code();

-- Backfill codes and channel links for posts that already exist.
do $$
declare
  rec record;
  code text;
begin
  for rec in select id from public.blog_posts where post_code is null order by created_at, id
  loop
    code := public.next_blog_post_code();
    update public.blog_posts set post_code = code where id = rec.id;
    perform public.ensure_blog_short_links(rec.id, code);
  end loop;
end;
$$;

create or replace function public.short_links_guard()
returns trigger
language plpgsql
as $$
begin
  new.code := lower(new.code);
  if new.channel is not null then new.channel := lower(new.channel); end if;
  if new.kind = 'manual' then
    if not public.short_link_path_ok(new.destination_path) then
      raise exception 'Destination must be a path on easner.com.';
    end if;
    if exists (select 1 from public.blog_posts where post_code = new.code) then
      raise exception 'That code is already used by a blog post.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists short_links_guard on public.short_links;
create trigger short_links_guard
  before insert or update on public.short_links
  for each row execute function public.short_links_guard();

create or replace function public.short_link_channels_sync()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  rec record;
begin
  if tg_op = 'INSERT' or (new.archived_at is null and old.archived_at is not null) then
    for rec in select id, post_code from public.blog_posts where post_code is not null
    loop
      perform public.ensure_blog_short_links(rec.id, rec.post_code);
    end loop;
  elsif new.archived_at is not null and old.archived_at is null then
    update public.short_links
      set archived_at = now()
      where kind = 'blog' and channel = new.channel and archived_at is null;
  end if;
  return new;
end;
$$;

drop trigger if exists short_link_channels_sync on public.short_link_channels;
create trigger short_link_channels_sync
  after insert or update of archived_at on public.short_link_channels
  for each row execute function public.short_link_channels_sync();

-- Public resolve: code, channel and target only. No view, matching the rest of the public blog reads.
create or replace function public.short_links_public()
returns table (
  code text,
  channel text,
  kind text,
  destination_path text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    sl.code,
    sl.channel,
    sl.kind,
    case
      when sl.kind = 'blog' and p.status = 'published' and p.published_at <= now() then '/blog/' || p.slug
      when sl.kind = 'blog' then '/blog'
      else sl.destination_path
    end as destination_path,
    case
      when sl.channel is null then null
      when sl.kind = 'blog' and not (p.status = 'published' and p.published_at <= now()) then null
      else sl.utm_source
    end as utm_source,
    case
      when sl.channel is null then null
      when sl.kind = 'blog' and not (p.status = 'published' and p.published_at <= now()) then null
      else sl.utm_medium
    end as utm_medium,
    case
      when sl.channel is null then null
      when sl.kind = 'blog' and not (p.status = 'published' and p.published_at <= now()) then null
      else sl.utm_campaign
    end as utm_campaign,
    case
      when sl.channel is null then null
      when sl.kind = 'blog' and not (p.status = 'published' and p.published_at <= now()) then null
      else sl.utm_content
    end as utm_content
  from public.short_links sl
  left join public.blog_posts p on p.id = sl.post_id
  where sl.archived_at is null;
$$;

alter table public.short_link_channels enable row level security;
alter table public.short_links enable row level security;

drop policy if exists "Members read short link channels" on public.short_link_channels;
create policy "Members read short link channels" on public.short_link_channels
  for select to authenticated using (public.is_admin_member());
drop policy if exists "Owners change short link channels" on public.short_link_channels;
create policy "Owners change short link channels" on public.short_link_channels
  for all to authenticated using (public.is_admin_owner()) with check (public.is_admin_owner());

drop policy if exists "Members read short links" on public.short_links;
create policy "Members read short links" on public.short_links
  for select to authenticated using (public.is_admin_member());
drop policy if exists "Editors write short links" on public.short_links;
create policy "Editors write short links" on public.short_links
  for all to authenticated using (public.is_blog_editor()) with check (public.is_blog_editor());

revoke execute on function public.short_links_public() from public;
grant execute on function public.short_links_public() to anon, authenticated;
grant select on public.short_link_channels, public.short_links to authenticated;
grant insert, update, delete on public.short_links to authenticated;
grant insert, update, delete on public.short_link_channels to authenticated;

-- Funnel rollups. Members read; the nightly job writes with the service role.
create table if not exists public.analytics_funnel_daily (
  day date not null,
  model text not null check (model in ('first', 'last')),
  channel text not null default '',
  source text not null default '',
  medium text not null default '',
  campaign text not null default '',
  content text not null default '',
  attribution_status text not null default '',
  visitors integer not null default 0,
  signup_clicks integer not null default 0,
  signups integer not null default 0,
  verified integer not null default 0,
  moved_money integer not null default 0,
  primary key (day, model, channel, source, medium, campaign, content, attribution_status)
);

create table if not exists public.analytics_funnel_cohorts (
  signup_week date not null,
  channel text not null default '',
  accounts integer not null default 0,
  verified_14d integer not null default 0,
  moved_14d integer not null default 0,
  moved_30d integer not null default 0,
  primary key (signup_week, channel)
);

alter table public.analytics_funnel_daily enable row level security;
alter table public.analytics_funnel_cohorts enable row level security;

drop policy if exists "Members read funnel daily" on public.analytics_funnel_daily;
create policy "Members read funnel daily" on public.analytics_funnel_daily
  for select to authenticated using (public.is_admin_member());
drop policy if exists "Members read funnel cohorts" on public.analytics_funnel_cohorts;
create policy "Members read funnel cohorts" on public.analytics_funnel_cohorts
  for select to authenticated using (public.is_admin_member());

revoke all on public.analytics_funnel_daily, public.analytics_funnel_cohorts from anon;
revoke insert, update, delete, truncate on public.analytics_funnel_daily, public.analytics_funnel_cohorts from authenticated;

alter table affiliate.affiliates
  add column if not exists clarification_email_sent_at timestamptz;
