-- 47A synthetic tests; run after tests/choice-commit.sql in isolated PG.
insert into rp_config(key,value) values('bot_notice_draft','draft'),('receipt_observers','1000,4000,2000,2001,9999');
-- No historic notifications and unsupported legacy (no choiceDraft) excluded.
select t((select count(*) from rp_receipt_notices)=0,'47 no historical replay');
insert into rp_receipts(id,user_id,contract_id,amount,paid_date,flags) values('47000000-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','r:r45',450000,current_date,'{}');
select t((select count(*) from rp_receipt_notices)=0,'47 legacy not prematurely notified');
select seed45('47000000-0000-0000-0000-000000000002','payout','i1','470000000002','{"choiceRecipient":"Test recipient 998901234567","choicePurpose":"Cement secret card 1234567890123456","file":"SECRET_FILE","ocr":"PASSPORT_SECRET"}',470001);
select t((select count(*) from rp_receipt_notices where receipt_id='47000000-0000-0000-0000-000000000002' and event='pending')=2,'47 pending only two observers');
select t((select array_agg(recipient order by recipient) from rp_receipt_notices)=array['1000','4000'],'47 no approver, driver or unauthorized recipient');
update rp_receipts set status='pending' where id='47000000-0000-0000-0000-000000000002';
select t((select count(*) from rp_receipt_notices)=2,'47 no repeat on unchanged status');
select t(c45('47000000-0000-0000-0000-000000000002','2001')='written','47 atomic approved via Manzul');
select t((select count(*) from rp_receipt_notices where event='approved')=2,'47 ledger-backed approval queued to both');
select t(not exists(select 1 from rp_receipt_notices where message ~ 'SECRET_FILE|PASSPORT_SECRET|998901234567|1234567890123456') and exists(select 1 from rp_receipt_notices where event='approved' and message like '%Cement%'),'47 short text strips sensitive numbers, purpose retained');
select t(c45('47000000-0000-0000-0000-000000000002','2000')='already' and (select count(*) from rp_receipt_notices)=4,'47 duplicate approval no extra notice');
select seed45('47000000-0000-0000-0000-000000000003','rent','r45','470000000003','{}',470003);
update rp_receipts set status='rejected',decided_by='2000' where id='47000000-0000-0000-0000-000000000003';
select t((select count(*) from rp_receipt_notices where event='rejected')=2,'47 reject status short text');
select seed45('47000000-0000-0000-0000-000000000004','rent','r45','470000000004','{}',470004);
update rp_receipts set status='approved' where id='47000000-0000-0000-0000-000000000004';
select t(not exists(select 1 from rp_receipt_notices where receipt_id='47000000-0000-0000-0000-000000000004' and event='approved'),'47 status without ledger never success');
select t(deny('anon','','select public.rp_notice_claim()'),'47 anonymous cannot claim');
select t(deny('authenticated','11111111-1111-1111-1111-111111111111','select * from public.rp_receipt_notices'),'47 client cannot read internal queue');
do $$ declare c jsonb; x uuid; tok uuid; before int; begin
 c:=public.rp_notice_claim(); x:=(c->>'id')::uuid;tok:=(c->>'claim')::uuid;
 perform t(x is not null,'47 queued claim');
 perform t(not public.rp_notice_finish(x,gen_random_uuid(),'sent',123,null),'47 stale claim cannot finish');
 perform t(public.rp_notice_finish(x,tok,'retry',null,30),'47 definite 429 delayed retry');
 perform t((select status='new' and next_at>now() from rp_receipt_notices where id=x),'47 respect retry-after');
 c:=public.rp_notice_claim(); x:=(c->>'id')::uuid;tok:=(c->>'claim')::uuid;
 perform t(public.rp_notice_finish(x,tok,'sent',124,null),'47 success receipt recorded');
 perform t(not public.rp_notice_finish(x,tok,'sent',124,null),'47 duplicate finish refused');
 c:=public.rp_notice_claim(); x:=(c->>'id')::uuid;tok:=(c->>'claim')::uuid;
 perform t(public.rp_notice_finish(x,tok,'uncertain',null,null),'47 uncertain delivery parked');
 perform t((select status='uncertain' from rp_receipt_notices where id=x),'47 no auto retry on lost response');
 c:=public.rp_notice_claim(); x:=(c->>'id')::uuid;
 update rp_receipt_notices set claimed_at=now()-interval '5 minutes' where id=x;
 perform public.rp_notice_claim();
 perform t((select status='uncertain' from rp_receipt_notices where id=x),'47 abandoned send not repeated');
 -- Remove Bekzod from explicit observer configuration before further claim.
 update rp_config set value='1000' where key='receipt_observers';
 perform public.rp_notice_claim();
 perform t(not exists(select 1 from rp_receipt_notices where recipient='4000' and status='new'),'47 revoked observer no further sends');
 select count(*) into before from rp_receipt_notices;
 update rp_config set value='off' where key='bot_notice_draft';
 perform seed45('47000000-0000-0000-0000-000000000005','rent','r45','470000000005','{}',470005);
 perform t((select count(*) from rp_receipt_notices)=before and public.rp_notice_claim() is null,'47 disabled flag no enqueue or delivery');
end $$;
