-- 48C: source-verified private new-driver creation and text-only outbox.
-- Draft flag OFF. Existing document attachment, group/archive and financial rows unchanged.
begin;
alter table public.rp_receipt_notices drop constraint if exists rp_receipt_notices_event_check;
alter table public.rp_receipt_notices add constraint rp_receipt_notices_event_check check(event in ('pending','approved','rejected','error','daily','diagnostic','driver_new'));
create or replace function public.rp_driver_notice_observer(p_uid uuid,p_tg text)
returns boolean language sql stable security invoker set search_path='' as $$
 select coalesce((select value from public.rp_config where key='bot_driver_notice_draft'),'')='draft'
 and coalesce((select value from public.rp_config where key='bot_notice_draft'),'')='draft'
 and (select count(distinct s) from regexp_split_to_table(coalesce((select value from public.rp_config where key='receipt_observers'),''),'[,[:space:]]+') s where s<>'')=2
 and public.rp_notice_observer(p_uid,p_tg)
$$;
revoke all on function public.rp_driver_notice_observer(uuid,text) from public,anon,authenticated;
grant execute on function public.rp_driver_notice_observer(uuid,text) to service_role;
create or replace function public.rp_driver_create_notice(p_uid uuid,p_id text,p_actor text,p_mid bigint,p_data jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare n integer; added integer:=0; k uuid; txt text; x record; d jsonb;
begin
 if current_user not in ('postgres','service_role') or p_uid is null or p_uid is distinct from public.rp_owner_uid()
 or coalesce((select value from public.rp_config where key='bot_driver_notice_draft'),'')<>'draft'
 or not public.rp_legacy_notice_actor(p_actor) then return jsonb_build_object('ok',false,'code','forbidden'); end if;
 if p_mid is null or p_mid<=0 or p_id is null or length(p_id)>240 or p_id !~ '^d_'
 or jsonb_typeof(p_data) is distinct from 'object' or p_data->>'src' is distinct from 'bot'
 or p_data->>'botBy' is distinct from p_actor or coalesce(p_data->>'void','false')='true'
 or nullif(trim(coalesce(p_data->>'name','')),'') is null or p_data->>'name'='Номи ўқилмади'
 or (nullif(trim(coalesce(p_data->>'passport','')),'') is null and nullif(trim(coalesce(p_data->>'license','')),'') is null and nullif(trim(coalesce(p_data->>'pinfl','')),'') is null)
 then return jsonb_build_object('ok',false,'code','invalid'); end if;
 -- Serialize this private new-driver path and check actual identity, never names alone.
 perform pg_advisory_xact_lock(hashtextextended('rp-driver-create:'||p_uid::text,0));
 if exists(select 1 from public.rp_docs r cross join lateral unnest(array['passport','license','pinfl']) as k(key)
   where r.user_id=p_uid and r.coll='drivers' and coalesce(r.data->>'void','false')<>'true'
   and nullif(regexp_replace(upper(coalesce(p_data->>k.key,'')),'[[:space:]]','','g'),'') is not null
   and regexp_replace(upper(coalesce(r.data->>k.key,'')),'[[:space:]]','','g')=regexp_replace(upper(coalesce(p_data->>k.key,'')),'[[:space:]]','','g'))
 then return jsonb_build_object('ok',false,'code','exists');end if;
 -- Do not overwrite any existing driver, even on race/duplicate delivery.
 insert into public.rp_docs(user_id,coll,id,data) values(p_uid,'drivers',p_id,p_data)
 on conflict(user_id,coll,id) do nothing;
 get diagnostics n=row_count;
 if n<>1 then return jsonb_build_object('ok',false,'code','exists');end if;
 select data into d from public.rp_docs where user_id=p_uid and coll='drivers' and id=p_id;
 if d is null or d->>'name' is distinct from p_data->>'name' then raise exception 'driver insert not verified';end if;
 k:=md5('rp-driver-new:'||p_uid::text||':'||p_id)::uuid;
 txt:='✅ Муҳаммадали янги ҳайдовчи қўшди'||E'\n'||'Ҳайдовчи: '||public.rp_notice_clean(d->>'name')||E'\nКарточка яратилди. Ҳужжат файли сақланиши алоҳида тасдиқланади.'||E'\n'||to_char(now() at time zone 'Asia/Tashkent','DD.MM.YYYY HH24:MI');
 for x in select a.tg_id from public.rp_allowed a where public.rp_driver_notice_observer(p_uid,a.tg_id) loop
  insert into public.rp_receipt_notices(user_id,receipt_id,event,recipient,message) values(p_uid,k,'driver_new',x.tg_id,txt) on conflict(receipt_id,event,recipient) do nothing;
  get diagnostics n=row_count; added:=added+n;
 end loop;
 return jsonb_build_object('ok',true,'code','created','notices',added);
end $$;
revoke all on function public.rp_driver_create_notice(uuid,text,text,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.rp_driver_create_notice(uuid,text,text,bigint,jsonb) to service_role;
create or replace function public.rp_notice_claim()
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.rp_receipt_notices%rowtype;
begin
 if coalesce((select value from public.rp_config where key='bot_notice_draft'),'')<>'draft' then return null; end if;
 update public.rp_receipt_notices set status='uncertain' where status='sending' and claimed_at<now()-interval '3 minutes';
 update public.rp_receipt_notices n set status='cancelled' where status='new' and not coalesce(case n.event when 'daily' then public.rp_daily_observer(n.user_id,n.recipient) when 'diagnostic' then public.rp_diag_observer(n.user_id,n.recipient) when 'driver_new' then public.rp_driver_notice_observer(n.user_id,n.recipient) else public.rp_notice_observer(n.user_id,n.recipient) end,false);
 select * into r from public.rp_receipt_notices where status='new' and next_at<=now()
 order by created_at,case event when 'pending' then 0 else 1 end,id for update skip locked limit 1;
 if not found then return null; end if;
 update public.rp_receipt_notices set status='sending',attempts=attempts+1,claimed_at=now(),claim_token=gen_random_uuid() where id=r.id returning * into r;
 return jsonb_build_object('id',r.id,'user',r.user_id,'recipient',r.recipient,'message',r.message,'claim',r.claim_token,'event',r.event);
end $$;
revoke all on function public.rp_notice_claim() from public,anon,authenticated;
grant execute on function public.rp_notice_claim() to service_role;
commit;
