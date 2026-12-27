-- 2-босқични қайтариш: 1-босқичдаги функцияга қайтади
create or replace function public.rp_audit_fn() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  o jsonb; n jsonb; ch jsonb := '{}'::jsonb; k text; a text; c text; d text; w uuid;
  who text; src text; tg text; nm text;
  skip text[] := array['lastBy','lastAt','_by','_src','history','updatedAt','updated_at','ts'];
begin
  if tg_op = 'DELETE' then
    o := old.data; c := old.coll; d := old.id; w := old.user_id;
  else
    n := new.data; c := new.coll; d := new.id; w := new.user_id;
    if tg_op = 'UPDATE' then o := old.data; end if;
    -- функция қўйган «ким» белгисини олиб, асл ёзувдан тозалаймиз
    if jsonb_typeof(n) = 'object' and (n ? '_by' or n ? '_src') then
      who := nullif(btrim(n ->> '_by'), ''); src := nullif(btrim(n ->> '_src'), '');
      new.data := n - '_by' - '_src'; n := new.data;
    end if;
  end if;

  begin
    if c in ('errlog', 'audit') then return coalesce(new, old); end if;
    if c = 'settings' and d not like 'cash-%' then return coalesce(new, old); end if;

    a := case
      when tg_op = 'INSERT' then 'add'
      when tg_op = 'DELETE' then 'del'
      when coalesce((n ->> 'void')::boolean, false) and not coalesce((o ->> 'void')::boolean, false) then 'del'
      when coalesce((o ->> 'void')::boolean, false) and not coalesce((n ->> 'void')::boolean, false) then 'back'
      else 'edit' end;

    if a in ('edit', 'add') then
      for k in select x from (select jsonb_object_keys(coalesce(o, '{}'::jsonb)) x union select jsonb_object_keys(coalesce(n, '{}'::jsonb))) s loop
        continue when k = any(skip);
        if (o -> k) is distinct from (n -> k) then
          ch := ch || jsonb_build_object(k, jsonb_build_array(public.rp_audit_short(o -> k), public.rp_audit_short(n -> k)));
        end if;
      end loop;
      if ch = '{}'::jsonb then return coalesce(new, old); end if;
    end if;

    -- ким: илова (ҳар ходимнинг ўз Telegram ҳисоби) ёки функция қўйган белги ёки бот
    tg := substring(coalesce(auth.jwt() ->> 'email', '') from '^tg(\d+)@');
    if tg is not null then
      src := coalesce(src, 'app');
      select p.name into nm from public.rp_profiles p where p.tg_id = tg limit 1;
    else
      src := coalesce(src, 'bot');
    end if;
    nm := coalesce(who, nullif(btrim(nm), ''), case when tg is null then '🤖 Бот' else 'tg ' || tg end);

    insert into public.rp_audit (ws, coll, doc, act, by_tg, by_name, src, title, veh, drv, changes)
    values (w, c, d, a, tg, left(nm, 60), src,
      left(coalesce(n ->> 'plate', n ->> 'name', n ->> 'tenant', n ->> 'type', n ->> 'kind', o ->> 'plate', o ->> 'name', o ->> 'tenant', o ->> 'type', o ->> 'kind'), 80),
      case when c = 'vehicles' then d else coalesce(n ->> 'vehicle', o ->> 'vehicle') end,
      case when c = 'drivers' then d else coalesce(n ->> 'driver', o ->> 'driver') end,
      ch);
  exception when others then
    raise warning 'rp_audit: %', sqlerrm;  -- журнал хатоси асосий сақлашни тўхтатмайди
  end;
  return coalesce(new, old);
end $$;
