begin;
update public.rp_config set value='off' where key='bot_notice_ingress_draft';
drop trigger if exists rp_notice_ingress_dedupe_before on public.rp_receipt_notices;
-- Preserve queued/sent notices and original documents.
commit;
