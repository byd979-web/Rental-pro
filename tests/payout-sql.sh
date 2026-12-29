#!/usr/bin/env bash
# Инвестор чеки SQL функциялари: вақтинчалик PostgreSQL'да, ўйлаб топилган маълумот билан. Ҳақиқий базага уланмайди.
# Ишга тушириш: bash tests/payout-sql.sh
set -euo pipefail
cd "$(dirname "$0")/.."
BIN=$(ls -d /usr/lib/postgresql/*/bin | sort -V | tail -1); DIR=$(mktemp -d); PORT=${PGTESTPORT:-54399}
RUN=(); if [ "$(id -u)" = 0 ]; then chown postgres "$DIR"; RUN=(runuser -u postgres --); fi
trap '"${RUN[@]}" "$BIN/pg_ctl" -D "$DIR/db" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$DIR"' EXIT
"${RUN[@]}" "$BIN/initdb" -D "$DIR/db" -U postgres -A trust -E UTF8 --locale=C >/dev/null
"${RUN[@]}" "$BIN/pg_ctl" -D "$DIR/db" -o "-p $PORT -k $DIR -c listen_addresses=''" -w start >/dev/null
P=(psql -X -q -v ON_ERROR_STOP=1 -h "$DIR" -p "$PORT" -U postgres)
"${P[@]}" -f tests/fixtures/payout-schema.sql
"${P[@]}" -f supabase/sql/2026-12-23-investor-payout.sql
"${P[@]}" -f supabase/sql/2026-12-23-investor-payout.sql 2>/dev/null # иккинчи марта қўйилса ҳам хато бермайди
"${P[@]}" -f tests/payout.sql
# Икки телефон бир вақтда: битта чек, икки уланиш
"${P[@]}" -c "insert into rp_receipts(id,user_id,contract_id,status,amount,paid_date,txn) values('00000000-0000-0000-0000-0000000000aa','11111111-1111-1111-1111-111111111111','payout:i1','pending',77000,'2026-12-01','RACE-0001')"
for n in 1 2 3 4 5 6; do "${P[@]}" -At -c "set role service_role; select rp_payout_commit('00000000-0000-0000-0000-0000000000aa','1000','i1')->>'code'" & done > "$DIR/race"; wait
[ "$(grep -c '^written$' "$DIR/race")" = 1 ] && [ "$(grep -c '^already$' "$DIR/race")" = 5 ] || { echo "FAIL пойга: $(sort "$DIR/race" | uniq -c)"; exit 1; }
[ "$("${P[@]}" -At -c "select count(*) from rp_docs where coll='payouts' and data->>'receipt'='00000000-0000-0000-0000-0000000000aa'")" = 1 ] || { echo 'FAIL пойга: ёзувлар сони'; exit 1; }
echo 'ok 6 та бир вақтдаги тасдиқ: 1 та ёзув'
# Захира ва тиклаш: ҳамма ёзув қайтади, йиғинди бир хил
SUM="select count(*)||':'||coalesce(sum((data->>'amount')::numeric),0)||':'||md5(string_agg(coll||id||data::text,'|' order by coll,id)) from rp_docs"
A=$("${P[@]}" -At -c "$SUM"); "$BIN/pg_dump" -h "$DIR" -p "$PORT" -U postgres -Fc postgres > "$DIR/b.dump"
"${P[@]}" -c 'create database restored'; "$BIN/pg_restore" -h "$DIR" -p "$PORT" -U postgres -d restored "$DIR/b.dump"
[ "$A" = "$("${P[@]}" -d restored -At -c "$SUM")" ] || { echo 'FAIL захирадан тиклаш'; exit 1; }
echo 'ok захира ва тиклаш бир хил'
"${P[@]}" -f supabase/sql/2026-12-23-investor-payout.rollback.sql
[ "$A" = "$("${P[@]}" -At -c "$SUM")" ] || { echo 'FAIL қайтариш маълумотни ўзгартирди'; exit 1; }
echo 'ok қайтариш файли ёзувларга тегмайди'

# A6 in an independent database inside the disposable cluster.
"${P[@]}" -c "create database a6"
P+=(-d a6)
sed "s/create role anon; create role authenticated; create role service_role bypassrls;//" tests/fixtures/payout-schema.sql | "${P[@]}"
"${P[@]}" -f supabase/sql/2026-12-23-investor-payout.sql
"${P[@]}" -c "set rp.verified_primary='2000'; set rp.verified_secondary='3000'" -f supabase/sql/2026-12-29-receipt-roles.sql
"${P[@]}" -f tests/receipt-roles.sql
"${P[@]}" -c "insert into rp_receipts(id,user_id,contract_id,status,amount,paid_date,txn) values('00000000-0000-0000-0000-0000000000cc','11111111-1111-1111-1111-111111111111','payout:i1','pending',78000,'2026-12-01','RACE-0002')"
for n in 2000 3000 2000 3000 2000 3000; do
  "${P[@]}" -At -c "set role service_role; set request.headers='{\"x-rp-tg\":\"$n\"}'; select rp_payout_commit('00000000-0000-0000-0000-0000000000cc','$n','i1')->>'code'" &
done > "$DIR/race"; wait
[ "$(grep -c '^written$' "$DIR/race")" = 1 ] && [ "$(grep -c '^already$' "$DIR/race")" = 5 ] || { echo "FAIL пойга: $(sort "$DIR/race" | uniq -c)"; exit 1; }
[ "$("${P[@]}" -At -c "select count(*) from rp_docs where coll='payouts' and data->>'receipt'='00000000-0000-0000-0000-0000000000cc'")" = 1 ] || { echo 'FAIL пойга: ёзувлар сони'; exit 1; }
"${P[@]}" -f supabase/sql/2026-12-29-receipt-roles.rollback.sql
echo 'A6 SQL OK'
