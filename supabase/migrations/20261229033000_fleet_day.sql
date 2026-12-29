-- A3. Separate from payments. No direct API access to the marker table.
create table public.rp_fleet_days (
  workspace uuid not null,
  employee text not null,
  last_day date not null,
  primary key (workspace, employee)
);
alter table public.rp_fleet_days enable row level security;
revoke all on public.rp_fleet_days from public, anon, authenticated;

create function public.rp_claim_fleet_day(p_day date)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare
  ws uuid;
  member_id text;
  employee_key text;
begin
  if auth.uid() is null or p_day is distinct from
    (statement_timestamp() at time zone 'Asia/Tashkent')::date then return false; end if;
  ws := public.rp_ws();
  member_id := public.rp_profiles_get()::jsonb ->> 'me';
  if ws is null or member_id is null then return false; end if;
  -- A6 may add person for accounts sharing one verified employee.
  select coalesce('person:' || nullif(btrim(to_jsonb(a)->>'person'),''), 'member:' || member_id)
  into employee_key from public.rp_allowed a where a.tg_id::text=member_id;
  if employee_key is null then return false; end if;
  insert into public.rp_fleet_days as d (workspace,employee,last_day)
  values(ws,employee_key,p_day)
  on conflict (workspace,employee) do update set last_day=excluded.last_day
  where d.last_day < excluded.last_day;
  return found;
end;
$$;
revoke all on function public.rp_claim_fleet_day(date) from public,anon;
grant execute on function public.rp_claim_fleet_day(date) to authenticated;
