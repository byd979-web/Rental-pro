-- 47B: synthetic-only legacy receipt transition / ledger parity.
update rp_config set value='draft' where key='bot_notice_draft';
update rp_config set value='1000,4000,2000,2001,9999' where key='receipt_observers';
insert into rp_config(key,value) values('bot_notice_legacy_draft','draft');
-- Pending notice from Muhammadali's alternate account; no notice for other senders.
insert into rp_receipts(id,user_id,contract_id,amount,flags) values
 ('47100000-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','r:r45',500000,'{"noticeSubmitter":"2001","ocr":"SECRET"}'),
 ('47100000-0000-0000-0000-000000000002','11111111-1111-1111-1111-111111111111','r:r45',300000,'{"noticeSubmitter":"1000"}');
select t((select count(*) from rp_receipt_notices where receipt_id='47100000-0000-0000-0000-000000000001' and event='pending')=2,'47B staff submission 2 observers');
select t(not exists(select 1 from rp_receipt_notices where receipt_id='47100000-0000-0000-0000-000000000002'),'47B owner own submission no notice');
-- Legacy receipt status is set before ledger; partial, absent or invalid ledger never confirmation.
update rp_receipts set status='approved',decided_by='2000',decided_at=now() where id='47100000-0000-0000-0000-000000000001';
select t(not exists(select 1 from rp_receipt_notices where receipt_id='47100000-0000-0000-0000-000000000001' and event='approved'),'47B early status never confirmation');
insert into rp_docs(user_id,coll,id,data) values('11111111-1111-1111-1111-111111111111','ops','notice-test-fine','{"receipt":"47100000-0000-0000-0000-000000000001","kind":"in","type":"Жарима қайтими","amount":200000,"fine":"sample","vehicle":"v45"}');
select t(not exists(select 1 from rp_receipt_notices where receipt_id='47100000-0000-0000-0000-000000000001' and event='approved'),'47B partial split never confirmation');
insert into rp_docs(user_id,coll,id,data) values('11111111-1111-1111-1111-111111111111','ops','notice-test-rent','{"receipt":"47100000-0000-0000-0000-000000000001","kind":"in","amount":300000,"rental":"r45","vehicle":"v45"}');
select t((select count(*) from rp_receipt_notices where receipt_id='47100000-0000-0000-0000-000000000001' and event='approved')=2,'47B exact split ledger confirmed');
update rp_docs set data=data where id='notice-test-rent';
select t((select count(*) from rp_receipt_notices where receipt_id='47100000-0000-0000-0000-000000000001' and event='approved')=2,'47B no replay');
-- A direct driver submission may be approved by staff; owner action unreported.
update rp_receipts set status='approved',decided_by='1000',decided_at=now() where id='47100000-0000-0000-0000-000000000002';
insert into rp_docs(user_id,coll,id,data) values('11111111-1111-1111-1111-111111111111','ops','notice-test-owner','{"receipt":"47100000-0000-0000-0000-000000000002","kind":"in","amount":300000,"rental":"r45"}');
select t(not exists(select 1 from rp_receipt_notices where receipt_id='47100000-0000-0000-0000-000000000002'),'47B owner decision no notice');
insert into rp_receipts(id,user_id,contract_id,amount,flags) values('47100000-0000-0000-0000-000000000003','11111111-1111-1111-1111-111111111111','payout:i1',100000,'{"noticeSubmitter":"2000"}');
insert into rp_docs(user_id,coll,id,data) values('11111111-1111-1111-1111-111111111111','payouts','notice-test-payout','{"receipt":"47100000-0000-0000-0000-000000000003","amount":100000,"investor":"i1"}');
update rp_receipts set status='approved',decided_at=now(),flags=flags||'{"by":"2001"}'::jsonb where id='47100000-0000-0000-0000-000000000003';
select t((select count(*) from rp_receipt_notices where receipt_id='47100000-0000-0000-0000-000000000003' and event='approved')=2,'47B payout ledger then status');
select t(not exists(select 1 from rp_receipt_notices where message like '%SECRET%'),'47B no raw data');
-- Actor is rejected if unknown; candidate is absent for historic ledger change.
select seed45('47100000-0000-0000-0000-000000000004','rent','r45','471000000004','{"noticeSubmitter":"1000"}');
select t(not exists(select 1 from rp_receipt_notices where receipt_id='47100000-0000-0000-0000-000000000004'),'47B choice owner submission excluded');
insert into rp_receipts(id,user_id,contract_id,amount,flags) values('47100000-0000-0000-0000-000000000005','11111111-1111-1111-1111-111111111111','car:v45',50000,'{"noticeSubmitter":"2000"}');
update rp_receipts set status='approved',decided_by='2000',decided_at=now() where id='47100000-0000-0000-0000-000000000005';
insert into rp_docs(user_id,coll,id,data) values('11111111-1111-1111-1111-111111111111','ops','notice-test-bad-target','{"receipt":"47100000-0000-0000-0000-000000000005","kind":"out","amount":50000,"vehicle":"foreign"}');
select t(not exists(select 1 from rp_receipt_notices where receipt_id='47100000-0000-0000-0000-000000000005' and event='approved'),'47B wrong target no confirmation');
update rp_receipts set status='pending',decided_at=null,decided_by=null where id='47100000-0000-0000-0000-000000000005';
update rp_docs set data=jsonb_set(data,'{vehicle}','"v45"') where id='notice-test-bad-target';
select t(not exists(select 1 from rp_receipt_notices where receipt_id='47100000-0000-0000-0000-000000000005' and event='approved'),'47B rolled back status no later confirmation');
update rp_receipts set status='rejected',decided_by='2001',decided_at=now() where id='47100000-0000-0000-0000-000000000005';
select t((select count(*) from rp_receipt_notices where receipt_id='47100000-0000-0000-0000-000000000005' and event='rejected')=2,'47B staff rejection');
select t(deny('anon','','select * from public.rp_legacy_notice_candidate'),'47B candidate not public');
select t(deny('authenticated','11111111-1111-1111-1111-111111111111','select public.rp_legacy_notice_confirm(''47100000-0000-0000-0000-000000000005'')'),'47B client cannot emit');
-- Full statement must be validated; first row alone happens to match but total is excessive.
insert into rp_receipts(id,user_id,contract_id,amount,flags) values('47100000-0000-0000-0000-000000000006','11111111-1111-1111-1111-111111111111','car:v45',50000,'{"noticeSubmitter":"2000"}');
update rp_receipts set status='approved',decided_by='2000',decided_at=now() where id='47100000-0000-0000-0000-000000000006';
insert into rp_docs(user_id,coll,id,data) values
('11111111-1111-1111-1111-111111111111','ops','notice-test-over1','{"receipt":"47100000-0000-0000-0000-000000000006","kind":"out","amount":50000,"vehicle":"v45"}'),
('11111111-1111-1111-1111-111111111111','ops','notice-test-over2','{"receipt":"47100000-0000-0000-0000-000000000006","kind":"out","amount":10000,"vehicle":"v45"}');
select t(not exists(select 1 from rp_receipt_notices where receipt_id='47100000-0000-0000-0000-000000000006' and event='approved'),'47B multirow overage not confirmed');
select t(exists(select 1 from rp_receipt_notices where receipt_id='47100000-0000-0000-0000-000000000001' and event='approved' and message like '%TEST 260%'),'47B confirmed car plate from actual linked record');
