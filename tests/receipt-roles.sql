-- Synthetic accounts, isolated fixture only
do $$
begin
 if rp_can_approve('1000') or rp_can_approve('9000') or not rp_can_approve('2000') or not rp_can_approve('3000')
 then raise exception 'Unexpected roles'; end if;
end $$;
insert into rp_receipts(id,user_id,contract_id,status,amount,paid_date,txn)
 select ('00000000-0000-0000-0000-0000000000b'||i)::uuid,'11111111-1111-1111-1111-111111111111','payout:i1','pending',500000+i,'2026-12-10','A610001'||i from generate_series(1,4) i;
set role authenticated;
set request.uid='11111111-1111-1111-1111-111111111111';
set request.headers='{"x-rp-tg":"2000"}';
do $$
begin
 if rp_payout_decide('00000000-0000-0000-0000-0000000000b1','ok','i1')->>'code' is distinct from 'forbidden'
   or (rp_payout_auto()->>'receipt_approver')::boolean is not false
   or (rp_payout_auto()->>'owner')::boolean is not true then raise exception 'Owner'; end if;
end $$;
set request.uid='22222222-2222-2222-2222-222222222222';
select rp_payout_decide('00000000-0000-0000-0000-0000000000b1','ok','i1');
set request.uid='33333333-3333-3333-3333-333333333333';
select rp_payout_decide('00000000-0000-0000-0000-0000000000b1','ok','i1');
select rp_payout_decide('00000000-0000-0000-0000-0000000000b2','no');
reset role;
set role service_role;
set request.headers='{"x-rp-tg":"3000"}';
update rp_receipts set status='approved' where id='00000000-0000-0000-0000-0000000000b3';
set request.headers='{"x-rp-tg":"1000"}';
do $$
begin
 begin
   update rp_receipts set status='approved' where id='00000000-0000-0000-0000-0000000000b4';
   raise exception 'Unexpected write';
 exception when others then if sqlerrm<>'A6: forbidden' then raise; end if; end;
end $$;
reset role;
do $$
begin
 if (select count(*) from rp_docs where coll='payouts' and data->>'receipt' like '%b1')<>1
 or not exists(select from rp_receipts where id::text like '%b1' and status='approved' and decided_by='2000' and decided_at is not null)
 or not exists(select from rp_receipts where id::text like '%b2' and status='rejected' and decided_by='3000')
 or not exists(select from rp_receipts where id::text like '%b3' and status='approved' and decided_by='3000')
 or not exists(select from rp_receipts where id::text like '%b4' and status='pending' and decided_by is null)
 then raise exception 'A6: receipt assertion'; end if;
end $$;
