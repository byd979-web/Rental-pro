# TESTS — синовлар

A6 · receipt.mjs, payout.mjs (SQL бор ва йўқ), staffbot.mjs, receipt-roles.cjs. Сохта Telegram, иккита бир вақтдаги callback, қайта босиш, ҳуқуқ бекор қилиниши, кўриш ва рад этиш. tests/payout-sql.sh алоҳида вақтинчалик a6 базасида tests/receipt-roles.sql ва олтита параллел сўровни текширади. Бу скриптни жонли базада ишлатманг.

## Қандай ишга туширилади

- Node 20+ (CI'да 20). Экран синовлари учун: `npm i --no-save playwright@1.49.1 && npx playwright install chromium`.
- Ҳар бир синов алоҳида: `node tests/<ном>`. CI'даги тўлиқ рўйхат: `.github/workflows/check.yml` («Иловани текшириш», ҳар PR ва `main` да ўзи ишлайди).
- SQL синовлари PGlite билан (`tests/audit-sql.mjs`, `tests/payout-sql.sh`) — жонли базага уланмайди.
- React қисми: `cd web && npm ci && npm run build` (тур текшируви + йиғиш), сўнг `git diff --exit-code -- r/`.
- Синовда фақат сунъий маълумот (`tests/fixtures`, `tests/fixture.js`). Ҳақиқий ҳайдовчи, тўлов ёки Telegram ID ишлатилмайди.

## CI'да ишлайдиганлар

Тугмалар v147 ва v171 билан солиштириш (390 ва 1280 эни), React йиғилиши, `sw`, `refresh`, `sync`, `gps`, `gaps`, `check`, `zalog`, `contract`, `rentbtn`, `design`, `calcsame`, `cash`, `cash-ui`, `home`, `cash-hold`, `month`, `apt-usd`, `apt-util` ва бошқалар (`check.yml` нинг охиригача).

## CI'га кирмаган, қўлда ишлатиладиганлар

Бот ва функциялар: `actor.mjs`, `audit-bot.mjs`, `audit-sql.mjs`, `docbot.mjs`, `permit.mjs`, `pdf.mjs`, `group.mjs`, `finephoto.mjs`, `staffbot.mjs`, `xlbutton.mjs`, `driverbot.mjs`, `receipt.mjs`, `gpswatch.js` ва ҳ.к. Ўзгарган функцияга тегишлисини, кейин ҳаммасини ишлатинг.

## «MASTER UPDATE» талаб қилган мажбурий текширувлар (28.12)

| Текширув | Бор синов | Қўшилиши керак |
|---|---|---|
| Барча тугмалар ва алгоритмлар | `buttons.js`, `buttons-diff.js`, `check.js` | — |
| Telegram бот ва FSM | `driverbot.mjs`, `staffbot.mjs`, `group.mjs` | — |
| Чекларни тасдиқлаш | `receipt.mjs` | ким тасдиқлагани, 🟠 қисман (A5) |
| Иккала аккаунт ҳуқуқлари | — | Муҳаммадали ва Manzul бир хил, бошқалар тасдиқлай олмайди (A6) |
| Такрорий тўловдан ҳимоя | `calcsame.js`, `cash.mjs` | иккала аккаунт бир вақтда босса битта тўлов (A6) |
| Конфетти кун бўйи сақланиши | — | A2 |
| Илова қайта очилиши | `refresh.mjs`, `sw.mjs` | тўлов ҳолати қайта очилганда (A2) |
| 00:00 да кун алмашиши | `month.cjs` (қисман) | тўлов ҳолати 23:59 → 00:00 (A1) |
| Бир неча кунлик тўлов | `calc6.js`, `rental-finance.cjs` | конфетти олдинги кунларда ҳам (A1) |
| Қисман тўлов | `rental-finance.cjs` | 🟠 тўлиқ деб кўрсатилмаслиги (A1) |
| Тўлов бекор қилиниши | — | `void` бўлганда конфетти ўчиши (A1) |
| Харажат киритилиши | `cash.mjs` | конфетти ўчмаслиги, суммалар ўзгармаслиги (A4) |
| Барча машиналар тўлаши | — | байрам бир марта, бўш/пассив/озод кирмайди (A3) |
| GPS ва хабарлар | `gps.cjs`, `gpswatch.js` | — |
| Телефонда тезлик | `perf.js`, `mobile.cjs` | 14+ машинали рўйхатда анимация (A2) |
| Аввалги дизайн сақланганлиги | `design.js`, `graphite-ui.mjs`, скриншотлар (`shot.js`) | анимациядан олдин/кейин скриншот солиштириш |
| Молиявий ҳисоблар ўзгармаганлиги | `calcsame.js`, `calc6.js`, `formulas.mjs`, `sverka.mjs` | — |

Қоида: хатони тузатишдан олдин уни кўрсатувчи синов ёзилади ва сақланади. Синов ўчирилмайди.
