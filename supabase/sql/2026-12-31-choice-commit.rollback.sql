-- Switch bot_choice_commit OFF and drain any pending confirmations before removing this RPC.
-- Do not delete confirmed receipts, operations, payouts or their audit history.
drop function if exists public.rp_choice_commit(uuid,text,integer);
