-- Инвестор чеки: тасдиқ, payouts ёзуви, чек боғланиши ва аудит битта транзакцияда.
-- Мавжуд маълумотни ўзгартирмайди ва ўчирмайди: битта янги жадвал, битта триггер ва функциялар қўшади.
-- ҚЎЙИШДАН ОЛДИН: захира нусха ва эганинг рухсати. Қайтариш: 2026-12-23-investor-payout.rollback.sql
begin;

create table if not exists public.rp_audit (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  user_id uuid not null,
  actor text not null default '',
  action text not null,
  coll text not null default '',
  doc_id text not null default '',
  receipt uuid,
  before jsonb,
  after jsonb
);
create index if not exists rp_audit_user_at on public.rp_audit (user_id, at desc);
alter table public.rp_audit enable row level security;
drop policy if exists rp_audit_select on public.rp_audit;
create policy rp_audit_select on public.rp_audit for select to authenticated using (user_id = (select public.rp_ws()));
revoke all on public.rp_audit from anon, authenticated;
grant select on public.rp_audit to authenticated;
grant select, insert on public.rp_audit to service_role;

-- Аудит ёзуви ўзгармайди ва ўчмайди.
create or replace function public.rp_audit_lock() returns trigger language plpgsql set search_path to '' as $$
begin raise exception 'audit_is_append_only'; end $$;
drop trigger if exists rp_audit_lock on public.rp_audit;
create trigger rp_audit_lock before update or delete on public.rp_audit for each row execute function public.rp_audit_lock();

-- Инвестор ва унга берилган пулнинг ҳар бир ўзгариши (иловадан қўлда бўлса ҳам) аудитга тушади.
create or replace function public.rp_audit_docs() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if tg_op = 'UPDATE' and new.data = old.data then return new; end if;
  insert into public.rp_audit (user_id, actor, action, coll, doc_id, before, after)
  values (new.user_id,
    coalesce(nullif(current_setting('rp.actor', true), ''), public.rp_my_tg(), 'service'),
    case when tg_op = 'INSERT' then 'insert' when coalesce(new.data->>'void','') = 'true' and coalesce(old.data->>'void','') <> 'true' then 'void' else 'update' end,
    new.coll, new.id, case when tg_op = 'UPDATE' then old.data end, new.data);
  return new;
end $$;
drop trigger if exists rp_audit_docs on public.rp_docs;
create trigger rp_audit_docs after insert or update on public.rp_docs for each row
  when (new.coll in ('payouts', 'investors')) execute function public.rp_audit_docs();

create or replace function public.rp_txn_key(t text) returns text language sql immutable set search_path to '' as $$
  -- OCR l/i ва 1, o ва 0 ни адаштиради: ботдаги txnRel билан бир хил
  select translate(regexp_replace(lower(coalesce(t, '')), '[^a-z0-9]', '', 'g'), 'lio', '110')
$$;

create or replace function public.rp_can_approve(p_actor text) returns boolean language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.rp_allowed a where a.tg_id = p_actor and (a.role = 'owner' or (a.shared and a.can_approve)))
$$;

-- Чекни инвестор ҳисобига ёзиш. Ё ҳаммаси ёзилади, ё ҳеч нарса.
-- Жавоб: {ok, code, payout}. code: written | already | maybe | duplicate | rejected | no_receipt | not_payout | forbidden | no_investor | bad_amount | currency | not_paid | not_verified
create or replace function public.rp_payout_commit(p_receipt uuid, p_actor text, p_investor text, p_force boolean default false, p_auto boolean default false)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare r public.rp_receipts; inv jsonb; pid text; d date; td date := (now() at time zone 'Asia/Tashkent')::date; k text; hit text; doc jsonb;
begin
  select user_id into r.user_id from public.rp_receipts where id = p_receipt;
  if not found then return jsonb_build_object('ok', false, 'code', 'no_receipt'); end if;
  -- Бир ҳисобда инвестор ёзувлари навбат билан: икки телефон ва икки хил чек бир вақтда ўтиб кетмайди.
  perform pg_advisory_xact_lock(hashtextextended('rp_payout:' || r.user_id::text, 0));
  select * into r from public.rp_receipts where id = p_receipt for update;
  pid := 'po_' || p_receipt::text;
  if not public.rp_can_approve(p_actor) or r.user_id is distinct from public.rp_owner_uid() then return jsonb_build_object('ok', false, 'code', 'forbidden'); end if;
  if coalesce(r.contract_id, '') not like 'payout:%' then return jsonb_build_object('ok', false, 'code', 'not_payout'); end if;
  if r.status = 'approved' then return jsonb_build_object('ok', true, 'code', 'already', 'payout', coalesce(r.flags->>'payout', pid)); end if;
  if r.status not in ('pending', 'error') then return jsonb_build_object('ok', false, 'code', 'rejected'); end if;
  if r.amount is null or r.amount <= 0 or r.amount <> trunc(r.amount) or r.amount > 9007199254740991 then return jsonb_build_object('ok', false, 'code', 'bad_amount'); end if;
  if coalesce(r.flags->>'currency', 'UZS') <> 'UZS' then return jsonb_build_object('ok', false, 'code', 'currency'); end if;
  if coalesce(r.flags->>'state', '') = 'bad' then return jsonb_build_object('ok', false, 'code', 'not_paid'); end if;
  select data into inv from public.rp_docs where user_id = r.user_id and coll = 'investors' and id = p_investor and coalesce(data->>'void', '') <> 'true' for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'no_investor'); end if;
  if p_auto and not (coalesce((select value from public.rp_config where key = 'payout_auto'), '') = '1' and coalesce(r.flags->'verified'->>'source', '') <> '') then
    return jsonb_build_object('ok', false, 'code', 'not_verified');
  end if;

  -- Аниқ такрор: шу транзакция рақами бошқа тасдиқланган чекда ёки payouts да бор.
  k := public.rp_txn_key(r.txn);
  if length(k) >= 6 then
    select o.id::text into hit from public.rp_receipts o
      where o.user_id = r.user_id and o.id <> r.id and o.status = 'approved' and public.rp_txn_key(o.txn) = k
        and not exists (select 1 from public.rp_docs p where p.user_id = r.user_id and p.coll = 'payouts' and p.data->>'receipt' = o.id::text and p.data->>'void' = 'true') limit 1;
    if hit is null then
      select p.id into hit from public.rp_docs p where p.user_id = r.user_id and p.coll = 'payouts' and coalesce(p.data->>'void', '') <> 'true' and public.rp_txn_key(p.data->>'txn') = k limit 1;
    end if;
    if hit is not null then return jsonb_build_object('ok', false, 'code', 'duplicate', 'hit', hit); end if;
  end if;
  d := case when r.paid_date::text ~ '^\d{4}-\d\d-\d\d$' and r.paid_date::text::date <= td then r.paid_date::text::date else td end;
  -- Фақат сумма ва сана бир хил бўлса, бу такрор деган хулоса эмас: одам тасдиқлайди (p_force).
  if not p_force then
    select p.id into hit from public.rp_docs p where p.user_id = r.user_id and p.coll = 'payouts' and coalesce(p.data->>'void', '') <> 'true'
      and p.data->>'investor' = p_investor and p.data->>'date' = d::text and (p.data->>'amount')::numeric = r.amount
      and not (length(k) >= 6 and length(public.rp_txn_key(p.data->>'txn')) >= 6)
      and not (coalesce(p.data->>'time', '') <> '' and coalesce(r.paid_time::text, '') <> '' and left(p.data->>'time', 5) <> left(r.paid_time::text, 5)) limit 1;
    if hit is not null then return jsonb_build_object('ok', false, 'code', 'maybe', 'hit', hit); end if;
  end if;

  perform set_config('rp.actor', p_actor, true);
  doc := jsonb_strip_nulls(jsonb_build_object('investor', p_investor, 'amount', r.amount, 'date', d::text, 'time', left(r.paid_time::text, 5), 'method', 'Банк картаси',
    'note', left(concat_ws(' · ', nullif(r.flags->>'note', ''), coalesce(nullif(r.provider, '') || ' орқали (бот)', 'Чек (бот)'), '№' || nullif(r.txn, '')), 200),
    'provider', nullif(r.provider, ''), 'txn', nullif(r.txn, ''), 'what', nullif(r.flags->>'what', ''), 'for', nullif(r.flags->>'for', ''), 'reason', nullif(r.flags->>'note', ''), 'created', td::text, 'ts', floor(extract(epoch from now()) * 1000), 'receipt', p_receipt, 'by', p_actor, 'auto', case when p_auto then true end));
  insert into public.rp_docs (user_id, coll, id, data) values (r.user_id, 'payouts', pid, doc);
  update public.rp_receipts set status = 'approved', decided_at = now(), contract_id = 'payout:' || p_investor,
    flags = (coalesce(flags, '{}'::jsonb) - 'error') || jsonb_build_object('payout', pid, 'by', p_actor) where id = p_receipt;
  insert into public.rp_audit (user_id, actor, action, coll, doc_id, receipt, before, after)
    values (r.user_id, p_actor, case when p_auto then 'receipt.auto' else 'receipt.approve' end, 'payouts', pid, p_receipt, jsonb_build_object('status', r.status), jsonb_build_object('status', 'approved', 'amount', r.amount, 'investor', p_investor, 'forced', p_force));
  return jsonb_build_object('ok', true, 'code', 'written', 'payout', pid, 'date', d::text);
end $$;

create or replace function public.rp_payout_reject(p_receipt uuid, p_actor text) returns jsonb language plpgsql security definer set search_path to '' as $$
declare r public.rp_receipts;
begin
  select * into r from public.rp_receipts where id = p_receipt for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'no_receipt'); end if;
  if not public.rp_can_approve(p_actor) or r.user_id is distinct from public.rp_owner_uid() then return jsonb_build_object('ok', false, 'code', 'forbidden'); end if;
  if coalesce(r.contract_id, '') not like 'payout:%' then return jsonb_build_object('ok', false, 'code', 'not_payout'); end if;
  if r.status not in ('pending', 'error') then return jsonb_build_object('ok', false, 'code', r.status); end if;
  update public.rp_receipts set status = 'rejected', decided_at = now() where id = p_receipt;
  insert into public.rp_audit (user_id, actor, action, receipt, before, after) values (r.user_id, p_actor, 'receipt.reject', p_receipt, jsonb_build_object('status', r.status), jsonb_build_object('status', 'rejected'));
  return jsonb_build_object('ok', true, 'code', 'rejected');
end $$;

-- Сақлашда хато: чек «хато» ҳолатида қолади, кейин қайта уринилади. Тасдиқланган чекка тегмайди.
create or replace function public.rp_payout_fail(p_receipt uuid, p_error text) returns void language sql security definer set search_path to '' as $$
  update public.rp_receipts set status = 'error', flags = coalesce(flags, '{}'::jsonb) || jsonb_build_object('error', left(p_error, 200), 'error_at', now())
  where id = p_receipt and status in ('pending', 'error') and contract_id like 'payout:%'
$$;

-- Иловадан: ким эканини базанинг ўзи аниқлайди, браузер юборган исмга ишонилмайди.
create or replace function public.rp_payout_decide(p_receipt uuid, p_act text, p_investor text default '', p_force boolean default false)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare me text := public.rp_my_tg();
begin
  if me is null or not public.rp_can_approve(me) then return jsonb_build_object('ok', false, 'code', 'forbidden'); end if;
  if p_act = 'no' then return public.rp_payout_reject(p_receipt, me); end if;
  if p_act <> 'ok' then return jsonb_build_object('ok', false, 'code', 'bad_act'); end if;
  return public.rp_payout_commit(p_receipt, me, p_investor, p_force, false);
end $$;

-- Автоматик ёзиш режими: кўриш — ҳамма аъзо, ёқиш ва ўчириш — фақат эга.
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

revoke all on function public.rp_audit_docs(), public.rp_audit_lock(), public.rp_can_approve(text), public.rp_txn_key(text), public.rp_payout_commit(uuid, text, text, boolean, boolean), public.rp_payout_reject(uuid, text), public.rp_payout_fail(uuid, text), public.rp_payout_decide(uuid, text, text, boolean), public.rp_payout_auto(boolean) from public, anon, authenticated;
grant execute on function public.rp_payout_commit(uuid, text, text, boolean, boolean), public.rp_payout_reject(uuid, text), public.rp_payout_fail(uuid, text) to service_role;
grant execute on function public.rp_payout_decide(uuid, text, text, boolean), public.rp_payout_auto(boolean) to authenticated;
commit;
