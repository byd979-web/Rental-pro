-- tests/payout-sql.sh ичида ишлайди. Ҳар бир текширув хато бўлса, бутун синов тўхтайди.
create function t(ok boolean, name text) returns void language plpgsql as $$ begin if ok is not true then raise exception 'FAIL %', name; end if; raise notice 'ok %', name; end $$;
create function mk(n int, e jsonb default '{}') returns uuid language sql as $$
  insert into rp_receipts(id,user_id,contract_id,status,amount,paid_date,paid_time,txn,provider,flags)
  values (('00000000-0000-0000-0000-'||lpad(n::text,12,'0'))::uuid,'11111111-1111-1111-1111-111111111111',coalesce(e->>'c','payout:i1'),coalesce(e->>'s','pending'),coalesce((e->>'a')::numeric,500000),coalesce(e->>'d','2026-12-10')::date,e->>'t',e->>'x','Click',coalesce(e->'f','{}')) returning id $$;
create function n() returns bigint language sql as $$ select count(*) from rp_docs where coll='payouts' $$;
create function st(u uuid) returns text language sql as $$ select status from rp_receipts where id=u $$;
do $$
declare a uuid; b uuid; j jsonb; c bigint; msg text;
begin
  a := mk(1,'{"x":"TXN-100001","t":"10:00"}'); j := rp_payout_commit(a,'1000','i1');
  perform t(j->>'code'='written' and st(a)='approved' and (select data->>'receipt' from rp_docs where coll='payouts' and id='po_'||a)=a::text,'чек тасдиғи ва payout бирга сақланди, ID тўлиқ');
  perform t((select count(*) from rp_audit where receipt=a and action='receipt.approve' and actor='1000')=1 and (select count(*) from rp_audit where doc_id='po_'||a and action='insert' and actor='1000')=1,'аудитга ёзилди');
  perform t((select count(*) from rp_docs where coll='ops')=0,'инвестор пули харажатга ёзилмади');
  perform t(rp_payout_commit(a,'1000','i1')->>'code'='already' and n()=1,'қайта босилса иккинчи ёзув йўқ');
  b := mk(2,'{"x":"txn l0000l","t":"10:05"}');
  perform t(rp_payout_commit(b,'1000','i1',true)->>'code'='duplicate' and st(b)='pending' and n()=1,'PDF ва скриншот: бир хил транзакция рақами такрор, мажбурлаб ҳам ўтмайди');
  b := mk(3,'{"x":"TXN-100002","t":"11:00"}');
  perform t(rp_payout_commit(b,'1000','i1')->>'code'='written' and n()=2,'сумма ва сана бир хил, рақами бошқа: алоҳида тўлов, блокланмайди');
  insert into rp_docs values('11111111-1111-1111-1111-111111111111','payouts','qolda','{"investor":"i1","amount":90000,"date":"2026-12-11"}',now());
  b := mk(4,'{"a":90000,"d":"2026-12-11","x":"TXN-100004"}');
  perform t(rp_payout_commit(b,'1000','i1')->>'code'='maybe' and st(b)='pending','қўлда киритилган шундай тўлов: савол чиқади, ўзи ёзилмайди');
  perform t(rp_payout_commit(b,'1000','i1',true)->>'code'='written','одам «бошқа тўлов» деса ёзилади');
  c := n();
  b := mk(5,'{"x":"TXN-100005"}');
  perform t(rp_payout_commit(b,'1000','yoq')->>'code'='no_investor' and rp_payout_commit(b,'1000','iv')->>'code'='no_investor' and rp_payout_commit(b,'1000','new')->>'code'='no_investor' and st(b)='pending','инвестор йўқ ёки бекор қилинган: ёзилмайди, чек кутади');
  perform t((select count(*) from rp_docs where coll='investors')=2,'янги инвестор ўзи яратилмади');
  perform t(rp_payout_commit(b,'3000','i1')->>'code'='forbidden' and rp_payout_commit(b,'9000','i1')->>'code'='forbidden' and rp_payout_commit(b,null,'i1')->>'code'='forbidden','рухсатсиз одам тасдиқлай олмайди');
  perform t(rp_payout_commit(b,'1000','i1',false,true)->>'code'='not_verified','автоматик режим: ташқи тасдиқ бўлмаса ёзилмайди');
  insert into rp_config values('payout_auto','1');
  perform t(rp_payout_commit(b,'1000','i1',false,true)->>'code'='not_verified','режим ёқиқ бўлса ҳам фақат ўқилган матн етарли эмас');
  delete from rp_config;
  perform t(rp_payout_commit(mk(6,'{"f":{"currency":"USD"}}'),'1000','i1')->>'code'='currency','бошқа валюта сўм деб ёзилмайди');
  perform t(rp_payout_commit(mk(7,'{"f":{"state":"bad"}}'),'1000','i1')->>'code'='not_paid','ўтмаган тўлов ёзилмайди');
  perform t(rp_payout_commit(mk(8,'{"a":0}'),'1000','i1')->>'code'='bad_amount' and rp_payout_commit(mk(9,'{"a":10.5}'),'1000','i1')->>'code'='bad_amount' and rp_payout_commit(mk(10,'{"a":-5}'),'1000','i1')->>'code'='bad_amount','нол, манфий ва каср сумма ёзилмайди');
  perform t(rp_payout_commit(mk(11,'{"c":"r:rent1"}'),'1000','i1')->>'code'='not_payout','ҳайдовчи чеки инвесторга ёзилмайди');
  perform t(n()=c,'рад жавобларнинг ҳеч бири ёзув қолдирмади');
  -- Сақлашда хато: рақам банд. Чек тасдиқланган бўлиб қолмаслиги керак.
  b := mk(12,'{"x":"TXN-100012","a":123000}');
  insert into rp_docs values('11111111-1111-1111-1111-111111111111','payouts','po_'||b,'{"investor":"zz","amount":1,"date":"2020-01-01"}',now());
  begin perform rp_payout_commit(b,'1000','i1'); perform t(false,'хато чиқиши керак эди'); exception when unique_violation then null; end;
  perform t(st(b)='pending' and not exists(select 1 from rp_audit where receipt=b),'сақлашда хато: чек тасдиқланмади, аудит ҳам қайтди');
  perform rp_payout_fail(b,'test'); perform t(st(b)='error','чек «хато» ҳолатида, йўқолмади');
  delete from rp_docs where id='po_'||b; perform t(rp_payout_commit(b,'1000','i1')->>'code'='written','қайта уриниш ёзди'); perform t(st(b)='approved' and not (select flags ? 'error' from rp_receipts where id=b),'қайта уриниш ишлади');
  perform rp_payout_fail(b,'x'); perform t(st(b)='approved','тасдиқланган чек хатога қайтмайди');
  b := mk(13); perform t(rp_payout_reject(b,'1000')->>'ok'='true' and st(b)='rejected' and rp_payout_commit(b,'1000','i1')->>'code'='rejected','рад этилган чек ёзилмайди');
  begin update rp_audit set actor='x'; perform t(false,'аудит ўзгарди'); exception when raise_exception then get stacked diagnostics msg = message_text; perform t(msg='audit_is_append_only','аудит ўзгармайди'); end;
end $$;
-- Ҳуқуқлар: иловадаги фойдаланувчи сифатида
create function api(uid text, q text) returns text language plpgsql as $$ declare x text; begin perform set_config('request.uid',uid,true); set local role authenticated; begin execute q into x; exception when others then x := 'ERR '||sqlerrm; end; reset role; return x; end $$;
do $$
declare b uuid := mk(20,'{"x":"TXN-200020","a":61000,"d":"2026-12-12"}'); o text := '11111111-1111-1111-1111-111111111111'; w text := '22222222-2222-2222-2222-222222222222'; v text := '33333333-3333-3333-3333-333333333333'; x text := '99999999-9999-9999-9999-999999999999';
begin
  perform t(api(w,format('select rp_payout_commit(%L,%L,%L)',b,'1000','i1')) like 'ERR permission%','ички функцияни иловадан чақириб бўлмайди (эга номидан ҳам)');
  perform t(api(v,format('select rp_payout_decide(%L,%L,%L)->>''code''',b,'ok','i1'))='forbidden','фақат кўрадиган ходим тасдиқлай олмайди');
  perform t(api(x,format('select rp_payout_decide(%L,%L,%L)->>''code''',b,'ok','i1'))='forbidden' and api(x,'select count(*)::text from rp_receipts')='0' and api(x,'select count(*)::text from rp_docs')='0' and api(x,'select count(*)::text from rp_audit')='0','бегона ҳеч нарса кўрмайди');
  perform t(api(v,'with u as (update rp_docs set data=''{}'' returning 1) select count(*)::text from u')='0' and api(v,format('insert into rp_docs(user_id,coll,id,data) values(%L,''payouts'',''z'',''{}'') returning id',o)) like 'ERR%','фақат кўрадиган ходим ёза олмайди');
  perform t(api(w,format('update rp_receipts set status=''approved'' where id=%L returning id',b)) is null,'чек ҳолатини тўғридан-тўғри ўзгартириб бўлмайди');
  perform t(api(w,'insert into rp_audit(user_id,action) values(gen_random_uuid(),''x'') returning id::text') like 'ERR%','аудитга қўлда ёзиб бўлмайди');
  perform t(api(w,'select rp_payout_auto(true)::text') like 'ERR owner_only%' and api(o,'select rp_payout_auto(true)->>''on''')='true' and api(v,'select rp_payout_auto()->>''on''')='true','автоматик режимни фақат эга ёқади');
  perform t(api(w,format('select rp_payout_decide(%L,%L,%L)->>''code''',b,'ok','i1'))='written','рухсатли ходим ёзди');
  perform t((select actor from rp_audit where receipt=b)='2000','рухсатли ходим тасдиқлади, аудитда ўз номи');
  perform t(api(w,'with u as (delete from rp_docs returning 1) select count(*)::text from u')='0','ҳеч ким ёзувни ўчира олмайди');
end $$;
