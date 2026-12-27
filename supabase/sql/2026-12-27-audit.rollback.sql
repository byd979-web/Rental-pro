-- 🕓 Ким ўзгартирди: 1-босқични қайтариш. rp_docs га тегмайди.
drop trigger if exists rp_audit_trg on public.rp_docs;
drop function if exists public.rp_audit_fn();
drop function if exists public.rp_audit_short(jsonb);
-- журнални ҳам олиб ташлаш керак бўлса (эганинг рухсати билан): drop table if exists public.rp_audit;
