-- Let admin.easner.com and affiliate.easner.com read the affiliate schema.
-- Run this in the easner-website Supabase SQL editor (project qncqdtivzkotymxskati).
-- Safe to run more than once.
--
-- If this raises "Schema affiliate is missing", first run, in order:
--   affiliate/sql/20261218120000_affiliate.sql
--   affiliate/sql/20261221150000_affiliate_net_revenue.sql
--   affiliate/sql/20261221170000_clarification_email.sql
-- Those three files are safe to run more than once.
--
-- Also add `affiliate` under Project Settings → API → Exposed schemas, then save.
-- The ALTER ROLE below is the same setting, for projects where the dashboard
-- list is not updated from SQL.

do $$
begin
  if not exists (select 1 from information_schema.schemata where schema_name = 'affiliate') then
    raise exception 'Schema affiliate is missing. Run affiliate/sql/20261218120000_affiliate.sql first.';
  end if;
end $$;

grant usage on schema affiliate to anon, authenticated, service_role;

alter role authenticator set pgrst.db_schemas = 'public, graphql_public, affiliate';
notify pgrst, 'reload config';
notify pgrst, 'reload schema';
