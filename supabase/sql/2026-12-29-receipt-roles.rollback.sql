begin;
drop trigger rp_record_decision on public.rp_receipts;
drop function public.rp_record_decision();
delete from public.rp_config where key='receipt_roles_v1';
create or replace function public.rp_can_approve(p_actor text) returns boolean language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.rp_allowed a where a.tg_id = p_actor and (a.role = 'owner' or (a.shared and a.can_approve)))
$$;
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
  return jsonb_build_object('on', coalesce((select value = '1' from public.rp_config where key = 'payout_auto'), false), 'owner', own);
end $$;
commit;
