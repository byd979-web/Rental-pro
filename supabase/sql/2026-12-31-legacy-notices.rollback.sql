begin;
drop trigger if exists rp_legacy_receipt_notice_after on public.rp_receipts;
drop trigger if exists rp_legacy_ledger_notice_after on public.rp_docs;
drop trigger if exists rp_legacy_ledger_notice_insert on public.rp_docs;
drop trigger if exists rp_legacy_ledger_notice_update on public.rp_docs;
-- Leave private durable history intact; switch off this draft before rollback.
update public.rp_config set value='off' where key='bot_notice_legacy_draft';
commit;
