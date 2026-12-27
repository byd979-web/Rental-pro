-- 🕓 Ким ўзгартирди (эга 27.12: «Бошла»). 1-босқич: ўзгаришлар журнали.
-- rp_docs даги ҳар қўшиш, ўзгартириш, ўчириш rp_audit га битта қатор бўлиб тушади: ким, қачон, эскиси → янгиси.
-- rp_docs даги маълумотга тегмайди. Ягона истисно: функциялар ёзувга қўйган вақтинча «_by»/«_src» белгиси
-- (ким қилгани) сақланишдан олдин олинади. Журналга ёзишда хато бўлса ҳам асосий сақлаш тўхтамайди.
-- Қайтариш: 2026-12-27-audit.rollback.sql. Бир марта ишга туширилади.

-- захира (rp_docs ўзгармайди, лекин қоида бўйича)
create table if not exists public.rp_backup_20261227_audit as select * from public.rp_docs;
alter table public.rp_backup_20261227_audit enable row level security;

create table if not exists public.rp_audit (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  ws uuid not null,                 -- иш майдони (rp_docs.user_id)
  coll text not null,
  doc text not null,
  act text not null,                -- add / edit / del / back (ўчирилгани қайтарилди)
  by_tg text,
  by_name text,
  src text not null,                -- app / bot / mcp / old
  title text,
  veh text,                         -- қайси машинага тегишли (машина карточкасидаги тугма учун)
  drv text,                         -- қайси ҳайдовчига тегишли
  changes jsonb not null default '{}'::jsonb   -- {майдон: [эскиси, янгиси]}
);
create index if not exists rp_audit_ws_at on public.rp_audit (ws, at desc);
create index if not exists rp_audit_doc on public.rp_audit (ws, coll, doc, at desc);
create index if not exists rp_audit_veh on public.rp_audit (ws, veh, at desc) where veh is not null;
create index if not exists rp_audit_drv on public.rp_audit (ws, drv, at desc) where drv is not null;
alter table public.rp_audit enable row level security;
-- фақат ўқиш: ходимлар ўз иш майдонини кўради. Ёзиш фақат триггер орқали (қўлда ўзгартириб ҳам, ўчириб ҳам бўлмайди)
create policy rp_audit_select on public.rp_audit for select using (ws = (select public.rp_ws()));
revoke insert, update, delete on public.rp_audit from anon, authenticated;

-- узун қийматлар қисқартирилади, рўйхат (расмлар ва ҳ.к.) сони билан ёзилади
create or replace function public.rp_audit_short(v jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select case
    when v is null or v = 'null'::jsonb then null
    when jsonb_typeof(v) = 'array' then to_jsonb('[' || jsonb_array_length(v) || ' та]')
    when jsonb_typeof(v) = 'object' then to_jsonb(left(v::text, 160) || case when length(v::text) > 160 then '…' else '' end)
    when jsonb_typeof(v) = 'string' and length(v #>> '{}') > 160 then to_jsonb(left(v #>> '{}', 160) || '…')
    else v end
$$;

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
revoke all on function public.rp_audit_fn() from public, anon, authenticated;

create trigger rp_audit_trg before insert or update or delete on public.rp_docs
  for each row execute function public.rp_audit_fn();

-- Олдинги кунлардан бор тарих (тўлов тузатишлари, бот ва иловадаги «history» ёзувлари) журналга «old» бўлиб кўчади.
-- Фақат rp_audit га қўшилади, rp_docs га тегмайди.
insert into public.rp_audit (at, ws, coll, doc, act, by_name, src, title, veh, drv, changes)
select
  coalesce(case when h ->> 'at' ~ '^\d{4}-\d{2}-\d{2}T' then (h ->> 'at')::timestamptz end,
           case when h ->> 'changed' ~ '^\d{4}-\d{2}-\d{2}$' then ((h ->> 'changed') || ' 12:00+05')::timestamptz end,
           case when h ->> 'deleted' ~ '^\d{4}-\d{2}-\d{2}$' then ((h ->> 'deleted') || ' 12:00+05')::timestamptz end,
           d.updated_at),
  d.user_id, d.coll, d.id,
  case when coalesce((h ->> 'cancel')::boolean, false) or h ? 'deleted' then 'del' else 'edit' end,
  left(coalesce(nullif(btrim(h ->> 'by'), ''), '—'), 60), 'old',
  left(coalesce(d.data ->> 'plate', d.data ->> 'name', d.data ->> 'tenant', d.data ->> 'type', d.data ->> 'kind'), 80),
  case when d.coll = 'vehicles' then d.id else d.data ->> 'vehicle' end,
  case when d.coll = 'drivers' then d.id else d.data ->> 'driver' end,
  coalesce((select jsonb_object_agg(e.k, jsonb_build_array(public.rp_audit_short(e.v), null))
            from jsonb_each(case when jsonb_typeof(h -> 'before') = 'object' then h -> 'before'
                                 else h - array['by','at','changed','cancel','after','deleted','why'] end) e(k, v)
            where e.k <> all (array['src','botTs','created','by','at','changed'])), '{}'::jsonb)
  || case when h ? 'after' then jsonb_build_object('amount', jsonb_build_array(h -> 'amount', h -> 'after')) else '{}'::jsonb end
from public.rp_docs d, jsonb_array_elements(d.data -> 'history') h
where jsonb_typeof(d.data -> 'history') = 'array' and jsonb_typeof(h) = 'object'
  and d.coll in ('vehicles', 'drivers', 'rentals', 'properties', 'ops')
  and not exists (select 1 from public.rp_audit x where x.src = 'old');
