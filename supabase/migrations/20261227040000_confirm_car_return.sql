-- Install before rp-hook2. Only the service role may process a verified Telegram callback.
create or replace function public.rp_confirm_car_return(
  p_uid uuid, p_owner text, p_chat text, p_token text, p_accept boolean
) returns text language plpgsql security invoker set search_path = '' as $$
declare
  k text := 'carret:' || p_chat;
  req jsonb;
  r jsonb;
  v jsonb;
  td text := to_char(clock_timestamp() at time zone 'Asia/Tashkent','YYYY-MM-DD');
  free boolean;
begin
  if p_accept is null or not exists (
    select 1 from public.rp_allowed where tg_id::text=p_owner and role='owner'
  ) then return 'denied'; end if;
  select value::jsonb into req from public.rp_config where key=k for update;
  if req is null or req->>'token' is distinct from p_token or p_token is null
     or req->>'uid' is distinct from p_uid::text or req->>'owner' is distinct from p_owner
  then return 'stale'; end if;
  if not p_accept then
    delete from public.rp_config where key=k;
    return 'cancelled';
  end if;
  if req->>'date' is distinct from td or not exists (
    select 1 from public.rp_tenant_chats where user_id=p_uid and chat_id::text=p_chat
      and phone9::text=req->>'phone'
  ) then return 'stale'; end if;
  select data into v from public.rp_docs where user_id=p_uid and coll='vehicles'
    and id=req->>'vehicle' for update;
  select data into r from public.rp_docs where user_id=p_uid and coll='rentals'
    and id=req->>'rental' for update;
  if v is null or r is null or coalesce(v->>'void','') in ('true','1')
     or coalesce(r->>'void','') in ('true','1') or coalesce(r->>'end','') <> ''
     or coalesce(r->>'from','')='' or r->>'from'>td
     or r->>'from' is distinct from req->>'from'
     or r->>'vehicle' is distinct from req->>'vehicle'
     or v->>'plate' is distinct from req->>'plate'
     or r->>'driver' is distinct from req->>'driver'
     or r->>'tenant' is distinct from req->>'tenant'
     or coalesce(nullif(r->>'daily','')::numeric,0)<=0
     or not (
       right(regexp_replace(coalesce(r->>'phone',''),'[^0-9]','','g'),9)=req->>'phone'
       or exists (select 1 from public.rp_docs d where d.user_id=p_uid and d.coll='drivers'
         and d.id=r->>'driver' and coalesce(d.data->>'void','') not in ('true','1')
         and right(regexp_replace(d.data->>'phone','[^0-9]','','g'),9)=req->>'phone')
     )
  then return 'stale'; end if;
  -- A replacement assignment or a manual maintenance status takes precedence.
  free := coalesce(v->>'status','') in ('','Ижарада','Бўш') and not exists (
    select 1 from public.rp_docs d where d.user_id=p_uid and d.coll='rentals'
      and d.id<>req->>'rental' and d.data->>'vehicle'=req->>'vehicle'
      and coalesce(d.data->>'void','') not in ('true','1')
      and coalesce(d.data->>'from','')<>'' and d.data->>'from'<=td
      and (coalesce(d.data->>'end','')='' or d.data->>'end'>td)
      and (coalesce(d.data->>'daily','') not in ('','0') or d.data->>'to'>=td)
      and btrim(coalesce(d.data->>'driver','') || coalesce(d.data->>'tenant',''))<>''
  );
  update public.rp_docs set data=r || jsonb_build_object('end',td,'returnApprovedBy',p_owner,
    'returnApprovedAt',clock_timestamp()), updated_at=clock_timestamp()
    where user_id=p_uid and coll='rentals' and id=req->>'rental';
  if free then
    update public.rp_docs set data=v || jsonb_build_object('status','Бўш'), updated_at=clock_timestamp()
      where user_id=p_uid and coll='vehicles' and id=req->>'vehicle';
  end if;
  delete from public.rp_config where key=k;
  return case when free then 'free' else 'closed' end;
end;
$$;
revoke all on function public.rp_confirm_car_return(uuid,text,text,text,boolean) from public, anon, authenticated;
grant execute on function public.rp_confirm_car_return(uuid,text,text,text,boolean) to service_role;
