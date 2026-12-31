-- 44-иш қайтариш. Аввал rp_config «bot_inbox» калити олинади (бот дарров эски йўлга қайтади), навбат бўшагач шу файл қўйилади.
-- Жадвал ва тарихи ўчирилмайди, фақат ботнинг ҳуқуқи олинади. Чеклар ва файллар ўз жойида қолади.
begin;
do $$ begin
  if exists (select 1 from cron.job where jobname = 'rp-inbox') then perform cron.unschedule('rp-inbox'); end if;
exception when undefined_table or invalid_schema_name then null; end $$;
do $$ begin
  if exists (select 1 from public.rp_inbox where status in ('new', 'work')) then raise exception 'rp_inbox: навбатда тугамаган хабар бор, аввал улар ишлансин'; end if;
end $$;
revoke all on public.rp_inbox from service_role;
commit;
