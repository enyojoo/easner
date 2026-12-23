-- Record when an affiliate was sent the net-revenue clarification email.
-- Safe to run more than once.
alter table affiliate.affiliates
  add column if not exists clarification_email_sent_at timestamptz;
