begin;
update public.rp_config set value='off' where key='bot_docnotice_draft';
-- Keep proof history, pending notices and document records. No file deletion.
commit;
