-- Synthetic SQL regression: exact file identity is unique inside a workspace.
do $$
declare w uuid := '10000000-0000-4000-8000-000000000001';
        w2 uuid := '10000000-0000-4000-8000-000000000002';
        h text := repeat('a',64);
begin
  insert into rp_receipts(user_id,tg_unique,flags) values(w,'hash-test-1',jsonb_build_object('hash',h));
  begin
    insert into rp_receipts(user_id,tg_unique,flags) values(w,'hash-test-2',jsonb_build_object('hash',h));
    raise exception 'duplicate accepted';
  exception when unique_violation then null;
  end;
  insert into rp_receipts(user_id,tg_unique,flags) values(w2,'hash-test-3',jsonb_build_object('hash',h));
  insert into rp_receipts(user_id,tg_unique,flags) values(w,'hash-test-4',jsonb_build_object('hash',repeat('b',64)));
  insert into rp_receipts(user_id,tg_unique,flags) values(w,'hash-test-5','{}'),(w,'hash-test-6','{}');
  if (select count(*) from rp_receipts where tg_unique like 'hash-test-%')<>5 then raise exception 'wrong receipt count'; end if;
end $$;
select 'ok same byte hash blocked in same workspace, different hashes and missing historical hashes preserved' as review_assert;
