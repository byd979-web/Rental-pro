-- 47B-2: legacy payout reject RPC writes actor only to an append-only audit row.
-- Observe the actual result; no change to payment, ledger, permissions or group/archive.
begin;
create or replace function public.rp_payout_audit_notice_trigger()
returns trigger language plpgsql security invoker set search_path='' as $$
declare r public.rp_receipts%rowtype; inv text; label text;
begin
 -- 27.12 introduced a different audit row layout (act/ws/doc/by_tg).
 -- Never resolve legacy record fields on that layout or interfere with normal audit writes.
 if to_jsonb(new)->>'action' is distinct from 'receipt.reject'
    or not (to_jsonb(new) ?& array['receipt','user_id','actor','before','after','at'])
 then return new; end if;
 -- Ўзи алоҳида шарт: PostgreSQL шартдаги ҳамма функцияга ҳуқуқни олдиндан текширади. Битта шартда турса, иловадан ёзиш «permission denied» билан тўхтайди.
 if current_user not in ('service_role','postgres') then return new; end if;
 if coalesce((select value from public.rp_config where key='bot_notice_payout_audit_draft'),'')<>'draft'
   or not public.rp_legacy_notice_enabled() or new.action<>'receipt.reject'
   or new.receipt is null or new.user_id is distinct from public.rp_owner_uid()
   or not public.rp_legacy_notice_actor(new.actor)
   or coalesce(new.before->>'status','') not in ('pending','error') or new.after->>'status' is distinct from 'rejected'
 then return new; end if;
 select * into r from public.rp_receipts where id=new.receipt and user_id=new.user_id;
 if not found or r.status<>'rejected' or coalesce(r.contract_id,'') not like 'payout:%'
   or coalesce(r.flags->>'choiceDraft','false')='true'
   or r.decided_at is null or abs(extract(epoch from (new.at-r.decided_at)))>60
   or (nullif(r.decided_by,'') is not null and r.decided_by<>new.actor)
 then return new; end if;
 -- A legacy partial write can exist even though the reject RPC returned 'rejected'.
 -- Never signal a financially settled rejection while a linked payout or operation remains.
 if exists(select 1 from public.rp_docs d where d.user_id=r.user_id and d.coll in ('ops','payouts')
   and (d.data->>'receipt'=r.id::text or (d.coll='payouts' and d.id='po_'||r.id::text))
   and coalesce(d.data->>'void','false')<>'true') then
   perform public.rp_legacy_notice_emit(r,'error',new.actor,'Инвестор чиқими ҳисобда қолган — текшириш керак');
   return new;
 end if;
 select d.data->>'name' into inv from public.rp_docs d where d.user_id=r.user_id and d.coll='investors'
   and d.id=split_part(r.contract_id,':',2);
 label:=concat_ws(' · ','Инвестор ҳисобидан чиқим',nullif(public.rp_notice_clean(inv),''));
 perform public.rp_legacy_notice_emit(r,'rejected',new.actor,label);
 return new;
end $$;
revoke all on function public.rp_payout_audit_notice_trigger() from public,anon,authenticated;
grant execute on function public.rp_payout_audit_notice_trigger() to service_role;
drop trigger if exists rp_payout_audit_notice_after on public.rp_audit;
create trigger rp_payout_audit_notice_after after insert on public.rp_audit for each row execute function public.rp_payout_audit_notice_trigger();
commit;
