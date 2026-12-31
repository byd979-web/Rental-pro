-- Original rp_payout_reject RPC, synthetic-only.
insert into rp_config(key,value) values('bot_notice_payout_audit_draft','draft') on conflict(key) do update set value=excluded.value;
update rp_config set value='draft' where key in ('bot_notice_draft','bot_notice_legacy_draft');
insert into rp_receipts(id,user_id,contract_id,amount,flags) values
 ('47110000-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','payout:i1',150000,'{"noticeSubmitter":"2000","ocr":"SECRET"}'),
 ('47110000-0000-0000-0000-000000000002','11111111-1111-1111-1111-111111111111','payout:i1',250000,'{"noticeSubmitter":"2000"}'),
 ('47110000-0000-0000-0000-000000000003','11111111-1111-1111-1111-111111111111','payout:i1',350000,'{"noticeSubmitter":"2000"}'),
 ('47110000-0000-0000-0000-000000000004','11111111-1111-1111-1111-111111111111','payout:i1',450000,'{"noticeSubmitter":"2000"}'),
 ('47110000-0000-0000-0000-000000000005','11111111-1111-1111-1111-111111111111','payout:i1',550000,'{"noticeSubmitter":"2000"}');
select t(rp_payout_reject('47110000-0000-0000-0000-000000000001','2000')->>'code'='rejected','original payout RPC rejected');
select t((select count(*) from rp_receipt_notices where receipt_id='47110000-0000-0000-0000-000000000001' and event='rejected' and message like '%150000%' and message like '%Инвестор%')=2,'audit proves staff rejection to both observers');
select t(not exists(select 1 from rp_receipt_notices where receipt_id='47110000-0000-0000-0000-000000000001' and message like '%SECRET%'),'no raw payload');
select t(rp_payout_reject('47110000-0000-0000-0000-000000000001','2001')->>'ok'='false','repeat RPC rejected without repeat');
select t((select count(*) from rp_receipt_notices where receipt_id='47110000-0000-0000-0000-000000000001' and event='rejected')=2,'one final per recipient');
select t(rp_payout_reject('47110000-0000-0000-0000-000000000002','1000')->>'code'='rejected','owner legacy rejection path unchanged');
select t(not exists(select 1 from rp_receipt_notices where receipt_id='47110000-0000-0000-0000-000000000002' and event='rejected'),'owner event not attributed to staff');
insert into rp_docs(user_id,coll,id,data) values('11111111-1111-1111-1111-111111111111','payouts','partial-legacy-test','{"receipt":"47110000-0000-0000-0000-000000000003","investor":"i1","amount":350000}');
select t(rp_payout_reject('47110000-0000-0000-0000-000000000003','2001')->>'code'='rejected','RPC may reject partial legacy write');
select t(not exists(select 1 from rp_receipt_notices where receipt_id='47110000-0000-0000-0000-000000000003' and event='rejected') and (select count(*) from rp_receipt_notices where receipt_id='47110000-0000-0000-0000-000000000003' and event='error' and message like '%текшириш%')=2,'existing payout forces error, no false rejection');
select t(exists(select 1 from rp_docs where id='partial-legacy-test' and coalesce(data->>'void','false')='false'),'notice did not change actual payout');
insert into rp_audit(user_id,actor,action,receipt,before,after) values('11111111-1111-1111-1111-111111111111','2000','receipt.reject','47110000-0000-0000-0000-000000000004','{"status":"pending"}','{"status":"rejected"}');
select t(not exists(select 1 from rp_receipt_notices where receipt_id='47110000-0000-0000-0000-000000000004' and event='rejected'),'audit without real receipt state rejected');
update rp_config set value='off' where key='bot_notice_payout_audit_draft';
select t(rp_payout_reject('47110000-0000-0000-0000-000000000005','2000')->>'code'='rejected','disabled path financial behavior unchanged');
select t(not exists(select 1 from rp_receipt_notices where receipt_id='47110000-0000-0000-0000-000000000005' and event='rejected'),'disabled no notice');
-- Existing rejected row with old audit must not replay.
update rp_config set value='draft' where key='bot_notice_payout_audit_draft';
insert into rp_audit(at,user_id,actor,action,receipt,before,after) values(now()-interval '1 day','11111111-1111-1111-1111-111111111111','2000','receipt.reject','47110000-0000-0000-0000-000000000005','{"status":"pending"}','{"status":"rejected"}');
select t(not exists(select 1 from rp_receipt_notices where receipt_id='47110000-0000-0000-0000-000000000005' and event='rejected'),'old audit no replay');
select t(deny('authenticated','22222222-2222-2222-2222-222222222222','insert into public.rp_audit(user_id,actor,action) values(''11111111-1111-1111-1111-111111111111'',''2000'',''receipt.reject'')'),'client cannot forge audit');
insert into rp_receipts(id,user_id,contract_id,amount,flags) values('47110000-0000-0000-0000-000000000006','11111111-1111-1111-1111-111111111111','payout:i1',650000,'{"noticeSubmitter":"2001"}');
set role service_role;
select t(rp_payout_reject('47110000-0000-0000-0000-000000000006','2001')->>'code'='rejected','actual service-role RPC rejection');
reset role;
select t((select count(*) from rp_receipt_notices where receipt_id='47110000-0000-0000-0000-000000000006' and event='rejected')=2,'service role same staff notice');

-- Actual shape of 27.12 audit: normal audit row must not be broken or misclassified when observer flag is ON.
create temp table modern_audit_notice_count as select count(*) as n from rp_receipt_notices;
create temp table modern_audit_fixture (
 id bigint generated always as identity primary key, at timestamptz not null default now(),
 ws uuid not null, coll text not null, doc text not null, act text not null, by_tg text, by_name text,
 src text not null, title text, veh text, drv text, changes jsonb not null default '{}'::jsonb
);
create trigger modern_audit_observer after insert on modern_audit_fixture for each row execute function public.rp_payout_audit_notice_trigger();
insert into modern_audit_fixture(ws,coll,doc,act,by_tg,src,changes) values
 ('11111111-1111-1111-1111-111111111111','payouts','synthetic-ordinary','edit','2000','bot','{"amount":[100,200]}');
select t((select count(*) from modern_audit_fixture)=1,'modern audit row not interrupted by legacy observer');
select t((select count(*) from rp_receipt_notices)=(select n from modern_audit_notice_count),'ordinary modern audit does not emit receipt notices');
drop table modern_audit_fixture;
drop table modern_audit_notice_count;
