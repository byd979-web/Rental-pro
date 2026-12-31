-- 47A: do not schedule on live without separate owner approval. Apply only after
-- notices table, bot worker and correct recipient roster are verified.
select cron.schedule('rp-receipt-notices', '* * * * *', $job$
  select net.http_post(
    url := 'https://gwtybwnfzbbcbzjvqduc.supabase.co/functions/v1/rp-bot',
    headers := jsonb_build_object('content-type','application/json','x-cron-secret',(select value from public.rp_config where key='cron_secret')),
    body := '{"job":"receipt-notices"}'::jsonb,
    timeout_milliseconds := 20000
  ) where (select value from public.rp_config where key='bot_notice_draft')='draft'
    and exists (select 1 from public.rp_receipt_notices where (status='new' and next_at<=now()) or (status='sending' and claimed_at<now()-interval '3 minutes'));
$job$);
-- Rollback: select cron.unschedule('rp-receipt-notices');
