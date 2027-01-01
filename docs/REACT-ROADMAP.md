# Rental Pro — React + TypeScript жорий режа

**Қоида:** нолдан ёзиш йўқ. Ҳар бир экраннинг мавжуд кўриниши, тугмалари, ҳисоб-китоби, ID, роль, кэш ва орқага қайтиш сақланади. Typed props + JSX, мавжуд JS маълумот/сақлаш bridge, эски fallback; ҳар бир босқичда React/classic parity, сунъий синов, кичик commit. Жонли бот, база, архив, гуруҳ, ҳақиқий молияга тегилмайди.

Ҳисоб хавфсизлиги: 46 route entry — меню йўналиши, 46 та мустақил модул эмас. `node tests/react-inventory.cjs` рўйхатнинг кодга мослигини ва рўйхатга олинган React бўлаклари сонини текширади. `full` экраннинг UI'си React, аммо business logic JS bridge/fallback ҳали мавжуд; ҳақиқий тўлиқ TypeScript migration алоҳида. `hybrid` қисман, `legacy` эски асосий UI. `docs/react-route-inventory.json` — барча 46 йўналиш ва кейинги иши.

## 03:20 ҳолати (синов тармоғи, жонли эмас)

RPR74/67 mount, 17 тўлиқ UI, 22 аралаш, 7 эски; 29 та йўналишни якунлаш қолди. Қидирув ва Қўшиш, Автомобиллар, Ижарадаги объектлар, Эслатмалар, Харажатлар/графиклар, GPS кузатувчи UI ўтказилди; барча эски handler ва ҳисоб сақланди. Синов далили STATUS ва PROGRESS да, жонли версия v374.

## 03:40 ҳолати (синов тармоғи)

Захира/экспорт, Профиль, Тугмаларим тўлиқ typed UI: RPR76/70 mount, 20 full/20 hybrid/6 legacy; 26 та йўналиш қолди. Ҳақиқий restore/profile mutation қилинмади.

## Устуворлик ва босқичлар

1. Паст хавф: Қидирув, Қўшиш, автомобиль рўйхатининг сарлавҳа/қидируви, объектлар/эслатмалар/харажат графиклари сарлавҳаси. Аввал view/navigation parity.
2. Реал ишда кўп ишлатиладиган экран: машина/ҳайдовчи рўйхатлари, карточкада қолган қисмлар, бош экран, тўловлар ва кунлик рўйхат. Ҳар бир тугма ва орқага қайтиш; тўлов сақлаш/формулаларга тегмасдан.
3. Календарь/ойлаш: умумий календарь, Gantt, сана тафсилотлари, ойлик ҳисобот. 1 январь, ой ва йил чегаралари, танаффус ва қисман тўлов синалсин.
4. Молия ва ҳисобот: тўлов, қолдиқ, харажат, коммунал, инвестор, уй/шартнома; аввал read-only, мавжуд ҳисоб ва ҳужжат манбалари; ярим тун, валюта, бекор қилинган ёзувлар, такрорлар.
5. Ёрдамчи экранлар: ҳужжатлар, GPS, назорат, профилактика, захира/экспорт, Яна, профиль/тугма/созламалар. #172 Назорат алоҳида Claude қораламаси — эски версияни устидан ёзманг. Рухсатлар/MCP реал калитларга, архивга ва базага тегманг.
6. UI'нинг қолдиқ JS bridge'ини типлаш: экранма-экран, ҳисоб/сақлаш API'ларига мослик; хатосиз, ишлаб турган fallback қолсин. Код сатрлари ва экран фоизи бир хил эмас. Бот, Supabase ва Excel бошқа ишлар.

## Синов ва топшириш

`bash scripts/check-react-migration.sh` (ажратилган checkout, Playwright ўрнатилган) — рўйхат, TypeScript/Vite, Vitest, preflight, аниқ экран синовлари ва дизайн регрессияси. GitHub full CI `.github/workflows/check.yml`, mobile `.github/workflows/shot.yml`. Аниқ head, lock, тест лог тавсифи, rollback `?react=0`/merge revert. Реал телефонда қайта текшириш ва production release эгадан алоҳида рухсат.

## Claude учун тайёр handoff

Rental Pro: LOCK.md (handoff-lock), docs/HANDOFF.md, TASKS.md, STATUS.md, PROGRESS.md, REACT-ROADMAP.md ва react-route-inventory.json ўқи. ChatGPT бажарган React синов тармоғини нолдан бошлама. Current exact head/PR/CI'ни текшир; бошқа AI қулфни ушласа ёзма. Рўйхатдаги ҳали эски ёки аралаш экранларни битта-битта, existing design ва ҳисобни сақлаб React+TypeScript'га ўтказ. Битта экраннинг эски/React DOM, тугма, навигация, Android/iOS/desktop, кун/тун ва fallback текширувини ёз. Тестни юмшатма. Оддий code/test учун эга ҳар қадамда тасдиқ бермайди; production, база, ҳақиқий пул/хабар, ҳуқуқ ва ўчириш алоҳида. Бот #194 e0bbd9fcf2bcde10fa497d0e7fb79a5754d664c3 (тўғри realty-crm кириш керак); #190 d36b940236abab4f5ccec11ada4764dee5c1b56b фақат 89/89 бирлаштирилган синов, уни main'га қўшма. Бот ва UI релизлари алоҳида. Гуруҳ/архив/Storage ўзгармасин. Аввал realty-crm захира ва миграция мослигини текшир; жонлига рухсатсиз чиқарма.

## 04:00 ҳолати

Кунлик рўйхат ва коммунал тўловлар ҳам тўлиқ typed JSX. RPR78/71, 22 full/19 hybrid/5 legacy; 24 та йўналиш қолган. Old calculation, fallback, button handlers untouched. Next: Gantt/cash header, then remaining hybrid/legacy screens. 12 routes fully transferred in overnight draft.

## 04:13 ҳолати

Тушум тўлиқ, машиналар календарининг сарлавҳа/ой/изоҳ/кун устунлари typed. RPR79/73 mounts; 23 full/18 hybrid/5 legacy, 23 йўналиш қолди. Gantt panel/tip old. 13 йўналиш тунги қораламада ўтказилди.

## 04:33 ҳолати

Қўлдаги пул ва ҳужжатдан юз расми typed presentation. RPR81/75 mounts; 25 full/18 hybrid/3 legacy, 21 йўналиш қолди. 15 тўлиқ йўналиш тунги қораламада ўтказилди. Молиявий ҳисоб, фото ишлов, навигация/сақлаш handler, маълумот ва жонли версия ўзгармаган.

## 04:48 ҳолати

Бугунги тўловлар (янги ва эски кўриниш), Яна тўлиқ typed UI. RPR83/78 mounts; 27 full/17 hybrid/2 legacy, 19 йўналиш қолди; 17 тўлиқ йўналиш тунги draftда ўтказилди. Money ledger hybrid. Existing finance, routes, roles, navigation and fallback preserved.

## 05:07 ҳолати

Ҳисобот тафсилотлари, фильтрлар, экспорт/тиклаш UI typed: RPR84/81 mounts, 27 full/18 hybrid/1 legacy of 46. 19 йўналиш қолди. 112 local checks. Hero/ranking/forecast/chart still legacy. No actual export/restore or finance/data changes.

## 05:14 ҳолати

Ҳисобот тўлиқ typed UI: RPR85/83 mounts, 28 full/17 hybrid/1 legacy, 18 incomplete of 46, 18 routes transferred overnight. 164 local checks. Formula/print/PDF/export/restore logic unchanged; no live data. Next Gantt day detail and remaining hybrid.

## 05:21 ҳолати

Машиналар календари тўлиқ typed UI, кун баннери ва жойлашув/орқага қайтиш сақланган. RPR86/84 mounts, 29 full/16 hybrid/1 legacy of 46, 17 incomplete, 19 overnight completed. 372 local checks + calendar 76/pay-days 66. No financial logic, production or data changes. Next remaining hybrid sections.

## 05:32 ҳолати

Ижара календари тўлиқ typed UI: ой, ҳафта, брон, объект/кун фильтри, муддат ва эслатма формаси. RPR87/86 mounts, 30 full/15 hybrid/1 legacy, 16 incomplete. 192 local checks; 20 full routes completed overnight. No production or financial/data changes.

## 05:45 ҳолати

Ҳужжатлар (умумий файллар) ва Тафсилотлар (фаол, пассив, ижарада, бўш автолар) тўлиқ typed UI. RPR88/87 mounts: 32 full/13 hybrid/1 legacy, 14 incomplete of 46; 22 full routes overnight. 308 local checks, no actual document upload/delete/save or production. Next contracts/tenant and other hybrid routes.

## 05:52 ҳолати

Шартномалар рўйхати ва ижарачи карточкаси тўлиқ typed UI, ойлик тўлов формаси/телефон/ҳужжат/коммунал/тарих сақланган. RPR89/90 mounts, 33 full/12 hybrid/1 legacy of 46, 13 incomplete; 23 overnight full. 140 targeted +248 existing synthetic regressions. No actual payment or production.

## 06:07 ҳолати

Квартиралар тўлиқ typed UI: хона, коммунал, солиқ ва тўлов drawer/form, мавжуд ҳисоб ва навигация сақланган. RPR90/93 mounts, 34 full/11 hybrid/1 legacy, 12 incomplete of 46, 24 full routes overnight. 148 targeted +132 existing synthetic checks. Main unchanged.

### 01.01.2027 06:20 Тошкент · ChatGPT · A8 Созламалар тўлиқ UI (v375 қоралама)

- Settings heading, exchange-rate display (same last 10, same formatting), account status/logout, PIN status, install, backup text, language, buttons/profile/MCP navigation typed JSX; existing brand/categories/bot FormBox, exact permissions/handlers and legacy fallback retained. No settings, PIN, logout, permissions or live writes. 76/76 synthetic UI checks at 320/390 legacy/412/1280 day/night with empty/readonly/TG/full, exact DOM and FormData and profile/buttons navigation. Build, 39 Vitest, preflight/inventory passed. RPR91/94 mounts, 35 full/10 hybrid/1 legacy of 46, 11 incomplete, 25 full routes migrated overnight. Corrected RPR89 full CI 53065363451 107/107 and mobile green; RPR90 mobile green, full 53066964294 running 55 green. Main v374 unchanged. #195 draft only, no bot/DB/group/archive/Storage or financial/permission changes. Next investor screens and remaining hybrid routes; control #172 paused.

### 01.01.2027 06:25 Тошкент · ChatGPT · A8 Инвестор ҳисоби тўлиқ UI (v375 қоралама)

- Both investors/invest route entries share one typed UI: existing return-on-investment panel, receipt archive/filter/status/selector/approval & rejection affordances, investor KPIs and monthly history/payout rows, daily income/expense report, existing forms. Original invCalc/dayData/invPaid/opGroup/groupSum/money formatting, role checks, incoming load, original button handlers and SQL unchanged. No real receipt, financial or permission mutation; no share/copy/upload or source deletion. 108/108 new synthetic four-width exact DOM/FormData, net/gross, empty/loading/error/bot/no-function/busy/read-only, receipt status and date filters, selector/edit without save. Existing 9 invest-panel +40 cash +93 cash-ui mocked regression checks all green (142). Full build, 39 Vitest, preflight and inventory passed. RPR92/99 mounts, 37 full/8 hybrid/1 legacy of 46, 9 incomplete, 27 full route entries migrated overnight (both investor entries share code). Corrected RPR89 CI 107/107; RPR90 mobile green/full 75 green running, RPR91 mobile green/full 36 green running. #195 draft only; main v374 unchanged; no bot, database, group, archive, Storage, permissions or finance changes. Next fines or remaining hybrid sections; control #172 paused.

### 01.01.2027 06:30 Тошкент · ChatGPT · A8 Жарималар тўлиқ UI (v375 қоралама)

- Full typed fines list/head, counters, driver sticker and photo controls, uncertain driver selection, unpaid/discount dates, paid/owner/driver/unknown payer, debt/partial repayment and undo buttons; existing FinePayment/FineIncident JSX reused and FormBox preserved. Legacy fallback keeps pure original HTML; existing fineNow/fineOwe/fineWho, handlers, payment and incident validation, storage and actual records unchanged. 120/120 targeted synthetic checks 320/390 legacy/412/1280 day/night, exact DOM and FormData, owner/readonly/empty, paid/unpaid, check, armed, photo/sticker, edit/cancel/draft no save. Existing mocked fine-payer 50 checks; fine-date-draft 10 scenarios, fine-custom-form 4 scenarios, fleet-fines suite all passed; no external traffic. Build, 39 Vitest, preflight/inventory green. RPR93/101 mounts; 38 full/7 hybrid/1 legacy of 46, 8 incomplete, 28 full routes migrated overnight. Main v374 unchanged; #195 draft, no real database, finance, bot/group/archive/Storage/permissions or production changes. Next perm/mcp keys typed presentation with synthetic data only or remaining hybrid routes; control #172 paused.

### 01.01.2027 06:35 Тошкент · ChatGPT · A8 Рухсатлар ва MCP экранлари (v375 қоралама)

- Typed JSX for permission and MCP presentation (header, loaded list, owner status, capability toggles, requests, empty/error, synthetic link/card and instructions). Original permCall/mcpCall endpoints, owner-only authorization, all mutation/copy/confirm handlers unchanged. Only required screen fields passed to React; no key logging, CHN persistence or detached async rendering. No real keys read/copied/created/revoked, no role or permission changes, no actual external service calls. 132/132 synthetic checks at 320/390 legacy/412/1280 day/night: exact DOM, visible element count, FormData, owner noneditable, empty/error/readonly, draft fields (no submit), help and navigation during simulated response. Existing exact 5-screen design assertion re-run standalone at 390 and 1280, all 6 assertions green; updated marker only, original DOM/text equality unchanged. Build, 39 Vitest, preflight/inventory green. RPR94/106 mounts; 40 full/5 hybrid/1 legacy of 46, 6 incomplete, 30 full routes migrated overnight. RPR90 full 108/108 and all preceding mobile green. #195 draft only; main v374 unchanged; no DB/bot/group/archive/Storage/permissions/finance/production changes. Next vehicle/driver lists, dashboard and payments; control #172 paused.

### 01.01.2027 06:42 Тошкент · ChatGPT · A8 Автопарк ва ҳайдовчи рўйхатлари (v375 қоралама)

- Typed primary fleet and driver listing: headings, search, all status filters/counts, original car/driver photos, original two-way cyclic car carousel and driver carousel, quick actions, CarLine row, 30-row paging, owner/classic layouts and existing add forms. Original CARF ordering/driver debt/automatic blacklist, calculations, handlers, upload and swipe/scroll logic unchanged. Found a pre-existing normal driver-photo zoom omission; restored original data-zoom binding, including non-sticker photo. 232/232 targeted synthetic four-width exact DOM/FormData with classic/owner/readonly/empty/edit, 38 cars, 30 row paging, filter/search/open and matching swipe order. Actual mocked regressions: 24-car loop at three widths plus fleet-fines, drvswipe51, rpdet56, mobile56 page/theme/width combinations all green. Build, 39 Vitest, preflight/inventory green; generated mobile screenshots not committed. RPR95/108 mounts, 40 full/5 hybrid/1 legacy of 46 unchanged: meaningful listing progress, profiles and shared form wrappers still hybrid, not claimed complete. Main v374 unchanged; #195 draft only; no actual finance/DB/bot/group/archive/Storage/permissions or production changes. Next driver/vehicle profile sections, home and money; control #172 paused.

### 01.01.2027 06:56 Тошкент · ChatGPT · A8 Ҳайдовчи профили UI (v375 қоралама)

- Driver hero, vehicle image/name/plate, driver photo, phone/Telegram link and last edit, debt/blacklist chips, document upload header and original address PDF controls, note header/add/edit form and blacklist form now typed JSX. Existing side tiles, documents, notes rows and slot movement, all original handlers/preexisting data preserved. Restored missing non-sticker mini avatar and history vehicle/driver photo zoom/sticker metadata in shared React components (legacy equivalent). 120/120 synthetic four-width full profile DOM/FormData parity, normalized only pre-existing icon skin to actual emoji codepoint; photo/sticker/empty/auto/manual blacklist/readonly, address PDF drawer, note edit/cancel/blacklist draft without save. Existing mocked drvside-react 173 checks, drvswipe51, driver-expenses5 scenarios, fine-custom-form4 scenarios, fleet-fines green (initial parallel build/resource test timeout rerun after bundle ready). Build, 39 Vitest, preflight/inventory green. RPR96/117 mounts, 40 full/5 hybrid/1 legacy, 6 incomplete, profile calendar/shared wrappers still hybrid. No real file read/write, live save, money, group/archive/Storage, permissions, bot or production. Next shared calendar presentation and vehicle profile, home/money, control #172 paused.

### 01.01.2027 07:07 Тошкент · ChatGPT · A8 Машина ва ҳайдовчи календарлари (v375 қоралама)

- Shared calendar month navigation, selected-day banner anchored directly under original bn-box, bottom-sheet title/counters/month notes/legend, selected day status/actions, fine/receipt allocation explanation and history typed JSX. Original calGrid/dayRows/FormBox renderers, rentDays/rdaily/fineDays/payWhy data logic, dates and delegated handlers preserved. Existing compact vehicle day sheet and driver/legacy banner remain their original behavior; no calculation/finance/data changes. 156/156 targeted synthetic four-width exact DOM/FormData and computed action/button/header styles, paid/part/due/off/bonus/repair/fine/empty and month previous/next, details opening and closing, no saves. Fixed caught reserved React key issue for details button before commit; preserve CSS direct-child selectors for typed wrappers. Existing 76 calendar checks, 50 fine-payer, 4 compact vehicle card widths, empty-calendar and rates all green, driver-profile120 retested. Fine-payer test now verifies both legacy raw and actual mounted typed output; rates both raw and actual typed; no weakened original checks. Build, 39 Vitest, preflight/inventory green. RPR97/128 mounts, 40 full/5 hybrid/1 legacy of 46 unchanged. RPR95 exact full 113/113/mobile, earlier RPR94 112/112. #195 draft only, main v374 remains; no real DB/finance/bot/group/archive/Storage/permissions/production. Next dashboard/payment ledger and remaining profile wrappers; control #172 paused.

### 01.01.2027 07:20 Тошкент · ChatGPT · A8 Тўловлар ва касса (v375 қоралама)

- Ledger head, net/credit/debit controls, search, date filters, debt totals/filter/sort, period totals, empty/paging, bounded change audit + back navigation typed JSX. Existing HomeTiles, PayChips, PayRows/PayGen, FormBox (including edit), ownerPayments, and original ops/payCovMap/debtCarRows/ownerDay/financial formulas and delegated handlers unchanged. 216/216 synthetic four-width React/fallback DOM, FormData, computed styles, owner/classic/readonly, debt/deposit, date range, query, 69 operations/pagination and 100-row audit disclosure, expense draft opening without save. Preserved heading CSS direct selector; only pre-existing indentation/newlines and icon skin normalized in tests. Existing owner-pay 144 and cash-ui regression suite passed; 39 Vitest/build/preflight/inventory green. RPR98/134 mounts, 41 full/4 hybrid/1 legacy of 46, 5 incomplete; 31 full routes converted overnight. RPR96 exact full CI 114/114/mobile green, RPR97 mobile green/full pending. #195 draft, main v374 unchanged; no real finance/data/bot/group/archive/Storage/permissions/production. Next home dashboard and remaining vehicle/driver profile wrappers; control #172 paused.

### 01.01.2027 07:35 Тошкент · ChatGPT · A8 Бош саҳифа асосий блоклари (v375 қоралама)

- Typed home view tabs, owner daily date/totals/eye/coverage/paid/wait and apartment due summary, held-cash tile, fleet/monthly income/expense/net/debt and existing HomeMoney, investor cards. Original dayStat, ownerDay, holdCalc, invCalc and all delegated actions unchanged. Reused computed investor display data in fallback to avoid duplicate invCalc, preserved CSS direct selector for tab layouts. 200/200 synthetic four-width DOM/visible computed style parity including yesterday/future/date, hidden sums, one/multiple apartments, negative/empty cash, investor, readonly, receipt, actual navigation and car/apt tab comparisons. Existing home57, cash-hold26, cash-ui93 synthetic regressions and mobile56 page/theme/width combinations green. RPR98 corrected design full local 537/537 (both legacy raw and mounted bonus/ordinary panel), exact corrected #195 CI 53076157472 running/mobile green. RPR99/139 mounts, 41 full/4 hybrid/1 legacy of 46 unchanged; 5 incomplete. Owner waiting car cards, problems/receipt/quick actions and classic/apt/car dashboard remain hybrid. #195 draft, main v374 unchanged; no real data/finance/bot/group/archive/Storage/permissions/production. 39 Vitest/build/preflight/inventory green.

### 01.01.2027 07:42 Тошкент · ChatGPT · A8 Эга бош саҳифасининг қолган қисмлари (v375 қоралама)

- Typed brand/theme, receipt count and error, direct quick-action root, waiting cards with original car/driver photos (no zoom), plate, status and amount, fine-debt list (three plus more), grouped expiry/control alerts, debt and empty state. Original dayStat, cashWho, fineOwes, fineOwe, ncItems, order, navigation/action attributes and financial logic unchanged; problem rows share display data with legacy fallback. Initially home test caught direct quick-action root selector; fixed actual DOM root instead of weakening test. 296 targeted four-width synthetic React/fallback DOM and computed styles, normal/sticker photo, receipt/error, hidden sum, grouped insurance, bounded fine debts, direct quick-action root for reader/custom buttons and actual navigation. Existing home57 and fine-payer50 synthetic regressions, mobile56 combinations passed. 39 Vitest/build/preflight/inventory. RPR100/144 mounts, 41 full/4 hybrid/1 legacy of 46 unchanged; home remains hybrid until classic overview/header and car/apt modes migrated. #195 draft only, main v374 unchanged, no real finance, data, bot, archive, group, Storage, permissions, or production. RPR98 corrected design 537/537 locally; corrected full CI pending.

### 01.01.2027 07:55 Тошкент · ChatGPT · A8 Машина ва квартира бош саҳифалари (v375 қоралама)

- Typed full car and apartment home modes (owner/classic), including original header/profile/bell, banner with existing image, percentage, ring counters and chart, monthly/today finance tiles, active rental/driver rows, apartment debt/payment buttons, quick actions and remembered driver list disclosure. Original nhMonths, nhCarData, nhTodayRows, ownerDay, aptOwe, state, monetary formatting, dates and action handlers preserved; exact legacy fallback. 208/208 synthetic four-width DOM/visible style parity including classic/owner/reader, photos, negative, empty, open disclosure, actual navigation and unsaved rental/payment forms. Existing cash-ui93, apt-usd57 and mobile56 combinations all green. Build/39 Vitest/preflight/inventory. RPR101/146 mounts, 41 full/4 hybrid/1 legacy of 46 unchanged; last classic overview and header remain home hybrid. RPR98 corrected full CI 53076157472 116/116 success and mobile green; RPR99 full pending, RPR100 mobile53077540101 success/full53077540056 running. #195 draft, main v374 unchanged; no real finance/data/bot/group/archive/Storage/permissions/production.

### 01.01.2027 08:01 Тошкент · ChatGPT · A8 Классик умумий бош саҳифа (v375 қоралама)

- Typed classic overview net/monthly income/expense/pending/debt/fleet counters, original SVG navigation, urgency rings grouped by earliest label, profile header/logo/avatar/name/staff position. Reused existing Ring and shared rpDueD between detail and overview, preserving original rpFleet/rpDates/rpExpected calculations and links. All home visible modes now typed JSX (owner, car, apartments, classic; original fallback and structural shell remain). 128/128 synthetic four-width DOM/computed style parity (only old class whitespace, indentation and same emoji skin normalized), debt/empty/negative/photos/reader/staff/custom buttons, exact earliest deadline and actual car/contract/ledger/profile links. Graphite UZS allocation/advance/pause/timeline, mobile56 combinations and build/39 Vitest/preflight/inventory passed. Full local design running. RPR102/148 mounts, 42 full/3 hybrid/1 legacy of 46; 4 incomplete, 32 full directions converted overnight (91% route UI only, not source code/business logic). RPR99 exact 117/117 full CI success; RPR98 corrected 116/116 full; RPR100/101 CI pending. #195 draft, main v374 unchanged; no real finance/data/bot/group/archive/Storage/permissions/production. Next driver drawer form/remaining history title and vehicle profile wrappers; control #172 paused.


### 01.01.2027 08:17 Тошкент · ChatGPT · A8 Ҳайдовчи карточкаси ва ҳужжатлари (v375 қоралама)

- Driver document drawers now use fully typed JSX upload/camera controls and permit date forms instead of injecting HTML; preserve exact file identity, kind, date, original upload/submit and authorization handlers and legacy fallback. Driver list count, historical vehicles header with existing driver avatar and total days typed; original bag/drawer movement remains. 324/324 synthetic 320/390 legacy/412/1280 checks across active/empty/ambiguous vehicles, five distinct doc types, exact DOM/FormData, no actual upload, unsaved date field, history bag return and normal profile controls. Driver listing 232/232 exact current four-width parity and navigation; driver-doc-slots passed; drvside 173/173 and drvswipe 51/51 on isolated rerun (first concurrent rapid swipe assertion failed; no assertion relaxed). Build/preflight/inventory; prior 39 Vitest. RPR103/151 mounts, 43 full/2 hybrid/1 legacy of 46, 3 incomplete, 33 full routes converted overnight (93% route UI only, legacy JS business logic and compatibility bridge remain). Next objects/vehicles (same profile), control #172 paused; no main/production/real finance/data/permissions/bot/group/archive/Storage. Main v374 unchanged. RPR100 GitHub 117/117/mobile success; RPR101/102 full CI pending, mobile green.


### 01.01.2027 08:23 Тошкент · ChatGPT · A8 Жорий ижара ва тариф бошқаруви (v375 қоралама)

- Vehicle current rental quick driver-change/pause, empty state, direct native summary, contract metadata/edit, phone/Telegram link, transfer act and signature buttons, pause/resume and dated price history/draft input now typed JSX. Original rstart, rdaily, rdebt, plist, pauseOpen, PDR, all calculations and action handlers untouched; original exact fallback. 152/152 synthetic checks at 320/390 legacy/412/1280 across active, vacant, paused, signed/denied/sent, short phone, no-daily contract, unsaved price draft and reader, exact DOM/input/computed styles, actual summary toggle, date/amount edit without save and compact sheet controls/close/empty. Initial fixture had no active end date for non-daily rental; corrected fixture to valid rental without weakening assertions. Rate UI, compact layout, v368 card four-width end-to-end regression and graphite allocation/payment/pause/timeline passed. Build/preflight/39 Vitest/inventory; RPR104/159 mounts, 43 full/2 hybrid/1 legacy of 46 unchanged (3 remaining), 33 full overnight; vehicle route still hybrid. Main v374 unchanged, #195 draft only; no live data/finance/bot/permission/group/archive/Storage/production. Next docs/gallery/remaining vehicle summary/actions. RPR101 exact GitHub 118/118/mobile success; RPR102/103 full pending, mobile green.


### 01.01.2027 08:40 Тошкент · ChatGPT · A8 Машина тафсилотлари, ҳужжат ва галерея (v375 қоралама)

- Vehicle docs upload/camera controls (vehicle-only; other docsCard paths untouched), existing stock and saved photo gallery/empty, deposit/expense/docs/purchase/history/settings native summaries and history titles, control edit, investor/audit actions, vehicle settings and monthly profit rows typed. GPS title and original gpsData summary use direct native summary, preserving direct small-child semantics discovered in style parity checks (the previous mount was wrapped). Original file URLs/identity, acceptance types, group classification, monCalc/carEcon and financial/actions unchanged; original fallbacks. Final 148/148 targeted synthetic checks at 320/390 legacy/412/1280 cover full/empty/stock/single/GPS/negative/armed/reader, exact DOM/file control/style and actual six compact grouping open/close, no uploads/deletions/saves. v368 card end-to-end four widths green; build/preflight/39 Vitest/inventory. RPR105/170 mounts, 43 full/2 hybrid/1 legacy of 46; 3 remaining, 33 full overnight; no claim full vehicle yet (legacy dashboard/profit/permit summary/list shell). RPR102 exact 119/119 full mobile success; RPR103/104 full pending, mobile green. Main v374 unchanged; #195 draft only; no real data/finance/bot/permissions/group/archive/Storage/production.


### 01.01.2027 08:48 Тошкент · ChatGPT · A8 Машина муддатлари, депозит, фойда (v375 қоралама)

- Vehicle classic dashboard (insurance/liability SVG rings, deposit/inspection/tint gauges, GPS readout, tech passport, oil/proxy/license chips) and net profit/payback/idle rows typed. Original k1n/depSom/depCalc/depU/vkm/carProfData/carEcon and all calculation/event handlers unchanged; exact fallback. Vehicle permit summary and empty/add caption, native fleet add summary and classic visible calendar summary typed (compact discards structural calendar summary). 168/168 four-width synthetic exact DOM, form, computed style across active/vacant/GPS/missing GPS/USD/negative/covered/no purchase/no deadline/reader; native disclosure, unsaved permit date and compact group placement. First test incorrectly expected permit in control, fixed expected actual existing compact docs group and retained control dashboard and finance assertions. Existing v368 4-width car card, compact layout, graphite UZS allocation/pause/timeline green; build/preflight/39 Vitest/inventory. RPR106/174 mounts, 43 full/2 hybrid/1 legacy of 46 unchanged; vehicle primary list/profile now typed, transfer/return act subviews and shared print remain to audit. Main v374 unchanged, #195 draft; real data/finance/bot/group/archive/Storage/production untouched.
