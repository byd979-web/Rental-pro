-- 47B draft only: legacy receipt notifications, not a financial write path.
-- Requires 47A outbox and receipt_decided_by schema. No historical replay.
begin;
create table if not exists public.rp_legacy_notice_candidate (
 receipt_id uuid primary key, actor text not null, created_at timestamptz not null default now()
);
alter table public.rp_legacy_notice_candidate enable row level security;
revoke all on public.rp_legacy_notice_candidate from public,anon,authenticated,service_role;
grant select,insert,update,delete on public.rp_legacy_notice_candidate to service_role;
create or replace function public.rp_legacy_notice_enabled()
returns boolean language sql stable security invoker set search_path='' as $$
 select coalesce((select value from public.rp_config where key='bot_notice_draft'),'')='draft'
 and coalesce((select value from public.rp_config where key='bot_notice_legacy_draft'),'')='draft'
$$;
create or replace function public.rp_legacy_notice_actor(p_actor text)
returns boolean language sql stable security invoker set search_path='' as $$
 select exists(select 1 from public.rp_allowed a where a.tg_id=p_actor and a.role='user' and a.shared is true and a.can_approve is true
 and a.tg_id=any(regexp_split_to_array(coalesce((select value from public.rp_config where key='receipt_approvers'),''),'[,[:space:]]+')))
$$;
create or replace function public.rp_legacy_notice_emit(r public.rp_receipts,p_event text,p_actor text,p_label text default null)
returns void language plpgsql security invoker set search_path='' as $$
declare txt text; x record;
begin
 if not public.rp_legacy_notice_enabled() or not public.rp_legacy_notice_actor(p_actor) or r.user_id is distinct from public.rp_owner_uid() then return; end if;
 txt:=case p_event when 'pending' then '⏳ Муҳаммадали чек юборди — текширилмоқда'
 when 'approved' then case when p_label='already' then 'ℹ️ Муҳаммадали аввал ёзилган деб белгилади — янги тўлов ёзилмади' else '✅ Муҳаммадали тасдиқлади — ҳисобга ёзилди' end
 when 'rejected' then '❌ Муҳаммадали чекни рад этди' else '⚠️ Муҳаммадали чеки: натижани текшириш керак' end;
 if p_label is distinct from 'already' and p_label is not null then txt:=txt||E'\n'||p_label; end if;
 if r.amount>0 and p_event<>'error' then txt:=txt||E'\n'||to_char(r.amount,'FM999999999999999990')||' сўм'; end if;
 txt:=txt||E'\n'||to_char(now() at time zone 'Asia/Tashkent','DD.MM.YYYY HH24:MI');
 for x in select a.tg_id from public.rp_allowed a where public.rp_notice_observer(r.user_id,a.tg_id) loop
   insert into public.rp_receipt_notices(user_id,receipt_id,event,recipient,message) values(r.user_id,r.id,p_event,x.tg_id,txt)
   on conflict(receipt_id,event,recipient) do nothing;
 end loop;
end $$;
-- Only explicit and exact ledger evidence. Never read OCR/phone/transaction/card or free-form raw description.
create or replace function public.rp_legacy_notice_confirm(p_id uuid)
returns void language plpgsql security invoker set search_path='' as $$
declare r public.rp_receipts%rowtype; a text; total numeric; matched bigint; wrong bigint; label text; target_name text; part text;
begin
 if current_user not in ('service_role','postgres') or not public.rp_legacy_notice_enabled() then return; end if;
 select actor into a from public.rp_legacy_notice_candidate where receipt_id=p_id;
 if not found or not public.rp_legacy_notice_actor(a) then return; end if;
 select * into r from public.rp_receipts where id=p_id;
 if not found or r.status<>'approved' or r.user_id is distinct from public.rp_owner_uid() or coalesce(r.amount,0)<=0 then return; end if;
 if r.flags->>'noticeAlready'='true' then perform public.rp_legacy_notice_emit(r,'approved',a,'already'); return; end if;
 part:=split_part(r.contract_id,':',2);
 if part='' then return; end if;
 -- Every non-void linked row must match direction and its target. Fines repaid can split with rental income.
 select coalesce(sum(case when d.data->>'amount' ~ '^[0-9]{1,18}([.][0-9]{1,2})?$' then (d.data->>'amount')::numeric else 0 end),0),count(*),
 count(*) filter(where not coalesce(case
 when r.contract_id like 'r:%' then d.coll='ops' and d.data->>'kind'='in' and (d.data->>'rental'=part or (d.data->>'type'='Жарима қайтими' and d.data->>'fine' is not null))
 when r.contract_id like 'c:%' then d.coll='ops' and d.data->>'kind'='in' and d.data->>'contract'=part
 when r.contract_id like 'payout:%' then d.coll='payouts' and d.data->>'investor'=part
 when r.contract_id like 'car:%' then d.coll='ops' and d.data->>'kind'='out' and d.data->>'vehicle'=part
 when r.contract_id like 'apt:%' then d.coll='ops' and d.data->>'kind'='out' and d.data->>'property'=part
 when r.contract_id like 'fine:%' then d.coll='ops' and d.data->>'kind'='out' and d.data->>'fine'=part
 else false end,false) or not coalesce(d.data->>'amount' ~ '^[0-9]{1,18}([.][0-9]{1,2})?$',false))
 into total,matched,wrong from public.rp_docs d where d.user_id=r.user_id and d.coll in ('ops','payouts') and d.data->>'receipt'=r.id::text and coalesce(d.data->>'void','false')<>'true';
 if matched=0 or wrong<>0 or total<>r.amount then return; end if;
 if r.contract_id like 'fine:%' and not exists(select 1 from public.rp_docs d where d.user_id=r.user_id and d.coll='fines' and d.id=part and d.data->>'paid'='true' and d.data->>'payReceipt'=r.id::text) then return; end if;
 label:=case split_part(r.contract_id,':',1) when 'r' then 'Автомобиль ижараси' when 'c' then 'Уй ижараси' when 'payout' then 'Инвестор ҳисобидан чиқим' when 'car' then 'Машина харажати' when 'apt' then 'Коммунал харажат' when 'fine' then 'Жарима' else 'Чек' end;
 if r.contract_id like 'r:%' then
   select v.data->>'plate' into target_name from public.rp_docs rr join public.rp_docs v on v.user_id=rr.user_id and v.coll='vehicles' and v.id=rr.data->>'vehicle' where rr.user_id=r.user_id and rr.coll='rentals' and rr.id=part;
 elsif r.contract_id like 'car:%' then
   select d.data->>'plate' into target_name from public.rp_docs d where d.user_id=r.user_id and d.coll='vehicles' and d.id=part;
 elsif r.contract_id like 'fine:%' then
   select v.data->>'plate' into target_name from public.rp_docs f join public.rp_docs v on v.user_id=f.user_id and v.coll='vehicles' and v.id=f.data->>'vehicle' where f.user_id=r.user_id and f.coll='fines' and f.id=part;
 elsif r.contract_id like 'payout:%' then
   select d.data->>'name' into target_name from public.rp_docs d where d.user_id=r.user_id and d.coll='investors' and d.id=part;
 elsif r.contract_id like 'apt:%' then
   select d.data->>'name' into target_name from public.rp_docs d where d.user_id=r.user_id and d.coll='properties' and d.id=part;
 end if;
 label:=concat_ws(' · ',label,nullif(public.rp_notice_clean(target_name),''));
 perform public.rp_legacy_notice_emit(r,'approved',a,label);
end $$;
create or replace function public.rp_legacy_receipt_notice_trigger()
returns trigger language plpgsql security invoker set search_path='' as $$
declare a text;
begin
 -- Ўзи алоҳида шарт: PostgreSQL шартдаги ҳамма функцияга ҳуқуқни олдиндан текширади. Битта шартда турса, иловадан ёзиш «permission denied» билан тўхтайди.
 if current_user not in ('service_role','postgres') then return new; end if;
 if not public.rp_legacy_notice_enabled() or new.user_id is distinct from public.rp_owner_uid() or new.flags->>'choiceDraft'='true' then return new; end if;
 if TG_OP='UPDATE' and old.status=new.status then return new; end if;
 if new.status='approved' then
   -- Never replay old approved rows: only a genuine state transition creates a candidate.
   a:=coalesce(nullif(new.decided_by,''),new.flags->>'by');
   if public.rp_legacy_notice_actor(a) then
     insert into public.rp_legacy_notice_candidate(receipt_id,actor) values(new.id,a) on conflict(receipt_id) do update set actor=excluded.actor,created_at=now();
     perform public.rp_legacy_notice_confirm(new.id);
   end if;
 else
   delete from public.rp_legacy_notice_candidate where receipt_id=new.id;
   if new.status='pending' then perform public.rp_legacy_notice_emit(new,'pending',new.flags->>'noticeSubmitter');
   elsif new.status='rejected' then perform public.rp_legacy_notice_emit(new,'rejected',coalesce(nullif(new.decided_by,''),new.flags->>'noticeDecision'));
   elsif new.status='error' then perform public.rp_legacy_notice_emit(new,'error',new.flags->>'noticeSubmitter'); end if;
 end if;
 return new;
end $$;
-- Legacy rent marks approved before inserting ledger; observe actual linked data after every write.
create or replace function public.rp_legacy_ledger_notice_trigger()
returns trigger language plpgsql security invoker set search_path='' as $$
declare id text;
begin
 -- Ўзи алоҳида шарт: PostgreSQL шартдаги ҳамма функцияга ҳуқуқни олдиндан текширади. Битта шартда турса, иловадан ёзиш «permission denied» билан тўхтайди.
 if current_user not in ('service_role','postgres') then return null; end if;
 if not public.rp_legacy_notice_enabled() then return null; end if;
 -- Statement-level transition table sees the final total, not partial rows of a multi-row upsert.
 for id in select distinct case when n.coll='fines' then n.data->>'payReceipt' else n.data->>'receipt' end
   from notice_new_rows n where n.coll in ('ops','payouts','fines') and n.user_id=public.rp_owner_uid() loop
   if id ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then perform public.rp_legacy_notice_confirm(id::uuid); end if;
 end loop;
 return null;
end $$;
revoke all on function public.rp_legacy_notice_enabled(), public.rp_legacy_notice_actor(text), public.rp_legacy_notice_emit(public.rp_receipts,text,text,text), public.rp_legacy_notice_confirm(uuid), public.rp_legacy_receipt_notice_trigger(), public.rp_legacy_ledger_notice_trigger() from public,anon,authenticated;
grant execute on function public.rp_legacy_notice_enabled(), public.rp_legacy_notice_actor(text), public.rp_legacy_notice_emit(public.rp_receipts,text,text,text), public.rp_legacy_notice_confirm(uuid), public.rp_legacy_receipt_notice_trigger(), public.rp_legacy_ledger_notice_trigger() to service_role;
drop trigger if exists rp_legacy_receipt_notice_after on public.rp_receipts;
create trigger rp_legacy_receipt_notice_after after insert or update of status on public.rp_receipts for each row execute function public.rp_legacy_receipt_notice_trigger();
drop trigger if exists rp_legacy_ledger_notice_after on public.rp_docs;
drop trigger if exists rp_legacy_ledger_notice_insert on public.rp_docs;
drop trigger if exists rp_legacy_ledger_notice_update on public.rp_docs;
create trigger rp_legacy_ledger_notice_insert after insert on public.rp_docs referencing new table as notice_new_rows for each statement execute function public.rp_legacy_ledger_notice_trigger();
create trigger rp_legacy_ledger_notice_update after update on public.rp_docs referencing new table as notice_new_rows for each statement execute function public.rp_legacy_ledger_notice_trigger();
commit;
