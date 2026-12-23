-- Инвестор чеки ўзгаришини қайтариш. Аввал rp-bot ва иловани эски версияга қайтаринг.
-- payouts ва чекларга тегмайди. rp_audit жадвали тарих учун қолдирилади.
begin;
drop trigger if exists rp_audit_docs on public.rp_docs;
drop function if exists public.rp_audit_docs();
drop function if exists public.rp_payout_decide(uuid, text, text, boolean);
drop function if exists public.rp_payout_auto(boolean);
drop function if exists public.rp_payout_commit(uuid, text, text, boolean, boolean);
drop function if exists public.rp_payout_reject(uuid, text);
drop function if exists public.rp_payout_fail(uuid, text);
drop function if exists public.rp_can_approve(text);
drop function if exists public.rp_txn_key(text);
-- эски бот 'error' ҳолатини билмайди: тугма яна ишлаши учун кутилаётганга қайтарилади
update public.rp_receipts set status = 'pending' where status = 'error';
commit;
