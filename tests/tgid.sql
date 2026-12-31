-- tests/tgid-sql.sh ичидан ишлайди. Маълумоти ўйлаб топилган.
\set W '''11111111-1111-1111-1111-111111111111'''
create function t(c boolean, m text) returns void language plpgsql as $$ begin if c is distinct from true then raise exception 'FAIL %', m; end if; raise notice 'ok %', m; end $$;
insert into rp_config values('receipt_approvers','2000, 2001 2099');
insert into rp_allowed(tg_id,role,shared,can_write,can_approve) values('2001','user',true,true,true),('4000','user',true,true,true);
insert into rp_docs(user_id,coll,id,data) values(:W,'drivers','d1','{"name":"Test Bir"}'),(:W,'drivers','d2','{"name":"Test Ikki"}'),(:W,'drivers','dv','{"name":"Test Void","void":true}'),('99999999-9999-9999-9999-999999999999','drivers','dx','{"name":"Begona"}');
create function s(tg text, drv text, was text, who text) returns text language sql as $$ select public.rp_driver_tg_set('11111111-1111-1111-1111-111111111111',tg,drv,was,who,'Aka',null,'sinov')->>'code' $$;
do $$ begin
  perform t(s('7001','d1','','4000')='forbidden','тасдиқлаш ҳуқуқи бор, лекин рўйхатда йўқ ходим боғлай олмайди');
  perform t(s('7001','d1','','1000')='forbidden','рўйхат бўлса, эга ҳам боғлай олмайди');
  perform t(s('7001','d1','','2099')='forbidden','рўйхатда бор, лекин рухсати олинган ID боғлай олмайди');
  perform t(s('7001','d1','',null)='forbidden','ким экани номаълум бўлса рад');
  perform t(s('2001','d1','','2000')='staff','ходимнинг аккаунти ҳайдовчига боғланмайди');
  perform t(s('7001','dv','','2000')='no_driver' and s('7001','dx','','2000')='no_driver','ўчирилган ва бегона ҳайдовчига боғланмайди');
  perform t(s('-7001','d1','','2000')='bad_tg' and s('','d1','','2000')='bad_tg' and s('abc','d1','','2000')='bad_tg','нотўғри ID рад');
  perform t((select count(*) from rp_driver_tg)=0,'рад этилганда ҳеч нарса ёзилмайди');
  perform t(s('7001','d1','','2000')='linked','боғланди');
  perform t(s('7001','d1','','2000')='same' and (select count(*) from rp_driver_tg)=1,'қайта босилса такрор ёзилмайди');
  perform t(s('7001','d2','','2001')='changed','ҳозирги ҳолатни кўрмаган босиш ўтмайди');
  perform t(s('7001','d2','d1','2001')='moved','Manzul боғланишни ўзгартирди');
  perform t((select count(*)=1 from rp_driver_tg where unlinked_at is null) and (select unlinked_by='2001' and reason='sinov' from rp_driver_tg where driver='d1'),'эскиси ким ва нега билан тарихда');
  perform t(s('7002','d2','','2000')='linked','битта ҳайдовчига иккинчи аккаунт');
  perform t(s('7001','','d2','2000')='unlinked','узилди');
  perform t((select count(*)=2 from rp_driver_tg where tg_id='7001'),'узилганининг тарихи қолди');
  perform t(s('7001','','','2000')='same','боғланмаганини узиш: ҳеч нарса');
  delete from rp_config where key='receipt_approvers';
  perform t(s('7003','d1','','2000')='forbidden' and s('7003','d1','','1000')='linked','рўйхат йўқ бўлса фақат эга (ботдаги қоида)');
  insert into rp_config values('receipt_approvers','2000,2001');
end $$;
-- Ҳуқуқлар: ходим фақат ўқийди, бегона ва аноним кўрмайди, бот ҳам тарихни тўғридан-тўғри ўзгартира олмайди
create function deny(r text, u text, q text) returns boolean language plpgsql as $$ begin perform set_config('request.uid',u,true); execute 'set local role '||r; begin execute q; exception when insufficient_privilege then reset role; return true; end; reset role; return false; end $$;
create function cnt(r text, u text) returns bigint language plpgsql as $$ declare n bigint; begin perform set_config('request.uid',u,true); execute 'set local role '||r; select count(*) into n from public.rp_driver_tg; reset role; return n; end $$;
do $$ declare o text:='11111111-1111-1111-1111-111111111111'; x text:='99999999-9999-9999-9999-999999999999'; st text:='22222222-2222-2222-2222-222222222222'; f text:='select public.rp_driver_tg_set('''||'11111111-1111-1111-1111-111111111111'||''',''7005'',''d1'','''',''2000'')'; r text; begin
  perform t(cnt('authenticated',o)=4 and cnt('authenticated',st)=4,'эга ва ходим боғланишларни ўқий олади');
  perform t(cnt('authenticated',x)=0,'бегона ҳеч нарса кўрмайди');
  perform t(deny('anon','','select * from public.rp_driver_tg'),'аноним ўқий олмайди');
  foreach r in array array['anon','authenticated'] loop perform t(deny(r,o,f),r||': функцияни чақира олмайди'); end loop;
  foreach r in array array['authenticated','service_role'] loop
    perform t(deny(r,o,'delete from public.rp_driver_tg') and deny(r,o,'update public.rp_driver_tg set driver=''d1''') and deny(r,o,'insert into public.rp_driver_tg(user_id,tg_id,driver,linked_by) values('''||o||''',''7006'',''d1'',''2000'')'),r||': тарихни ўчира, ўзгартира ва қўлда қўша олмайди');
  end loop;
  perform t(not deny('service_role','',f),'бот (service_role) функция орқали боғлайди');
  perform t((select relrowsecurity from pg_class where oid='public.rp_driver_tg'::regclass),'RLS ёқилган');
end $$;
