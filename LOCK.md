# LOCK
holder: Claude
branch: claude/release-v331
since: 2026-12-29 11:02 Тошкент
task: эга «Тайёрла» — байрам (PR 73) жонлига тайёрлаш. Базага rp_fleet_days жадвали ва rp_claim_fleet_day функцияси қўшилди (11:00). v331 = main + PR 73. Жонлига алоҳида «ҳа» керак.
db rollback: drop function public.rp_claim_fleet_day(date); drop table public.rp_fleet_days;
checkpoint: main 51668f2
