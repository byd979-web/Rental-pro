-- 2026-12-31-driver-tg.sql ни қайтариш. Аввал rp_config «bot_fwd» калити ўчирилади (бот эски йўлга қайтади).
-- Боғланишлар, уларнинг тарихи ва чекдаги жўнатувчи ЎЧИРИЛМАЙДИ: жадвал ва устунлар қолади, фақат ёзиш функцияси олинади.
begin;
drop function if exists public.rp_driver_tg_set(uuid, text, text, text, text, text, uuid, text);
commit;
