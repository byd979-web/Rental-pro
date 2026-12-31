-- 43-иш (docs/BOT-PLAN.md 4.1, 4.3, 4.5, 4.6): ҳайдовчининг Telegram аккаунти ва боғланиш тарихи.
-- ЖОНЛИ БАЗАГА ФАҚАТ ЭГАНИНГ АЛОҲИДА «ҲА»СИ БИЛАН, захирадан кейин қўйилади. Фақат қўшади: бор жадвал, ёзув ва ҳисоб ўзгармайди.
-- Қайтариш: 2026-12-31-driver-tg.rollback.sql. Тест: bash tests/tgid-sql.sh
begin;

create table if not exists public.rp_driver_tg (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  tg_id text not null check (tg_id ~ '^[1-9][0-9]{2,15}$'),
  driver text not null check (driver <> ''),
  tg_name text,
  linked_at timestamptz not null default now(),
  linked_by text not null,
  receipt uuid,
  unlinked_at timestamptz,
  unlinked_by text,
  reason text,
  check ((unlinked_at is null) = (unlinked_by is null))
);
-- Битта аккаунт бир вақтда битта ҳайдовчига; битта ҳайдовчида бир нечта аккаунт бўлиши мумкин (оила аъзоси)
create unique index if not exists rp_driver_tg_live on public.rp_driver_tg (user_id, tg_id) where unlinked_at is null;
create index if not exists rp_driver_tg_driver on public.rp_driver_tg (user_id, driver);

alter table public.rp_driver_tg enable row level security;
revoke all on public.rp_driver_tg from public, anon, authenticated, service_role; -- бот ҳам фақат ўқийди, ёзиш фақат пастдаги функция орқали
grant select on public.rp_driver_tg to authenticated;
grant select on public.rp_driver_tg to service_role;
drop policy if exists rp_driver_tg_select on public.rp_driver_tg;
create policy rp_driver_tg_select on public.rp_driver_tg for select to authenticated using (user_id = (select public.rp_ws()));

-- Чекнинг асл жўнатувчиси. Эски чекларда бўш қолади.
alter table public.rp_receipts add column if not exists origin_tg text;
alter table public.rp_receipts add column if not exists origin_type text;
create index if not exists rp_receipts_origin on public.rp_receipts (user_id, origin_tg) where origin_tg is not null;

-- Боғлаш, ўзгартириш ва узиш битта амалда. Эски қатор ёпилади, янгиси қўшилади: тарих ўчмайди ва устидан ёзилмайди.
-- p_driver бўш = боғланишни узиш. p_expect = босган одам кўрган ҳозирги ҳайдовчи (бўш = боғланмаган): орада ўзгарган бўлса ёзилмайди.
create or replace function public.rp_driver_tg_set(p_user uuid, p_tg text, p_driver text, p_expect text, p_actor text, p_name text default null, p_receipt uuid default null, p_reason text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare cur public.rp_driver_tg; appr text[]; drv text := coalesce(p_driver, '');
begin
  if p_user is null or coalesce(p_tg, '') !~ '^[1-9][0-9]{2,15}$' then return jsonb_build_object('ok', false, 'code', 'bad_tg'); end if;
  -- Ким боғлай олади: rp_config «receipt_approvers» даги, ҳозир ҳам рухсати бор ходим. Рўйхат бўш бўлса, фақат эга (ботдаги қоида билан бир хил).
  select array_agg(a.tg_id) into appr from public.rp_allowed a
   where a.tg_id = any (regexp_split_to_array(coalesce((select c.value from public.rp_config c where c.key = 'receipt_approvers'), ''), '[,[:space:]]+'));
  if appr is null then select array_agg(a.tg_id) into appr from public.rp_allowed a where a.role = 'owner'; end if;
  if p_actor is null or not (p_actor = any (coalesce(appr, '{}'))) then return jsonb_build_object('ok', false, 'code', 'forbidden'); end if;
  if exists (select 1 from public.rp_allowed a where a.tg_id = p_tg) then return jsonb_build_object('ok', false, 'code', 'staff'); end if;
  if drv <> '' and not exists (select 1 from public.rp_docs d where d.user_id = p_user and d.coll = 'drivers' and d.id = drv and coalesce(d.data ->> 'void', 'false') <> 'true') then
    return jsonb_build_object('ok', false, 'code', 'no_driver');
  end if;
  perform pg_advisory_xact_lock(hashtextextended('rp_driver_tg:' || p_user::text || ':' || p_tg, 0));
  select * into cur from public.rp_driver_tg t where t.user_id = p_user and t.tg_id = p_tg and t.unlinked_at is null for update;
  if coalesce(cur.driver, '') = drv then return jsonb_build_object('ok', true, 'code', 'same', 'driver', drv); end if;
  if coalesce(cur.driver, '') <> coalesce(p_expect, '') then return jsonb_build_object('ok', false, 'code', 'changed', 'driver', coalesce(cur.driver, '')); end if;
  if cur.id is not null then
    update public.rp_driver_tg set unlinked_at = now(), unlinked_by = p_actor, reason = left(p_reason, 200) where id = cur.id;
  end if;
  if drv <> '' then
    insert into public.rp_driver_tg (user_id, tg_id, driver, tg_name, linked_by, receipt) values (p_user, p_tg, drv, left(p_name, 60), p_actor, p_receipt);
  end if;
  return jsonb_build_object('ok', true, 'code', case when drv = '' then 'unlinked' when cur.id is null then 'linked' else 'moved' end, 'driver', drv, 'was', coalesce(cur.driver, ''));
end $$;
revoke all on function public.rp_driver_tg_set(uuid, text, text, text, text, text, uuid, text) from public, anon, authenticated;
grant execute on function public.rp_driver_tg_set(uuid, text, text, text, text, text, uuid, text) to service_role;

commit;
