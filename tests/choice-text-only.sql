-- V57 synthetic atomic binding and immutable operator explanation.
insert into rp_config(key,value) values('bot_choice_text_only_draft','draft') on conflict(key) do update set value=excluded.value;
insert into rp_docs(user_id,coll,id,data) values
('11111111-1111-1111-1111-111111111111','drivers','d57','{"name":"Synthetic driver"}'),
('11111111-1111-1111-1111-111111111111','drivers','d58','{"name":"Other synthetic driver"}'),
('11111111-1111-1111-1111-111111111111','vehicles','v57','{"plate":"TEST 260"}'),
('11111111-1111-1111-1111-111111111111','rentals','r57',jsonb_build_object('vehicle','v57','driver','d57','from',(current_date-10)::text)),
('11111111-1111-1111-1111-111111111111','rentals','r58',jsonb_build_object('vehicle','v57','driver','d58','from',(current_date-10)::text));
create function seedtext(i uuid,tx text,tg text,target text) returns void language sql as $$
insert into rp_receipts(id,user_id,contract_id,chat_id,amount,paid_date,txn,status,origin_tg,origin_type,flags) values(i,'11111111-1111-1111-1111-111111111111','choice:',2000,300000,(now() at time zone 'Asia/Tashkent')::date,tx,'pending',tg,'user',jsonb_build_object('choiceDraft',true,'choiceRev',1,'textFlow',true,'choiceKind','rent','choiceTarget',target,'state','ok','currency','UZS')) $$;
select seedtext('57000000-0000-0000-0000-000000000001','570000000001','987654321','r57');
select review_assert(not exists(select 1 from rp_driver_tg where tg_id='987654321'),'V57 no binding before approval');
select review_assert(rp_choice_commit('57000000-0000-0000-0000-000000000001','2000',1)->>'code'='written','V57 atomic first binding and payment');
select review_assert((select count(*)=1 from rp_driver_tg where tg_id='987654321' and driver='d57' and unlinked_at is null) and (select status='approved' from rp_receipts where id='57000000-0000-0000-0000-000000000001'),'V57 correct visible sender persisted');
select seedtext('57000000-0000-0000-0000-000000000002','570000000002','987654321','r58');
select review_assert(rp_choice_commit('57000000-0000-0000-0000-000000000002','2000',1)->>'code'='link_conflict','V57 conflicting permanent link blocks approval');
select review_assert(not exists(select 1 from rp_docs where id='rc_57000000-0000-0000-0000-000000000002') and (select status='pending' from rp_receipts where id='57000000-0000-0000-0000-000000000002') and (select count(*)=1 from rp_driver_tg where tg_id='987654321' and driver='d57' and unlinked_at is null),'V57 no wrong ledger or changed identity');
insert into rp_receipts(id,user_id,contract_id,chat_id,amount,paid_date,txn,status,flags) values('57000000-0000-0000-0000-000000000003','11111111-1111-1111-1111-111111111111','choice:',2000,1500000,(now() at time zone 'Asia/Tashkent')::date,'570000000003','pending','{"choiceDraft":true,"choiceRev":1,"textFlow":true,"choiceKind":"payout","choiceTarget":"i1","choiceRecipient":"Вали","choicePurpose":"цемент","choiceInstruction":"Бекзод ака айтди, Алига цемент учун","state":"ok","currency":"UZS"}');
select review_assert(rp_choice_commit('57000000-0000-0000-0000-000000000003','2000',1)->>'code'='written','V57 investor payout approved');
select review_assert((select data->>'instruction'='Бекзод ака айтди, Алига цемент учун' and data->>'to'='Вали' and data->>'reason'='цемент' and (data->>'amount')::numeric=1500000 from rp_docs where id='po_57000000-0000-0000-0000-000000000003'),'V57 corrected recipient and immutable original explanation stored');
