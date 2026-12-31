-- Disable daily jobs and pending reports, keep history and backward-compatible claim.
begin;
update public.rp_config set value='off' where key='bot_daily_report_draft';
update public.rp_receipt_notices set status='cancelled' where event='daily' and status='new';
commit;
