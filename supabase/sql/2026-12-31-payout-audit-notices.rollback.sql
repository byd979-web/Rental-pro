-- Disable only the observer; never erase audit or notice history.
begin;
update public.rp_config set value='off' where key='bot_notice_payout_audit_draft';
drop trigger if exists rp_payout_audit_notice_after on public.rp_audit;
drop function if exists public.rp_payout_audit_notice_trigger();
commit;
