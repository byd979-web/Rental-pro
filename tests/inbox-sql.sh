#!/usr/bin/env bash
# 44-иш: rp_inbox жадвали ва ҳуқуқлари вақтинчалик PostgreSQL'да, ўйлаб топилган маълумот билан. Ҳақиқий базага уланмайди.
# Ишга тушириш: bash tests/inbox-sql.sh
set -euo pipefail
cd "$(dirname "$0")/.."
BIN=$(ls -d /usr/lib/postgresql/*/bin | sort -V | tail -1); DIR=$(mktemp -d); PORT=${PGTESTPORT:-54399}
RUN=(); if [ "$(id -u)" = 0 ]; then chown postgres "$DIR"; RUN=(runuser -u postgres --); fi
trap '"${RUN[@]}" "$BIN/pg_ctl" -D "$DIR/db" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$DIR"' EXIT
"${RUN[@]}" "$BIN/initdb" -D "$DIR/db" -U postgres -A trust -E UTF8 --locale=C >/dev/null
"${RUN[@]}" "$BIN/pg_ctl" -D "$DIR/db" -o "-p $PORT -k $DIR -c listen_addresses=''" -w start >/dev/null
P=(psql -X -q -v ON_ERROR_STOP=1 -h "$DIR" -p "$PORT" -U postgres)
bad() { echo "FAIL $1"; exit 1; }
deny() { if "${P[@]}" -At -c "$2" >/dev/null 2>&1; then bad "$1"; else echo "ok $1"; fi; }
"${P[@]}" -f tests/fixtures/payout-schema.sql
"${P[@]}" -c "alter default privileges in schema public grant all on tables to anon, authenticated, service_role"
SUM="select (select md5(string_agg(coll||id||data::text,'|' order by coll,id)) from rp_docs)||(select count(*) from rp_receipts)"
A=$("${P[@]}" -At -c "$SUM")
"${P[@]}" -f supabase/sql/2026-12-31-inbox.sql; "${P[@]}" -f supabase/sql/2026-12-31-inbox.sql 2>/dev/null
[ "$A" = "$("${P[@]}" -At -c "$SUM")" ] || bad 'миграция эски ёзувга тегди'
echo 'ok миграция эски ёзувларга тегмайди, икки марта қўйса бўлади'
INS="insert into rp_inbox(id,chat_id,message_id,from_tg,file,upd) values(gen_random_uuid(),2000,1,'2000','{}','{\"x\":1}')"
"${P[@]}" -c "set role service_role; $INS"; echo 'ok бот навбатга ёза олади'
deny 'бир хабар икки марта навбатга тушмайди' "set role service_role; $INS"
for r in anon authenticated; do deny "$r навбатни ўқий олмайди" "set role $r; select count(*) from rp_inbox"; deny "$r навбатга ёза олмайди" "set role $r; ${INS/2000,1/2000,2}"; done
deny 'бот навбат қаторини ўчира олмайди' "set role service_role; delete from rp_inbox"
deny 'тугаган ишда хабар матни қолмайди' "set role service_role; update rp_inbox set status='done'"
[ "$("${P[@]}" -At -c "select relrowsecurity from pg_class where relname='rp_inbox'")" = t ] || bad 'RLS ёқилмаган'; echo 'ok RLS ёқилган'
for i in 1 2 3 4 5 6; do "${P[@]}" -At -c "set role service_role; update rp_inbox set status='work',tries=1 where message_id=1 and tries=0 and status='new' returning 'got'" & done > "$DIR/race"; wait
[ "$(grep -c '^got$' "$DIR/race")" = 1 ] || bad 'пойга: битта ишни бир нечта ишловчи олди'; echo 'ok 6 та ишловчи бир вақтда: ишни биттаси олади'
if "${P[@]}" -f supabase/sql/2026-12-31-inbox.rollback.sql >/dev/null 2>&1; then bad 'тугамаган иш борида қайтариш ўтиб кетди'; fi; echo 'ok тугамаган иш борида қайтариш тўхтайди'
"${P[@]}" -c "update rp_inbox set status='done',upd=null"; "${P[@]}" -f supabase/sql/2026-12-31-inbox.rollback.sql
[ "$("${P[@]}" -At -c 'select count(*) from rp_inbox')" = 1 ] || bad 'қайтариш тарихни ўчирди'
deny 'қайтаргандан кейин бот навбатга ёзмайди (эски йўл)' "set role service_role; ${INS/2000,1/2000,3}"
"${P[@]}" -f supabase/sql/2026-12-31-inbox.sql 2>/dev/null; "${P[@]}" -c "set role service_role; ${INS/2000,1/2000,4}"; echo 'ok қайта қўйса, яна ишлайди'
