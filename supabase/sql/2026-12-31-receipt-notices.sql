-- 47A: private text-only receipt notifications; isolated tests first.
-- Never set bot_notice_draft/receipt_observers in live database without owner approval.
begin;
create table if not exists public.rp_receipt_notices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null, receipt_id uuid not null, event text not null check(event in ('pending','approved','rejected','error')),
  recipient text not null check(recipient ~ '^[1-9][0-9]{2,15}$'),
  message text not null check(length(message) between 1 and 1024),
  status text not null default 'new' check(status in ('new','sending','sent','uncertain','failed','cancelled')),
  attempts integer not null default 0, next_at timestamptz not null default now(),
  claim_token uuid, claimed_at timestamptz, sent_at timestamptz, message_id bigint,
  created_at timestamptz not null default now(),
  unique(receipt_id,event,recipient)
);
create index if not exists rp_receipt_notices_pending on public.rp_receipt_notices(next_at,created_at) where status='new';
alter table public.rp_receipt_notices enable row level security;
revoke all on public.rp_receipt_notices from public,anon,authenticated,service_role;
grant select,insert,update on public.rp_receipt_notices to service_role;
-- Explicitly configured owner/shared staff only, never a driver or the two approval accounts.
create or replace function public.rp_notice_observer(p_uid uuid,p_tg text)
returns boolean language sql stable security invoker set search_path='' as $$
select p_uid=public.rp_owner_uid() and exists(
 select 1 from public.rp_allowed a where a.tg_id=p_tg and ((a.role='owner' and (select count(*) from public.rp_allowed where role='owner')=1) or (a.role='user' and a.shared is true))
 and a.tg_id=any(regexp_split_to_array(coalesce((select value from public.rp_config where key='receipt_observers'),''),'[,[:space:]]+'))
 and not(a.tg_id=any(regexp_split_to_array(coalesce((select value from public.rp_config where key='receipt_approvers'),''),'[,[:space:]]+')))
)
$$;
revoke all on function public.rp_notice_observer(uuid,text) from public,anon,authenticated;
grant execute on function public.rp_notice_observer(uuid,text) to service_role;
-- Do not reuse raw file, OCR, card/phone number or token. Mask long numeric strings in free text.
create or replace function public.rp_notice_clean(p text)
returns text language sql immutable set search_path='' as $$
select left(trim(regexp_replace(regexp_replace(coalesce(p,''),'[[:cntrl:]]+',' ','g'),'[0-9][0-9 .-]{4,}[0-9]','…','g')),120)
$$;
revoke all on function public.rp_notice_clean(text) from public,anon,authenticated;
grant execute on function public.rp_notice_clean(text) to service_role;
-- The atomic choice workflow writes ledger, approved status and audit in a single transaction.
-- Enqueue in the same transaction, only after matching ledger exists. Legacy receipt paths
-- may mark approved before writing ledger and aren't routed through this trigger yet.
create or replace function public.rp_enqueue_receipt_notice()
returns trigger language plpgsql security invoker set search_path='' as $$
declare f jsonb; op jsonb; target text; label text; txt text; ev text; timing text; actor text; x record;
begin
 if current_user not in ('service_role','postgres') or coalesce((select value from public.rp_config where key='bot_notice_draft'),'')<>'draft' then return new; end if;
 f:=coalesce(new.flags,'{}'::jsonb);
 if f->>'choiceDraft' is distinct from 'true' or new.user_id is distinct from public.rp_owner_uid() then return new; end if;
 ev:=new.status;
 if ev not in ('pending','approved','rejected','error') or (TG_OP='UPDATE' and old.status is not distinct from new.status) then return new; end if;
 -- Owner requests Muhammadali/Manzul actions only; never infer author from name or phone.
 actor:=case when ev in ('approved','rejected') then new.decided_by else f->>'noticeSubmitter' end;
 if not exists(select 1 from public.rp_allowed a where a.tg_id=actor and a.role='user' and a.shared is true and a.can_approve is true and a.tg_id=any(regexp_split_to_array(coalesce((select value from public.rp_config where key='receipt_approvers'),''),'[,[:space:]]+'))) then return new; end if;
 if ev='approved' then
   select d.data into op from public.rp_docs d where d.user_id=new.user_id and d.coll in ('ops','payouts') and d.id=f->>'choiceLedger' and d.data->>'receipt'=new.id::text;
   if op is null then return new; end if;
 end if;
 target:=coalesce(f->>'choiceTarget','');
 if f->>'choiceKind'='rent' then
   select v.data->>'plate' into label from public.rp_docs rr join public.rp_docs v on v.user_id=rr.user_id and v.coll='vehicles' and v.id=rr.data->>'vehicle' where rr.user_id=new.user_id and rr.coll='rentals' and rr.id=target;
   label:=concat_ws(' · ',nullif(public.rp_notice_clean(label),''),'Ижара пули');
 elsif f->>'choiceKind'='expense' then
   select d.data->>'plate' into label from public.rp_docs d where d.user_id=new.user_id and d.coll='vehicles' and d.id=target;
   label:=concat_ws(' · ',nullif(public.rp_notice_clean(label),''),'Машина харажати',nullif(public.rp_notice_clean(f->>'choiceExpenseType'),''));
 elsif f->>'choiceKind'='payout' then
   select d.data->>'name' into label from public.rp_docs d where d.user_id=new.user_id and d.coll='investors' and d.id=target;
   label:=concat_ws(' · ','Инвестор ҳисобидан чиқим',nullif(public.rp_notice_clean(label),''));
 else label:='Чек'; end if;
 timing:=to_char(now() at time zone 'Asia/Tashkent','DD.MM.YYYY HH24:MI');
 txt:=case ev when 'pending' then '⏳ Муҳаммадали чек юборди — текширилмоқда' when 'approved' then '✅ Муҳаммадали тасдиқлади'
  when 'rejected' then '❌ Чек рад этилди' else '⚠️ Натижани текшириш керак' end||E'\n'||coalesce(label,'Чек');
 if new.amount>0 then txt:=txt||E'\n'||to_char(new.amount,'FM999999999999999990')||' сўм'; end if;
 if ev='approved' and f->>'choiceKind'='payout' then
   txt:=txt||E'\n'||'Олувчи: '||public.rp_notice_clean(op->>'to')||E'\n'||'Сабаб: '||public.rp_notice_clean(op->>'reason');
 end if;
 txt:=txt||E'\n'||timing;
 for x in select a.tg_id from public.rp_allowed a where public.rp_notice_observer(new.user_id,a.tg_id) loop
   insert into public.rp_receipt_notices(user_id,receipt_id,event,recipient,message) values(new.user_id,new.id,ev,x.tg_id,txt)
   on conflict(receipt_id,event,recipient) do nothing;
 end loop;
 return new;
end $$;
revoke all on function public.rp_enqueue_receipt_notice() from public,anon,authenticated;
grant execute on function public.rp_enqueue_receipt_notice() to service_role;
drop trigger if exists rp_receipt_notice_after on public.rp_receipts;
create trigger rp_receipt_notice_after after insert or update of status on public.rp_receipts for each row execute function public.rp_enqueue_receipt_notice();

-- Claim once; an abandoned sending state is uncertain, NEVER auto-redeliver.
create or replace function public.rp_notice_claim()
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.rp_receipt_notices%rowtype;
begin
 if coalesce((select value from public.rp_config where key='bot_notice_draft'),'')<>'draft' then return null; end if;
 update public.rp_receipt_notices set status='uncertain' where status='sending' and claimed_at<now()-interval '3 minutes';
 update public.rp_receipt_notices n set status='cancelled' where status='new' and not coalesce(public.rp_notice_observer(n.user_id,n.recipient),false);
 select * into r from public.rp_receipt_notices where status='new' and next_at<=now()
 order by created_at,case event when 'pending' then 0 else 1 end,id for update skip locked limit 1;
 if not found then return null; end if;
 update public.rp_receipt_notices set status='sending',attempts=attempts+1,claimed_at=now(),claim_token=gen_random_uuid() where id=r.id returning * into r;
 return jsonb_build_object('id',r.id,'user',r.user_id,'recipient',r.recipient,'message',r.message,'claim',r.claim_token);
end $$;
revoke all on function public.rp_notice_claim() from public,anon,authenticated;
grant execute on function public.rp_notice_claim() to service_role;
create or replace function public.rp_notice_finish(p_id uuid,p_claim uuid,p_outcome text,p_msg bigint default null,p_retry integer default null)
returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 if coalesce(p_outcome,'') not in ('sent','failed','uncertain','retry') then return false; end if;
 if p_outcome='sent' and (p_msg is null or p_msg<=0) then return false; end if;
 -- Only explicit API 429 rejection may retry; ambiguous delivery is never retried automatically.
 update public.rp_receipt_notices set
 status=case when p_outcome='retry' and attempts<5 and p_retry between 1 and 86400 then 'new' when p_outcome='retry' then 'failed' else p_outcome end,
 next_at=case when p_outcome='retry' then now()+make_interval(secs=>greatest(1,least(coalesce(p_retry,1),86400))) else next_at end,
 message_id=case when p_outcome='sent' then p_msg else message_id end,
 sent_at=case when p_outcome='sent' then now() else sent_at end
 where id=p_id and status='sending' and claim_token=p_claim;
 get diagnostics n=row_count;
 return n=1;
end $$;
revoke all on function public.rp_notice_finish(uuid,uuid,text,bigint,integer) from public,anon,authenticated;
grant execute on function public.rp_notice_finish(uuid,uuid,text,bigint,integer) to service_role;
commit;
