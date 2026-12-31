-- 48B-2 synthetic doc-result stage, no Storage or Telegram network.
insert into rp_config(key,value) values('bot_docstore_draft','draft'),('bot_docnotice_draft','draft');
update rp_config set value='draft' where key in ('bot_notice_draft','bot_notice_legacy_draft','bot_notice_ingress_draft');
insert into rp_docs(user_id,coll,id,data) values
 ('11111111-1111-1111-1111-111111111111','documents','48000000-0000-0000-0000-000000000021','{"asset":"48000000-0000-0000-0000-000000000021","link":"v:v45","kind":"Лицензия","sha256":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","src":"bot","ocr":"SECRET"}'),
 ('11111111-1111-1111-1111-111111111111','documents','48000000-0000-0000-0000-000000000022','{"asset":"48000000-0000-0000-0000-000000000022","link":"v:foreign","kind":"Лицензия","sha256":"bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb","src":"bot"}');
select t(public.rp_document_card_notice('11111111-1111-1111-1111-111111111111','48000000-0000-0000-0000-000000000021','2000',9001,'v:v45','Лицензия',repeat('a',64),'new')=2,'48B card verified event two observers');
select t(public.rp_document_card_notice('11111111-1111-1111-1111-111111111111','48000000-0000-0000-0000-000000000021','2000',9001,'v:v45','Лицензия',repeat('a',64),'new')=0,'48B duplicate stage no extra');
select t(not exists(select 1 from rp_receipt_notices where message like '%SECRET%'),'48B card notice never raw content');
select t(exists(select 1 from rp_receipt_notices where message like '%Карточкага сақланди%' and message like '%TEST 260%' and message like '%ҳали тасдиқланмаган%'),'48B correct target and explicit archive pending');
select t(public.rp_document_card_notice('11111111-1111-1111-1111-111111111111','48000000-0000-0000-0000-000000000021','1000',9002,'v:v45','Лицензия',repeat('a',64),'new')=0,'48B owner excluded');
select t(public.rp_document_card_notice('11111111-1111-1111-1111-111111111111','48000000-0000-0000-0000-000000000021','2000',9003,'v:v45','Лицензия',repeat('b',64),'new')=0,'48B wrong actual hash excluded');
select t(public.rp_document_card_notice('11111111-1111-1111-1111-111111111111','48000000-0000-0000-0000-000000000022','2000',9004,'v:foreign','Лицензия',repeat('b',64),'new')=0,'48B missing target excluded');
select t(public.rp_document_card_notice('11111111-1111-1111-1111-111111111111','48000000-0000-0000-0000-000000000021','2001',9005,'v:v45','Лицензия',repeat('a',64),'dup')=2,'48B new duplicate submission reports already saved not new');
select t(deny('anon','','select * from public.rp_doc_notice_proof'),'48B proof not readable by public');
select t(deny('authenticated','11111111-1111-1111-1111-111111111111','select public.rp_document_card_notice(''11111111-1111-1111-1111-111111111111'',''48000000-0000-0000-0000-000000000021'',''2000'',9006,''v:v45'',''Лицензия'',repeat(''a'',64),''new'')'),'48B client cannot fake proof');
insert into rp_docs(user_id,coll,id,data) values('11111111-1111-1111-1111-111111111111','documents','48000000-0000-0000-0000-000000000023','{"asset":"48000000-0000-0000-0000-000000000023","link":"v:v51","kind":"Ишончнома","sha256":"cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc","src":"bot"}');
select t(public.rp_document_card_notice('11111111-1111-1111-1111-111111111111','48000000-0000-0000-0000-000000000023','2000',9010,'v:v51','Ишончнома',repeat('c',64),'new')=2,'48B regional plate card notice');
select t(exists(select 1 from rp_receipt_notices where message like '%Машина: 509%' and message like '%Ишончнома%'),'48B car short plate remains visible');
update rp_config set value='off' where key='bot_docnotice_draft';
select t(public.rp_document_card_notice('11111111-1111-1111-1111-111111111111','48000000-0000-0000-0000-000000000021','2000',9006,'v:v45','Лицензия',repeat('a',64),'new')=0,'48B flag off');
