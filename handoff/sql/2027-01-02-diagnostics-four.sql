-- Applied to realty-crm on owner request Jan2 00:13; rollback dry run and exact recipient verification succeeded. No ids or secrets stored here. Do not rerun.
BEGIN;
SET LOCAL lock_timeout='3s';
create or replace function public.rp_diag_observer(p_uid uuid,p_tg text)
returns boolean language sql stable security invoker set search_path='' as $fn$
 select coalesce((select value from public.rp_config where key='bot_diag_draft'),'')='draft'
 and coalesce((select value from public.rp_config where key='bot_notice_draft'),'')='draft'
 and p_uid=public.rp_owner_uid()
 and (select count(distinct s) from regexp_split_to_table(coalesce((select value from public.rp_config where key='diagnostic_recipients'),''),'[,[:space:]]+') s where s<>'')=4
 and exists(select 1 from public.rp_allowed a where a.tg_id=p_tg and a.report is true
 and a.tg_id=any(regexp_split_to_array(coalesce((select value from public.rp_config where key='diagnostic_recipients'),''),'[,[:space:]]+'))
 and (public.rp_notice_observer(p_uid,a.tg_id) or public.rp_legacy_notice_actor(a.tg_id)))
$fn$;
do $stage$
declare ids text; n integer;
begin
 if exists(select 1 from public.rp_config where key='diagnostic_recipients') then raise exception 'Diagnostic recipient list already changed'; end if;
 select count(*),string_agg(a.tg_id,',' order by a.tg_id) into n,ids from public.rp_allowed a join public.rp_profiles p using(tg_id)
 where a.report is true and ((p.name in ('Дилмурод (бош админ)','Бекзод') and public.rp_notice_observer(public.rp_owner_uid(),a.tg_id)) or (p.name in ('Мухаммадали','Manzul') and public.rp_legacy_notice_actor(a.tg_id)));
 if n<>4 or ids is null then raise exception 'Expected four exact diagnostic recipients'; end if;
 insert into public.rp_config(key,value) values('diagnostic_recipients',ids);
 if (select count(*) from public.rp_allowed a where public.rp_diag_observer(public.rp_owner_uid(),a.tg_id))<>4
 or (select count(*) from public.rp_allowed a where public.rp_daily_observer(public.rp_owner_uid(),a.tg_id))<>4
 or (select count(*) from public.rp_allowed a where public.rp_notice_observer(public.rp_owner_uid(),a.tg_id))<>2
 or (select count(*) from public.rp_allowed a where public.rp_legacy_notice_actor(a.tg_id))<>2
 or coalesce(public.rp_diag_observer(public.rp_owner_uid(),'unknown-synthetic'),false)
 or exists(select 1 from public.rp_allowed a where public.rp_diag_observer('00000000-0000-0000-0000-000000000000'::uuid,a.tg_id))
 or has_function_privilege('anon','public.rp_diag_observer(uuid,text)','EXECUTE') or has_function_privilege('authenticated','public.rp_diag_observer(uuid,text)','EXECUTE') or not has_function_privilege('service_role','public.rp_diag_observer(uuid,text)','EXECUTE')
 then raise exception 'Diagnostic report regression check failed'; end if;
end $stage$;
COMMIT;
