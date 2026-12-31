-- Disable only diagnostics and cancel queued unsent alerts; keep state and history.
begin;
update public.rp_config set value='off' where key='bot_diag_draft';
update public.rp_receipt_notices set status='cancelled' where event='diagnostic' and status='new';
commit;
