#!/usr/bin/env bash
# 43-иш: rp_driver_tg жадвали, ҳуқуқлари ва rp_driver_tg_set вақтинчалик PostgreSQL'да, ўйлаб топилган маълумот билан. Ҳақиқий базага уланмайди.
# Ишга тушириш: bash tests/tgid-sql.sh
set -euo pipefail
cd "$(dirname "$0")/.."
BIN=$(ls -d /usr/lib/postgresql/*/bin | sort -V | tail -1); DIR=$(mktemp -d); PORT=${PGTESTPORT:-54398}
RUN=(); if [ "$(id -u)" = 0 ]; then chown postgres "$DIR"; RUN=(runuser -u postgres --); fi
trap '"${RUN[@]}" "$BIN/pg_ctl" -D "$DIR/db" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$DIR"' EXIT
"${RUN[@]}" "$BIN/initdb" -D "$DIR/db" -U postgres -A trust -E UTF8 --locale=C >/dev/null
"${RUN[@]}" "$BIN/pg_ctl" -D "$DIR/db" -o "-p $PORT -k $DIR -c listen_addresses=''" -w start >/dev/null
P=(psql -X -q -v ON_ERROR_STOP=1 -h "$DIR" -p "$PORT" -U postgres)
"${P[@]}" -f tests/fixtures/payout-schema.sql
# Supabase'даги каби: янги жадвалга одатда ҳамма ҳуқуқ берилади, миграция уни ўзи ёпиши керак
"${P[@]}" -c "alter default privileges in schema public grant all on tables to anon, authenticated, service_role; alter default privileges in schema public grant execute on functions to anon, authenticated, service_role; insert into rp_receipts(user_id,contract_id,amount) values('11111111-1111-1111-1111-111111111111','r:eski',5000)"
SUM="select (select md5(string_agg(coll||id||data::text,'|' order by coll,id)) from rp_docs)||(select md5(string_agg(id::text||contract_id||amount,'|' order by id)) from rp_receipts)"
A=$("${P[@]}" -At -c "$SUM")
"${P[@]}" -f supabase/sql/2026-12-31-driver-tg.sql
"${P[@]}" -f supabase/sql/2026-12-31-driver-tg.sql 2>/dev/null # иккинчи марта қўйилса ҳам хато бермайди
[ "$A" = "$("${P[@]}" -At -c "$SUM")" ] || { echo 'FAIL миграция эски ёзувга тегди'; exit 1; }
echo 'ok миграция эски ёзувларга тегмайди, икки марта қўйса бўлади'
"${P[@]}" -f tests/tgid.sql
# Икки телефон бир вақтда битта аккаунтни икки ҳайдовчига боғласа: биттаси ўтади
for d in d1 d2 d1 d2 d1 d2; do "${P[@]}" -At -c "set role service_role; select rp_driver_tg_set('11111111-1111-1111-1111-111111111111','7999','$d','','2000')->>'code'" & done > "$DIR/race"; wait
[ "$(grep -c '^linked$' "$DIR/race")" = 1 ] && [ "$("${P[@]}" -At -c "select count(*) from rp_driver_tg where tg_id='7999'")" = 1 ] || { echo "FAIL пойга: $(sort "$DIR/race" | uniq -c)"; exit 1; }
echo 'ok бир вақтда 6 та боғлаш: битта ёзув'
N=$("${P[@]}" -At -c "select count(*) from rp_driver_tg"); A=$("${P[@]}" -At -c "$SUM")
"${P[@]}" -f supabase/sql/2026-12-31-driver-tg.rollback.sql
[ "$N" = "$("${P[@]}" -At -c "select count(*) from rp_driver_tg")" ] && [ "$A" = "$("${P[@]}" -At -c "$SUM")" ] || { echo 'FAIL қайтариш тарихни ўчирди'; exit 1; }
"${P[@]}" -f supabase/sql/2026-12-31-driver-tg.sql 2>/dev/null
echo 'ok қайтариш тарихни ўчирмайди, қайта қўйса бўлади'
# 45B-1 atomic choice commits, isolated database; no real customer data.
"${P[@]}" -f supabase/sql/2026-12-29-receipt-decided-by.sql
"${P[@]}" -f supabase/sql/2026-12-31-choice-commit.sql
"${P[@]}" -f supabase/sql/2026-12-31-choice-commit.sql
"${P[@]}" -f tests/choice-commit.sql
# Simultaneous confirmation of two distinct receipt rows for the same bank transaction.
for i in 14 15; do "${P[@]}" -At -c "set role service_role; select rp_choice_commit('45000000-0000-0000-0000-0000000000$i','2000',2)->>'code'" & done > "$DIR/choice-race"
wait
[ "$(grep -c '^written$' "$DIR/choice-race")" = 1 ] && [ "$(grep -c '^duplicate$' "$DIR/choice-race")" = 1 ] || { echo "FAIL choice race"; cat "$DIR/choice-race"; exit 1; }
echo 'ok 45B concurrent same transaction recorded only once'
# Rollback removes only RPC, not history.
A=$("${P[@]}" -At -c "$SUM")
"${P[@]}" -f supabase/sql/2026-12-31-choice-commit.rollback.sql
[ "$A" = "$("${P[@]}" -At -c "$SUM")" ] || { echo 'FAIL choice rollback touched records'; exit 1; }
# 47A notification outbox is tested on the same ephemeral fixture.
"${P[@]}" -f supabase/sql/2026-12-31-choice-commit.sql
"${P[@]}" -f supabase/sql/2026-12-31-receipt-notices.sql
"${P[@]}" -f supabase/sql/2026-12-31-receipt-notices.sql
"${P[@]}" -f tests/receipt-notices.sql
# Two simultaneous workers claim different records; neither can deliver the same row.
"${P[@]}" -c "update rp_receipt_notices set status='cancelled' where status in ('new','sending'); update rp_config set value='draft' where key='bot_notice_draft'; select seed45('47000000-0000-0000-0000-000000000006','rent','r45','470000000006'); select seed45('47000000-0000-0000-0000-000000000007','rent','r45','470000000007');"
for j in 1 2; do "${P[@]}" -At -c "set role service_role; select rp_notice_claim()->>'id'" & done > "$DIR/notice-race"
wait
[ "$(grep -Ec '^[0-9a-f-]{36}$' "$DIR/notice-race")" = 2 ] && [ "$(grep -E '^[0-9a-f-]{36}$' "$DIR/notice-race" | sort -u | wc -l)" = 2 ] || { echo 'FAIL notice claim race'; cat "$DIR/notice-race"; exit 1; }
echo 'ok 47 distinct parallel notice claims'
N=$("${P[@]}" -At -c "select count(*) from rp_receipt_notices")
"${P[@]}" -f supabase/sql/2026-12-31-receipt-notices.rollback.sql
[ "$N" = "$("${P[@]}" -At -c 'select count(*) from rp_receipt_notices')" ] || { echo 'FAIL notice rollback deleted history'; exit 1; }
# 47B legacy transition tests, no live data.
"${P[@]}" -f supabase/sql/2026-12-31-receipt-notices.sql
"${P[@]}" -f supabase/sql/2026-12-31-legacy-notices.sql
"${P[@]}" -f supabase/sql/2026-12-31-legacy-notices.sql 2>/dev/null
"${P[@]}" -f tests/legacy-notices.sql
"${P[@]}" -f supabase/sql/2026-12-31-ingress-notices.sql
"${P[@]}" -f supabase/sql/2026-12-31-ingress-notices.sql 2>/dev/null
"${P[@]}" -f tests/ingress-notices.sql
"${P[@]}" -c "update rp_config set value='draft' where key='bot_notice_ingress_draft'"
for j in 1 2; do "${P[@]}" -At -c "set role service_role; select rp_notice_ingress('2000',91,'license','260')" & done > "$DIR/ingress-race"
wait
[ "$(grep -c '^2$' "$DIR/ingress-race")" = 1 ] && [ "$(grep -c '^0$' "$DIR/ingress-race")" = 1 ] || { echo 'FAIL 48 ingress duplicate race'; cat "$DIR/ingress-race"; exit 1; }
echo 'ok 48 exact same message in parallel, 2 distinct recipients once'
"${P[@]}" -f supabase/sql/2026-12-31-doc-notices.sql
"${P[@]}" -f supabase/sql/2026-12-31-doc-notices.sql 2>/dev/null
"${P[@]}" -f tests/doc-notices.sql
"${P[@]}" -f supabase/sql/2026-12-31-direct-receipt-notices.sql
"${P[@]}" -f supabase/sql/2026-12-31-direct-receipt-notices.sql 2>/dev/null
"${P[@]}" -f tests/direct-receipt-notices.sql
# 47B-2 actual legacy payout RPC writes its rejection actor only to rp_audit.
"${P[@]}" -f supabase/sql/2026-12-23-investor-payout.sql
"${P[@]}" -f supabase/sql/2026-12-31-payout-audit-notices.sql
"${P[@]}" -f supabase/sql/2026-12-31-payout-audit-notices.sql 2>/dev/null
"${P[@]}" -f tests/payout-rejection-notices.sql
N=$("${P[@]}" -At -c 'select count(*) from rp_receipt_notices')
A=$("${P[@]}" -At -c "$SUM")
"${P[@]}" -f supabase/sql/2026-12-31-payout-audit-notices.rollback.sql
[ "$N" = "$("${P[@]}" -At -c 'select count(*) from rp_receipt_notices')" ] && [ "$A" = "$("${P[@]}" -At -c "$SUM")" ] || { echo 'FAIL audit observer rollback touched history'; exit 1; }
# 49 report: exact private daily outbox and calculation/delivery mocks.
"${P[@]}" -f supabase/sql/2027-01-01-daily-notices.sql
"${P[@]}" -f supabase/sql/2027-01-01-daily-notices.sql 2>/dev/null
"${P[@]}" -f tests/daily-notices.sql
node tests/daily-cash.mjs
node tests/daily-fleet.mjs
node tests/dailyreport.mjs
node tests/daily-notice-worker.mjs
N=$("${P[@]}" -At -c 'select count(*) from rp_receipt_notices')
A=$("${P[@]}" -At -c "$SUM")
# 49C diagnostics: state transitions, private outbox and read-only worker.
"${P[@]}" -f supabase/sql/2027-01-01-diagnostics-notices.sql
"${P[@]}" -f supabase/sql/2027-01-01-diagnostics-notices.sql 2>/dev/null
"${P[@]}" -f tests/diagnostics-notices.sql
node tests/diagnostics.mjs
node tests/diagnostic-worker.mjs
N=$("${P[@]}" -At -c 'select count(*) from rp_receipt_notices')
A=$("${P[@]}" -At -c "$SUM")
# 48C: atomic new driver / observers; no financial operations.
"${P[@]}" -f supabase/sql/2027-01-01-driver-new-notice.sql
"${P[@]}" -f supabase/sql/2027-01-01-driver-new-notice.sql 2>/dev/null
"${P[@]}" -f tests/driver-new-notices.sql
"${P[@]}" -c "update rp_config set value='draft' where key='bot_driver_notice_draft'"
for j in 1 2; do "${P[@]}" -At -c "set role service_role; select rp_driver_create_notice('11111111-1111-1111-1111-111111111111','d_race_$j','2000',130,'{\"name\":\"Race Test\",\"passport\":\"RACE00001\",\"src\":\"bot\",\"botBy\":\"2000\"}')->>'code'" & done > "$DIR/driver-race"
wait
[ "$(grep -c '^created$' "$DIR/driver-race")" = 1 ] && [ "$(grep -c '^exists$' "$DIR/driver-race")" = 1 ] || { echo 'FAIL driver insert race'; cat "$DIR/driver-race"; exit 1; }
N=$("${P[@]}" -At -c 'select count(*) from rp_receipt_notices')
A=$("${P[@]}" -At -c "$SUM")
"${P[@]}" -f supabase/sql/2027-01-01-driver-new-notice.rollback.sql
[ "$N" = "$("${P[@]}" -At -c 'select count(*) from rp_receipt_notices')" ] && [ "$A" = "$("${P[@]}" -At -c "$SUM")" ] || { echo 'FAIL driver notice rollback touched history'; exit 1; }
"${P[@]}" -f supabase/sql/2027-01-01-diagnostics-notices.rollback.sql
[ "$N" = "$("${P[@]}" -At -c 'select count(*) from rp_receipt_notices')" ] && [ "$A" = "$("${P[@]}" -At -c "$SUM")" ] || { echo 'FAIL diagnostics rollback touched history'; exit 1; }
"${P[@]}" -f supabase/sql/2027-01-01-daily-notices.rollback.sql
[ "$N" = "$("${P[@]}" -At -c 'select count(*) from rp_receipt_notices')" ] && [ "$A" = "$("${P[@]}" -At -c "$SUM")" ] || { echo 'FAIL daily rollback touched history'; exit 1; }
"${P[@]}" -f supabase/sql/2026-12-31-direct-receipt-notices.rollback.sql
"${P[@]}" -f supabase/sql/2026-12-31-doc-notices.rollback.sql
"${P[@]}" -f supabase/sql/2026-12-31-ingress-notices.rollback.sql
# Staff receipt review and atomic re-confirmation (isolated fixture).
"${P[@]}" -f supabase/sql/2027-01-02-choice-review.sql
"${P[@]}" -f tests/choice-review.sql
N=$("${P[@]}" -At -c 'select count(*) from rp_receipt_notices')
A=$("${P[@]}" -At -c "$SUM")
"${P[@]}" -f supabase/sql/2026-12-31-legacy-notices.rollback.sql
[ "$N" = "$("${P[@]}" -At -c 'select count(*) from rp_receipt_notices')" ] && [ "$A" = "$("${P[@]}" -At -c "$SUM")" ] || { echo 'FAIL 47B rollback touched history'; exit 1; }
