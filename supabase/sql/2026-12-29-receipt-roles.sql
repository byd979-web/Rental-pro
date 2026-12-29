-- Manual, transactional A6. Requires the investor payout functions and two verified
-- existing shared staff IDs supplied by a privileged operator in this session.
begin;
lock table public.rp_allowed in share row exclusive mode;
alter table public.rp_allowed add column if not exists person text;
alter table public.rp_receipts add column if not exists decided_by text;
do $$
declare a text:=current_setting('rp.verified_primary',true);
        b text:=current_setting('rp.verified_secondary',true);
begin
 if a is null or b is null or a=b or a !~ '^[0-9]+$' or b !~ '^[0-9]+$'
    or (select count(*) from public.rp_allowed where tg_id in (a,b) and role='user' and shared is true and (person is null or person='muhammadali'))<>2
    or exists(select 1 from public.rp_allowed where person='muhammadali' and tg_id not in(a,b))
    or exists(select 1 from public.rp_config where key='receipt_roles_v1')
    or public.rp_owner_uid() is null
    or to_regprocedure('public.rp_payout_decide(uuid,text,text,boolean)') is null
 then raise exception 'A6: verify two distinct shared staff accounts before activation'; end if;
 update public.rp_allowed set person='muhammadali' where tg_id in(a,b);
 insert into public.rp_config(key,value) values('receipt_roles_v1','1');
end $$;

create or replace function public.rp_can_approve(p_actor text) returns boolean
language sql stable security definer set search_path='' as $$
 select count(*)=2 and count(distinct tg_id)=2 and bool_and(shared is true and role is not distinct from 'user')
        and coalesce(bool_or(tg_id=p_actor),false)
 from public.rp_allowed where person='muhammadali'
$$;
revoke all on function public.rp_can_approve(text) from public, anon, authenticated;

-- The bot supplies the verified webhook actor. A web decision uses the signed-in
-- account, never a header supplied by the browser. Old records are not backfilled.
create or replace function public.rp_record_decision() returns trigger
language plpgsql security definer set search_path='' as $$
declare actor text;
begin
 if tg_op='INSERT' then
   if new.status='approved' or new.decided_by is not null then raise exception 'A6: pending receipt required'; end if;
   return new;
 end if;
 if new.status is not distinct from old.status then
   if new.decided_by is distinct from old.decided_by or new.decided_at is distinct from old.decided_at
     then raise exception 'A6: immutable decision'; end if;
   return new;
 end if;
 if new.status not in ('approved','rejected') and old.status not in ('approved','rejected') then
   new.decided_by:=null; return new;
 end if;
 actor:=case when current_setting('role',true)='service_role'
   then nullif(current_setting('request.headers',true),'')::jsonb->>'x-rp-tg'
   else public.rp_my_tg() end;
 if new.user_id is distinct from public.rp_owner_uid() or new.user_id is distinct from old.user_id
   or not public.rp_can_approve(actor) then raise exception 'A6: forbidden'; end if;
 if old.status in ('approved','rejected') then
   if old.status='approved' and new.status='pending' and (old.decided_by=actor or old.contract_id like 'apt:%')
      and current_setting('role',true)='service_role' then
     new.decided_by:=null;new.decided_at:=null;return new;
   end if;
   raise exception 'A6: already decided';
 end if;
 if old.status not in ('pending','error') then raise exception 'A6: invalid state'; end if;
 new.decided_by:=actor;
 new.decided_at:=clock_timestamp();
 return new;
end $$;
revoke all on function public.rp_record_decision() from public, anon, authenticated;
create trigger rp_record_decision before insert or update on public.rp_receipts
for each row execute function public.rp_record_decision();
create or replace function public.rp_payout_auto(p_on boolean default null) returns jsonb language plpgsql security definer set search_path to '' as $$
declare me text := public.rp_my_tg(); own boolean;
begin
  select a.role = 'owner' into own from public.rp_allowed a where a.tg_id = me;
  if own is null then raise exception 'not_allowed'; end if;
  if p_on is not null then
    if not own then raise exception 'owner_only'; end if;
    insert into public.rp_config (key, value) values ('payout_auto', case when p_on then '1' else '0' end) on conflict (key) do update set value = excluded.value;
    insert into public.rp_audit (user_id, actor, action, after) values (public.rp_owner_uid(), me, 'payout_auto', jsonb_build_object('on', p_on));
  end if;
  return jsonb_build_object('on', coalesce((select value = '1' from public.rp_config where key = 'payout_auto'), false), 'owner', own, 'receipt_approver', public.rp_can_approve(me));
end $$;
commit;
