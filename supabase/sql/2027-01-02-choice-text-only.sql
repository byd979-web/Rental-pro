-- V57 draft: text-only approval binds visible forwarded driver ID atomically.
-- No live apply until owner explicitly approves.
-- Do not apply to realty-crm or enable bot_choice_commit without explicit owner approval.
-- Requires 2026-12-29-receipt-decided-by.sql. Existing rows are not migrated.
begin;
create or replace function public.rp_choice_commit(p_receipt uuid, p_actor text, p_rev integer)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  r public.rp_receipts%rowtype; f jsonb; doc jsonb; ledger jsonb;
  k text; target text; oid text; collname text; cid text; txn text; norm text;
  today date := (now() at time zone 'Asia/Tashkent')::date;
  stamp bigint := floor(extract(epoch from clock_timestamp()) * 1000);
  why text; recipient text; payer text; etype text; home_rate numeric; linked jsonb;
  result jsonb;
begin
  -- Fail closed: no owner fallback, only current shared staff explicitly on existing approval list.
  if not exists (
    select 1 from public.rp_allowed a
    where a.tg_id = p_actor and a.shared is true and (a.can_approve is true or a.role = 'owner')
      and a.tg_id = any(regexp_split_to_array(coalesce((select c.value from public.rp_config c where c.key = 'receipt_approvers'), ''), '[,[:space:]]+'))
  ) then return jsonb_build_object('ok',false,'code','forbidden'); end if;
  if coalesce((select value from public.rp_config where key='bot_choice_commit'),'') <> 'draft' then
    return jsonb_build_object('ok',false,'code','disabled');
  end if;
  select * into r from public.rp_receipts where id=p_receipt for update;
  if not found then return jsonb_build_object('ok',false,'code','no_receipt'); end if;
  if r.user_id is distinct from public.rp_owner_uid() then return jsonb_build_object('ok',false,'code','forbidden'); end if;
  f := coalesce(r.flags,'{}'::jsonb);
  if coalesce(f->>'choiceDraft','false') <> 'true' then return jsonb_build_object('ok',false,'code','not_choice'); end if;
  -- A retry of an already committed choice returns its existing result, not another operation.
  if r.status='approved' and f ? 'choiceLedger' then return jsonb_build_object('ok',true,'code','already','id',f->>'choiceLedger'); end if;
  if r.status <> 'pending' or r.contract_id is distinct from 'choice:' then
    return jsonb_build_object('ok',false,'code','decided');
  end if;
  if f->>'choiceRev' is distinct from p_rev::text then return jsonb_build_object('ok',false,'code','stale'); end if;
  if r.amount is null or r.amount <= 0 or r.amount > 9007199254740991 or r.amount <> trunc(r.amount) then
    return jsonb_build_object('ok',false,'code','bad_amount');
  end if;
  if (coalesce(f->>'clash','') not in ('','0','false') or f->>'low'='true') and coalesce(f->>'choiceAmountVerified','false')<>'true' then return jsonb_build_object('ok',false,'code','review_amount'); end if;
  if r.paid_date is null or r.paid_date > today then return jsonb_build_object('ok',false,'code','bad_date'); end if;
  if coalesce(f->>'currency','UZS') <> 'UZS' or f->>'state'='bad' then
    return jsonb_build_object('ok',false,'code','not_paid');
  end if;
  k:=f->>'choiceKind'; target:=f->>'choiceTarget';
  txn:=trim(coalesce(r.txn,'')); norm:=translate(regexp_replace(lower(txn),'[^a-z0-9]','','g'),'lio','110');
  -- Unknown transaction identity is a review case, not permission to guess.
  if length(norm)<4 then return jsonb_build_object('ok',false,'code','review_txn'); end if;
  perform pg_advisory_xact_lock(hashtextextended('rp_choice_commit:'||r.user_id::text,0));
  if exists (select 1 from public.rp_receipts o where o.user_id=r.user_id and o.id<>r.id and o.status='approved'
    and translate(regexp_replace(lower(coalesce(o.txn,'')),'[^a-z0-9]','','g'),'lio','110')=norm)
    or exists (select 1 from public.rp_docs d where d.user_id=r.user_id and d.coll in ('ops','payouts')
      and coalesce(d.data->>'void','false')<>'true'
      and (d.data->>'receipt'=r.id::text or translate(regexp_replace(lower(coalesce(d.data->>'txn','')),'[^a-z0-9]','','g'),'lio','110')=norm)) then
    return jsonb_build_object('ok',false,'code','duplicate');
  end if;
  -- OCR partial/alphanumeric identifiers that look alike require review. Distinct numeric IDs
  -- are not conflated, matching the existing txnRel rule.
  if exists (
    select 1 from public.rp_receipts o
    cross join lateral (select translate(regexp_replace(lower(coalesce(o.txn,'')),'[^a-z0-9]','','g'),'lio','110') as n) x
    where o.user_id=r.user_id and o.id<>r.id and o.status='approved' and least(length(x.n),length(norm))>=12
      and not (x.n ~ '^[0-9]+$' and norm ~ '^[0-9]+$')
      and (strpos(x.n,norm)>0 or strpos(norm,x.n)>0 or
        (length(x.n)=length(norm) and (select count(*) from generate_series(1,length(norm)) as g(j) where substr(norm,j,1)<>substr(x.n,j,1))<=3)))
    then return jsonb_build_object('ok',false,'code','review_possible'); end if;
  -- Existing entries without an operation identifier may be a manual payment of the same receipt.
  if exists (select 1 from public.rp_docs d where d.user_id=r.user_id and d.coll in ('ops','payouts')
     and coalesce(d.data->>'void','false')<>'true' and d.data->>'date'=r.paid_date::text
     and case when coalesce(d.data->>'amount','') ~ '^[0-9]+([.][0-9]+)?$' then (d.data->>'amount')::numeric=r.amount else false end
     and coalesce(d.data->>'txn','')=''
     and ((k='rent' and d.coll='ops' and d.data->>'kind'='in' and d.data->>'rental'=target)
       or (k='home' and d.coll='ops' and d.data->>'kind'='in' and d.data->>'contract'=target)
       or (k='payout' and d.coll='payouts' and d.data->>'investor'=target)
       or (k='expense' and d.coll='ops' and d.data->>'kind'='out' and d.data->>'vehicle'=target))) then
    return jsonb_build_object('ok',false,'code','review_possible');
  end if;
  why:=trim(coalesce(f->>'choicePurpose','')); recipient:=trim(coalesce(f->>'choiceRecipient',''));
  payer:=coalesce(f->>'choicePayer',''); etype:=trim(coalesce(f->>'choiceExpenseType',''));
  ledger:=jsonb_build_object('amount',r.amount,'date',r.paid_date,'method','Банк картаси','receipt',r.id,
    'txn',txn,'provider',r.provider,'ts',stamp,'by',p_actor,'note',left(concat_ws(' · ',nullif(why,''),'Чек (бот)','№'||txn),200));
  if r.paid_time is not null then ledger:=ledger||jsonb_build_object('time',left(r.paid_time,5)); end if;
  if k='rent' then
    select d.data into doc from public.rp_docs d where d.user_id=r.user_id and d.coll='rentals' and d.id=target and coalesce(d.data->>'void','false')<>'true';
    if doc is null or coalesce(doc->>'from','')='' or doc->>'from'>r.paid_date::text or (coalesce(doc->>'end','')<>'' and doc->>'end'<r.paid_date::text)
       or coalesce(doc->>'vehicle','')='' or coalesce(doc->>'driver','')='' then return jsonb_build_object('ok',false,'code','bad_target'); end if;
    -- Revalidate a Telegram-suggested relationship at commit, not just when the card was rendered.
    if f->>'choiceAuto'='true' then
      if not exists (select 1 from public.rp_driver_tg t where t.user_id=r.user_id and t.tg_id=r.origin_tg and t.driver=doc->>'driver' and t.unlinked_at is null)
        or (select count(*) from public.rp_docs d where d.user_id=r.user_id and d.coll='rentals' and d.data->>'driver'=doc->>'driver'
           and coalesce(d.data->>'void','false')<>'true' and d.data->>'from'<=r.paid_date::text and (coalesce(d.data->>'end','')='' or d.data->>'end'>=r.paid_date::text))<>1 then
        return jsonb_build_object('ok',false,'code','stale_driver');
      end if;
    end if;
    -- In text-only mode the final confirmation is also explicit approval of
    -- the shown first sender binding. Never move an already linked different driver.
    if coalesce((select value from public.rp_config where key='bot_choice_text_only_draft'),'')='draft'
      and f->>'textFlow'='true' and r.origin_type='user' and r.origin_tg is not null
      and coalesce(f->>'choiceAuto','false')<>'true' and coalesce(f->>'choiceLinked','false')<>'true' then
      linked:=public.rp_driver_tg_set(r.user_id,r.origin_tg,doc->>'driver','',p_actor,f->>'oname',r.id,'V57 approved receipt');
      if coalesce(linked->>'ok','false')<>'true' then return jsonb_build_object('ok',false,'code','link_conflict'); end if;
      f:=f||jsonb_build_object('choiceLinked',true,'choiceAuto',true);
    end if;
    cid:='r:'||target; collname:='ops'; oid:='rc_'||r.id;
    ledger:=ledger||jsonb_build_object('kind','in','type','Автомобиль ижараси','rental',target,'vehicle',doc->>'vehicle','usdRate',0);
  elsif k='home' then
    if coalesce((select value from public.rp_config where key='bot_choice_home_draft'),'')<>'draft' then return jsonb_build_object('ok',false,'code','disabled'); end if;
    select d.data into doc from public.rp_docs d where d.user_id=r.user_id and d.coll='contracts' and d.id=target and coalesce(d.data->>'void','false')<>'true';
    if doc is null or coalesce(doc->>'start','')='' or doc->>'start'>r.paid_date::text or (coalesce(doc->>'end','')<>'' and doc->>'end'<r.paid_date::text)
      or coalesce(doc->>'property','')='' or not exists(select 1 from public.rp_docs d where d.user_id=r.user_id and d.coll='properties' and d.id=doc->>'property' and coalesce(d.data->>'void','false')<>'true')
      or coalesce(doc->>'rent','') !~ '^[0-9]+([.][0-9]+)?$' then return jsonb_build_object('ok',false,'code','bad_target'); end if;
    if (doc->>'rent')::numeric<=0 then return jsonb_build_object('ok',false,'code','bad_target'); end if;
    if coalesce(f->>'choiceHomeExact','false')<>'true' or f->>'choiceHomeRateDate' is distinct from r.paid_date::text
      or coalesce(f->>'choiceHomeRate','') !~ '^[0-9]{1,8}([.][0-9]{1,8})?$' then return jsonb_build_object('ok',false,'code','review_rate'); end if;
    home_rate:=(f->>'choiceHomeRate')::numeric;
    if home_rate<=0 then return jsonb_build_object('ok',false,'code','review_rate'); end if;
    cid:='c:'||target; collname:='ops'; oid:='rc_'||r.id;
    ledger:=ledger||jsonb_build_object('kind','in','type','Ижара','contract',target,'property',doc->>'property','usdRate',home_rate,'usd',round(r.amount/home_rate,2));
  elsif k='payout' then
    if not exists (select 1 from public.rp_docs d where d.user_id=r.user_id and d.coll='investors' and d.id=target and coalesce(d.data->>'void','false')<>'true') then
      return jsonb_build_object('ok',false,'code','bad_target');
    end if;
    if recipient='' or why='' then return jsonb_build_object('ok',false,'code','missing_fields'); end if;
    cid:='payout:'||target; collname:='payouts'; oid:='po_'||r.id;
    ledger:=ledger||jsonb_build_object('investor',target,'to',left(recipient,200),'reason',left(why,300),'what','Инвесторга пул','created',today);
    if nullif(f->>'choiceInstruction','') is not null then
      ledger:=ledger||jsonb_build_object('instruction',left(f->>'choiceInstruction',300),'note',left(concat_ws(' · ','Асл изоҳ: '||left(f->>'choiceInstruction',300),'Чек (бот)','№'||txn),500));
    end if;
  elsif k='expense' then
    if not exists (select 1 from public.rp_docs d where d.user_id=r.user_id and d.coll='vehicles' and d.id=target and coalesce(d.data->>'void','false')<>'true') then
      return jsonb_build_object('ok',false,'code','bad_target');
    end if;
    if payer not in ('owner','investor') or etype='' or why='' then return jsonb_build_object('ok',false,'code','missing_fields'); end if;
    cid:='car:'||target; collname:='ops'; oid:='cx_'||r.id;
    ledger:=ledger||jsonb_build_object('kind','out','type',left(etype,80),'vehicle',target,'payer',payer,'capex',false,'usdRate',0);
  else return jsonb_build_object('ok',false,'code','bad_kind'); end if;
  -- All three writes are in one database transaction. Any constraint/storage error rolls all back.
  insert into public.rp_docs(user_id,coll,id,data) values(r.user_id,collname,oid,ledger);
  insert into public.rp_docs(user_id,coll,id,data) values(r.user_id,'audit','choice_'||r.id,
    jsonb_build_object('at',now(),'actor',p_actor,'action','receipt.approve','receipt',r.id,'operation',oid,'amount',r.amount,'kind',k,'target',target));
  update public.rp_receipts set status='approved',decided_at=now(),decided_by=p_actor,contract_id=cid,
    flags=f||jsonb_build_object('choiceLedger',oid,'choiceRev',p_rev+1,'by',p_actor)
    where id=r.id;
  return jsonb_build_object('ok',true,'code','written','id',oid);
end $$;
revoke all on function public.rp_choice_commit(uuid,text,integer) from public, anon, authenticated;
grant execute on function public.rp_choice_commit(uuid,text,integer) to service_role;
commit;
