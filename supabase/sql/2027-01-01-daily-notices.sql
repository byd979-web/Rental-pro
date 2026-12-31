-- 49B draft only. Reuse private observer outbox, separate daily event and OFF flag.
-- No accounting writes, no schedule or production send.
begin;
alter table public.rp_receipt_notices drop constraint if exists rp_receipt_notices_event_check;
alter table public.rp_receipt_notices add constraint rp_receipt_notices_event_check check(event in ('pending','approved','rejected','error','daily'));
create or replace function public.rp_daily_observer(p_uid uuid,p_tg text)
returns boolean language sql stable security invoker set search_path='' as $$
 select coalesce((select value from public.rp_config where key='bot_daily_report_draft'),'')='draft'
 and coalesce((select value from public.rp_config where key='bot_notice_draft'),'')='draft'
 and (select count(distinct s) from regexp_split_to_table(coalesce((select value from public.rp_config where key='receipt_observers'),''),'[,[:space:]]+') s where s<>'')=2
 and public.rp_notice_observer(p_uid,p_tg)
$$;
revoke all on function public.rp_daily_observer(uuid,text) from public,anon,authenticated;
grant execute on function public.rp_daily_observer(uuid,text) to service_role;
create or replace function public.rp_daily_report_enqueue(p_uid uuid,p_day date,p_text text)
returns integer language plpgsql security invoker set search_path='' as $$
declare report_id uuid; x record; n integer; added integer:=0; prefix text;
begin
 if current_user not in ('service_role','postgres') or p_uid is distinct from public.rp_owner_uid()
 or p_day is distinct from (now() at time zone 'Asia/Tashkent')::date-1
 or p_text is null or length(p_text)>1024 then return 0; end if;
 prefix:='📊 Кунлик ҳисобот · '||to_char(p_day,'YYYY-MM-DD')||chr(10);
 if left(p_text,length(prefix)) is distinct from prefix then return 0; end if;
 report_id:=md5('rp-daily-report:'||p_uid::text||':'||p_day::text)::uuid;
 for x in select a.tg_id from public.rp_allowed a where public.rp_daily_observer(p_uid,a.tg_id) loop
   insert into public.rp_receipt_notices(user_id,receipt_id,event,recipient,message) values(p_uid,report_id,'daily',x.tg_id,p_text)
   on conflict(receipt_id,event,recipient) do nothing;
   get diagnostics n=row_count; added:=added+n;
 end loop;
 return added;
end $$;
revoke all on function public.rp_daily_report_enqueue(uuid,date,text) from public,anon,authenticated;
grant execute on function public.rp_daily_report_enqueue(uuid,date,text) to service_role;
-- Existing receipt claims unchanged apart from distinct daily eligibility.
create or replace function public.rp_notice_claim()
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.rp_receipt_notices%rowtype;
begin
 if coalesce((select value from public.rp_config where key='bot_notice_draft'),'')<>'draft' then return null; end if;
 update public.rp_receipt_notices set status='uncertain' where status='sending' and claimed_at<now()-interval '3 minutes';
 update public.rp_receipt_notices n set status='cancelled' where status='new' and not coalesce(case when n.event='daily' then public.rp_daily_observer(n.user_id,n.recipient) else public.rp_notice_observer(n.user_id,n.recipient) end,false);
 select * into r from public.rp_receipt_notices where status='new' and next_at<=now()
 order by created_at,case event when 'pending' then 0 else 1 end,id for update skip locked limit 1;
 if not found then return null; end if;
 update public.rp_receipt_notices set status='sending',attempts=attempts+1,claimed_at=now(),claim_token=gen_random_uuid() where id=r.id returning * into r;
 return jsonb_build_object('id',r.id,'user',r.user_id,'recipient',r.recipient,'message',r.message,'claim',r.claim_token,'event',r.event);
end $$;
revoke all on function public.rp_notice_claim() from public,anon,authenticated;
grant execute on function public.rp_notice_claim() to service_role;
commit;
