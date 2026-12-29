-- A6 ни қайтариш: аввал ботни олдинги версияга қайтаринг, кейин:
delete from public.rp_config where key = 'receipt_approvers';
alter table public.rp_receipts drop column if exists decided_by;
