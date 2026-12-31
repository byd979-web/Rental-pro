-- 44-иш (docs/BOT-PLAN.md 4.2, 4.6): ходим ташлаган файллар навбати ва қайта уриниш.
-- ЖОНЛИ БАЗАГА ФАҚАТ ЭГАНИНГ АЛОҲИДА «ҲА»СИ БИЛАН қўйилади. Фақат қўшади: бор жадвал, ёзув ва ҳисоб ўзгармайди.
-- Тартиб: шу файл → rp-bot, rp-hook, rp-hook2 → 2026-12-31-inbox-cron.sql → rp_config «bot_inbox». Калит қўйилмагунча бот эски йўлда ишлайди.
-- Қайтариш: 2026-12-31-inbox.rollback.sql. Тест: bash tests/inbox-sql.sh
begin;

create table if not exists public.rp_inbox (
  id uuid primary key,                       -- чек ёзуви ва файли ҳам шу ID билан сақланади
  chat_id bigint not null,
  message_id bigint not null,
  from_tg text not null check (from_tg ~ '^[1-9][0-9]{2,15}$'),
  grp text,                                  -- бир йўла ташланган расмлар
  file jsonb not null,                       -- Telegram файл ID, тури, ҳажми, омбордаги йўли
  upd jsonb,                                 -- хабарнинг ўзи: қайта ишлаш учун. Иш тугагач ўчирилади
  status text not null default 'new' check (status in ('new', 'work', 'done', 'manual')),
  tries int not null default 0 check (tries >= 0),
  next_at timestamptz not null default now(),
  error text,                                -- қисқа код, шахсий маълумотсиз
  ack bigint,
  created_at timestamptz not null default now(),
  done_at timestamptz,
  unique (chat_id, message_id),              -- Telegram бир хабарни икки марта етказса ҳам битта иш
  check (status not in ('done', 'manual') or upd is null)
);
create index if not exists rp_inbox_due on public.rp_inbox (next_at) where status in ('new', 'work');
create index if not exists rp_inbox_grp on public.rp_inbox (chat_id, grp) where grp is not null;

-- Иловага умуман очилмайди: сиёсат йўқ, ҳуқуқ фақат ботда. Бот ҳам қаторни ўчира олмайди.
alter table public.rp_inbox enable row level security;
revoke all on public.rp_inbox from public, anon, authenticated, service_role;
grant select, insert, update on public.rp_inbox to service_role;

commit;
