-- Applied to realty-crm only on explicit owner request at 23:48 Jan1. Dry-run transaction then production migration succeeded. No credentials or recipient IDs stored here.
-- Do not rerun: migration asserts absence. Rollback only with owner authorization: restore previous rp_daily_observer definition, remove dedicated daily_report_recipients after draining in-flight daily outbox; retain receipt_observers and all other settings.
BEGIN;
SET LOCAL lock_timeout='3s';
create or replace function public.rp_daily_observer(p_uid uuid,p_tg text)
returns boolean language sql stable security invoker set search_path='' as $fn$
 select coalesce((select value from public.rp_config where key='bot_daily_report_draft'),'')='draft'
 and coalesce((select value from public.rp_config where key='bot_notice_draft'),'')='draft'
 and p_uid=public.rp_owner_uid()
 and (select count(distinct s) from regexp_split_to_table(coalesce((select value from public.rp_config where key='daily_report_recipients'),''),'[,[:space:]]+') s where s<>'')=4
 and exists(select 1 from public.rp_allowed a where a.tg_id=p_tg and a.report is true
 and a.tg_id=any(regexp_split_to_array(coalesce((select value from public.rp_config where key='daily_report_recipients'),''),'[,[:space:]]+'))
 and (public.rp_notice_observer(p_uid,a.tg_id) or public.rp_legacy_notice_actor(a.tg_id)))
$fn$;
do $stage$
declare ids text; n integer; good integer;
begin
 if exists(select 1 from public.rp_config where key='daily_report_recipients') then raise exception 'Daily recipient list changed'; end if;
 if exists(select 1 from public.rp_receipt_notices where event='daily') then raise exception 'Daily report already queued'; end if;
 select count(*),string_agg(a.tg_id,',' order by a.tg_id) into n,ids
 from public.rp_allowed a join public.rp_profiles p using(tg_id)
 where a.report is true and ((p.name in ('Дилмурод (бош админ)','Бекзод') and public.rp_notice_observer(public.rp_owner_uid(),a.tg_id)) or
 (p.name in ('Мухаммадали','Manzul') and public.rp_legacy_notice_actor(a.tg_id)));
 if n<>4 or ids is null then raise exception 'Expected four exact report recipients'; end if;
 insert into public.rp_config(key,value) values('daily_report_recipients',ids);
 select count(*) into good from public.rp_allowed a where public.rp_daily_observer(public.rp_owner_uid(),a.tg_id);
 if good<>4 or (select count(*) from public.rp_allowed a where public.rp_notice_observer(public.rp_owner_uid(),a.tg_id))<>2
 or (select count(*) from public.rp_allowed a where public.rp_diag_observer(public.rp_owner_uid(),a.tg_id))<>2
 or (select count(*) from public.rp_allowed a where public.rp_legacy_notice_actor(a.tg_id))<>2
 or coalesce(public.rp_daily_observer(public.rp_owner_uid(),'unknown-synthetic'),false)
 or exists(select 1 from public.rp_allowed a where public.rp_daily_observer('00000000-0000-0000-0000-000000000000'::uuid,a.tg_id))
 or has_function_privilege('anon','public.rp_daily_observer(uuid,text)','EXECUTE')
 or has_function_privilege('authenticated','public.rp_daily_observer(uuid,text)','EXECUTE')
 or not has_function_privilege('service_role','public.rp_daily_observer(uuid,text)','EXECUTE')
 then raise exception 'Daily report regression check failed'; end if;
end $stage$;
COMMIT;
