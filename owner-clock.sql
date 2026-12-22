-- Optional owner-only schedule. Not a migration. Run only after deploying the matching rp-bot
-- to the configured project and verifying that extensions pg_cron, pg_net and Vault are available.
-- Use Vault entry rp_owner_clock_secret with the same value as rp_config.cron_secret.
-- Do not paste a secret into this file. Existing digest and tenant jobs remain unchanged.
do $checks$
begin
  if not exists(select 1 from vault.decrypted_secrets where name='project_url' and decrypted_secret='https://gwtybwnfzbbcbzjvqduc.supabase.co') then
    raise exception 'Check project_url in Vault before scheduling';
  end if;
  if not exists (select 1 from vault.decrypted_secrets
      where name='rp_owner_clock_secret' and length(decrypted_secret)>0
      and decrypted_secret=(select value from public.rp_config where key='cron_secret')) then
    raise exception 'Clock credential unavailable or mismatched';
  end if;
  if exists (select 1 from cron.job where jobname='rp-owner-clock') then
    raise exception 'Owner clock is already scheduled';
  end if;
end $checks$;
select cron.schedule('rp-owner-clock', '*/5 * * * *', $job$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name='project_url' and decrypted_secret='https://gwtybwnfzbbcbzjvqduc.supabase.co') || '/functions/v1/rp-bot',
    headers := jsonb_build_object('content-type','application/json','x-cron-secret',
      (select decrypted_secret from vault.decrypted_secrets where name='rp_owner_clock_secret')),
    body := '{"job":"owner-clock"}'::jsonb,
    timeout_milliseconds := 30000
  ) where exists (select 1 from public.rp_docs where coll='settings' and id='bot' and data->>'ownerClock'='true');
$job$);
-- Disable only this job: select cron.unschedule('rp-owner-clock');
