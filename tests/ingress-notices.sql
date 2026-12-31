-- 48A synthetic ingress; after 47B tests, before rollback.
insert into rp_config(key,value) values('bot_notice_ingress_draft','draft');
select t(public.rp_notice_ingress('2001',42,'license','260')=2,'48 staff file received before OCR');
select t(public.rp_notice_ingress('2001',42,'license','260')=0,'48 duplicate update no second notice');
select t(public.rp_notice_ingress('1000',42,'license','260')=0 and public.rp_notice_ingress('4000',42,'license','260')=0 and public.rp_notice_ingress('9999',42,'license','260')=0,'48 owner investor driver excluded');
select t((select count(*) from rp_receipt_notices where receipt_id=public.rp_notice_ingress_key('11111111-1111-1111-1111-111111111111','2001',42) and event='pending' and message like '%Лицензия%' and message like '%TEST 260%')=2,'48 caption hint verified against one real car');
-- Successive receipt creation must not double pending.
insert into rp_receipts(id,user_id,contract_id,amount,flags) values('48000000-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','r:r45',100000,'{"noticeSubmitter":"2001","mid":42}');
select t(not exists(select 1 from rp_receipt_notices where receipt_id='48000000-0000-0000-0000-000000000001' and event='pending'),'48 ingress and receipt pending dedupe');
-- In reverse order an existing receipt notice must also suppress ingress.
insert into rp_receipts(id,user_id,contract_id,amount,flags) values('48000000-0000-0000-0000-000000000002','11111111-1111-1111-1111-111111111111','r:r45',100000,'{"noticeSubmitter":"2000","mid":43}');
select t(public.rp_notice_ingress('2000',43,'file','')=0,'48 receipt before ingress no duplicate');
select t(public.rp_notice_ingress('2000',44,'SECRET 1234567890','1234567890')=0,'48 invalid raw text rejected');
select t(public.rp_notice_ingress('2000',45,'file','404')=2,'48 unknown car generic file received');
select t((select count(*) from rp_receipt_notices where receipt_id=public.rp_notice_ingress_key('11111111-1111-1111-1111-111111111111','2000',45) and message like '%Аниқланмоқда%')=2,'48 uncertain target not guessed');
select t(deny('authenticated','11111111-1111-1111-1111-111111111111','select public.rp_notice_ingress(''2000'',46,''file'','''')'),'48 client cannot enqueue ingress');
insert into rp_docs(user_id,coll,id,data) values('11111111-1111-1111-1111-111111111111','vehicles','v51','{"plate":"01 509 XXA"}');
select t(public.rp_notice_ingress('2000',49,'license','509')=2,'48 region plate ingress');
select t(exists(select 1 from rp_receipt_notices where receipt_id=public.rp_notice_ingress_key('11111111-1111-1111-1111-111111111111','2000',49) and message like '%509%'),'48 region prefix does not steal plate digits');
update rp_config set value='off' where key='bot_notice_ingress_draft';
select t(public.rp_notice_ingress('2000',47,'file','')=0,'48 disabled no notice');
