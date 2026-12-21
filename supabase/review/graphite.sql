-- For an isolated staging database first. Requires the existing rp_docs and rp_receipts.
-- No grants to app users. Current RLS policies remain in force.
begin;
do $$
begin
 if not exists(select 1 from pg_class where oid='public.rp_docs'::regclass and relrowsecurity) then
   raise exception 'Review rp_docs RLS before continuing';
 end if;
 if exists(select 1 from storage.buckets where id in ('rp-files','rp-backups') and public) then
   raise exception 'Review storage policies before continuing';
 end if;
end $$;
create schema if not exists rp_private;
revoke all on schema rp_private from public, anon, authenticated;
create table if not exists rp_private.financial_audit(
 audit_id bigint generated always as identity primary key,
 recorded_at timestamptz not null default clock_timestamp(),
 actor uuid, actor_role text not null, owner_id text not null, collection text not null, record_id text not null,
 action text not null, previous_value jsonb, next_value jsonb
);
alter table rp_private.financial_audit enable row level security;
revoke all on rp_private.financial_audit from public,anon,authenticated,service_role;
create or replace function rp_private.record_finance() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if old.coll in ('ops','payouts','rentals','contracts','investors','fines') or new.coll in ('ops','payouts','rentals','contracts','investors','fines') then
  insert into rp_private.financial_audit(actor,actor_role,owner_id,collection,record_id,action,previous_value,next_value)
  values(auth.uid(),coalesce(auth.role(),session_user::text),coalesce(old.user_id,new.user_id)::text,
    coalesce(old.coll,new.coll),coalesce(old.id,new.id),tg_op,to_jsonb(old.data),to_jsonb(new.data));
 end if;
 return null;
end $$;
revoke all on function rp_private.record_finance() from public,anon,authenticated;
drop trigger if exists rp_finance_history_v273 on public.rp_docs;
create trigger rp_finance_history_v273 after insert or update or delete on public.rp_docs
 for each row execute function rp_private.record_finance();

-- A failure to write the ledger also rolls back approval. Idempotence uses the full receipt ID.
create or replace function public.rp_post_receipt_v273(p_owner text,p_id text,p_entry jsonb,p_investor jsonb default null)
 returns boolean language plpgsql security invoker set search_path='' as $$
declare
 rec public.rp_receipts%rowtype;
 target text;
begin
 select * into rec from public.rp_receipts where id::text=p_id and user_id::text=p_owner for update;
 if not found or rec.status is distinct from 'pending' then return false; end if;
 if rec.amount is null or rec.amount<=0 or trunc(rec.amount::numeric)<>rec.amount::numeric
   or (p_entry->>'amount')::numeric is distinct from rec.amount::numeric or (p_entry->>'receipt') is distinct from p_id then
   raise exception 'Receipt does not match ledger entry';
 end if;
 if rec.contract_id like 'payout:%' then
  target:='payouts';
  if p_investor is not null then
   if (p_entry->>'investor') is distinct from ('inv_'||p_id) then raise exception 'Investor mismatch'; end if;
   insert into public.rp_docs(user_id,coll,id,data) values(rec.user_id,'investors','inv_'||p_id,p_investor);
  elsif (p_entry->>'investor') is distinct from substring(rec.contract_id from 8) then
   raise exception 'Payout mismatch';
  end if;
 else
  target:='ops';
  if (p_entry->>'kind') is distinct from 'in' or p_investor is not null or
     rec.contract_id is distinct from (case when p_entry ? 'rental' then 'r:'||(p_entry->>'rental') else (p_entry->>'contract') end)
  then raise exception 'Rental mismatch'; end if;
 end if;
 insert into public.rp_docs(user_id,coll,id,data)
 values(rec.user_id,target,(case when target='ops' then 'rc_' else 'po_' end)||p_id,p_entry);
 update public.rp_receipts set status='approved',decided_at=now() where id=rec.id and user_id=rec.user_id;
 return true;
end $$;
revoke all on function public.rp_post_receipt_v273(text,text,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.rp_post_receipt_v273(text,text,jsonb,jsonb) to service_role;
commit;
