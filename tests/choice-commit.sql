-- 45B-1 synthetic fixture, invoked by tests/tgid-sql.sh, not a live database.
insert into rp_config(key,value) values('bot_choice_commit','draft');
insert into rp_docs(user_id,coll,id,data) values
('11111111-1111-1111-1111-111111111111','vehicles','v45','{"plate":"TEST 260"}'),
('11111111-1111-1111-1111-111111111111','rentals','r45',jsonb_build_object('vehicle','v45','driver','d2','from',(current_date-10)::text)),
('99999999-9999-9999-9999-999999999999','vehicles','other45','{"plate":"FOREIGN"}');
create function seed45(i uuid,k text,target text,tx text,more jsonb default '{}'::jsonb,amt numeric default 300000,workspace uuid default '11111111-1111-1111-1111-111111111111') returns void language sql as $$
insert into rp_receipts(id,user_id,contract_id,amount,paid_date,txn,flags) values
(i,workspace,'choice:',amt,(now() at time zone 'Asia/Tashkent')::date,tx,
 jsonb_build_object('choiceDraft',true,'noticeSubmitter','2000','choiceRev',2,'choiceKind',k,'choiceTarget',target,'currency','UZS','state','ok')||more)
$$;
create function c45(i uuid,actor text,ver integer default 2) returns text language sql as $$
select public.rp_choice_commit(i,actor,ver)->>'code'
$$;
create function led45(i uuid) returns integer language sql as $$
select count(*)::int from rp_docs where coll in ('ops','payouts') and data->>'receipt'=i::text
$$;
select seed45('45000000-0000-0000-0000-000000000001','rent','r45','450000000001');
select seed45('45000000-0000-0000-0000-000000000002','payout','i1','450000000002','{"choiceRecipient":"Synthetic recipient","choicePurpose":"Cement"}');
select seed45('45000000-0000-0000-0000-000000000003','expense','v45','450000000003','{"choiceExpenseType":"Мой","choicePayer":"investor","choicePurpose":"Test service"}');
select seed45('45000000-0000-0000-0000-000000000004','expense','other45','450000000004','{"choiceExpenseType":"Мой","choicePayer":"owner","choicePurpose":"Oil"}');
select seed45('45000000-0000-0000-0000-000000000005','payout','i1','450000000001','{"choiceRecipient":"Synthetic recipient","choicePurpose":"Cement"}');
select seed45('45000000-0000-0000-0000-000000000006','payout','i1','450000000006');
select seed45('45000000-0000-0000-0000-000000000007','rent','r45','');
select seed45('45000000-0000-0000-0000-000000000008','rent','r45','450000000008','{}',0);
select seed45('45000000-0000-0000-0000-000000000009','rent','r45','450000000009','{}',300000,'99999999-9999-9999-9999-999999999999');
select seed45('45000000-0000-0000-0000-000000000010','expense','v45','450000000010','{"choiceExpenseType":"Мой","choicePayer":"owner","choicePurpose":"Oil"}');
select seed45('45000000-0000-0000-0000-000000000011','rent','r45','450000000011','{"choiceAuto":true}');
select seed45('45000000-0000-0000-0000-000000000012','rent','r45','450000000012','{"state":"bad"}');
select seed45('45000000-0000-0000-0000-000000000013','rent','r45','450000000013');
update rp_receipts set paid_date=current_date+2 where id='45000000-0000-0000-0000-000000000013';
select t(c45('45000000-0000-0000-0000-000000000001','4000')='forbidden','45B investor cannot confirm');
select t(c45('45000000-0000-0000-0000-000000000001','1000')='forbidden','45B owner cannot confirm');
select t(c45('45000000-0000-0000-0000-000000000001','2000',1)='stale','45B stale card');
select t(led45('45000000-0000-0000-0000-000000000001')=0,'45B rejection leaves balance unchanged');
select t(c45('45000000-0000-0000-0000-000000000001','2000')='written','45B Muhammadali atomic rent');
select t(c45('45000000-0000-0000-0000-000000000001','2001')='already' and led45('45000000-0000-0000-0000-000000000001')=1,'45B Manzul retries without duplication');
select t((select status='approved' and decided_by='2000' from rp_receipts where id='45000000-0000-0000-0000-000000000001'),'45B status and actor stored');
select t((select data->>'rental'='r45' and data->>'vehicle'='v45' and data->>'kind'='in' from rp_docs where id='rc_45000000-0000-0000-0000-000000000001'),'45B correct rental record');
select t(c45('45000000-0000-0000-0000-000000000002','2001')='written','45B Manzul has equal approval');
select t((select data->>'investor'='i1' and data->>'to'='Synthetic recipient' and data->>'reason'='Cement' from rp_docs where id='po_45000000-0000-0000-0000-000000000002'),'45B investor recipient and purpose');
select t(c45('45000000-0000-0000-0000-000000000003','2000')='written','45B expense accepted');
select t((select data->>'payer'='investor' and data->>'kind'='out' from rp_docs where id='cx_45000000-0000-0000-0000-000000000003'),'45B investor-paid expense preserves cash rule');
select t(c45('45000000-0000-0000-0000-000000000004','2000')='bad_target','45B cross-workspace vehicle denied');
select t(c45('45000000-0000-0000-0000-000000000005','2000')='duplicate','45B same bank txn across categories denied');
select t(c45('45000000-0000-0000-0000-000000000006','2000')='missing_fields','45B missing payout details');
select t(c45('45000000-0000-0000-0000-000000000007','2001')='review_txn','45B missing transaction stays pending');
select t(c45('45000000-0000-0000-0000-000000000008','2001')='bad_amount','45B zero amount');
select t(c45('45000000-0000-0000-0000-000000000009','2000')='forbidden','45B foreign receipt');
select t(c45('45000000-0000-0000-0000-000000000011','2000')='stale_driver','45B obsolete Telegram mapping denied');
select t(c45('45000000-0000-0000-0000-000000000012','2000')='not_paid','45B rejected bank status');
select t(c45('45000000-0000-0000-0000-000000000013','2000')='bad_date','45B future date');
-- Simulate interruption after inserting operation but before receipt and audit complete.
create function fail45() returns trigger language plpgsql as $$ begin if new.coll='audit' and new.id='choice_45000000-0000-0000-0000-000000000010' then raise exception 'synthetic audit failed'; end if; return new; end $$;
create trigger fail45 before insert on rp_docs for each row execute function fail45();
do $$ begin
  begin perform c45('45000000-0000-0000-0000-000000000010','2000'); raise exception 'expected failure missing';
  exception when raise_exception then if sqlerrm<>'synthetic audit failed' then raise; end if; end;
  perform t(led45('45000000-0000-0000-0000-000000000010')=0 and (select status='pending' from rp_receipts where id='45000000-0000-0000-0000-000000000010'),'45B rollback after ledger insert');
end $$;
drop trigger fail45 on rp_docs;
select t(c45('45000000-0000-0000-0000-000000000010','2001')='written','45B retry succeeds once');
select t(deny('anon','','select public.rp_choice_commit(null,null,null)'),'45B anonymous RPC denied');
select t(deny('authenticated','11111111-1111-1111-1111-111111111111','select public.rp_choice_commit(null,null,null)'),'45B authenticated RPC denied');
select seed45('45000000-0000-0000-0000-000000000014','rent','r45','450000000014');
select seed45('45000000-0000-0000-0000-000000000015','rent','r45','450000000014');
select seed45('45000000-0000-0000-0000-000000000016','rent','r45','450000000016');
delete from rp_config where key='bot_choice_commit';
select t(c45('45000000-0000-0000-0000-000000000016','2000')='disabled','45B flag off is safe');
insert into rp_config values('bot_choice_commit','draft');
