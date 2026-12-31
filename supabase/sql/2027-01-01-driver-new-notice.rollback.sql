-- Disable only this new path, preserve drivers and historical outbox.
begin;
update public.rp_config set value='off' where key='bot_driver_notice_draft';
update public.rp_receipt_notices set status='cancelled' where event='driver_new' and status='new';
commit;
