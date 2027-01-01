-- synthetic apartment choice tests; never run in realty-crm.
insert into rp_config(key,value) values('bot_choice_home_draft','draft') on conflict(key) do update set value=excluded.value;
insert into rp_docs(user_id,coll,id,data) values
('11111111-1111-1111-1111-111111111111','properties','test-home','{"name":"Test Home"}'),
('11111111-1111-1111-1111-111111111111','contracts','test-contract',jsonb_build_object('property','test-home','tenant','Synthetic','start',(current_date-20)::text,'rent',500)),
('11111111-1111-1111-1111-111111111111','contracts','test-ended',jsonb_build_object('property','test-home','tenant','Synthetic retired','start',(current_date-40)::text,'end',(current_date-20)::text,'rent',500));
create function seedhome(i uuid,tx text,c text,r numeric,exact boolean default true,rate_day date default (now() at time zone 'Asia/Tashkent')::date) returns void language sql as $$
insert into rp_receipts(id,user_id,contract_id,chat_id,amount,paid_date,txn,status,flags) values(i,'11111111-1111-1111-1111-111111111111','choice:',2000,300000,(now() at time zone 'Asia/Tashkent')::date,tx,'pending',
jsonb_build_object('choiceDraft',true,'choiceRev',1,'textFlow',true,'choiceKind','home','choiceTarget',c,'choiceHomeRate',r,'choiceHomeExact',exact,'choiceHomeRateDate',rate_day,'state','ok','currency','UZS')) $$;
select seedhome('56000000-0000-0000-0000-000000000001','560000000001','test-contract',12000);
select review_assert(rp_choice_commit('56000000-0000-0000-0000-000000000001','4000',1)->>'code'='forbidden','home unauthorized rejected');
select review_assert(rp_choice_commit('56000000-0000-0000-0000-000000000001','2000',1)->>'code'='written','home atomic payment written');
select review_assert((select data->>'type'='Ижара' and data->>'contract'='test-contract' and data->>'property'='test-home' and (data->>'usd')::numeric=25 and (data->>'usdRate')::numeric=12000 and (data->>'amount')::numeric=300000 from rp_docs where coll='ops' and id='rc_56000000-0000-0000-0000-000000000001'),'home UZS, USD, original rate and active contract exact');
select review_assert((select contract_id='c:test-contract' and status='approved' from rp_receipts where id='56000000-0000-0000-0000-000000000001'),'home group and notification route correct');
select review_assert(rp_choice_commit('56000000-0000-0000-0000-000000000001','2001',1)->>'code'='already' and (select count(*) from rp_docs where data->>'receipt'='56000000-0000-0000-0000-000000000001' and coll='ops')=1,'home repeated confirm idempotent');
select seedhome('56000000-0000-0000-0000-000000000002','560000000002','test-ended',12000);
select review_assert(rp_choice_commit('56000000-0000-0000-0000-000000000002','2000',1)->>'code'='bad_target','home ended lease prohibited');
select seedhome('56000000-0000-0000-0000-000000000003','560000000003','test-contract',12000,false);
select review_assert(rp_choice_commit('56000000-0000-0000-0000-000000000003','2000',1)->>'code'='review_rate','home inexact rate prohibited');
select seedhome('56000000-0000-0000-0000-000000000004','560000000004','test-contract',12000,true,current_date-1);
select review_assert(rp_choice_commit('56000000-0000-0000-0000-000000000004','2000',1)->>'code'='review_rate','home different date rate prohibited');
select seedhome('56000000-0000-0000-0000-000000000005','560000000005','test-contract',12000);
update rp_config set value='off' where key='bot_choice_home_draft';
select review_assert(rp_choice_commit('56000000-0000-0000-0000-000000000005','2000',1)->>'code'='disabled','home rollout flag off prevents payment');
update rp_config set value='draft' where key='bot_choice_home_draft';
select seedhome('56000000-0000-0000-0000-000000000006','560000000001','test-contract',12000);
select review_assert(rp_choice_commit('56000000-0000-0000-0000-000000000006','2000',1)->>'code'='duplicate','home repeated bank transaction blocked');
select seedhome('56000000-0000-0000-0000-000000000007','560000000007','test-contract',12000);
insert into rp_docs(user_id,coll,id,data) values('11111111-1111-1111-1111-111111111111','ops','home-manual',jsonb_build_object('kind','in','contract','test-contract','type','Ижара','amount',300000,'date',(now() at time zone 'Asia/Tashkent')::date));
select review_assert(rp_choice_commit('56000000-0000-0000-0000-000000000007','2000',1)->>'code'='review_possible','home existing manual payment blocks duplicate');
