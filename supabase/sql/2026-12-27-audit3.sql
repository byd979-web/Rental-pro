-- 🕓 Ким ўзгартирди, 2б (27.12): 1) upsert бор ёзувга келганда «қўшди» деб ҳам ёзилмасин (фақат «ўзгартирди»);
-- 2) GPS ҳар дақиқада янгилайдиган майдонлар (gps*, kmLog) журналга кирмасин. Фақат функция алмашади (create or replace).
-- Қайтариш: 2026-12-27-audit3.rollback.sql (2-босқич функциясига қайтади).
create or replace function public.rp_audit_fn() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  o jsonb; n jsonb; ch jsonb := '{}'::jsonb; k text; a text; c text; d text; w uuid;
  who text; src text; tg text; nm text; hd jsonb;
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
    -- upsert: бор ёзувга INSERT аввал келади, кейин UPDATE. Бундай INSERT ёзилмайди, UPDATE ўзи ёзилади.
    if tg_op = 'INSERT' and exists (select 1 from public.rp_docs x where x.user_id = new.user_id and x.coll = new.coll and x.id = new.id) then
      return new;
    end if;

    a := case
      when tg_op = 'INSERT' then 'add'
      when tg_op = 'DELETE' then 'del'
      when coalesce((n ->> 'void')::boolean, false) and not coalesce((o ->> 'void')::boolean, false) then 'del'
      when coalesce((o ->> 'void')::boolean, false) and not coalesce((n ->> 'void')::boolean, false) then 'back'
      else 'edit' end;

    if a in ('edit', 'add') then
      for k in select x from (select jsonb_object_keys(coalesce(o, '{}'::jsonb)) x union select jsonb_object_keys(coalesce(n, '{}'::jsonb))) s loop
        continue when k = any(skip) or k like 'gps%' or k = 'kmLog';  -- GPS ўзи янгилайдиган майдонлар журналга кирмайди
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
    else
      -- функциялар (бот, MCP) юборган сарлавҳалар: x-rp-tg, x-rp-by (base64), x-rp-src
      begin
        hd := nullif(current_setting('request.headers', true), '')::jsonb;
      exception when others then hd := null; end;
      tg := substring(coalesce(hd ->> 'x-rp-tg', '') from '^(\d{3,15})$');
      if who is null and coalesce(hd ->> 'x-rp-by', '') <> '' then
        begin who := nullif(btrim(convert_from(decode(hd ->> 'x-rp-by', 'base64'), 'UTF8')), ''); exception when others then who := null; end;
      end if;
      src := coalesce(src, nullif(substring(coalesce(hd ->> 'x-rp-src', '') from '^([a-z]{2,8})$'), ''), 'bot');
    end if;
    if tg is not null then
      select p.name into nm from public.rp_profiles p where p.tg_id = tg limit 1;
      if nullif(btrim(nm), '') is null then
        select '👤 ' || t.name into nm from public.rp_tenant_chats t where t.chat_id::text = tg and nullif(btrim(t.name), '') is not null limit 1;
      end if;
    end if;
    nm := coalesce(who, nullif(btrim(nm), ''), case when src = 'app' and tg is not null then 'tg ' || tg else '🤖 Бот' end);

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
