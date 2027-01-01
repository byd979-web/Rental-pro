-- Synthetic-only receipt reopening assertions, after payout fixture, driver-tg and choice-commit prerequisites.
insert into rp_allowed(tg_id,role,shared,can_write,can_approve) values('2001','user',true,true,true),('4000','user',true,true,true) on conflict(tg_id) do nothing;
insert into rp_config(key,value) values('receipt_approvers','2000,2001'),('bot_choice_draft','draft'),('bot_choice_commit','draft'),('bot_choice_text_draft','draft') on conflict(key) do update set value=excluded.value;
insert into rp_docs(user_id,coll,id,data) values('11111111-1111-1111-1111-111111111111','vehicles','vrev','{"plate":"TEST 260"}'),('11111111-1111-1111-1111-111111111111','rentals','rrev',jsonb_build_object('vehicle','vrev','driver','drev','from',(current_date-10)::text));
create function public.seedreview(i uuid,st text,tx text,extra jsonb default '{}'::jsonb,ws uuid default '11111111-1111-1111-1111-111111111111') returns void language sql as $$
insert into rp_receipts(id,user_id,contract_id,chat_id,amount,paid_date,txn,status,decided_by,decided_at,flags) values(i,ws,'payout:i1',2000,300000,(now() at time zone 'Asia/Tashkent')::date,tx,st,case when st='rejected' then '2000' else null end,case when st='rejected' then now() else null end,jsonb_build_object('noticeSubmitter','2000','state','ok','currency','UZS','hash','synthetic')||extra) $$;
create function public.review_assert(ok boolean,msg text) returns text language plpgsql as $$begin if ok is distinct from true then raise exception 'FAIL %',msg; end if; return 'ok '||msg; end$$;
select seedreview('46000000-0000-0000-0000-000000000001','rejected','460000000001');
select review_assert(public.rp_choice_review('46000000-0000-0000-0000-000000000001','4000',0)->>'code'='forbidden','nonapprover blocked');
select review_assert(public.rp_choice_review('46000000-0000-0000-0000-000000000001','2000',0)->>'code'='review_opened','manual rejection reopens');
select review_assert((select status='pending' and contract_id='choice:' and flags->>'textFlow'='true' and flags->>'hash'='synthetic' and flags->'reviewHistory'->0->>'status'='rejected' and flags->'reviewHistory'->0->>'decided_by'='2000' from rp_receipts where id='46000000-0000-0000-0000-000000000001'),'same row and old decision retained');
select review_assert(not exists(select 1 from rp_docs where data->>'receipt'='46000000-0000-0000-0000-000000000001'),'review no ledger');
select review_assert(public.rp_choice_review('46000000-0000-0000-0000-000000000001','2001',0)->>'code'='not_reviewable','stale review rejected');
update rp_receipts set flags=flags||'{"choiceKind":"rent","choiceTarget":"rrev","choiceRev":2}'::jsonb where id='46000000-0000-0000-0000-000000000001';
select review_assert(public.rp_choice_commit('46000000-0000-0000-0000-000000000001','2000',2)->>'code'='written','reopened correct rental atomic approval');
select review_assert(public.rp_choice_commit('46000000-0000-0000-0000-000000000001','2001',2)->>'code'='already' and (select count(*) from rp_docs where data->>'receipt'='46000000-0000-0000-0000-000000000001' and coll='ops')=1,'duplicate confirmation prevented');
select review_assert(public.rp_choice_review('46000000-0000-0000-0000-000000000001','2000',3)->>'code'='not_reviewable','approved cannot reopen');
select seedreview('46000000-0000-0000-0000-000000000002','rejected','460000000001');
select review_assert(public.rp_choice_review('46000000-0000-0000-0000-000000000002','2000',0)->>'code'='duplicate','same already approved bank transaction blocked');
select seedreview('46000000-0000-0000-0000-000000000003','pending','460000000003');
insert into rp_docs(user_id,coll,id,data) values('11111111-1111-1111-1111-111111111111','payouts','po_46000000-0000-0000-0000-000000000003','{"void":true}');
select review_assert(public.rp_choice_review('46000000-0000-0000-0000-000000000003','2001',0)->>'code'='ledger_exists','even void ledger requires manual audit');
select seedreview('46000000-0000-0000-0000-000000000004','rejected','460000000004','{"auto":"dup"}');
select review_assert(public.rp_choice_review('46000000-0000-0000-0000-000000000004','2000',0)->>'code'='not_reviewable','auto rejected duplicate cannot reopen');
select seedreview('46000000-0000-0000-0000-000000000005','pending','460000000005','{}','99999999-9999-9999-9999-999999999999');
select review_assert(public.rp_choice_review('46000000-0000-0000-0000-000000000005','2000',0)->>'code'='forbidden','cross workspace blocked');
select review_assert(not has_function_privilege('anon','rp_choice_review(uuid,text,integer)','execute') and not has_function_privilege('authenticated','rp_choice_review(uuid,text,integer)','execute') and has_function_privilege('service_role','rp_choice_review(uuid,text,integer)','execute'),'RPC service only');
