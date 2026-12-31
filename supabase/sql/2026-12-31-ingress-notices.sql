-- 48A: immediate staff file submission notice before OCR; same private Telegram bot.
-- Depends on 47A/47B. Feature flags remain off live. No document/finance writes.
begin;
create or replace function public.rp_notice_ingress_key(p_uid uuid,p_actor text,p_mid bigint)
returns uuid language sql immutable security invoker set search_path='' as $$
 select md5('rp-notice-ingress:'||p_uid::text||':'||p_actor||':'||p_mid::text)::uuid
$$;
create or replace function public.rp_notice_ingress(p_actor text,p_mid bigint,p_kind text,p_plate_hint text default '')
returns integer language plpgsql security invoker set search_path='' as $$
declare uid uuid; k uuid; label text; plate text; n bigint; txt text; x record; added integer:=0; cnt integer;
begin
 if current_user not in ('service_role','postgres') or not public.rp_legacy_notice_enabled() or coalesce((select value from public.rp_config where key='bot_notice_ingress_draft'),'')<>'draft' or not public.rp_legacy_notice_actor(p_actor) or p_mid is null or p_mid<=0 then return 0; end if;
 label:=case p_kind when 'file' then 'Файл (тури аниқланмоқда)' when 'receipt' then 'Чек' when 'license' then 'Лицензия' when 'driver_license' then 'Ҳайдовчилик гувоҳномаси' when 'warrant' then 'Ишончнома' when 'liability' then 'Жавобгарлик' when 'insurance' then 'Суғурта' when 'contract' then 'Шартнома' when 'tilxat' then 'Тилхат' when 'techpassport' then 'Техпаспорт' when 'passport' then 'Паспорт' else null end;
 if label is null or coalesce(p_plate_hint,'') !~ '^([0-9]{3})?$' then return 0; end if;
 uid:=public.rp_owner_uid(); if uid is null then return 0; end if;
 k:=public.rp_notice_ingress_key(uid,p_actor,p_mid);
 -- Both directions share a transaction lock; receipt pending wins if already queued.
 perform pg_advisory_xact_lock(hashtextextended(k::text,0));
 if p_plate_hint<>'' then
   select count(*),max(d.data->>'plate') into n,plate from public.rp_docs d where d.user_id=uid and d.coll='vehicles' and coalesce(d.data->>'void','false')<>'true' and exists(select 1 from regexp_matches(case when coalesce(d.data->>'plate','') ~ '^[[:space:]]*[0-9]{2}[[:space:]]*[A-Za-z0-9].+' then regexp_replace(regexp_replace(coalesce(d.data->>'plate',''),'[[:space:]]','','g'),'^[0-9]{2}','') else regexp_replace(coalesce(d.data->>'plate',''),'[[:space:]]','','g') end,'[0-9]{3}','g') q where q[1]=p_plate_hint);
   if n<>1 then plate:=null; elsif position(p_plate_hint in public.rp_notice_clean(plate))=0 then plate:=p_plate_hint; end if;
 end if;
 txt:='📄 Муҳаммадали файл юборди — текширилмоқда'||E'\n'||'Дастлабки тур: '||label||E'\n'||'Машина (изоҳдан): '||coalesce(nullif(public.rp_notice_clean(plate),''),'Аниқланмоқда')||E'\n'||to_char(now() at time zone 'Asia/Tashkent','DD.MM.YYYY HH24:MI');
 for x in select a.tg_id from public.rp_allowed a where public.rp_notice_observer(uid,a.tg_id) loop
   if not exists(select 1 from public.rp_receipts r join public.rp_receipt_notices b on b.receipt_id=r.id and b.recipient=x.tg_id and b.event='pending' where r.user_id=uid and r.flags->>'noticeSubmitter'=p_actor and r.flags->>'mid'=p_mid::text) then
     insert into public.rp_receipt_notices(user_id,receipt_id,event,recipient,message) values(uid,k,'pending',x.tg_id,txt) on conflict(receipt_id,event,recipient) do nothing;
     get diagnostics cnt=row_count; added:=added+cnt;
   end if;
 end loop;
 return added;
end $$;
create or replace function public.rp_notice_dedupe_ingress()
returns trigger language plpgsql security invoker set search_path='' as $$
declare f jsonb; k uuid;
begin
 if new.event<>'pending' or coalesce((select value from public.rp_config where key='bot_notice_ingress_draft'),'')<>'draft' then return new; end if;
 select r.flags into f from public.rp_receipts r where r.id=new.receipt_id and r.user_id=new.user_id;
 if not found or not public.rp_legacy_notice_actor(f->>'noticeSubmitter') or not coalesce(f->>'mid' ~ '^[1-9][0-9]{0,14}$',false) then return new; end if;
 k:=public.rp_notice_ingress_key(new.user_id,f->>'noticeSubmitter',(f->>'mid')::bigint);
 perform pg_advisory_xact_lock(hashtextextended(k::text,0));
 if exists(select 1 from public.rp_receipt_notices n where n.receipt_id=k and n.event='pending' and n.recipient=new.recipient) then return null; end if;
 return new;
end $$;
revoke all on function public.rp_notice_ingress_key(uuid,text,bigint),public.rp_notice_ingress(text,bigint,text,text),public.rp_notice_dedupe_ingress() from public,anon,authenticated;
grant execute on function public.rp_notice_ingress_key(uuid,text,bigint),public.rp_notice_ingress(text,bigint,text,text),public.rp_notice_dedupe_ingress() to service_role;
drop trigger if exists rp_notice_ingress_dedupe_before on public.rp_receipt_notices;
create trigger rp_notice_ingress_dedupe_before before insert on public.rp_receipt_notices for each row execute function public.rp_notice_dedupe_ingress();
commit;
