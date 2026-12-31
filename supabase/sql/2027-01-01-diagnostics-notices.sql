-- 49C draft diagnostic state/outbox. No financial or Storage writes, OFF flag.
begin;
alter table public.rp_receipt_notices drop constraint if exists rp_receipt_notices_event_check;
alter table public.rp_receipt_notices add constraint rp_receipt_notices_event_check check(event in ('pending','approved','rejected','error','daily','diagnostic'));
create table if not exists public.rp_diag_state(
 user_id uuid not null, component text not null, status text not null check(status in ('healthy','fault','unknown')),
 code text not null, checked_at timestamptz not null default now(),
 generation integer not null default 0, alerted boolean not null default false,
 primary key(user_id,component)
);
alter table public.rp_diag_state enable row level security;
revoke all on public.rp_diag_state from public,anon,authenticated,service_role;
grant select,insert,update on public.rp_diag_state to service_role;
create or replace function public.rp_diag_observer(p_uid uuid,p_tg text)
returns boolean language sql stable security invoker set search_path='' as $$
 select coalesce((select value from public.rp_config where key='bot_diag_draft'),'')='draft'
 and coalesce((select value from public.rp_config where key='bot_notice_draft'),'')='draft'
 and (select count(distinct s) from regexp_split_to_table(coalesce((select value from public.rp_config where key='receipt_observers'),''),'[,[:space:]]+') s where s<>'')=2
 and public.rp_notice_observer(p_uid,p_tg)
$$;
revoke all on function public.rp_diag_observer(uuid,text) from public,anon,authenticated;
grant execute on function public.rp_diag_observer(uuid,text) to service_role;
create or replace function public.rp_diag_record(p_uid uuid,p_component text,p_status text,p_code text)
returns integer language plpgsql security invoker set search_path='' as $$
declare a public.rp_diag_state%rowtype; initial boolean; emit boolean; target_state text; label text; txt text; g integer; nid uuid; x record; n integer; added integer:=0;
begin
 if current_user not in ('service_role','postgres') or p_uid is distinct from public.rp_owner_uid()
 or coalesce((select value from public.rp_config where key='bot_diag_draft'),'')<>'draft'
 or coalesce((select value from public.rp_config where key='bot_notice_draft'),'')<>'draft' then return 0; end if;
 label:=case p_component when 'backup' then 'Захира' when 'sheets' then 'Google Sheets' when 'quota' then 'Хотира' when 'queue' then 'Бот навбати' when 'site' then 'Веб-сайт (HTTP)' when 'bot' then 'Telegram бот API' when 'gps' then 'GPS маълумоти' when 'backend' then 'Маълумотлар базасидан ўқиш' when 'ocr' then 'OCR текшируви' when 'miniapp' then 'Mini App' end;
 if label is null or p_code is null or split_part(p_code,'_',1)<>(case when p_component='sheets' then 'sheet' else p_component end) then return 0; end if;
 target_state:=case
  when p_code in ('backup_reported_complete','sheet_push_confirmed','quota_ok','queue_ok','site_http_ok','bot_api_ok','gps_data_recent','backend_read_ok') then 'healthy'
  when p_code in ('backup_incomplete','backup_stale','sheet_partial','sheet_outdated','quota_high','queue_attention','site_http_error','bot_api_error','gps_data_stale') then 'fault'
  when p_code in ('backup_unknown','sheet_config_unknown','sheet_log_unknown','sheet_signature_unknown','sheet_waiting','quota_unknown','queue_unknown','site_unknown','bot_unknown','gps_unknown','backend_unknown','ocr_unknown','miniapp_unknown') then 'unknown'
  end;
 if target_state is distinct from p_status or target_state is null then return 0; end if;
 insert into public.rp_diag_state(user_id,component,status,code) values(p_uid,p_component,p_status,p_code) on conflict(user_id,component) do nothing;
 get diagnostics n=row_count; initial:=n=1;
 select * into a from public.rp_diag_state where user_id=p_uid and component=p_component for update;
 emit:=case when initial then p_status='fault'
 when p_status='fault' then a.status<>'fault' or not a.alerted
 when p_status='healthy' then a.status<>'healthy' and a.alerted
 when p_status='unknown' then a.status<>'unknown'
 else false end;
 g:=a.generation;
 if emit then
   g:=g+1;
   nid:=md5('rp-diag:'||p_uid::text||':'||p_component||':'||g::text)::uuid;
   txt:=case p_status when 'fault' then '⚠️ Текшириш керак: ' when 'healthy' then '✅ Қайта тасдиқланди: ' else '⚠️ Ҳолатни тасдиқлаб бўлмади: ' end||label||E'\n'||
   case p_code
   when 'backup_reported_complete' then 'Захира ҳисоботи тўлиқ; тиклаш алоҳида текширилади.'
   when 'backup_incomplete' then 'Захира ҳисоботида тугалланмаган қисм бор.'
   when 'backup_stale' then 'Охирги тўлиқ захира 30 соатдан эски.'
   when 'sheet_push_confirmed' then 'Иккала жадвалга охирги сервер юбориши тасдиқланган; жадвал таҳрирлари алоҳида текширилади.'
   when 'sheet_partial' then 'Иккала жадвалга ҳам юбориш тасдиқланмади.'
   when 'sheet_outdated' then 'База ўзгариши сўнгги тасдиқланган жадвал юборишига мос эмас.'
   when 'quota_high' then 'Текширилган хотира лимитининг камида 80% банд.'
   when 'quota_ok' then 'Текширилган лимит 80% дан паст.'
   when 'queue_attention' then 'Навбатда кечиккан ёки хатоли иш бор.'
   when 'queue_ok' then 'Текширилган навбатда кечиккан ёки хатоли иш йўқ.'
   when 'site_http_ok' then 'Веб манзил HTTP жавоб берди; Mini App авторизацияси алоҳида.'
   when 'site_http_error' then 'Веб манзилнинг кутилган HTTP жавоби олинмади.'
   when 'bot_api_ok' then 'Мавжуд бот API идентификатори тасдиқланди.'
   when 'bot_api_error' then 'Кутилган бот API жавоби тасдиқланмади.'
   when 'gps_data_stale' then 'GPS маълумоти эски; қурилма ёки сервер бузилгани ҳали исботланмаган.'
   when 'gps_data_recent' then 'Текширилган GPS маълумотлари яқинда янгиланган.'
   when 'backend_read_ok' then 'Маълумотлар базасидан рухсатли ўқиш ўтди.'
   else 'Аниқ далил йўқ; ишлаяпти ёки ишламаяпти деб хулоса қилинмайди.' end||E'\n'||to_char(now() at time zone 'Asia/Tashkent','DD.MM.YYYY HH24:MI');
   for x in select t.tg_id from public.rp_allowed t where public.rp_diag_observer(p_uid,t.tg_id) loop
     insert into public.rp_receipt_notices(user_id,receipt_id,event,recipient,message) values(p_uid,nid,'diagnostic',x.tg_id,txt) on conflict(receipt_id,event,recipient) do nothing;
     get diagnostics n=row_count; added:=added+n;
   end loop;
 end if;
 update public.rp_diag_state set status=p_status,code=p_code,checked_at=now(),
 generation=case when added>0 then g else a.generation end,
 alerted=case when p_status='healthy' then false else a.alerted or added>0 end
 where user_id=p_uid and component=p_component;
 return added;
end $$;
revoke all on function public.rp_diag_record(uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.rp_diag_record(uuid,text,text,text) to service_role;
create or replace function public.rp_notice_claim()
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.rp_receipt_notices%rowtype;
begin
 if coalesce((select value from public.rp_config where key='bot_notice_draft'),'')<>'draft' then return null; end if;
 update public.rp_receipt_notices set status='uncertain' where status='sending' and claimed_at<now()-interval '3 minutes';
 update public.rp_receipt_notices n set status='cancelled' where status='new' and not coalesce(case n.event when 'daily' then public.rp_daily_observer(n.user_id,n.recipient) when 'diagnostic' then public.rp_diag_observer(n.user_id,n.recipient) else public.rp_notice_observer(n.user_id,n.recipient) end,false);
 select * into r from public.rp_receipt_notices where status='new' and next_at<=now()
 order by created_at,case event when 'pending' then 0 else 1 end,id for update skip locked limit 1;
 if not found then return null; end if;
 update public.rp_receipt_notices set status='sending',attempts=attempts+1,claimed_at=now(),claim_token=gen_random_uuid() where id=r.id returning * into r;
 return jsonb_build_object('id',r.id,'user',r.user_id,'recipient',r.recipient,'message',r.message,'claim',r.claim_token,'event',r.event);
end $$;
revoke all on function public.rp_notice_claim() from public,anon,authenticated;
grant execute on function public.rp_notice_claim() to service_role;
commit;
