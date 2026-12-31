-- 48B-2: private proof of card attachment after backend verified Storage bytes + row.
-- Separate stage only; not a claim of group/channel delivery. Draft flags OFF live.
begin;
create table if not exists public.rp_doc_notice_proof (
 user_id uuid not null, doc_id text not null, actor text not null, source_mid bigint not null,
 sha text not null check(sha ~ '^[0-9a-f]{64}$'), link text not null, kind text not null,
 card_at timestamptz not null default now(), group_at timestamptz, channel_at timestamptz,
 primary key(user_id,doc_id)
);
alter table public.rp_doc_notice_proof enable row level security;
revoke all on public.rp_doc_notice_proof from public,anon,authenticated,service_role;
grant select,insert,update on public.rp_doc_notice_proof to service_role;
create or replace function public.rp_document_card_notice(p_uid uuid,p_doc text,p_actor text,p_mid bigint,p_link text,p_kind text,p_sha text,p_result text)
returns integer language plpgsql security invoker set search_path='' as $$
declare d jsonb; target text; plate_hint text; label text; txt text; notice_key uuid; x record; n integer; added integer:=0;
begin
 if current_user not in ('service_role','postgres') or coalesce((select value from public.rp_config where key='bot_docnotice_draft'),'')<>'draft' or coalesce((select value from public.rp_config where key='bot_docstore_draft'),'')<>'draft' or not public.rp_legacy_notice_enabled() or not public.rp_legacy_notice_actor(p_actor) then return 0; end if;
 if p_uid is distinct from public.rp_owner_uid() or p_mid is null or p_mid<=0 or p_sha !~ '^[0-9a-f]{64}$' or p_result not in ('new','dup') or p_doc is null or length(p_doc)>100 then return 0; end if;
 -- The calling backend already downloaded bytes and compared SHA256. Re-check its exact row and target.
 select r.data into d from public.rp_docs r where r.user_id=p_uid and r.coll='documents' and r.id=p_doc;
 if d is null or d->>'asset' is distinct from p_doc or d->>'link' is distinct from p_link or d->>'kind' is distinct from p_kind or d->>'sha256' is distinct from p_sha or d->>'src' is distinct from 'bot' or coalesce(d->>'void','false')='true' then return 0; end if;
 if p_link like 'v:%' then select r.data->>'plate' into target from public.rp_docs r where r.user_id=p_uid and r.coll='vehicles' and r.id=substring(p_link from 3) and coalesce(r.data->>'void','false')<>'true';
 elsif p_link like 'd:%' then select r.data->>'name' into target from public.rp_docs r where r.user_id=p_uid and r.coll='drivers' and r.id=substring(p_link from 3) and coalesce(r.data->>'void','false')<>'true';
 elsif p_link like 'p:%' then select r.data->>'name' into target from public.rp_docs r where r.user_id=p_uid and r.coll='properties' and r.id=substring(p_link from 3) and coalesce(r.data->>'void','false')<>'true';
 elsif p_link like 'c:%' then select 'Ижара шартномаси' into target from public.rp_docs r where r.user_id=p_uid and r.coll='contracts' and r.id=substring(p_link from 3) and coalesce(r.data->>'void','false')<>'true';
 else return 0; end if;
 if nullif(trim(coalesce(target,'')),'') is null then return 0; end if;
 if p_link like 'v:%' then
   plate_hint:=substring(case when length(regexp_replace(target,'[[:space:]]','','g'))>3 then regexp_replace(regexp_replace(target,'[[:space:]]','','g'),'^[0-9]{2}','') else target end from '[0-9]{3}');
   if plate_hint is not null and position(plate_hint in public.rp_notice_clean(target))=0 then target:=plate_hint; end if;
 end if;
 label:=case when p_kind in ('Лицензия','Ишончнома','Жавобгарлик','Суғурта','Суғурта (ОСАГО)','Шартнома','Тилхат','Техпаспорт','Техпаспорт (орқа)','Гувоҳнома','Гувоҳнома (орқа)','Паспорт','Фото','Ҳужжат','Техкўрик','Тонировка','Ҳисоблагич','Штраф') then p_kind else 'Ҳужжат' end;
 -- Server-only durable proof: later group/archive workers must use this, not client-supplied fields.
 insert into public.rp_doc_notice_proof(user_id,doc_id,actor,source_mid,sha,link,kind) values(p_uid,p_doc,p_actor,p_mid,p_sha,p_link,label)
 on conflict(user_id,doc_id) do nothing;
 if not exists(select 1 from public.rp_doc_notice_proof p where p.user_id=p_uid and p.doc_id=p_doc and p.sha=p_sha and p.link=p_link) then return 0; end if;
 notice_key:=md5('rp-doc-card:'||p_uid::text||':'||p_actor||':'||p_mid::text||':'||p_doc)::uuid;
 txt:=case when p_result='dup' then 'ℹ️ Муҳаммадали юборди — файл карточкада аввал сақланган, такрорланмади' else '✅ Муҳаммадали ҳужжат қўшди — Карточкага сақланди' end||E'\n'||case when p_link like 'v:%' then 'Машина: ' when p_link like 'd:%' then 'Ҳайдовчи: ' else 'Объект: ' end||public.rp_notice_clean(target)||E'\n'||'Ҳужжат: '||label||E'\n'||'Гуруҳ ва канал нусхалари ҳали тасдиқланмаган.'||E'\n'||to_char(now() at time zone 'Asia/Tashkent','DD.MM.YYYY HH24:MI');
 for x in select a.tg_id from public.rp_allowed a where public.rp_notice_observer(p_uid,a.tg_id) loop
   insert into public.rp_receipt_notices(user_id,receipt_id,event,recipient,message) values(p_uid,notice_key,'approved',x.tg_id,txt) on conflict(receipt_id,event,recipient) do nothing;
   get diagnostics n=row_count; added:=added+n;
 end loop;
 return added;
end $$;
revoke all on function public.rp_document_card_notice(uuid,text,text,bigint,text,text,text,text) from public,anon,authenticated;
grant execute on function public.rp_document_card_notice(uuid,text,text,bigint,text,text,text,text) to service_role;
commit;
