-- Record when an affiliate was sent the net-revenue clarification email.
alter table affiliate.affiliates
  add column if not exists clarification_email_sent_at timestamptz;
