-- V58: exact resend by a current approver can reopen an unbooked legacy owner/staff receipt. No payment write.
-- Deploy only together with the tested bot review UI and owner-approved flag.
begin;
create or replace function public.rp_choice_resend_review(p_receipt uuid,p_actor text,p_rev integer)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.rp_receipts%rowtype; f jsonb; norm text; original_actor text;
begin
 if not public.rp_legacy_notice_actor(p_actor) or coalesce((select value from public.rp_config where key='bot_choice_draft'),'')<>'draft' or coalesce((select value from public.rp_config where key='bot_choice_text_only_draft'),'')<>'draft' then return jsonb_build_object('ok',false,'code','forbidden'); end if;
 select * into r from public.rp_receipts where id=p_receipt for update;
 if not found or r.user_id is distinct from public.rp_owner_uid() then return jsonb_build_object('ok',false,'code','forbidden'); end if;
 f:=coalesce(r.flags,'{}'::jsonb);
 if not coalesce((r.status in ('pending','error','rejected') and (r.contract_id like 'payout:%' or (r.status='rejected' and f->>'choiceDraft'='true'))),false) or f ? 'auto' or f ? 'choiceLedger' or coalesce(f->>'choiceRev','0')<>p_rev::text then return jsonb_build_object('ok',false,'code','not_reviewable'); end if;
 original_actor:=coalesce(nullif(f->>'noticeSubmitter',''),r.chat_id::text);
 -- Older records predate decided_by. Only a known workspace owner or current
 -- approver as original sender is accepted. An unknown source is never reassigned.
 if not (public.rp_legacy_notice_actor(original_actor) or exists(select 1 from public.rp_allowed a where a.tg_id=original_actor and a.role='owner')) or
    (r.status='rejected' and r.decided_by is not null and not (public.rp_legacy_notice_actor(r.decided_by) or exists(select 1 from public.rp_allowed a where a.tg_id=r.decided_by and a.role='owner'))) then
   return jsonb_build_object('ok',false,'code','not_staff_receipt');
 end if;
 perform pg_advisory_xact_lock(hashtextextended('rp_choice_commit:'||r.user_id::text,0));
 if exists(select 1 from public.rp_docs d where d.user_id=r.user_id and d.coll in('ops','payouts') and (d.data->>'receipt'=r.id::text or d.id in ('rc_'||r.id,'cx_'||r.id,'po_'||r.id) or starts_with(d.id,'rc_'||r.id||'_') or starts_with(d.id,'kx_'||r.id||'_'))) then return jsonb_build_object('ok',false,'code','ledger_exists'); end if;
 norm:=translate(regexp_replace(lower(coalesce(r.txn,'')),'[^a-z0-9]','','g'),'lio','110');
 if length(norm)>=4 and exists(select 1 from public.rp_receipts o where o.user_id=r.user_id and o.id<>r.id and o.status='approved' and translate(regexp_replace(lower(coalesce(o.txn,'')),'[^a-z0-9]','','g'),'lio','110')=norm) then return jsonb_build_object('ok',false,'code','duplicate'); end if;
 -- Keep the original receipt, file, OCR, transaction and prior decision history.
 f:=(f - array['choiceKind','choiceTarget','choiceAuto','choiceLinked','choiceCards','choiceCardRevs','choiceAmountVerified','choiceRecipient','choicePurpose','choiceExpenseType','choicePayer','choiceTextCards','choicePromptMids','choiceMenu','choiceHomeExact','choiceHomeRate','choiceHomeRateDate','choiceInstruction','choicePossibleReviewed']) || jsonb_build_object('choiceDraft',true,'textFlow',coalesce((select value from public.rp_config where key='bot_choice_text_draft'),'')='draft','choiceRev',p_rev+1,'choiceBy',p_actor,'kind','bsh','what','Тоифа танланмаган','fwd',false,'manual',false,'reviewHistory',coalesce(f->'reviewHistory','[]'::jsonb)||jsonb_build_array(jsonb_build_object('status',r.status,'contract',r.contract_id,'decided_by',r.decided_by,'decided_at',r.decided_at,'reviewed_by',p_actor,'at',now())));
 update public.rp_receipts set status='pending',contract_id='choice:',flags=f,decided_at=null,decided_by=null where id=r.id;
 return jsonb_build_object('ok',true,'code','review_opened');
end $$;
revoke all on function public.rp_choice_resend_review(uuid,text,integer) from public, anon, authenticated;
grant execute on function public.rp_choice_resend_review(uuid,text,integer) to service_role;
commit;
