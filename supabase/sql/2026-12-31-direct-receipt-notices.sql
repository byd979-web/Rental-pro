-- 47C: short direct driver receipt summary (not raw file) for verified observers.
-- Existing financial decision path unchanged except bot guards in feature flag.
begin;
create or replace function public.rp_direct_receipt_notice()
returns trigger language plpgsql security invoker set search_path='' as $$
declare f jsonb; place text; who text; plate_hint text; rdata jsonb; txt text; ev text; x record;
begin
 -- Ўзи алоҳида шарт: PostgreSQL шартдаги ҳамма функцияга ҳуқуқни олдиндан текширади. Битта шартда турса, иловадан ёзиш «permission denied» билан тўхтайди.
 if current_user not in ('service_role','postgres') then return new; end if;
 if not public.rp_legacy_notice_enabled() or coalesce((select value from public.rp_config where key='bot_direct_receipt_draft'),'')<>'draft' then return new; end if;
 f:=coalesce(new.flags,'{}'::jsonb);
 if f->>'noticeDirect' is distinct from 'true' or f->>'noticeDriverTg' is distinct from new.chat_id::text or new.user_id is distinct from public.rp_owner_uid() or not exists(select 1 from public.rp_tenant_chats t where t.user_id=new.user_id and t.chat_id=new.chat_id) then return new;end if;
 -- Only new direct submissions; approvals are emitted by existing verified-ledger 47B trigger.
 ev:=new.status;if ev not in ('pending','rejected','error') then return new;end if;
 if f->>'noticeUniqueTarget'='true' then
   if new.contract_id like 'r:%' then
      select r.data,v.data->>'plate',d.data->>'name' into rdata,place,who from public.rp_docs r left join public.rp_docs v on v.user_id=r.user_id and v.coll='vehicles' and v.id=r.data->>'vehicle' and coalesce(v.data->>'void','false')<>'true' left join public.rp_docs d on d.user_id=r.user_id and d.coll='drivers' and d.id=r.data->>'driver' and coalesce(d.data->>'void','false')<>'true' where r.user_id=new.user_id and r.coll='rentals' and r.id=substring(new.contract_id from 3) and coalesce(r.data->>'void','false')<>'true';
      if place is not null then plate_hint:=substring(case when length(regexp_replace(place,'[[:space:]]','','g'))>3 then regexp_replace(regexp_replace(place,'[[:space:]]','','g'),'^[0-9]{2}','') else place end from '[0-9]{3}');if plate_hint is not null and position(plate_hint in public.rp_notice_clean(place))=0 then place:=plate_hint;end if;end if;
   elsif new.contract_id like 'c:%' then select v.data->>'name',r.data->>'tenant' into place,who from public.rp_docs r join public.rp_docs v on v.user_id=r.user_id and v.coll='properties' and v.id=r.data->>'property' where r.user_id=new.user_id and r.coll='contracts' and r.id=substring(new.contract_id from 3);end if;
 end if;
 txt:=case when ev='rejected' and f->>'auto'='dup' then '⚠️ Такрорий чек — янги тўлов ёзилмади' when ev='rejected' then '⚠️ Чек қабул қилинмади — текшириш керак' when ev='error' then '⚠️ Чекни ўқишда хато' else '🧾 Янги ижара чеки — Муҳаммадали тасдиғини кутяпти' end;
 txt:=txt||E'\n'||case when new.contract_id like 'c:%' then 'Уй: ' else 'Машина: ' end||coalesce(nullif(public.rp_notice_clean(place),''),'Аниқланмоқда')||E'\n'||case when new.contract_id like 'c:%' then 'Ижарачи: ' else 'Ҳайдовчи: ' end||coalesce(nullif(public.rp_notice_clean(who),''),'Аниқланмоқда');
 if f->>'noticeAmountKnown'='true' and new.amount>0 then txt:=txt||E'\n'||'Чекдаги сумма: '||to_char(new.amount,'FM999999999999999990')||' сўм';else txt:=txt||E'\n'||'Сумма: текширилмоқда';end if;
 txt:=txt||E'\n'||to_char(now() at time zone 'Asia/Tashkent','DD.MM.YYYY HH24:MI');
 for x in select a.tg_id from public.rp_allowed a where public.rp_notice_observer(new.user_id,a.tg_id) loop
   insert into public.rp_receipt_notices(user_id,receipt_id,event,recipient,message) values(new.user_id,new.id,ev,x.tg_id,txt) on conflict(receipt_id,event,recipient) do nothing;
 end loop;
 return new;
end $$;
revoke all on function public.rp_direct_receipt_notice() from public,anon,authenticated;
grant execute on function public.rp_direct_receipt_notice() to service_role;
drop trigger if exists rp_direct_receipt_notice_after on public.rp_receipts;
create trigger rp_direct_receipt_notice_after after insert on public.rp_receipts for each row execute function public.rp_direct_receipt_notice();
commit;
