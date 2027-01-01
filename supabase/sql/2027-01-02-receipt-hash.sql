-- Prevent two receipt rows for byte-identical files, even with different Telegram IDs.
-- This is additive only: if historical duplicates exist, deployment must stop rather
-- than delete or merge historic receipt records. No group/archive settings are changed.
create unique index if not exists rp_receipts_workspace_file_hash_uq
on public.rp_receipts (user_id, (flags->>'hash'))
where (flags->>'hash') ~ '^[0-9a-f]{64}$';
