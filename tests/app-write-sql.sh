#!/usr/bin/env bash
# Қабул текшируви (01.01.2027): бот миграцияларининг ҲАР БИРИДАН кейин иловадан (authenticated) ёзиш ишлайдими.
# rp_docs га қўшилган триггер ҳуқуқ сўраб хато берса, илова тўлов, ҳайдовчи ва машинани умуман сақлай олмай қолади. Вақтинчалик PostgreSQL, ўйлаб топилган маълумот.
# Ишга тушириш: bash tests/app-write-sql.sh
set -euo pipefail
cd "$(dirname "$0")/.."
BIN=$(ls -d /usr/lib/postgresql/*/bin | sort -V | tail -1); DIR=$(mktemp -d); PORT=${PGTESTPORT:-54397}
RUN=(); if [ "$(id -u)" = 0 ]; then chown postgres "$DIR"; RUN=(runuser -u postgres --); fi
trap '"${RUN[@]}" "$BIN/pg_ctl" -D "$DIR/db" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$DIR"' EXIT
"${RUN[@]}" "$BIN/initdb" -D "$DIR/db" -U postgres -A trust -E UTF8 --locale=C >/dev/null
"${RUN[@]}" "$BIN/pg_ctl" -D "$DIR/db" -o "-p $PORT -k $DIR -c listen_addresses=''" -w start >/dev/null
P=(psql -X -q -v ON_ERROR_STOP=1 -h "$DIR" -p "$PORT" -U postgres)
"${P[@]}" -f tests/fixtures/payout-schema.sql
"${P[@]}" -c "create function auth.jwt() returns jsonb language sql stable as \$\$ select '{}'::jsonb \$\$; grant delete on rp_docs to authenticated; create policy d on rp_docs for delete to authenticated using (user_id = (select rp_ws()) and not (select rp_ro()))
" -c "alter default privileges in schema public grant all on tables to anon, authenticated, service_role; alter default privileges in schema public grant execute on functions to anon, authenticated, service_role"
O=11111111-1111-1111-1111-111111111111; n=0
# Эга ва ходим: қўшиш, ўзгартириш, ўчириш. Тўлов чекка боғланган, триггер айнан шундайларни кўради.
write() {
  for u in "$O" 22222222-2222-2222-2222-222222222222; do n=$((n+1))
    "${P[@]}" -At >"$DIR/out" 2>"$DIR/err" <<Q || { echo "FAIL $1: иловадан ёзиб бўлмади: $(grep -m1 ERROR "$DIR/err")"; exit 1; }
begin; set local request.uid='$u'; set local role authenticated;
insert into rp_docs(user_id,coll,id,data) select '$O', c, c||'$n', '{"kind":"in","amount":100,"receipt":"45000000-0000-0000-0000-000000000001"}' from unnest(array['ops','payouts','fines','drivers']) c;
update rp_docs set data=data||'{"note":"x"}' where id='ops$n'; delete from rp_docs where id='drivers$n'; commit;
Q
    [ "$("${P[@]}" -At -c "select count(*) from rp_docs where id in ('ops$n','payouts$n','fines$n')")" = 3 ] || { echo "FAIL $1: ёзув йўқ"; exit 1; }
  done; echo "ok $1: эга ва ходим иловадан ёза олади"
}
write 'миграциясиз'
S=supabase/sql
for f in 2026-12-27-audit 2026-12-29-receipt-decided-by 2026-12-31-{driver-tg,inbox,choice-commit,receipt-notices,legacy-notices,ingress-notices,doc-notices,direct-receipt-notices,payout-audit-notices} 2027-01-01-{daily-notices,diagnostics-notices,driver-new-notice}; do
  "${P[@]}" -f "$S/$f.sql" 2>"$DIR/err" || { cat "$DIR/err"; echo "FAIL $f қўйилмади"; exit 1; }; write "$f"
done
"${P[@]}" -c "insert into rp_config select k,'draft' from unnest(array['bot_notice_draft','bot_notice_legacy_draft','bot_direct_receipt_draft','bot_notice_payout_audit_draft','bot_docstore_draft','bot_docnotice_draft']) k on conflict(key) do update set value='draft'"
write 'ҳамма хабар калити ёқилганда'
