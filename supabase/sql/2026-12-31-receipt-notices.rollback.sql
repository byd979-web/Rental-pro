-- Disable bot_notice_draft first. Preserve queued/sent/uncertain notification history.
drop trigger if exists rp_receipt_notice_after on public.rp_receipts;
drop function if exists public.rp_enqueue_receipt_notice();
drop function if exists public.rp_notice_claim();
drop function if exists public.rp_notice_finish(uuid,uuid,text,bigint,integer);
drop function if exists public.rp_notice_clean(text);
drop function if exists public.rp_notice_observer(uuid,text);
