begin;
update public.rp_config set value='off' where key='bot_direct_receipt_draft';
drop trigger if exists rp_direct_receipt_notice_after on public.rp_receipts;
commit;
