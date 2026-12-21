-- Finish post-code backfill after 20261221170000 failed on published posts.
-- Safe to run more than once.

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

  for rec in select id, post_code from public.blog_posts where post_code is not null
  loop
    perform public.ensure_blog_short_links(rec.id, rec.post_code);
  end loop;
end;
$$;
