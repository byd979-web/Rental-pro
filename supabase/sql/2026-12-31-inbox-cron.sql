-- 44-иш: узилган ёки ўқилмаган хабарларни ҳар дақиқада қайта ишлаш. Навбат бўш бўлса ҳеч қандай сўров кетмайди.
-- ЖОНЛИГА ФАҚАТ ЭГАНИНГ «ҲА»СИ БИЛАН, 2026-12-31-inbox.sql ва rp-hook2 нинг янги нусхасидан кейин.
-- Калит файлга ёзилмайди: чақириш пайтида rp_config дан ўқилади.
select cron.schedule('rp-inbox', '* * * * *', $job$
  select net.http_post(
    url := 'https://gwtybwnfzbbcbzjvqduc.supabase.co/functions/v1/rp-hook2',
    headers := jsonb_build_object('content-type', 'application/json', 'x-cron-secret', (select value from public.rp_config where key = 'cron_secret')),
    body := '{"job":"inbox"}'::jsonb,
    timeout_milliseconds := 20000
  ) where exists (select 1 from public.rp_inbox where status in ('new', 'work') and next_at <= now());
$job$);
-- Ўчириш: select cron.unschedule('rp-inbox');
