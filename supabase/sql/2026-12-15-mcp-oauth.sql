-- 2-босқич (15.12): MCP калит ҳар одамга боғланади ва OAuth (Claude, ChatGPT) учун жадваллар.
-- Ҳамма жадвалда RLS ёқилган ва policy йўқ: фақат сервер (service role) ўқийди ва ёзади.
alter table public.rp_mcp_keys add column if not exists tg_id text;
alter table public.rp_mcp_keys add column if not exists revoked_at timestamptz;
create index if not exists rp_mcp_keys_tg on public.rp_mcp_keys (tg_id) where not revoked;

create table if not exists public.rp_mcp_clients (
  client_id text primary key,
  name text not null default '',
  redirect_uris text[] not null,
  created_at timestamptz not null default now()
);
create table if not exists public.rp_mcp_codes (
  code_hash text primary key,
  key_id integer not null references public.rp_mcp_keys(id) on delete cascade,
  client_id text not null references public.rp_mcp_clients(client_id) on delete cascade,
  redirect_uri text not null,
  challenge text not null,
  expires_at timestamptz not null
);
create table if not exists public.rp_mcp_tokens (
  token_hash text primary key,
  kind text not null check (kind in ('access', 'refresh')),
  key_id integer not null references public.rp_mcp_keys(id) on delete cascade,
  client_id text not null references public.rp_mcp_clients(client_id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists rp_mcp_tokens_key on public.rp_mcp_tokens (key_id);
alter table public.rp_mcp_clients enable row level security;
alter table public.rp_mcp_codes enable row level security;
alter table public.rp_mcp_tokens enable row level security;
