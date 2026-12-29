# TESTS — синовлар

### 29.12.2026 · 11-иш · GitHub Actions натижалари

Текширув бошида 327 тармоқ ва 16 очиқ PR. Ҳар PR учун асосга нисбатан коммитлар сони қавсда. CI устунида «Иловани текшириш» натижаси. Эски тармоқнинг ўтган синови бугунги main билан мослигини кафолатламайди. #95 қўшилмасин.

| PR | Асос → тармоқ | Охирги SHA (сони) | CI | Машиналар / карточка, мс, main → PR |
|---|---|---|---|---|
| [#113](https://github.com/byd979-web/Rental-pro/pull/113) | chatgpt/smooth-fleet-v342 → chatgpt/audit-handoff-v342 | 83172bdbb (1) | [success](https://github.com/byd979-web/Rental-pro/actions/runs/52581247974) | 116 → 173 / 230 → 227 |
| [#112](https://github.com/byd979-web/Rental-pro/pull/112) | chatgpt/car-calendar-v342 → chatgpt/smooth-fleet-v342 | dfa3b27c9 (2) | [success](https://github.com/byd979-web/Rental-pro/actions/runs/52580909127) | 170 → 272 / 331 → 393 |
| [#111](https://github.com/byd979-web/Rental-pro/pull/111) | chatgpt/return-place-v342 → chatgpt/car-calendar-v342 | bbdcc5da5 (2) | [success](https://github.com/byd979-web/Rental-pro/actions/runs/52580883234) | 162 → 249 / 308 → 377 |
| [#110](https://github.com/byd979-web/Rental-pro/pull/110) | chatgpt/carousel-v342 → chatgpt/return-place-v342 | f68787725 (2) | [success](https://github.com/byd979-web/Rental-pro/actions/runs/52580864243) | 174 → 265 / 354 → 325 |
| [#109](https://github.com/byd979-web/Rental-pro/pull/109) | chatgpt/fines-v342 → chatgpt/carousel-v342 | d91e92f40 (2) | [success](https://github.com/byd979-web/Rental-pro/actions/runs/52580839444) | 108 → 156 / 220 → 266 |
| [#108](https://github.com/byd979-web/Rental-pro/pull/108) | main → chatgpt/fines-v342 | 922c08e2d (2) | [success](https://github.com/byd979-web/Rental-pro/actions/runs/52580816304) | 119 → 120 / 253 → 241 |
| [#96](https://github.com/byd979-web/Rental-pro/pull/96) | chatgpt/month-test-v336 → chatgpt/month-touch-qa | 76aef0407 (1) | [success](https://github.com/byd979-web/Rental-pro/actions/runs/52523245171) | — |
| [#95](https://github.com/byd979-web/Rental-pro/pull/95) | claude/vazifalar-12 → chatgpt/molia-narx | 0740951af (2) | [success](https://github.com/byd979-web/Rental-pro/actions/runs/52520914698) | — |
| [#94](https://github.com/byd979-web/Rental-pro/pull/94) | design-month → chatgpt/month-test-v336 | 5d825340e (1) | [success](https://github.com/byd979-web/Rental-pro/actions/runs/52519819112) | — |
| [#93](https://github.com/byd979-web/Rental-pro/pull/93) | main → chatgpt/a7-sync-v335 | 038dba28d (1) | [success](https://github.com/byd979-web/Rental-pro/actions/runs/52519145431) | — |
| [#76](https://github.com/byd979-web/Rental-pro/pull/76) | main → chatgpt/a6-receipt-roles | dbfbc1286 (4) | [success](https://github.com/byd979-web/Rental-pro/actions/runs/52448756239) | — |
| [#60](https://github.com/byd979-web/Rental-pro/pull/60) | main → fix/mobile-action-directory | 0f9308559 (10) | [failure](https://github.com/byd979-web/Rental-pro/actions/runs/52082540825) | — |
| [#59](https://github.com/byd979-web/Rental-pro/pull/59) | main → fix/bot-rental-reports | ad5f24852 (13) | [success](https://github.com/byd979-web/Rental-pro/actions/runs/52081775472) | — |
| [#55](https://github.com/byd979-web/Rental-pro/pull/55) | main → claude/test-resort-flaky | 8f9ea4642 (1) | [success](https://github.com/byd979-web/Rental-pro/actions/runs/51987420258) | — |
| [#4](https://github.com/byd979-web/Rental-pro/pull/4) | main → backup-excel-review | 9ff11e0e1 (1) | [success](https://github.com/byd979-web/Rental-pro/actions/runs/50985449911) | — |
| [#1](https://github.com/byd979-web/Rental-pro/pull/1) | main → premium-graphite-v273 | 4fcb70e1a (12) | [success](https://github.com/byd979-web/Rental-pro/actions/runs/50973713236) | — |

- #108–113. GitHub журналларида `node tests/calc6.js` нинг 6 кўрсаткичи main билан бир хил. Эски #60 да `node tests/calendar.cjs` 320 px тунги режимда fold=true сабабли тўхтаган. Янги олтита журналда fold=false ва натижа ижобий. #108 да Mobile layout checks ҳам ўтди.
- #113 да `drvswipe.cjs`, `fleet-fines.cjs`, `fleet-swipe.cjs`, `return-place.cjs`, `empty-calendar.cjs`, бот, жадвал, архив, тўлов ҳолати ва синхронлаш текширувлари. Бу ҳақиқий Telegram, Excel ва архивдан тўлиқ тиклаш синовини алмаштирмайди. 2-ишда «Сақлаш» бўйича очиқ қолган ҳолат TASKS.md да.
- `node tests/perf.js` сунъий 30 машина, 835 операция, Chromium CPU ×4 секинлаштирилган. Жадвалда R0() бир марта бажарилиш вақти. CI вақтни чегараламайди, қайта чизиш сони ва хатоларни текширади. #112 ни баҳолаш учун #111 ва #112 ни битта муҳитда 30 мартадан солиштириш, Android Telegram да босишдан кўринишгача p95 ни ўлчаш керак. Жадвалда ҳар бири main билан солиштирилган.
- Бу босқичда янги маҳаллий синов ишга туширилмади. Мавжуд GitHub синовлари кўриб чиқилди. Ҳақиқий маълумот, ҳисоб ва ҳисобот ўзгармади.


### 29.12.2026 · ChatGPT · v342 асосидаги синовлар, жонлига чиқарилмади

Асос main ad7485a. Алоҳида Draft PR’лар кетма-кет боғланган. 6-иш #108 922c08e жарима сони ва белгиси → 5-иш #109 d91e92f айланма карусель → 2-иш #110 f687877 орқага қайтиш → 7-иш #111 bbdcc5d машина календари → 3-иш #112 dfa3b27 равонлик. Ҳеч бири main'га қўшилмади. #95 қўшилмасин. Нарх, ҳисоб, ҳисобот, ҳақиқий маълумот ва ваколатлар ўзгартирилмади.

11-иш қисман. #108 биринчи CI синовида жаримали машинани сурганда баландлик 532 дан 577 га сакради. Олдиндан кўриниш ва асосий карточкага белги бир хил қўйилди. drvswipe ва fleet-fines қайта ўтди. Янги commit’ларда GitHub тўлиқ синов натижасини текшириш керак. 8 ва 10 учун эгага намуналар тайёрланди, тасдиқсиз интерфейс алмаштирилмасин. 13-ишда курс фарқи такрорланди, формула ўзгармади. Кейин Android, Telegram, бот FSM, Excel, архивдан тиклаш ва секин интернетни текшириш керак. Тасдиқсиз чиқарилмасин.

Маҳаллий Chromium, синов маълумоти, турли босқичларда. check.js 77 кўриниш, 1755 босиш, 16 текширув. design.js 537 ўтган, 2 MediaPipe тести дастлаб файл етишмаслиги сабабли ўтмади, файллар келгач иккаласи алоҳида ўтди. mobile 56 ҳолат. fleet-swipe 24 машина, return-place, empty-calendar, calendar, vehicle-edit, gaps, purchase, rates, photo-cancel, fine-payer, receipt-state ўтди. 6 молиявий кўрсаткич v342 билан тенг. sync-recipients 13 функция файлида 28 текширув, хабар жўнатилмади. perf.js 30 машина ва 835 операцияда хато бермади. Жисмоний телефонда ўлчанмаган. 13-иш синови — 120 млн сўм харидда $10 000 (12 000), жамида $9 230,77 (13 000).

### 29.12.2026 19:30 Тошкент · Claude · 1-иш (молия) · синов нусхаси

Навбат ChatGPT'дан эганинг рухсати билан олинди (19:12 «Ҳа, навбатни ол»). Тармоқ `claude/molia-narx`: `claude/vazifalar-12` + ChatGPT #95 (0740951) + `chatgpt/a8-checkpoint` журнали. Эганинг «нарх ва ҳисоблар қандай бўлса шундай қолсин» шарти сақланган: қарз суммаси, формула ва база ўзгармади.

- **#95 қайта текширилди:** сунъий маълумотда жонли код билан солиштирилди. Бугунги санада 28 та экран ва қийматда фарқ 0. Нарх ўзгарадиган кундан кейин фақат кўринадиган кунлик нарх янгиланади, қарз бир хил.
- **Қўшилди (фақат синов):** tests/formulas.mjs да «неча кунлик қарз» эслатма ва гуруҳ ботида бир хиллиги; tests/rates.cjs да қарзлар рўйхати ва ҳайдовчи карточкаси; shot.yml ва shot.js да эски ва янги расмлар.
- **«Неча кунлик қарз»:** ҳамма жойда битта қоида: қарз ÷ бугунги кунлик нарх (v244). Нарх ўзгарган куни бу сон ҳам ўзгаради. Бу хато эмас, қоида ўзгартирилмади.
- **Синовлар:** formulas, receipt, remind, mcp, pdfreport, driverbot, staffbot, payout маҳаллий ўтди. GitHub CI (run 52538906615, df446a3) тўлиқ ўтди. Ҳақиқий телефонда синалмади.
- **Жонлига чиқдими:** йўқ. rp-carremind ўчиқ. **Чиқаришда:** index.html, rp-bot (аввалгиси v48, d7aedd5). **Орқага:** merge коммитини revert, rp-bot v48.
- **Кейинги қадам:** эга расмларни кўриб «чиқар» дейди. Кейин 9-иш `chatgpt/fleet-checks` 16b7034 дан давом этади.

### 29.12 · ChatGPT · 4-иш · #97 синовда

chatgpt/vehicle-edit-visible 447759d94062d23dbe18ad30f2042f3ad2b36419. Машина ва ижара таҳририда caradd очилади, аввалги ҳолат сақланади. tests/vehicle-edit.cjs эски v335 да hidden edit vehicles:c0, янги нусхада Chromium 320/360/390/430 px, ҳар бирида 12 тугма очилди ва бекор қилинди. Сақлаш ва ҳақиқий Android синалмади. Нарх ва ҳисоботлар ўзгармасин, #95 қўшилмасин. Кейинги қадам #96 ва #97 CI, телефон текшируви. Жонлига тасдиқ йўқ.

### 29.12.2026 · ChatGPT · сенсор синови

A8, #96 chatgpt/month-touch-qa 76aef0407cc6543ad7a5f363dbd205c743c710dd (#94 устида). Фақат tests/month.cjs. Chromium сенсор синови 320/360/390/430 px да 21 тадан ўтди. Икки кўринишда ой алмаштириш, 7 та қаторни очиш ва ёпиш, орқага қайтиш, давлат рақамидан керакли машинага ўтиш текширилди. Қатор марказида рақам турганда босиш карточкани очади, тафсилот учун қатор четини босинг. Сунъий ижара, тўлов, шартнома, инвестор ва созлама ёзувлари ўзгармади. Ҳақиқий Android ва жонли база синалмади. #96 CI ни қайта кўринг. #95 тўхтатилган, нарх, ҳисоб ва ҳисоботларга тегилмасин. Жонлига чиқаришга тасдиқ йўқ.

### 29.12.2026 · ChatGPT · chatgpt/a8-checkpoint

A8, 3-қадам. #92 design-month 466ea13 + #94 5d82534 (фақат синов тузатиши). #94 CI 52519819112 ўтди. A7 #93 CI 52519145431 ҳам ўтди. main 13c1a62 ўзгармади.

Маҳаллий Chromium, сунъий маълумот, ташқи сўровлар блокланган. tests/month.cjs 20 та текширувдан ўтди. Икки ойда матн, рақамлар ва қаторлар мос. v335 ва #94 ойлик ҳисобот расмлари 320/360/390/430 кенгликда, кун ва тун режимида бир хил (8 та таққослаш). Ҳақиқий Android ва жонли база синалмади.

### 29.12.2026 · ChatGPT · 1-иш · синов тармоғи

Сунъий маълумот. Chromium 390px, tests/rates.cjs: 05.01 да аввал 300 000 кўринди, тузатилгач 420 000, қарз 920 000. tests/formulas.mjs ва receipt.mjs маҳаллий Node 24 TypeScript турларини олиб ташлаш усулида ўтди (типлар текширилмади). 60 шартнома, 2000+ ёзув, ярим тун, чек ҳолатлари, чала ўқишда хабар йўқ. Ҳақиқий хабар юборилмади. #92 + #94 + #95 маҳаллий бирга синовдан ўтди (month.cjs, rates.cjs), React ва эски ҳисобот икки ойда мос. GitHub CI ва ҳақиқий телефонда текшириш қолди.

### A4 · PR #74
node tests/expense-effect.cjs — 390×820, сунъий маълумот. Эски версияда сумма чиқмади. Янги версияда авто, уй, сервис, сақлаш хатоси, кейинги оддий хабар, ҳаракатни камайтириш ва тўлов эффекти текширилди. Маҳаллий Chromium синови ўтди. paystatus, sw, fine-payer, cash-ui, paycf ва cash-hold ҳам ўтди. cash-hold учун етишмаган бот файли олиниб қайта синалди.
A5 · node tests/receipt-state.cjs — сунъий база, Chromium. Кутиш, қисман, тасдиқ, рад, сақлаш хатоси, Тошкент санаси, маълум ва номаълум ходим, decided_by йўқ схема, алоқа узилиши ва матнни хавфсиз чиқариш. Бот ва жонли база ўзгармаган.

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

## A3 · PR 73
- node tests/paycf.cjs (Playwright, A3_SHOTS мавжуд папкага 360/412 PNG сақлайди).
- node tests/fleet-day.mjs (@electric-sql/pglite 0.6.4, сунъий ходимлар). RPC сервер жавоби браузерда тақлид қилинади. Икки қурилмада, синов серверида бирга текширилсин.

### A8.1 · Vitest (29.12)
`cd web && npm test` — `web/src/calc.test.ts`, 12 синов, сунъий маълумот. Синов ишлашини текшириш учун танаффус ҳисоби атайлаб бузилганда 2 таси йиқилди, тикланганда ҳаммаси ўтди.
