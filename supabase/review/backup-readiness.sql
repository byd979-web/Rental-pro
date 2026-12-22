-- Read-only report. Never return customer records, cron command text or credentials.
begin read only;
select n.nspname,c.relname,c.relrowsecurity as rls_enabled,
 (select count(*) from pg_policy p where p.polrelid=c.oid) as policy_count,
 has_table_privilege('anon',c.oid,'SELECT') as anon_select_grant,
 has_table_privilege('authenticated',c.oid,'DELETE') as client_delete_grant
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where c.relkind in ('r','p') and
 ((n.nspname='public' and left(c.relname,3)='rp_') or (n.nspname='storage' and c.relname='objects'))
order by 1,2;
select n.nspname,p.proname,p.prosecdef as security_definer,
 has_function_privilege('anon',p.oid,'EXECUTE') as anon_exec,
 has_function_privilege('authenticated',p.oid,'EXECUTE') as client_exec
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and left(p.proname,3)='rp_' order by 2;
select expected.id,b.id is not null as present,b.public as public_access
from (values ('rp-files'),('rp-backups')) expected(id)
left join storage.buckets b on b.id=expected.id;
select to_regclass('cron.job') is not null as cron_catalog_present;
-- An enabled RLS flag alone does not establish tenant isolation.
rollback;
