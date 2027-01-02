# CHANGELOG — версиялар тарихи

## V453 (2.0.75, React 187) — recovery candidate, 2027-01-03
- Driver side, profile sheet, rating and detailed debt display moved to strict TypeScript; normalized whole executable AST unchanged, 220 generated regions, 12371 TS / 1498 main JS (89.2%).
- Local build, typecheck, 76 Vitest, legacy, 10 actret, 876 rental dates, 7 payment scenarios, 60 driver parity, 31 inline finance and metadata tests passed. Corrected generated-label prefix collision during build; no executable code changed. Local browser unavailable; full CI mandatory.
- No production data, financial logic, permission, Telegram/archive/group, design or Sheets changes.

## V452 (2.0.74, React 186) — recovery candidate, 2027-01-03
- Vehicle profile, rental card helpers, vehicle list and photo views migrated into strict TypeScript. Full normalized executable AST identical to V451; 215 generated regions, 12333 TS / 1533 main JS = 88.9%.
- Local build, typecheck, 76 Vitest tests, legacy generation, 10 actret checks, 876 rental dates, 7 payment scenarios, 60 driver parity checks, 31 inline finance and release metadata checks passed. Full browser CI required because local Chromium unavailable.
- No production data, financial logic, UI functionality, bot, archive/group, permissions or Sheets changes. Keep sequential verified releases and code-only rollback.

## V451 (2.0.73, React 185) — recovery candidate, 2027-01-03
- Rebuilt strict TypeScript vehicle handover/return, photos and rental header from immutable V450 after scratch cleanup. Full normalized executable AST identical, 209 generated regions; 12268 TS / 1595 main-script JS = 88.5%.
- Build, typecheck, 76 Vitest tests, legacy generation, 10 atomic-act assertions on parent and candidate, version/release metadata, 876 rental dates, 7 payment scenarios, 31 inline finance assertions passed locally. Browser-run comparison could not start because the local Chromium binary is unavailable; full CI must pass before release.
- No business logic, production data, bot, archive/group, permission, design or Sheets changes. Source is backed up on a separate GitHub branch. Release only after expected-tree/CI and live-file checks.

## V450 (2.0.72, React 184) — local candidate, 2027-01-03
- Calendar banner, sheet/day/month UI fallback migrated to strict TypeScript; executable AST unchanged. 12238 authored TS / 1621 legacy JS (88.3% TS).
- All 35 local QA stages / 36 markers passed: 6464 financial comparisons, 76 Vitest, calendar192/profile calendar156 and targeted mobile calendar, 501 exact controls across 48 screens/cards at 360/412/1280. No real payment or schedule writes.
- Verified live V446; V447/V448 remote CI pending, V449 local ready. V450 requires exact remote CI and preceding verified live.

## V449 (2.0.71, React 183) — local candidate, 2027-01-03
- Vehicle oil/fines/cost and due display fallback migrated to strict TypeScript; executable AST unchanged. 12138 authored TS / 1704 legacy JS (87.7% TS).
- All 37 local QA stages / 38 markers passed: 6464 financial comparisons, 76 Vitest, vehicle card/fines date/payment/mobile, 501 exact controls across 48 screens/cards at 360/412/1280. No real financial or vehicle writes.
- Verified live V444; V445/V446 remote CI pending, V447/V448 local ready. V449 requires exact remote CI and preceding verified live release.

## V448 (2.0.70, React 182) — local candidate, 2027-01-03
- Investor receipt pending state, read and action fallback migrated to strict TypeScript; executable AST unchanged. 12092 authored TS / 1740 legacy JS (87.4% TS).
- All 37 local QA stages / 38 markers passed: 6464 financial comparisons, 76 Vitest, receipt-state/receipt/payout synthetic tests; failed history check leaves pending state and balance unchanged. 501 exact controls across 48 screens/cards at 360/412/1280. No real receipt retrieval/approval/payment/data writes.
- CI timeout 30→50 minutes to allow the unchanged full suite to finish; exact one-line workflow change, no checks removed. Verified live V444; V445/V446 remote CI pending; V447 local QA ready. V448 requires exact remote CI and verified preceding release.

## V447 (2.0.69, React 181) — local candidate, 2027-01-03
- Investor dashboard, detail, day report and archive display fallback migrated to strict TypeScript; executable AST unchanged. 12015 authored TS / 1802 legacy JS (87.0% TS).
- All 36 local QA stages / 37 markers passed: 6464 financial comparisons, 76 Vitest, investor detail108/reports212/report period33, 501 exact controls across 48 screens/cards at 360/412/1280. No real investor payment, approvals, or database changes.
- Verified live V444; V445/V446 remote CI pending. V447 requires exact remote CI and predecessor verified live.

## V446 (2.0.68, React 180) — local candidate, 2027-01-03
- Backup/export/Excel import fallback migrated to strict TypeScript; executable AST unchanged. 11946 authored TS / 1860 legacy JS (86.5% TS).
- All 39 local QA stages / 40 markers passed: 6464 financial comparisons, 76 Vitest, 48 synthetic workbook export/read-preview browser assertions, backup pagination/retry/restore/tamper fixture, 501 exact controls at 360/412/1280. SW Excel loader test initially rejected emitted whitespace; regex now accepts whitespace like adjacent PDF assertion, URL/cache/offline checks retained and pass. No real restore/upload/financial changes.
- V444 merged awaiting live verification; V445 remote CI pending. V446 requires exact remote CI and predecessor verified live.

## V445 (2.0.67, React 179) — local candidate, 2027-01-02
- Fine payment/form/action fallback migrated to strict TypeScript; executable AST unchanged. 11861 authored TS / 1929 legacy JS (86.0% TS).
- All 40 local QA stages / 41 markers passed: 6464 financial comparisons, 76 Vitest, fines date/partial payment/form, 501 exact controls across 48 screens/cards at 360/412/1280. Initial fleet-fines browser navigation 3000ms timeout; unchanged retry passed. No actual fine, payment, DB write or financial change.
- Verified live V443; V444 remote CI pending. V445 requires exact remote CI and live asset verification before release.

## V444 (2.0.66, React 178) — local candidate, 2027-01-02
- GPS authentication/watch/sync/mileage fallback migrated to strict TypeScript; executable AST unchanged. 11773 authored TS / 2009 legacy JS (85.4% TS).
- All 37 local QA stages / 38 markers passed: 6464 financial comparisons, 76 Vitest, GPS mocks, 501 exact controls across 48 screens/cards at 360/412/1280. No real GPS, DB writes, receipts, notifications or finance changes.
- Verified live V442; V443 remote CI pending. V444 requires exact remote CI and live asset verification before release.

### A8 · 2.0.65 (V443) · Профиль ва навигация TypeScript’да · синов

02.01.2027 · Dot. V441 verified LIVE PR267 merge90e53e3eb291acf8d48a9e761df78de92da126b9, exact tree265cb5a66db803b21e471e2b2798e8fa17130b47, full157/157/mobile/backup green, Pages53335622175 three green and four live assets exact. V442 candidate PR268 pending full remote CI, retargeted main. V443 classic profile display/navigation/actions migrated to strict TypeScript; whole executable AST equal 57bbf76464b682f5c16fca9886946ba6e229bdeeec69f54e3c6896f87814c9ec, 176 unique markers. 11611 TS/2162 JS = 84.3% source converted, 15.7% remaining. Local 39 QA stages, 40 markers green incl 6464 financial parity, 876 rental dates/60 driver parity, 356 driver profile, 132 access, backup/profile, settings and menu checks; 501 exact controls and 678 appearances on 48 screens/cards at three widths. Synthetic only, no real permissions/profile edits, receipts, bot, Telegram or design changes. Require full remote CI/mobile/backup, exact tree and preflight before release after V442 verified.

### A8 · 2.0.64 (V442) · Бандлик ва эгаси ҳисоботи TypeScript’да · синов

02.01.2027 · Dot. V440 verified LIVE PR266 merge 29fe99886d1b97a5eb41acb06b00f629a13ac249, exact tree ee00282397560ae8a984c33f986506c9cbd4429a, full157/157/mobile/backup green, Pages 53333338705 three green and four live assets exact. V441 candidate PR267 pending remote full CI, retargeted main. V442 owner/payment menu, owner tools, occupancy rules and home report classic fallback migrated to strict TypeScript; normalized whole executable AST equal 57bbf76464b682f5c16fca9886946ba6e229bdeeec69f54e3c6896f87814c9ec; 173 unique markers. 11521 TS/2248 JS = 83.7% source converted, 16.3% remaining. Local 40 QA stages, 41 markers green incl 6464 financial parity, 876 rental dates/60 driver parity, 128 home classic/296 owner dashboard/150 occupancy/76 menu/31 inline finance, 501 exact controls and 678 appearances on 48 screens/cards at all three widths. All synthetic, no actual records, bot, Telegram or design changes. Require full remote CI/mobile/backup, exact tree and preflight before release; no production until preceding V441 verified.

### A8 · 2.0.63 (V441) · Бош экран ва кунлик тўлов TypeScript’да · синов

02.01.2027 · Dot. V439 verified LIVE PR265 merge e697c005b87077789656b8639f14c1c92324f7bb, exact tree80ef226d1129a1fa14aa38eb6aafb18a88373d7a, full157/157/mobile/backup green, Pages53330848818 all three success and four exact assets. V440 PR266 retargeted main, full CI ongoing. V441 home-day-fallback.ts strict four original-position groups home-day-state, home-day-gesture, home-owner-panels, home-day-calculation. Normalized executable AST exact 57bbf76464b682f5c16fca9886946ba6e229bdeeec69f54e3c6896f87814c9ec, 169 unique markers. All 39 local QA stages passed including 76 Vitest, 36 SW, 6464 finance, 876 tariff days/60 driver parity, home classic128/owner dashboard296/daylist/pay-days/31 inline finance and 501 controls/678 appearances/48 screens exact across 360/412/1280. 11404 authored TS/TSX lines, 2350 authored JS lines = 82.9% converted, 17.1% remaining; 46/46 React routes, 183 components. No actual records, formula or design changes, permission/group/archive or live bot changes. Remote CI and preceding live verification mandatory. User explicitly agreed at 22:18 to defer bot live migration until web code migration complete.


### A8 · 2.0.62 (V440) · Квартира ва коммунал тўловлар TypeScript’да · синов

02.01.2027 · Dot. V438 verified LIVE PR264 merge fb86f660ce9e03519c03a8e82df9e00649bce5d1, exact tree 52e29ee8b3fb089fd91b23bb8ac12e83fa1e4310, full157/157/mobile/backup green, Pages53328202979 all three success and four exact assets. V439 PR265 retargeted main, full CI ongoing. V440 housing-fallback.ts strict original-position housing-utility-list, housing-drawer-legacy, housing-rent-payment. Full normalized executable AST exactly 57bbf76464b682f5c16fca9886946ba6e229bdeeec69f54e3c6896f87814c9ec, 165 unique markers. All 40 local QA stages passed including 76 Vitest, 36 SW, 6464 finance, 876 tariff days/60 driver parity, apartment USD and utility page/list, 148 housing and 40 utility parity assertions, 31 inline finance/date/cash/calendar, 501 controls/678 appearances/48 screens exact across 360/412/1280. 11209 authored TS/TSX lines, 2527 authored JS lines = 81.6% converted, 18.4% remaining; 46/46 React routes, 183 components. No actual records, calculations, permissions, group/archive or live bot changes. Remote CI and preceding live verification mandatory.


### A8 · 2.0.61 (V439) · Шартнома PDF ва календар ҳаракати TypeScript’да · синов

02.01.2027 · Dot. V437 verified LIVE PR263 merge a8c2f9392a8ee19d90cfa7a4fbe174a0bcb964a7, exact tree 48d6804853f0f1085172ff677a91e409a84094cc, full157/157/mobile/backup green, Pages53325798303 three green and four exact assets. DB old receipts and ledger stable, settings language change only. V438 PR264 retargeted main, full CI ongoing. V439 contract-doc-fallback.ts strict original-position vehicle-calendar-gesture and rental-contract-document. Full normalized executable AST exactly 57bbf76464b682f5c16fca9886946ba6e229bdeeec69f54e3c6896f87814c9ec, 162 unique markers. All 39 local QA stages passed including 76 Vitest, 36 SW, 6464 finance, 876 tariff days/60 driver parity, actual synthetic two-page contract PDF using pinned html2canvas1.4.1/jsPDF2.5.1 (all 16 terms, signature placeholders, original 900px images, fits both pages), 42 mocked PDF browser assertions, calendar/profile/card/compact/188 car-act/empty calendar, and 501 controls/678 appearances/48 screens exact at 360/412/1280. 11070 authored TS/TSX lines, 2652 authored JS lines = 80.7% converted, 19.3% remaining; 46/46 React routes, 183 components. No actual signatures, files, financial formulas, data, Telegram group/archive, permission or live bot changes. Remote CI and preceding live verification mandatory.


### A8 · 2.0.60 (V438) · Расм, портрет ва ҳужжат кўринишлари TypeScript’да · синов

02.01.2027 · Dot. V436 verified LIVE PR262 merge 38f0dc868c4389297827989c12b069aca3fed50c, exact tree b64a7afb1cb768300937375cb964876f08db6fd6, full CI and mobile/backup green, Pages 53323328609 all three success and exact 4 assets. V437 PR263 retargeted main, full CI ongoing. V438 portrait-media.ts strict original-position portrait-sticker-cache, portrait-face-crop, portrait-review-rotation. Full normalized executable AST exactly 57bbf76464b682f5c16fca9886946ba6e229bdeeec69f54e3c6896f87814c9ec, 160 unique markers. First calendar.cjs hit 5s tap timeout; V437 unchanged baseline and V438 isolated repeat passed unchanged same threshold. All 39 local QA stages passed, including 76 Vitest, 36 SW, 6464 finance, 876 tariff days/60 driver parity, real-browser mocked photo and face checks, 21 synthetic identity selections, 15 vehicle scans, 108 document permit checks, 356 driver profile checks, and 501 controls/678 appearances/48 screens exact at 360/412/1280. 10973 authored TS/TSX lines, 2739 authored JS lines = 80.0% converted, 20.0% remaining; 46/46 React routes, 183 components. No actual files/photos, financial formulas, real data, Telegram group/archive, permission or live bot changes. Remote CI and preceding live verification mandatory.


### A8 · 2.0.59 (V437) · Валюта ва харид нархи TypeScript’да · синов

02.01.2027 · Dot. V435 verified LIVE PR261 merge c5332910eb26b67903ed6b3590898d164b05e11c, Pages53318890042 four exact assets. V436 PR262 full CI still running, mobile/backup green. V437 currency-preview.ts strict original-position purchase-rate-preview and apartment-rate-preview. Full normalized executable AST exactly 57bbf76464b682f5c16fca9886946ba6e229bdeeec69f54e3c6896f87814c9ec, 157 unique markers. All 40 local QA stages passed, including 76 Vitest, 36 SW, 6464 finance, 876 tariff days/60 driver parity, purchase-date USD sums, apartment USD/rates/page/util/list, 31 inline finance/calendar assertions, and 501 controls/678 appearances/48 screens exact at 360/412/1280. 10869 authored TS/TSX lines, 2828 authored JS lines = 79.4% converted, 20.6% remaining; 46/46 React routes, 183 components. No financial formulas, real data, Telegram group/archive, permission or live bot changes. Remote CI and preceding live verification mandatory.


### A8 · 2.0.58 (V436) · Ҳайдовчи карточкалари ва суриш TypeScript’да · синов

02.01.2027 · Dot. V435 verified LIVE PR261 merge c5332910eb26b67903ed6b3590898d164b05e11c, exact tree f1dde6e61949072a8ba2b62a2cf526b9ff3a39d1, full 157/157 plus mobile/backup, Pages 53318890042 and four exact assets. V436 driver-swipe-fallback.ts strict three original-position regions: fallback-driver-list-cards, fallback-driver-list-page, card-swipe-navigation. Whole executable AST exact 57bbf76464b682f5c16fca9886946ba6e229bdeeec69f54e3c6896f87814c9ec apart from release; 155 unique marker pairs. All 41 local QA stages passed, strict build/typecheck, 76 Vitest, 36 SW, 6464 finance, 876 tariff dates/60 driver parity, driver profile356, driver-expenses, drvside, drvswipe (original timeout; passed), fleet-swipe (24 cars loop both ways, three widths, real touch), car-card/compact/empty calendar and 501 controls/678 appearances/48 screens exact at 360/412/1280. 10760 authored TS/TSX lines, 2925 authored JS lines = 78.6% TypeScript, 21.4% remaining; 46/46 React routes, 183 components. No actual data, formulas, permissions, Telegram group/archive or live bot changes. Full remote CI and release verification required.

### A8 · 2.0.57 (V435) · Машина карточкаси ва пастдан очиладиган бўлимлар TypeScript’да · синов

02.01.2027 · Dot. V434 PR260 full157/157 and mobile/backup green; merged 955f3b6230fe06a1815c2509cb5dd6a1b47cdc30, exact tree 1fead0dddb2599e70d36924ffd81f8b828f73415, Pages verification pending. V435 car-sheet-fallback.ts strict original-position car-sheet-navigation and car-section-tabs; 152 marker pairs unique; whole executable AST exact 57bbf76464b682f5c16fca9886946ba6e229bdeeec69f54e3c6896f87814c9ec apart from release. First local drvswipe navigation timed out at 5s before interaction; preceding V434 archive passed unchanged test and V435 isolated retry passed all swipe/back/reduced-motion/JS assertions at original threshold, no code/test changes. All 41 local QA stages passed, including strict build/typecheck, 76 Vitest, 36 SW, 6464 finance, 876 tariff dates/60 driver parity, car-card/compact/acts188/details148/overview176/rent152, empty calendar, 501 controls/678 appearances/48 screens exact at 360/412/1280. 10637 authored TS/TSX lines, 3030 authored JS lines = 77.8% TypeScript, 22.2% remaining. 46/46 React routes, 183 components. No actual data, financial formula, permission, Telegram group/archive or live bot changes. Full remote CI and preceding live verification required.

### A8 · 2.0.56 (V434) · Ҳисобот, қарз ва қидирув захира кўринишлари TypeScript’да · синов

02.01.2027 · Dot. V433 verified LIVE PR259 merge 52bddc48804ea773c2fed6140a83f0d66b657bb2 exact tree 653b85c750fddb26db42441ea5101e50d85c2d70, full 157/157 and mobile/backup, Pages 53310912907 and four exact live assets. V434 report-fallback.ts four strict original-position regions: fallback-report-hero, fallback-report-detail, fallback-debt-view, fallback-search-view. Fixed generated marker prefix collision (boundary names only); build-inline --check and actual executable AST equality confirmed. Local Excel browser dependency resolved with pinned existing ExcelJS 4.4.0, no package or source change. All 40 local QA stages passed, including strict build/typecheck, 76 Vitest, 36 SW, 6464 finance, 876 tariff dates/60 driver parity, report-period 33, reports-react 212, real synthetic workbook 48 and PDF 42 browser assertions, search/debt and 501 controls/678 appearances/48 screens exact at 360/412/1280. 10542 authored TS/TSX lines, 3107 authored JS lines = 77.2% TypeScript, 22.8% remaining. 46/46 React routes, 183 components. No real data, financial formula, permission, Telegram group/archive or production bot changes. Full remote CI and release verification required.

### A8 · 2.0.55 (V433) · Тўлов, қарз, залог захира кўринишлари TypeScript’да · синов

02.01.2027 · Dot. V431 verified LIVE PR257 merge 5faf4597af285e63b656fedddcccdb1baeb764b7, exact tree, Pages 53304474117 and four exact live assets. V432 PR258 main CI pending. V433 payment-fallback.ts strict four original-position regions: debt-payment-rows, payment-classic-row, payment-operation-row, payment-list-render (debt/pay/zalog). Whole executable AST exact 57bbf76464b682f5c16fca9886946ba6e229bdeeec69f54e3c6896f87814c9ec apart from release identifiers. All 40 local QA stages pass: strict build/typecheck, 76 Vitest, 36 SW, 6464 finance, 876 tariff dates/60 driver parity, calendar/profile/navigation/sync, cash/hold/investor/month plus debt/paydays/paycf/zalog/ledger checks; 501 controls/678 appearances/48 screens exact at 360/412/1280. 10462 authored TS/TSX lines, 3154 authored JS lines = 76.8% TypeScript, 23.2% remaining. 46/46 React routes, 183 components. No real records, financial formula, permissions, Telegram group/archive or live bot changes. Full remote CI and preceding live verification required.

### A8 · 2.0.54 (V432) · Молиянинг захира кўринишлари TypeScript’да · синов

02.01.2027 · Dot. V430 verified LIVE PR256 merge 379ca7e638e738aaeecd320dac25e3f07d56c6f4, Pages 53301030780 and four exact generated assets. V431 PR257 full 157/157 and mobile/backup checks passed, exact merge tree 1a097d91cc92b5939cc08de006d5eb55778ddb9c, merged 5faf4597af285e63b656fedddcccdb1baeb764b7; Pages verification pending. V432 finance-fallback.ts strict four original-position regions: hold-classic-view, monthly-classic-view, cash-date-range, cash-classic-view. Whole executable AST exact 57bbf76464b682f5c16fca9886946ba6e229bdeeec69f54e3c6896f87814c9ec apart from release identifiers. All 33 local QA stages completed including Vite/strict/typecheck, 76 Vitest, 36 SW, 6464 finance, 876 tariff dates/60 driver parity, calendar/profile/route/sync, eight cash/hold/investor/month browser suites, 501 controls/678 appearances/48 screens exact at 360/412/1280. 10382 authored TS/TSX lines, 3198 authored JS lines = 76.5% TypeScript, 23.5% remaining; 46/46 React routes, 183 components. No real data, finance formula, permission, group/archive or live bot changes. Full remote CI and preceding release verification mandatory. Bot V70 source migrated; live V63 remains unchanged pending separate complete bundle/rollback validation.

### A8 · 2.0.53 (V431) · Ботнинг TypeScript манбаларини бирлаштириш · синов

02.01.2027 · Dot. V429 verified LIVE PR255 merge 911c17e9fa7040b2da756b212ba64c53e22df892 exact tree and Pages 53299559949 success, all four live assets exact. V430 PR256 main CI pending. V431 integrates only 32 reviewed source/test/docs paths across nine migrated bot JS modules, verified source base hashes against V430 without changing the five frozen runtime entrypoints. All nine now have strict TypeScript sources and deterministic compatibility JavaScript, no independently authored JS in the Edge Function source set. V70 combined 30 synthetic regression suites and 7 strict build suites passed, real XLSX serialization/reload, hidden restore rows and backup passed. On integrated V431 source tree all targeted strict/group/driver/receipt/payout/formulas/permit/PDF CPU/Excel checks passed. Added CI step for strict migrated source tests and real workbook on synthetic data. Web unchanged aside from release identifiers. Live bot V63 and existing Telegram group/archive/database and permissions unchanged. Web TypeScript 75.9% (24.1% remaining); all local QA passed, 76 Vitest, 36 SW, 6464 finance, 501 controls/678 appearances/48 screens exact at 360/412/1280. Full remote CI and preceding releases required.

### A8 · 2.0.52 (V430) · Ижара календарининг захира кўриниши TypeScript’да · синов

02.01.2027 · Dot. V428 verified LIVE PR254 63dbedf95a47b6cbe8df3de191e5d49007f79cca, Pages 53297324386 success and four exact live files; V429 PR255 main CI pending. V430 calendar-fallback.ts strict original-position fallback header, renderer and wrapper, whole executable AST exact 57bbf76464b682f5c16fca9886946ba6e229bdeeec69f54e3c6896f87814c9ec apart from release. Vite/build/typecheck, 76 Vitest, 36 SW, finance 6464, local route/navigation/sync, calendar React192 and profile-calendar156 checks passed, 501 controls/678 appearances/48 screens exact at 360/412/1280. All local QA passed. 10254 authored TypeScript/TSX lines, 3254 authored JS lines = 75.9% TypeScript, 24.1% remaining; 46/46 React routes, 183 components. All existing functionality and financial formulas unchanged. No real data changes. Wait for previous release and full remote CI.

### A8 · 2.0.51 (V429) · Саҳифа йўналиши ва қайта чизиш TypeScript’да · синов

02.01.2027 · Dot. V426 verified live PR252 merge 9ecd06daa8d4dddba814fe251f20c5b9f04388a9 Pages 53293621448, full156/156 mobile/backup and exact four. V427 PR253 retargeted main, V428 PR254 stacked on V427, both local all green, remote checks ongoing. V429 route-render.ts strict four original-position regions: saved view state/restore, original route table, render and render scheduling. Whole executable AST exact apart from release. Inventory matcher tolerates TypeScript-generated whitespace while requiring the same 46 route entries and registered components. Strict build/typecheck, 76 Vitest, 36 actual SW, 6464 finance, 876 tariff dates/60 driver calculations, smooth/return/photo/sync/settings/contracts/home and four car card widths passed. 501 controls/678 appearances/48 screens exact 360/412/1280; local full QA exit0. 10194 authored TS/TSX lines, 3306 authored inline JS lines, 75.5% TypeScript (24.5% remaining); 46/46 React routes and 183 components. No live data, financial formula or permission changes. Full remote CI and predecessor releases verified first.

### A8 · 2.0.50 (V428) · GPS ва PDF ҳисобот TypeScript’да · синов

02.01.2027 · Dot. V425 live verified. V426 PR252, V427 PR253 remote CI in progress; both mobile/backup green. V428 geo-pdf-view.ts strict four original-position regions, GPS distance/overlay/watch page, PDF module loader and report composition, map/route/week. Whole executable AST exact apart from release version; stable pdf.js?v405 preserved. Service worker test matcher accepts whitespace emitted by TypeScript while requiring the same module and cached offline behavior. Strict build/typecheck, 76 Vitest, 36 actual Chromium SW, 6464 finance parity, 876 tariff dates/60 driver cases, GPS mock order and no stale overwrite, GPS watcher and 42 synthetic PDF module/browser assertions, four car-card widths and 501 controls/678 appearances/48 screens exact at 360/412/1280. Local QA exit0. 3393 authored inline JS nonblank/noncomment lines remain; 10083 authored TS/TSX lines, 74.8% TS (25.2% remaining), 46/46 route UIs, 183 components. No live GPS, data, financial writes or external calls. Full CI and preceding versions verified live before release.

### A8 · 2.0.49 (V427) · Жарима ва ҳужжат тафсилотлари TypeScript’да · синов

02.01.2027 · Dot. V425 verified live PR251 merge 073892a8553c52a70fdedcd00dc00b8002702bd1 with full server/mobile/backup and exact Pages assets. V426 PR252 f16cacb7c3eff090caf397a1bd314c5967af72c2 full CI pending, mobile/backup green. V427 detail-overlays.ts strict four original-position regions: fine deadline/driver-debt lists and detail drawer, open/close, document card and file upload. Whole executable AST exactly equal except release version, no financial formula/permission/design changes. Strict build/typecheck, 76 Vitest, 36 Chromium SW, 6464 finance parity, 876 tariff dates/60 driver calculations, 120 fine custom form checks, fine dates, fleet fines, 356 driver-profile, 108 document permits, 84 files page, both photo picker modes, receipt state and four car-card widths all green. 501 controls, 678 appearances, 48 screens exact at 360/412/1280, local final QA exit0. 3520 nonblank/noncomment authored inline JS lines remain, 46/46 route UIs, 183 components. No real transaction or external request in tests. V426 verified live first and full remote CI mandatory.

### A8 · 2.0.48 (V426) · Ҳаракат, навигация ва тез такрорий босиш ҳимояси TypeScript’да · синов

02.01.2027 · Dot. V425 verified live PR251 merge 073892a8553c52a70fdedcd00dc00b8002702bd1 Pages 53287297398, full 156/156 and mobile/backup green, four exact assets. V426 motion-view.ts strict five original-position regions: theme preferences, shared photo transitions, navigation, haptics, and file picker. Targeted duplicate click guard preserves original route and settled flag to stop same-point queued taps before the zero-delay timer settles. Actual trusted click arrival checked; only out-of-window timing samples retried, and all 40/90/200 ms targets required a valid within-window sample. Executable AST equal outside focused guard and release version. Build/typecheck, 76 Vitest, 36 real SW, 6464 finance parity, 876 dates and 60 driver checks; motion, mobile56, back, photo cancel both modes, four car card widths, 356 driver checks and smooth passed. Synthetic app snapshot edit/void, two Sheets create/edit/void, exact cell update, V4 candidate last void-only month, actual V63 receipt/investor test fixtures all passed. Live sheet status 2289 records, 2/2 acknowledgment with current count/revision matching; actual cell verification not performed and V4 candidate not installed. 501 controls, 678 appearances, 48 screens exact at 360/412/1280, local final QA exit0. No real finance/data or permission changes, design unchanged.

### A8 · 2.0.47 (V425) · Назорат маркази, тушум, уй ва автопарк TypeScript’да · синов

02.01.2027 · Dot. V423 verified live PR249 merge 8742567b7485bb5dd933f24a798fd90c2069ae4e Pages 53282738862; full 156/156 and mobile/backup green, exact four live assets. Premerge 34 receipts and 2202 ledger unchanged, docs3066, one added, no removal, no material diff, GPS-only11 including gpsToday. V424 PR250 retargeted main V423, full CI in progress, mobile/backup green. V425 control-view.ts compiles 19 strict functions in 15 original-position regions: cash model/list/legacy rows, control centre category/items/call/summary/panel/fallback/bell sync, property drawer and car/contract directory fallback. Whole executable AST exactly equal except version. Strict build/typecheck, 76 Vitest, 36 SW, 6464 finance, 876 tariff days, 60 driver checks; control centre280, cash list/UI, property drawer148, apartment utilities/page, car directory and contracts all passed. 501 controls/678 appearances/48 screens exact at 360/412/1280. Combined local tests exit0, 3688 nonblank/noncomment authored inline lines remain. Full server CI and verified V424 live before deployment. No real finance/data/formula/design changes. Stable lazy keys and legacy fallback preserved.

### A8 · 2.0.46 (V424) · Кунлик тўлов, касса ва инвестор ҳисоботи TypeScript’да · синов

02.01.2027 · Dot. V422 verified live PR248 merge adcf5ff9aa22257311432768823bb3df1052db67 Pages 53278932464; full 156/156 and mobile/backup green, four exact assets. V423 PR249 full CI in progress, mobile/backup green. V424 finance-view.ts compiles 10 strict functions across 8 original-position generated regions: dayItem/ownerDay, cash in hand, monthly report, cash page, owner daily payments, classic day list, investment overview, investor card/day report. Normalized executable AST exactly equal except release number. Strict build/typecheck, 76 Vitest, 36 SW, 6464 finance parity, 876 tariff dates and 60 driver comparisons; cash-hold, cash-ui, cashlist, monthly report, hold92, owner dashboard296, owner payments144, daylist, investor overview and investor details108 all passed. 501 controls/678 appearances/48 screens exact at 360/412/1280. Local regression exit0. 3879 nonblank/noncomment authored inline JS lines remain, 46/46 React routes, 183 components. Full remote CI and verified V423 live first. No production finance/data, formula, permission, or design changes; stable lazy keys and legacy fallback preserved.

### A8 · 2.0.45 (V423) · Автопарк, календарь, шартнома ва жарима моделлари TypeScript’да · синов

02.01.2027 · Dot. V421 verified live PR247 merge b72d8d9d945b3506ad01dd807bb37d289e4bd0a2 Pages 53276841935; V422 verified live PR248 merge adcf5ff9aa22257311432768823bb3df1052db67 Pages 53278932464; both full 156/156, mobile/backup green, four exact deployed assets. Premerge receipts34/ledger2202 unchanged; docs3066 one added, removed0, existing material0 GPS-only11 including gpsToday. V423 list-calendar-fines.ts compiles 14 strict functions across 11 original-position generated regions: driver root, Gantt state/grid/header/days/selection/banner, fleet root, contracts, settings and fine payment/incident/list data. Normalized executable AST exactly equal apart from version. Build/typecheck, 76 Vitest, 36 SW, 6464 finance, 876 tariff dates and 60 driver parity, 93 Gantt, 308 fleet-root, driver sidebar, contract list, 144 settings, 120 fine list, custom amount/date draft and payer, fleet fines all passed. 501 controls/678 appearances/48 screens exact at 360/412/1280. Combined local regression exit0. Remaining 3982 nonblank/noncomment authored inline JS lines; 46/46 route UIs React, 183 components. Full remote CI before deployment. No production financial/data changes; layouts, fallback and stable lazy keys unchanged. Separate 3-theme prototype is isolated from production.

### A8 · 2.0.44 (V422) · Ҳисоботлар, эгаси панели, қарзлар ва қидирув TypeScript’да · синов

02.01.2027 · Dot. V420 verified live PR246 merge d1a108a9125866eba0bd2ce4fa6a2ec2158a2eb3; V421 PR247 full server CI in progress, mobile/backup passed. V422 strict report-owner.ts generates 11 original-position regions (25 models/functions): forecasts, owner ranking and overview, reporting scope/cash and profit, debt, search, backup. Original executable AST identical except release version; 5,700 synthetic comparisons with unchanged fixture data. Strict build/typecheck, 76 Vitest, 36 Chromium SW, 6,464 finance parity, 876 tariff days and 60 driver parity, vehicle availability (including deliberate offline regression), Graphite UI, 212 report checks, 33 report-period checks, 296 owner dashboard checks, debts, search and backup/profile checks passed. 501 controls/678 appearances/48 screens identical at 360/412/1280. Local test session exit0. 4,053 nonblank/noncomment authored inline JS lines remain; 46/46 React routes, 183 components. Full remote CI mandatory and V421 verified live before V422. No live data or formula changes, stable lazy keys retained. Continue larger coherent modules, preserving every functional path.

### A8 · 2.0.43 (V421) · Машина ва ҳайдовчи карточкалари TypeScript’да · синов

02.01.2027 · Dot. V419 verified live PR245 merge cf6f043d3adcb7a6302e66770adedbfa0a317285 Pages 53270737287; V420 verified live PR246 merge d1a108a9125866eba0bd2ce4fa6a2ec2158a2eb3 Pages 53271615675; both full 156/156, mobile/backup green and four exact deployed assets. Premerge receipts34 and ledger2202 unchanged, docs3066 one new, removed0 existing material0 GPS-only11. V421 profile-model.ts generates ten original-position regions (11 models): vehicle top/rent act/dashboard/list row, driver row/document deadlines/hero/mini/docs/blacklist/note form. Strict whole executable AST identical except release number, 11,000 synthetic model comparisons including photo side-effect parity; 6,464 finance comparisons, 876 tariff days, 60 driver parity, 76 Vitest and 36 SW browser tests. Car overview176, details148, transfer act188, driver profile356, profile calendar156, car card/compact layouts, driver expenses, car list and rate UI all passed. 501 controls/678 appearances/48 screens exact at 360/412/1280. Full local combined session exit0. Remote full CI before release. No production financial/data changes; existing behavior, fallback and layout preserved. 46/46 route UIs React; 183 components. 4,246 nonblank/noncomment authored inline JS lines remain, including bridge, event handlers and fallback UI; 8 bot helper JS files lack TS siblings (group frozen). Next larger coherent modules (owner dashboard/cash/report/search or fallback views and handlers); continue sequential verified releases. Stable lazy keys retained.

### A8 · 2.0.42 (V420) · Бош саҳифа ва автопарк ҳисоблари TypeScript’да · синов

02.01.2027 · Dot. V418 verified live PR244 merge 3ade616178f8263bb6f352870827df5ef4f19f3d, full 156/156 plus mobile/backup green, Pages 53267877172 four exact assets. Premerge receipts34 and ledger2202 unchanged, docs3066 one new, removed0 existing material0 GPS-only11. V419 PR245 retargeted main V418; full CI running, mobile/backup green. V420 strict dashboard-fleet.ts generates seven original-position regions: home totals, deposit/USD KPI, cash and monthly tiles, month series and car summary, daily payment status, fleet sort. Whole executable AST exactly equal apart from version; 6,000 synthetic dashboard/fleet/occupancy comparisons plus 6,464 finance comparisons, 876 day/tariff/finance comparisons, driver parity and apartment USD/cents, deposit and app-debt checks. Strict build/typecheck, 76 Vitest, 36 Chromium SW, per-screen 501 controls/678 appearances/48 screens at three widths exact. Home/mode/fleet browser tests underway; full remote CI required and V419 verified live first. No live data/financial changes. Remaining authored inline code and fallback markup need migration.

### A8 · 2.0.41 (V419) · Ўзгаришлар журнали ва тўлов ёпган кунлари TypeScript’да · синов

02.01.2027 · Dot. V417 verified live PR243 merge f4f638ee996a076e210b57adc945726a1e0e3053, 156/156 plus mobile/backup green, Pages 53265908427 four exact assets. Premerge 34 receipts and 2202 ledger entries unchanged; 3066 docs (one added), removed zero, existing material diff0, GPS-only11. V418 PR244 retargeted main V417; full CI running, mobile/backup green. V419 two strict sources audit-view.ts and payment-view.ts produce six original-position regions: audit filters/labels/field masking/rows/legacy presentation; payment entity and receipt matching, covered dates/partial/advance display and payment row data. Entire executable AST identical except version. 8,011 synthetic audit privacy/payment coverage comparisons including explicit no-secret-leakage checks; 6,464 finance comparisons; audit-react and audit-fixes passed; strict build/typecheck, 76 Vitest, 36 SW, 501 controls/678 appearances/48 screens exact three widths. Payment-days, ledger, settings UI tests run locally; full remote CI mandatory, V418 verified live first. No real audit record accessed, finance/data writes or personal information exposed. Remaining authored inline code and fallback markup need migration.

### A8 · 2.0.40 (V418) · Муддатлар, эслатмалар ва тўлдирилмаган маълумотлар TypeScript’да · синов

02.01.2027 · Dot. V416 verified live PR242 merge a0a5046758be1b907bd9798bc3bfe65b7e70b6d5, 156/156 plus mobile/backup green, Pages 53262902691 four exact assets. V417 PR243 retargeted main V416; full CI running, mobile/backup green. V418 strict reminders-gaps.ts generates five original-position regions: reminder popup (apartment, car rent debt, fine and document deadlines), vehicle and driver deadline chips/summary, missing driver/vehicle data model including purchase price, VIN and linked-bot status. Entire executable AST identical except release version. 5,460 exact synthetic reminders/gaps and 6,464 finance comparisons; gaps field/permission/price/expiry tests, reminder worker, remlist and owner dashboard passed; 76 Vitest, 36 Chromium SW, 501 controls/678 appearances/48 screens exact three widths, strict build and preflight. No actual reminders sent or finance/data writes. Full remote CI required and V417 verified live first. Remaining authored inline code and fallback markup still require migration.

### A8 · 2.0.39 (V417) · Ҳужжат боғланиши ва файл кўринишлари TypeScript’да · синов

02.01.2027 · Dot. V415 verified LIVE PR241 merge 463fef58ef41292fcbbfbdcbd5c6f373af35dba0, 156/156 plus mobile/backup green, Pages 53262250969 four exact assets. Premerge 34 receipts and 2202 ledger entries unchanged; 3066 docs, added one, removed zero, existing material diff0, GPS-only11. V416 PR242 retargeted main V415, full CI running, mobile/backup green. V417 strict document-views.ts generates six original-position regions: file image type, exact driver/vehicle/permit/expiry-to-file matching, file list/thumbnail/row, printable receipt/contract, all-files model. Entire executable AST identical except version. 10,366 exact synthetic comparisons plus existing driver-doc-slots identity/missing/ambiguous cases (whitespace-tolerant extraction only, assertions unchanged), 108 permit parity, 84 files page, 356 driver profile and 188 car-act/print, 76 Vitest, 36 Chromium SW, 501 controls/678 appearances/48 screens exact at 360/412/1280, strict build/preflight. No source document moved, uploaded, deleted, shared or read from Telegram; no live data writes. Full remote CI mandatory and V416 verified live first. Remaining inline code and fallback markup require further migration.

### A8 · 2.0.38 (V416) · GPS, пробег, мой ва кузатувчи кўриниши TypeScript’да · синов

02.01.2027 · Dot. V414 verified live; V415 PR241 head 4b1bbb7ee634adbb4e24c924c094dea6801f4bcd full CI running, mobile/backup green. V416 strict gps-oil.ts generates seven regions in their original positions: GPS display time/location/speed/7-day mileage, oil/deadline indicators and cost history, compact GPS, vehicle odometer and day mileage, owner-only watcher status. Entire executable AST exact except release version. 12,006 exact synthetic comparisons across missing/partial data, oil/deadline boundaries, old/new GPS, live vs stored mileage, history-linked expenses and watcher owner/reader state; strict build, 76 Vitest, 36 Chromium SW, 501 controls/678 appearances/48 screens exact three widths, preflight. No remote GPS calls, real Telegram notifications, permission changes, actual data writes or financial changes from this migration. GPS and card browser tests underway; full remote CI mandatory and V415 verified live first. Remaining authored inline JS and old fallback markup still require migration.

### A8 · 2.0.37 (V415) · Календарь ва кунлик тўлов тақсимоти TypeScript’да · синов

02.01.2027 · Dot. V413 verified LIVE PR239 merge cd47b5f95d212885fb1ab1cf797e249ee0eec738, rerun full 156/156 plus mobile/backup green, Pages 53258447586 four exact assets. V414 verified LIVE PR240 merge 574cee3d7969adb7829d10114d3d603cd4d489fd, full 156/156, mobile/backup green and Pages 53258587748 four exact assets. Premerge DB: 34 receipts and 2202 ledger entries unchanged; 3066 docs (one new document), no removed or changed existing material, GPS-only 11 incl gpsAlertAt. V415 strict calendar-model.ts produces five original-position regions: timeline, calendar rental attribution, daily payment/expenditure display, payment sources, calendar page model and event reminders. Entire main executable AST equal except version. 15,007 exact synthetic calendar/payment display comparisons plus 6,464 financial comparisons, calendar/empty/pay-days/daylist/profile-calendar, 76 Vitest, 36 Chromium SW, 501 controls/678 appearances/48 screens exact at three widths, strict build and preflight. No live data writes. Full remote CI needed; remaining inline code and fallback markup require migration.

### A8 · 2.0.36 (V414) · Инвестор кунлик ҳисоботи ва саналар TypeScript’да · синов

02.01.2027 · Dot. V412 verified LIVE PR238 merge 9a5d9a984789fa00c50946af17f1a5e38670261d, full 156/156, mobile/backup green, Pages 53255143664 four exact assets. Read-only premerge 34 receipts, 2202 ops, 3065 docs, no financial/material difference, GPS-only 11. V413 PR239 retargeted main; initial full run reached final settings test, which timed out because late PIN module import locked synthetic session; exact same job rerun. V414 moves date display and daily investor report grouping/summary/text into two strict TS sources, five generated regions in original positions. Whole executable AST identical except version; 4,009 exact synthetic date/report comparisons. The settings test now awaits the existing lazy PIN module before seeding its artificial PIN; all 144 original settings assertions still present and passed. PIN production code untouched. 76 Vitest, 36 browser SW, 501 controls/678 appearances/48 screens exact at 360/412/1280, 12 worker report assertions, 108 investor page assertions, strict build/preflight. No live data writes. Full remote CI mandatory, V413 must be verified live first. Remaining inline source logic/legacy markup still needs migration.

### A8 · 2.0.35 (V413) · Жарима, депозит ва ижара тарихи TypeScript’да · синов

02.01.2027 · Dot. V411 verified live; V412 PR238 b650328c416d4217bd3ba00872f6dcfb01169f45 full CI still running, mobile/backup green. V413 two strict sources fine-ledger.ts and deposit-ledger.ts generate seven original regions. Whole main AST identical except release version. Discount deadlines, payer and reimbursement, driver assignment, calendar fine markers, date badges, deposit deductions and contiguous rental history preserved. Fine.js early dependency-free extraction now bounded by actual next declaration; finebot.js uses AST, no assertion removed.

Local: 21 discount checks, 315 bot/app date comparisons, 50 fine payer, date draft/custom and fleet fine checks, 15 deposit view checks, 6464 calculation parity, vehicle availability, 188 car-act, calendar, 76 Vitest, 36 Chromium SW plus VM, 501 controls/678 appearances/48 screens exact at 360/412/1280, strict build and preflight. Synthetic data only. Older standalone tests/actret.js has pre-existing obsolete three-argument extraction and outdated invalid-return semantics (same on V412); current vehicle-availability and car-act tests passed. Full check.js running locally; all remote CI required, no release before V412 exact verified live. No production data writes. Remaining inline source logic and old markup still require migration.


### A8 · 2.0.34 (V412) · Ойлик ҳисоб, ҳайдовчи баланси ва ҳужжатлар TypeScript’да · синов

02.01.2027 · Dot. V410 verified live PR236 merge af7feea169521b63fe508c3d787025a2a0880152, Pages 53250975550, four exact assets. V411 verified live PR237 merge 17b0726c8c2177aec7a0f05d959ecf988f04b493, Pages 53251215330, four exact assets; each full 156 steps plus mobile/backup green; premerge 34 receipts, 2202 ops and 3065 docs, no material difference, GPS-only 11. V412 three strict sources month-core.ts, driver-ledger.ts, permit-core.ts generate six regions in original places; whole main AST exactly equal except version. Month totals, driver debt/ratings/blacklist, current permit history selection and deadlines unchanged.

Local: month browser incl bot parity, 356 driver-profile checks, 108 permit UI checks, permit bot fixtures, vehicle availability, 876 dates across five calculators and 7 payment scenarios, 60 driver parity, 9 debt, 76 Vitest, 36 Chromium SW and offline VM, 501 controls/678 appearances/48 screens exact at 360/412/1280; strict builds and release metadata passed. All synthetic; no real data writes. Release only after exact head full CI and mobile/backup green. Remaining large inline modules and fallback markup not fully migrated.


### A8 · 2.0.33 (V411) · Тариф, оператор, инвестор ва машина иқтисоди TypeScript’да · синов

02.01.2027 · Dot · chatgpt/v411-tariff-ledger-ts. V409 verified live merge 2b735a047a8fd272ee0ab819a5cf9d492deb656a, Pages 53247661928 six assets exact. V410 PR236 test-only correction now head 7bc6e62a19725cdb656076db9e33bde10fd0f983: actual AST declaration extraction for paystatus/pdfreport/daily-fleet, no runtime asset changed, all 24 paystatus/864 bridge, 240 PDF and 14 fleet assertions passed; remote rerun. V411 `rental-tariffs.ts` and `operator-investor.ts` generate eight inline regions at original execution positions with strict typing; entire main executable AST equal except version string. Daily tariffs, historical price changes, rest/bonus/repair days, payment filtering, debt, operator cash, investor share and capex/net/occupancy remain identical.

876 dates across 5 calculators, 60 driver parity, 7 payment scenarios, 24 paystatus/864 bridge checks, 240 PDF, 14 daily fleet, 31 inline finance, 9 debt, 40 cash, 26 cash-hold, 92 hold React, 9 invest React, 108 investor detail, month and 16 daily cash checks; vehicle batch failure/retry, 36 SW browser and VM, 76 Vitest, 501 controls/678 appearances/48 screens exact at 360/412/1280, strict build/typecheck/release metadata. All tests synthetic; no real data or finance writes. Release after V410 corrected PR and V411 CI green. Next monthly finance, driver balances/metrics, document deadlines and other remaining inline logic.


### A8 · 2.0.32 (V410) · Асосий молиявий ҳисоблар TypeScript’да · синов

02.01.2027 · Dot · chatgpt/v410-finance-core-ts. V408 verified live merge 2c8b041b6a671c3557d6ace3c26d23c413b5f545 Pages 53245699057, six assets exact. V409 PR235 retargeted to main, CI pending. Three strict classic sources `finance-core.ts`, `cash-core.ts`, `rent-calendar.ts` are generated inline in original execution positions by `web/scripts/build-inline.cjs`; strict typecheck verifies output. Entire main executable AST equal except version string; no changes to historic FX conversion, apartment debt/penalties, scoped render caches, cash classification, handover matching, driver debt, oldest-first daily allocation, bonus/rest/repair days.

31 new synthetic finance/date/cash/calendar assertions, 876 dates across five calculators, 60 driver parity, 7 payment scenarios, 9 debt assertions, 14 daily fleet, 240 bot PDF rent comparisons, 40 cash, 93 cash UI, 57 apartment USD, 66 pay-days, 53 cashlist, 26 cash hold, 192 calendar browser checks; 36 SW browser/VM, 76 Vitest, 501 controls/678 appearances/48 screens exact at 360/412/1280, strict build/typecheck and release metadata. All synthetic; no real records modified. Release only sequentially after V409 and all remote CI green. Remaining inline JS is not fully migrated; next cohesive daily tariff, operator cash and investor ledgers.


### A8 · 2.0.31 (V409) · Базага уланиш TypeScript’да · синов

02.01.2027 · Dot · chatgpt/v409-backend-ts. V407 verified live merge cb58207045249c7d5ee7eea0c3fff3d470338fdc, Pages 53244035428 six assets exact; V408 PR234 remote CI in progress. Canonical strict `web/classic/backend.ts` generates `backend.js` plus existing legacy output. Entire old/new JavaScript AST exact. Auth, workspace/role, pagination, offline snapshot, realtime delta, create-only duplicate rejection, upload and export behavior unchanged. No actual financial transactions, storage operations or personal Telegram access.

22 synthetic auth/role/storage checks, 10 synthetic pagination/race/offline/reconnect assertions, 5 real Chromium file compression tests, vehicle batch failure/retry, 5 UI sync/update assertions, 3 slow-network browser scenarios (50/1500/4000ms simulated; no page errors, no duplicate writes, retry works), 36 browser SW and SW VM, 76 Vitest, 501 controls/678 appearances/48 screens equal at 360/412/1280, strict build/typecheck and metadata. All business fixtures synthetic. Release sequentially after V408 and all V409 server tests green. Next: typed migration of remaining inline legacy logic in cohesive blocks. 46/46 React route UIs is not the percentage of code migrated; main inline script ~5238 lines still remains.


### A8 · 2.0.30 (V408) · Ҳисобот ва принтер TypeScript’да · синов

02.01.2027 · Dot · chatgpt/v408-report-ts. V406 verified live, V407 PR233 full CI pending. Canonical strict `web/classic/report.ts` generates `report.js` and existing legacy build. Entire old/new JavaScript AST equal. Existing day/week/month/custom periods, receipt and A4 layouts, chart, print, share, sound and file-export paths retained; no actual documents sent, no money or database mutations.

1176 synthetic exact calculation/aggregation/chart comparisons; 212 browser assertions including receipt/A4/text/chart parity across React and legacy; 36 real Chromium SW checks, SW VM, 76 Vitest, 501 controls/678 appearances/48 screens exact at 360/412/1280, strict typecheck/build and release metadata. Release sequentially after V407 and all V408 remote CI green.


### A8 · 2.0.29 (V407) · Тўлов конфетти ва табрик TypeScript’да · синов

02.01.2027 · Dot · chatgpt/v407-paycf-ts. V406 (2.0.28) verified live PR232 merge 6f58c0c0e4dc360ea9add8cfdf6ec8d660367ae7, Pages 53239982206, five files exact. Canonical strict classic `web/classic/celebration.ts` generates `paycf.js` and existing legacy build. Entire previous/new JavaScript AST exactly equal. Existing paid/partial/void eligibility, previous debt, date rollover, card canvas, screen visibility and reduced motion, single server claim/retry and local PIN closing unchanged. No actual celebration claims or payment writes.

45 synthetic actual browser celebration and confetti assertions (React and legacy), 16-card synthetic 95th percentile frame interval 17 ms on test machine, 36 Chromium SW, SW VM, 501 controls/678 appearances/48 screens exact at 360/412/1280, 76 Vitest, strict build/typecheck and metadata. No finance, file, bot, group or configuration changes. Release after all remote CI green.

### A8 · 2.0.28 (V406) · Excel ва захира варақлари TypeScript’да · синов

02.01.2027 · Dot · chatgpt/v406-excel-module-ts. V401 live; V402–V405 full CI pending. Strict canonical native `web/modules/xl.ts` now generates `xl.js` from pinned tsc; entire generated JavaScript AST exactly equal to previous code. Typed interfaces describe workbook, worksheet, dynamic rows, external library and SheetJS boundaries. Existing ExcelJS dashboard, car and apartment reports, sums, hidden data_ backup sheets, lazy SheetJS loading, and restore preview behavior unchanged. Old and current Excel module cache URLs retained; PDF key stays v405.

60 exact real ExcelJS workbook and serialized round-trip comparisons, 48 synthetic browser export/read-preview checks in 3 modes, 36 actual Chromium SW checks, SW VM, 501 controls/678 appearances/48 screens exact at 360/412/1280, 76 Vitest, strict build/typecheck and metadata. No actual workbook upload, restore, live finance/data changes, Google Sheets changes or bot changes. Release after V402–405 verified live and full remote CI green.

### A8 · 2.0.27 (V405) · PDF TypeScript манбада · синов

02.01.2027 · Dot · chatgpt/v405-pdf-module-ts. V401 live. V402–V404 restarted after correcting a whitespace-sensitive camera parity test; 196 assertions passed on every candidate, application camera code unchanged. V405 canonical strict native `web/modules/pdf.ts` generates `pdf.js` from pinned tsc, entire generated JavaScript AST equal to previous module. All report pages, contract pages, PDF library loader, iframe cleanup, original high-resolution document image placement, financial values, and compatibility fallback unchanged. Old and new PDF cache URLs retained.

378 exact report-page comparisons, 42 synthetic native PDF browser tests (typed, disabled and legacy), 34 actual Chromium service-worker tests, SW VM, 501 controls/678 appearances/48 screens exact at 360/412/1280, 76 Vitest, strict build/typecheck and release metadata. No actual personal documents, real financial writes, or external PDF uploads. Release only after V402–V404 live and all remote CI green.

### A8 · 2.0.26 (V404) · Билдиришнома, PIN ва созламалар TypeScript’да · синов

02.01.2027 · Dot · chatgpt/v404-notice-lock-ts. V401 live; V402/V403 server CI pending. Strict canonical `web/classic/notification.ts`, `config.ts`, `web/modules/lock.ts` generate classic/native JS. Full JavaScript ASTs exactly equal to former sources (formatting only). Receipt lookup/pagination/realtime/poll and UI, local PIN SHA-256 digest/try limit/timeout and configuration values unchanged. Versioned PIN old/new cache URLs pinned; no actual PIN, user data, bot, permissions or configuration changed.

5070 receipt notice comparisons, three actual synthetic UI receipt-state checks, 23 synthetic local PIN lifecycle assertions each old/new, 32 Chromium SW (including offline previous/current PIN and document modules), 19 synthetic OCR transport, 501 controls/678 appearances/48 screens exact at 360/412/1280, 76 Vitest, strict build/typecheck and metadata; deployed source pins 24/24. PIN is a local screen lock, not database encryption. Remote full/mobile/backup CI required after V403 verified live.

### A8 · 2.0.25 (V403) · Ҳужжатларни ўқиш ва OCR TypeScript манбада · синов

02.01.2027 · Dot · chatgpt/v403-document-module-ts. V401 (2.0.23) live PR227 merge 2a2645872f751b4d28accd256401506bcd9f05d4, Pages 53231676295 green, four live asset hashes exact. V402 PR228 remote CI pending. Strict native ES modules `web/modules/mrz.ts` and `vdoc.ts`, generated by pinned tsc via web/scripts/build-modules.cjs; versioned import/type declaration, SW includes both previous and current document module URLs. Full old/new JavaScript ASTs equal aside from versioned import, redundant parentheses, formatting and semicolons. Preserved actual OCR transport, local Tesseract retry, timeout, document recognition, validation, and old browser fallback; no OCR service deployment or database changes.

19 native browser synthetic OCR transport/retry/fallback assertions each V402 and V403; 89 passport/ID and 180 vehicle parsing parity; docbot synthetic suite; 21 identity and 15 vehicle UI checks; 28 Chromium service worker assertions including offline old/new modules; SW VM, 501 controls/678 appearances/48 screens exact at 360/412/1280, 76 Vitest, strict build/typecheck and metadata. No actual personal document, physical camera, remote OCR service or database written. Release after V402 and full remote/mobile/backup green.

### A8 · 2.0.24 (V402) · Карточка ва камеранинг классик кўприги TypeScript’да · синов

02.01.2027 · Dot · chatgpt/v402-classic-card-camera-ts. V400 (2.0.22) live PR226 merge 831a504b008801ef5aa5b739fd8bcbd178b914e2, Pages 53229653302 green and six exact asset hashes. V401 PR227 remote checks pending. Canonical strict `web/classic/cardbar.ts` and `web/classic/camera.ts`, generated browser scripts via pinned tsc and legacy via build-legacy.sh. Compared complete old/new JS syntax trees ignoring only formatting, redundant parentheses, empty block spacing and bare return semicolons: both exact. No behavioral rewrite, existing old-browser fallback, compact sticky card, headlight, camera crop, zoom and file selection preserved.

Four card modes at 320/390/1280 and 390 fallback, 45 actual synthetic camera browser assertions, photo cancel, 15 vehicle document and 21 identity scan assertions, 501 controls/678 appearances/48 screens exact at 360/412/1280, 76 Vitest, strict build/typecheck, 20 Chromium SW, SW VM and exact release metadata; actual physical camera and live personal files not tested. Frozen deployed source pins 24/24 match. No data, finance, permissions, Telegram group/archive, bot/Sheet changes. Remote full/mobile/backup CI required after V401 verified live.

### A8 · 2.0.23 (V401) · Жонли бот ва Sheets манбалари асосий лойиҳада · синов

02.01.2027 · Dot · chatgpt/v401-live-bot-source-ts. App V399 verified live; V400 PR226 pending. Verified actual immutable pins: rp-bot V63 e134748d2babbd629d11b69bf444d385f61c6bf9, rp-sheet V4 23ef0e2ce7742e32d9e61fd9f569f75936bb9f95. Main had older source. Align only active bot and Sheet dependency closure and generated compatibility/test files: 24/24 blob comparisons (21 unique files). Pin snapshot in docs/deployed-edge-pins.json; run node tests/deployed-pin-source.cjs --expect-aligned to verify recorded source snapshots. Do not infer future deployment from main source. rp-group, rp-hook, rp-hook2 and rp-archive entry directories, migrations and current Code.gs unchanged byte-for-byte; frozen live pins recorded. No function redeployment, actual data/permissions/Telegram or Google Sheets changes.

Google Apps Script last-void-only-month fix remains uninstalled; retain current Code.gs and separate Code.v4.candidate.gs tested with RP_TEST_SHEET_CANDIDATE=1 node tests/sheet.mjs. No actual spreadsheet accessed or modified. Bot/Sheet regression suites incl 852 document parity, strict artifacts, exact two-target acknowledgments, partial/void entries, daily fleet parity both typed and fallback rent rates, existing frozen-function synthetic tests and both Apps Script test modes passed. V401 local: 501 controls/678 appearances/48 screens exact at 3 widths, 76 Vitest, strict build, metadata/legacy. Full remote/mobile/backup CI required before release after V400.

### A8 · 2.0.22 (V400) · Орқага қайтиш ва тўлов ҳолати TypeScript манбада · синов

02.01.2027 · Dot · chatgpt/v400-classic-nav-payment-ts. V398 (2.0.20) live PR224, b6760bce63b2c803530168ac3cb4f58e16236f95; V399 PR225 pending. Bot V63 pin e134748d2babbd629d11b69bf444d385f61c6bf9. `web/classic/navigation.ts` and `web/classic/payment-status.ts` canonical classic bridge and fallback sources. Build with pinned tsc via web/scripts/build-classic.cjs, strict typecheck and exact generated nav.js/paystatus.js CI comparison. Existing globals, back/scroll/modal behavior, payment algebra, CommonJS bridge and fallback preserved. Older browser scripts generated by build-legacy.sh.

24 payment cases + 864 exact bridge scenarios, four navigation browser modes (index normal/off, legacy normal/off), payment-day UI, 20 real Chromium offline assertions, 501 controls/678 appearances/48 screens exact at 360/412/1280, strict typecheck/build, 76 Vitest, metadata and legacy passed. No actual finance, database, Telegram or permissions changes. Full remote/mobile/backup CI required; release after V399 verified live.

### A8 · 2.0.21 (V399) · Интернетсиз очилиш ва янгиланиш TypeScript’да · синов

02.01.2027 · Dot · chatgpt/v399-service-worker-ts. V397 (2.0.19) live PR223, 60cb79d8b05657da11953ef7435eac3a9025addd; V398 PR224 pending. `web/worker/service-worker.ts` canonical TypeScript worker; `sw.js` is generated by pinned tsc via web npm run build. Version bump must edit worker TS (not sw.js), index and history, compile worker and sync release metadata. CI checks generated SW and React bundles exactly; no change to original cache/fetch logic, non-app cache, auth exclusions, POST or Supabase data. New `tests/sw-browser.cjs` real Chromium synthetic local worker test.

20 real Chromium service worker assertions each V398 and V399 (install, activation preserves unrelated cache, stale-while-revalidate, offline app, missing asset, no POST/auth/404 cache, old/new PDF and Excel paths), 23 VM SW checks, strict TS check and build, 76 Vitest, 501 controls/678 appearances/48 screens exact at 360/412/1280, legacy/metadata. No actual user cache or production data changed. Remote full/mobile/backup CI required; release only after V398 live.

### A8 · 2.0.20 (V398) · Тезкор ҳисоботлар TypeScript’да · синов

02.01.2027 · Dot · chatgpt/v398-quick-report-ts. App V396 (2.0.18) live PR222, 805d0a350c7bd71e5393900edcbbfdfb544643d2; V397 PR223 full CI pending. `web/src/quick-report.ts` — кун, ҳафта, ой, танланган давр, кирим/чиқим, депозитни ажратиш, авто/уй ва коммунал гуруҳлаш, аввалги давр, қарздорлар, графиклар, чек ва A4 ҳисобот маълумотларини TypeScript’га кўчирди. `report.js` аввалги қолиплар, чоп этиш, овоз, улашиш ва fallback’ни сақлайди.

1176 exact synthetic comparisons (date ranges, debt, asset groups, 62/63-day switch, leap day, negative and empty data); 212 browser report assertions including 48 exact receipt/A4/share text/chart comparisons in four layouts; actual apartment and communal UI tests; 501 controls/678 appearances/48 screens across 360/412/1280 exact to V397, 76 Vitest, strict build, SW and legacy metadata passed. No actual print/share, financial records, database, permissions or Telegram changes. Remote full/mobile/backup CI required; release only after V397 live.

### A8 · 2.0.19 (V397) · Excel ҳисобот TypeScript’да · синов

02.01.2027 · Dot · chatgpt/v397-excel-report-ts. `web/src/excel-report.ts` — операция танлаш, кирим/чиқим, пул курсини танлаш, машина ҳолати, ҳайдовчи, таннарх ва ҳужжат белгиларининг мавжуд ёрдамчилари TypeScript’да. `xl.js` чиройли Excel варақлари ва яширин data_ тиклаш варақларининг аввалги дизайни ҳамда fallback сақланди. Эски WebView йиғилмасида Excel экспорт/тиклаш dynamic import require() га айлангани аниқланди; browser-native lazy module йўли тузатилди. SheetJS CDN аввалги URL, кэшда аввалги ва янги Excel йўллари сақланди.

60 real ExcelJS@4.4.0 workbook and XLSX round-trip comparisons (12 synthetic workbooks, full models incl styles/hidden rows, only library-generated conditional-format UUID normalized after round-trip), 48 browser export/read-preview checks (web, React off, legacy, real ExcelJS writer, synthetic SheetJS response, no real file send), exact 501 controls/678 appearances/48 screens at 360/412/1280, SW old/new cache, strict build, 76 Vitest and metadata passed. Real SheetJS CDN read and production data not tested; no actual accounting, records, Sheets sync config, Telegram or permissions changed. Remote full CI required; V391 live, V392–V397 sequentially queued.

### A8 · 2.0.18 (V396) · PDF ҳисобот ва эски браузер модули · синов

02.01.2027 · Dot · chatgpt/v396-pdf-report-ts. V391 2.0.13 жонли: PR217, fabf5e5ef80842cddf4d4cb50560d7a04645b57d. `web/src/pdf-report.ts` — GPS, кирим/чиқим, сўм ва доллар қарзи, жарима, муддат ва операция саҳифаларини аввалги шаклдан TypeScript’га кўчирди. `pdf.js` олдинги fallback ва PDF генераторини сақлади. Эски WebView йиғилмасида PDF/шартнома dynamic import мавжуд бўлмаган require() га айлангани аниқланди; lazy ES module loader икки йўлда ҳам ишлайди. Кэшда аввалги ва янги PDF йўли мавжуд.

378 complete page-array parity (empty/1/3 cars, 1–31 days, 0–53 operations, positive/negative, UZS/USD debts), 42 browser assertions for actual loader/DOM with synthetic canvas and PDF writer (normal, React off, legacy, report and contract), SW offline old/new, 164 reports, 501 controls/678 appearances/48 screens exact V395 at 360/412/1280, strict build, 76 Vitest, legacy and metadata passed. Actual PDF library rasterization/download and real GPS/data not tested. No DB, calculation, role or Telegram changes. Remote CI required.

### A8 · 2.0.17 (V395) · Чек билдиришномаси TypeScript’да · синов

02.01.2027 · Dot · chatgpt/v395-receipt-notification-ts. `web/src/receipt-notification.ts` — чек ҳолати, ким тасдиқлагани, қисман тўлов белгиси, Тошкент вақти ва кутувдаги чекларни такрорламасдан кўрсатиш TypeScript’да. Аввалги қоидалар, эски fallback, Supabase сўровлари ва ваколатлар сақланди. Ҳақиқий чек ёки ҳисобга ёзиш амаллари ўзгармади.

5070 exact notice parity comparisons (synthetic pending/approved/error/rejected, payer/property/investor, dates, unknown actor, partial amounts and duplicates), receipt-state browser web/react-off/legacy passed, owner dashboard and 144 owner-payment checks, 501 controls/678 appearances/48 screens at 360/412/1280 exact V394, 76 Vitest, strict build, legacy and metadata passed. No live Telegram, financial operations or permissions changed. Remote CI required; V390 live, V391–V395 sequentially queued.

### A8 · 2.0.16 (V394) · Камера бошқаруви TypeScript’да · синов

02.01.2027 · Dot · chatgpt/v394-camera-capture-ts. `web/src/camera-capture.ts` — сурат олиш, олд-орқа, зум, автофокус, бекор қилиш ва файлга айлантиришни TypeScript’га кўчирди; `camera.js` улаш ва эски fallback сақланди. V390 (2.0.12) жонли: PR216, db391ee088e6efcd06d2d76ce295de6ab1b00a58; V391–V393 навбатда.

196 geometry parity, 45 synthetic camera browser assertions (web, React off, legacy; zoom, autofocus, two JPEG, skip, cancel, denied camera), 501 unique controls / 678 appearances / 48 screens at 360/412/1280 exact V393, 76 Vitest, strict build, photo cancel, 15 vehicle and 21 identity scanner, legacy and release metadata passed. Real phone camera/Telegram not tested. No database, receipts, roles or design changes. Full remote CI required before sequential release.

### A8 · 2.0.15 (V393) · Ҳужжат камераси геометрияси TypeScript’да · синов

02.01.2027 · Dot · chatgpt/v393-camera-ts. V392 устида алоҳида синов. `web/src/camera-geometry.ts` — камера рамкаси, crop ўлчамлари ва ҳужжат олд-орқа қадамлари TypeScript’да; `camera.js` орқали эски захира ва upload йўли сақланди. Камерадан фойдаланиш, дизайн, база ва ҳисоблар ўзгармади. Mobile/backup workflow энди чатнинг кетма-кет синов тармоқларида ҳам ишлайди; main текширувлари сақланди.

196 exact legacy/typed geometry parity, 33 synthetic camera browser checks (web, React off, legacy; frames, 2 JPEG, cancellation, denied camera), 501 ноёб тугма / 678 control appearances / 48 экран-карточка, 76 Vitest, strict build, 45 payment animation, 15 vehicle scanner, 21 identity scanner, photo cancellation, docbot ва version metadata синовлари ўтди. Реал қурилма камера ва Telegram синалмади. Remote CI ва V390–V392 кетма-кет жонли текшируви қолди.

### A8 · 2.0.14 (V392) · Карточка кичрайиши ва фара TypeScript’да · синов

02.01.2027 · Dot · chatgpt/v392-cardbar-ts. V391 устида алоҳида синов. `web/src/cardbar.ts` — машина ва ҳайдовчи карточкасининг 60px sticky header, фара бир марта ёниши, «Пул олиш», скролл ҳамда анимацияни камайтириш қоидаларини TypeScript’га ўтказди. `cardbar.js` host bridge ва React ўчганда аввалги fallback. Ҳисоб, база, GPS, расмлар ва дизайн ўзгармади.

113 browser cardbar assertions (320/390/1280, React off, legacy), 501 ноёб тугма/678 control appearances 48 экранда 360/412/1280 V389 билан айнан бир хил, paycf 45, vehicle scanner 15, identity scanner 21, Vitest 76, strict build, version preflight, 8 metadata, 46 routes/183 components ўтди. Реал Telegram ва телефон қурилмаси синалмади. GitHub CI ва навбатдаги жонли версиялар текшируви қолди.


### A8 · 2.0.13 (V391) · Паспорт/ID TypeScript’да · синов

02.01.2027 · Dot · chatgpt/v391-identity-doc-ts. V390 устида алоҳида синов. `web/src/identity-document.ts` — MRZ (TD3, TD1), ID олд матни, исм ва checksum TypeScript’да. `mrz.js` аввалги fallback ва OCR транспортни сақлади; сайт/legacy бир хил кечиктирилган ES module орқали юклайди, техпаспорт ҳам шу MRZ модулни ишлатади. Мавжуд майдонни сканер автоматик устидан ёзмайди, реал маълумотга тегилмади.

89 parser parity, 21 synthetic file-selection (normal, React off, legacy), 15 vehicle scanner, 76 Vitest, photo-cancel, 112 docbot, return-place, strict build/preflight, 8 metadata, 46 route/183 components текширилди. Реал OCR ва Telegram қурилмаси синалмади. Жонлига чиқариш учун эга рухсати ва CI, V389/V390 дан кейин.


### A8 · 2.0.12 (V390) · Навигация TypeScript’да · синов

02.01.2027 · Dot · chatgpt/v390-navigation-ts. V389 PR #215 синови давомида алоҳида V389 устида ишланди. Эга барча тугма ва деталлар, пул ва ҳужжатларни сақлаб босқичма-босқич TypeScript’га ўтказишни топширди. `web/src/navigation.ts` — экран тарихи, Telegram BackButton, ойна, скролл ва фильтрни тиклаш бошқаруви. `nav.js` фақат host bridge ва аввалги legacy fallback’ни сақлайди; React ишламаса эски йўл фаол. Ҳеч қандай молиявий формула, маълумот ёки дизайн ўзгармади.

Сунъий браузер текшируви: 360/412/1280 кенгликда V389 билан ҳар бир 48 экран/карточка бўйича 678 тугма кўриниши (501 ноёб) ва пастки меню айнан бир хил. Янги strict per-page тест CI’га қўшилди. return-place уч йўлда (React, react=0, legacy.html, Telegram BackButton тақлиди), home, cash-ui, calendar, drvswipe, btns-react, menu-react (76), vehicle-edit, photo-cancel, apt-page, paycf (45), scanner (15), Vitest (76), build/preflight ва 8 release metadata ўтди. Ҳақиқий телефон/Telegram синови эмас; GitHub CI қолди. Жонлига V389/V390 фақат синовдан кейин алоҳида тасдиқланган тартибда.


### A8 · 2.0.11 (V389) · Автомобиль ҳужжати TypeScript’да · синов

02.01.2027 · Dot · chatgpt/v389-vehicle-doc-ts. V388 live 612d120; эга 02:43–02:46 сайт ва Mini App’ни битта React + TypeScript кодда давом эттиришни сўради. 46/46 экран React, 183 компонент; ички JavaScript ва захиралар ҳали бор. `web/src/vehicle-document.ts` — техпаспорт майдонлари ва VIN назорат рақамини TypeScript’га кўчирди. `vdoc.js` React ўчса олдинги парсерни ишлатади; `index.html` ва `legacy.html` бир хил кечиктириб юкланадиган scanner модулни ишлатади. Legacy файл танлашда аввал мавжуд require is not defined хатоси ҳақиқий браузерда такрорланди, type=module bridge билан бартараф этилди. Ҳеч қандай пул, база, бот ёки дизайн ўзгармади.

Синов: 180 парсер/захира таққослаш, 15 браузерда сунъий OCR билан ҳақиқий файл танлаш (index, react=0, legacy), 76 Vitest, 45 paycf браузер, 24+864 paystatus, 112 docbot, 8 release metadata, 46 route, TypeScript/build/legacy preflight ўтди. Ҳақиқий OCR ва Telegram қурилмаси синалмади; GitHub CI ва эга рухсати қолди. Қайтиш V388, маълумотлар ўзгармайди.


### A8 · 2.0.10 (V388) · Кунлик табрик бошқаруви TypeScript’да · синов

01.01.2027 · Dot. Эга 22:21 Project ишини қабул қилишни сўради. V387 main e6b2ec6 (#213) жонли; PR CI 129/129, mobile/backup ва Pages муваффақиятли. Қулф бўшатилган ҳолда қабул қилинди.

`web/src/fleet-celebration.ts` — сервер тасдиғини бир марта сўраш, параллел қайта чизилиш, бошқа қурилма ютганда табрик чиқармаслик, 30 сонияли қайта уриниш, PIN/кун/сумма ўзгарганда эски табрикни йўқотиш. `paycf.js` да аввалги UI ва legacy захира сақланди. Сервер RPC, тўлов ҳисоби, маълумотлар ва бот ўзгармади. RPR 122.

Сунъий синов: 76/76 Vitest (5 та янги ҳолат), `tests/paycf.cjs` 45/45 (TypeScript ва legacy), `tests/paystatus.mjs` 24/24 + 864 таққослаш, build/legacy, version preflight, 8 metadata ўтди. 16 машинада кадр p95 17 мс (маҳаллий синов). Якуний CI ва релиз handoff-lock/LOCK.md да. Қайтиш V387 e6b2ec6; база тикланмайди.

### A8 · 2.0.9 (V387) · Карточка анимацияси TypeScript’да · синов

01.01.2027 · ChatGPT · chatgpt/v387-motion. Асос V386 (#212, 9b031de). V386 да ҳаракатни камайтиришни ишлаётган анимация пайтида ёққанда кадрлар давом этиши сунъий соатда такрорланди. web/src/card-confetti.ts да кадрлар навбати, кўриниш ва тўхташ бошқаруви, main.tsx RPR 121, paycf.js захираси. Ҳаракат ўчганда тўлов белгиси сақланади. Бот ва база ўзгармади.

npm run build, Vitest 51/51 (3 янги), tests/paystatus.mjs 24+864, версия, тарих ва 46 саҳифа ўтди. tests/paycf.cjs ҳаракатни ўчириш ва қайта ёқишни текширади. Якуний CI GitHub Actions ва handoff-lock/LOCK.md да. Қайтиш V386.


### A8 · 2.0.8 (V386) · Машина карточкаси конфеттиси TypeScript’да · синов

01.01.2027 · ChatGPT · chatgpt/v386-card-confetti. Асос V385 (#211, 08a2c20). web/src/card-confetti.ts, main.tsx RPR 120. Тўлаган машина карточкасидаги зарралар, ўлчам ва ҳаракат TypeScript’га ўтди. paycf.js да эски захира қолди. Сервер, бот, тўлов ҳисоби ўзгармади.

Маҳаллий npm run build ва Vitest 48/48 (4 янги), tests/paystatus.mjs 24+864, версия, тарих ва 46 саҳифа ўтди. Сунъий бот тестлари driverbot 33, staffbot 52, receipt 78, botreport 10 ўтди. Жонли Telegram етказилиши синалмади. Экран ва якуний CI учун GitHub Actions ва handoff-lock/LOCK.md га қаранг. Қайтиш V385.


### A8 · 2.0.7 (V385) · Кунлик табрик React’да · синов

01.01.2027 · ChatGPT · chatgpt/v385-payment-celebration. Асос V384 (#210, eb0b66d). Барча машиналар тўлаганда табрик, сумма ва конфетти web/src/screens/payment-celebration.tsx да чизилади. RPR 119. paycf.js эски браузер учун захира ва сервер тасдиғига жавоб беради. tests/paycf.cjs оддий ва камайтирилган ҳаракатда React табриги битта эканини текширади. База, бот, молиявий қоидалар ўзгармади.

npm run build, npm test (44), tests/paystatus.mjs (24 + 864), версия, тарих (8), саҳифалар (46) ўтди. Экран ва регрессия натижалари GitHub Actions ва handoff-lock/LOCK.md да. Носозликда V384 га қайтиш мумкин.


### A8 · 2.0.6 (V384) · Тўлов ҳолати TypeScript’да · синов

01.01.2027 · ChatGPT · chatgpt/v384-payment-status. Асос V383 (8c2ba46, #209), V382 ва V383 жонлига чиққан. web/src/payment-status.ts ва main.tsx (RPR 118) орқали очиқ ижара, машина тўлов ҳолати ва кунлик тушум уланди. paystatus.js ҳамда legacy нусхада React ўчганда ёки юкланмаганда эски ҳисоб сақланади. База, бот, ҳақиқий тўловлар ва дизайн ўзгармади.

npm run build, npm test (44), tests/paystatus.mjs (24 + 864 таққослаш), tests/version-preflight.cjs, tests/release-history.cjs (8) ва tests/react-inventory.cjs (46 саҳифа) ўтди. Маҳаллий Chromium бинар файли йўқ. Экранлар, тўлов анимацияси, mobile/backup ва якуний CI учун GitHub Actions ва handoff-lock/LOCK.md ни текширинг. Ҳисоб фарқ қилса чиқаришни тўхтатинг. Қайтиш нуқтаси V383, база тикланмайди.


### A8 · 2.0.5 (V383) · Автопарк ҳолати TypeScript’да · синов

01.01.2027 · Dot. V382 #208 (dd8f9ed) тўлиқ 127/127, mobile ва backup муваффақиятли. V383 алоҳида тармоқда шу код устида, жонли V381 ўзгармаган.

`web/src/occupancy.ts` — жорий ижара ва танаффус, ҳайдовчи мавжудлиги, бўш/ижарада/таъмир/пассив статуслари, банд машиналар рўйхати (бир машина бир марта). Мавжуд танлаш ва сана қоидалари, legacy fallback, сақлаш/қайтариш амаллари сақланди. База, бот, архив ва молиявий қоидалар ўзгармади.

Синов: 150/150 браузерда TypeScript ва fallback'ни таққослаш, 64/64 Vitest; автомобиль қайтариш ва тармоқ узилиши синовида аввалдан бор test harness'даги `bad` helper етишмаслиги қайта такрорланди ва ҳақиқий backend helper'ни олиш билан тузатилди. Синов CI'га қўшилди. Version preflight ва 8 metadata текшируви ўтди. Якуний GitHub синови handoff-lock/LOCK.md да; алоҳида тасдиқсиз жонлига чиқарилмайди.

### 2.0.4 (V382) · 01.01.2027 · синов
- Ишончнома ва жавобгарликнинг жорий нусхасини танлаш TypeScript’да. Ҳужжатлар тарихи, муддат қоидалари ва эски захира йўли сақланган.

### A8 · 2.0.3 (V381) · Кунлик ижара ва нархлар тарихи TypeScript’да · синов

web/src/calc.ts ичидаги кунлик нарх, дам олиш, танаффус ва жами ижара ҳисоблари makeRentalRates орқали уланди. Сана ўзгарганда функциялар янгиланади. Мижоз маълумотлари ёки суммалар кэшланмайди. Нархлар рўйхатида муаллиф, вақт ва иккинчи ой нархи белгиси сақланади. Эски JavaScript захираси бор. Бот, база, реал тўловлар ўзгармади.


### A8 · 2.0.2 (V380) · Ҳайдовчи баланси, қарз кунлари ва рейтинг · синов

web/src/driver-metrics.ts орқали drvBal, dPrice, dDays ва drvScore ҳисоблари уланди. Мавжуд ижара кунлари, нарх ўзгариши, тўлов, жарима ва депозит қоидалари ҳамда эски захира йўли сақланди. Рейтингда ижара қарзи жаримадан алоҳида. Версия ва тарихда рақам 2.0.2 (V380) кўринишида. База, ҳақиқий тўловлар ва ботга ўзгариш йўқ.


### A8 · v2.0.1 (build 379) · Машина ва ҳайдовчи фильтрлари TypeScript’да · синов

Машина ва ҳайдовчилар фильтрлари, ҳайдовчилар тартиби TypeScript’га кўчди. Версия тестидаги доимий рақам олиб ташланди.


### 01.01.2027 15:41 Тошкент · Dot · Семантик версия ва янгиланиш тарихи (v378 қоралама)
- Эга тасдиқлади: версия авлоди, янги функциялар ва тузатилган хатолар кўринсин. `v2.0.0 (build 378)` — янги тизимнинг биринчи рақами; v375–377 тарихда асл build рақами билан қолади. `web/release-history.json` ягона манба. Катта ўзгариш MAJOR, янги функция MINOR, фақат тузатиш PATCH; аниқ build доим оширилади. Ҳар чиқаришда янги ёзув ва сана киритиб `node scripts/sync-release-history.cjs`, React build, `bash build-legacy.sh`, preflight ва синовлар бажарилсин. CI эски/етишмаган/нотўғри версия ёзувини рад этади. Саҳифа билан бирга тарих кэшланади, янги рақам эски саҳифага нотўғри қўйилмайди. Созламалар → Захира нусха → Янгиланишлар тарихи. #202 exact 5db742e асосида алоҳида синов; жонли v376 ўзгармаган, #202 merge/deploy учун алоҳида рухсат. Бот, база, ҳисоб ва ҳақиқий маълумотлар ўзгармаган.


### 01.01.2027 14:39 Тошкент · ChatGPT · v376 жонли, A8 қидирув синови (#202)
Эга рухсат берди. PR #201 (000fd9ed) main’га қўшилди (a7fae221). GitHub Pages 53120128784 муваффақиятли. Бош саҳифа очилди, кундузги ва тунги режим текширилди. Telegram шахсий кабинетига кирилмади. База, бот, ҳуқуқлар ва реал тўловларга тегилмади. 46 та йўналиш интерфейси React’да. Эски ҳисоблаш қисмлари сақланган. Орқага қайтиш учун a7fae221 бирлаштиришини биринчи ота коммитга нисбатан бекор қилиш ва кэш рақамини ошириш керак.

### 01.01.2027 · v375 · «Ҳисобот»да босилган давр тугмаси ёнади (ChatGPT #188, Claude)

- Ой, чорак ёки йил бошида саналар бир хил бўлса ҳам босилган тугма ва унинг сарлавҳаси чиқади; орқага қайтганда ҳам сақланади. Суммалар, база ва бот ўзгармади.
- Синов: tests/report-period.cjs; ой бошидаги саналарга боғлиқ 5 та синов тузатилди. Орқага: шу merge'ни revert ва кэш рақамини ошириш.
### 01.01.2027 09:08 Тошкент · ChatGPT · A8 Назорат маркази ва Claude топшириш (v375 қоралама)

- Completed final route control using Claude #172 exact nclist source (groups) and typed full panel root, brand/title, totals, scopes, periods, category, error state and footer. Original ncItems/ncCall/ncSync/event handlers preserved; old #172 branch/PR untouched. 280/280 synthetic four-width exact DOM/select/count/computed style including all periods/scopes/category, receipt error/loading/ok, empty/reader, actual filters, first completion confirmation without save and correct vehicle navigation. RPR106 full CI design failed classic section placement after wrapped k1wrap; corrected actual secTabs anchor to accept direct and mounted dashboard and added direct/fallback placement tests, not weakened existing regression; final vehicle overview 176/176 local checks passed. RPR108/182 registered mounts, 46 full/0 hybrid/0 legacy of 46 route UI entries (36 migrated); original JS calculations, bridge and legacy fallback remain. Full local design and exact final GitHub CI must finish before any release. User 09:03 requested finish and hand over to Claude; dedicated docs/CLAUDE-HANDOFF-2027-01-01.md prepared. Main v374 unchanged, v375 draft; no live data/finance/bot/group/archive/Storage/permissions/production. RPR105 full121/121/mobile success; previous RPR106 failure documented; RPR107 CI pending (may have same pre-fix failure).


### 01.01.2027 08:58 Тошкент · ChatGPT · A8 Топшириш/қайтариш актлари ва чоп этиш (v375 қоралама)

- Typed transfer/return form header, record info, before/after comparison, optional photo slots and act document controls; same formH, existing upload, draft and all save/action handlers. Return deposit presentation reuses DepCard with exactly the previous argument (no synthesized ID or formula changes). Shared receipt and rental-contract printable views typed using identical original amounts, exchange rate, sign placeholders and print-only note. 188/188 synthetic 320/390 legacy/412/1280 exact DOM/FormData/file target/style including out/in/missing prior/same/new damage/zero deposit/armed/new/edit/vehicle receipt/apartment receipt/contract print/reader, actual open/edit unsaved draft and before/after asset identity. Initial asset fixture returned identical authorization placeholder; mocked distinct synthetic asset URLs, strengthening identity assertion (no download/upload). Existing v368 card four-width and graphite UZS allocation/pause/timeline passed. Build/preflight/39 Vitest/inventory. Primary vehicle list/profile and act subviews typed; objects/vehicles aliases now full UI under inventory definition; RPR107/181 mounts, 45 full/0 hybrid/1 legacy of 46, 35 full overnight, only Назорат control remains; original shared calculation, legacy bridge/fallback and structural shells remain, not full code conversion. Main v374 unchanged, #195 v375 draft; no real data, financial writes, bot, group/archive/Storage, permissions or release. RPR104 full120/120/mobile green; RPR105/106 full pending/mobile success.


### 01.01.2027 08:48 Тошкент · ChatGPT · A8 Машина муддатлари, депозит, фойда (v375 қоралама)

- Vehicle classic dashboard (insurance/liability SVG rings, deposit/inspection/tint gauges, GPS readout, tech passport, oil/proxy/license chips) and net profit/payback/idle rows typed. Original k1n/depSom/depCalc/depU/vkm/carProfData/carEcon and all calculation/event handlers unchanged; exact fallback. Vehicle permit summary and empty/add caption, native fleet add summary and classic visible calendar summary typed (compact discards structural calendar summary). 168/168 four-width synthetic exact DOM, form, computed style across active/vacant/GPS/missing GPS/USD/negative/covered/no purchase/no deadline/reader; native disclosure, unsaved permit date and compact group placement. First test incorrectly expected permit in control, fixed expected actual existing compact docs group and retained control dashboard and finance assertions. Existing v368 4-width car card, compact layout, graphite UZS allocation/pause/timeline green; build/preflight/39 Vitest/inventory. RPR106/174 mounts, 43 full/2 hybrid/1 legacy of 46 unchanged; vehicle primary list/profile now typed, transfer/return act subviews and shared print remain to audit. Main v374 unchanged, #195 draft; real data/finance/bot/group/archive/Storage/production untouched.


### 01.01.2027 08:40 Тошкент · ChatGPT · A8 Машина тафсилотлари, ҳужжат ва галерея (v375 қоралама)

- Vehicle docs upload/camera controls (vehicle-only; other docsCard paths untouched), existing stock and saved photo gallery/empty, deposit/expense/docs/purchase/history/settings native summaries and history titles, control edit, investor/audit actions, vehicle settings and monthly profit rows typed. GPS title and original gpsData summary use direct native summary, preserving direct small-child semantics discovered in style parity checks (the previous mount was wrapped). Original file URLs/identity, acceptance types, group classification, monCalc/carEcon and financial/actions unchanged; original fallbacks. Final 148/148 targeted synthetic checks at 320/390 legacy/412/1280 cover full/empty/stock/single/GPS/negative/armed/reader, exact DOM/file control/style and actual six compact grouping open/close, no uploads/deletions/saves. v368 card end-to-end four widths green; build/preflight/39 Vitest/inventory. RPR105/170 mounts, 43 full/2 hybrid/1 legacy of 46; 3 remaining, 33 full overnight; no claim full vehicle yet (legacy dashboard/profit/permit summary/list shell). RPR102 exact 119/119 full mobile success; RPR103/104 full pending, mobile green. Main v374 unchanged; #195 draft only; no real data/finance/bot/permissions/group/archive/Storage/production.


### 01.01.2027 08:23 Тошкент · ChatGPT · A8 Жорий ижара ва тариф бошқаруви (v375 қоралама)

- Vehicle current rental quick driver-change/pause, empty state, direct native summary, contract metadata/edit, phone/Telegram link, transfer act and signature buttons, pause/resume and dated price history/draft input now typed JSX. Original rstart, rdaily, rdebt, plist, pauseOpen, PDR, all calculations and action handlers untouched; original exact fallback. 152/152 synthetic checks at 320/390 legacy/412/1280 across active, vacant, paused, signed/denied/sent, short phone, no-daily contract, unsaved price draft and reader, exact DOM/input/computed styles, actual summary toggle, date/amount edit without save and compact sheet controls/close/empty. Initial fixture had no active end date for non-daily rental; corrected fixture to valid rental without weakening assertions. Rate UI, compact layout, v368 card four-width end-to-end regression and graphite allocation/payment/pause/timeline passed. Build/preflight/39 Vitest/inventory; RPR104/159 mounts, 43 full/2 hybrid/1 legacy of 46 unchanged (3 remaining), 33 full overnight; vehicle route still hybrid. Main v374 unchanged, #195 draft only; no live data/finance/bot/permission/group/archive/Storage/production. Next docs/gallery/remaining vehicle summary/actions. RPR101 exact GitHub 118/118/mobile success; RPR102/103 full pending, mobile green.


### 01.01.2027 08:17 Тошкент · ChatGPT · A8 Ҳайдовчи карточкаси ва ҳужжатлари (v375 қоралама)

- Driver document drawers now use fully typed JSX upload/camera controls and permit date forms instead of injecting HTML; preserve exact file identity, kind, date, original upload/submit and authorization handlers and legacy fallback. Driver list count, historical vehicles header with existing driver avatar and total days typed; original bag/drawer movement remains. 324/324 synthetic 320/390 legacy/412/1280 checks across active/empty/ambiguous vehicles, five distinct doc types, exact DOM/FormData, no actual upload, unsaved date field, history bag return and normal profile controls. Driver listing 232/232 exact current four-width parity and navigation; driver-doc-slots passed; drvside 173/173 and drvswipe 51/51 on isolated rerun (first concurrent rapid swipe assertion failed; no assertion relaxed). Build/preflight/inventory; prior 39 Vitest. RPR103/151 mounts, 43 full/2 hybrid/1 legacy of 46, 3 incomplete, 33 full routes converted overnight (93% route UI only, legacy JS business logic and compatibility bridge remain). Next objects/vehicles (same profile), control #172 paused; no main/production/real finance/data/permissions/bot/group/archive/Storage. Main v374 unchanged. RPR100 GitHub 117/117/mobile success; RPR101/102 full CI pending, mobile green.


### 01.01.2027 08:01 Тошкент · ChatGPT · A8 Классик умумий бош саҳифа (v375 қоралама)

- Typed classic overview net/monthly income/expense/pending/debt/fleet counters, original SVG navigation, urgency rings grouped by earliest label, profile header/logo/avatar/name/staff position. Reused existing Ring and shared rpDueD between detail and overview, preserving original rpFleet/rpDates/rpExpected calculations and links. All home visible modes now typed JSX (owner, car, apartments, classic; original fallback and structural shell remain). 128/128 synthetic four-width DOM/computed style parity (only old class whitespace, indentation and same emoji skin normalized), debt/empty/negative/photos/reader/staff/custom buttons, exact earliest deadline and actual car/contract/ledger/profile links. Graphite UZS allocation/advance/pause/timeline, mobile56 combinations and build/39 Vitest/preflight/inventory passed. Full local design running. RPR102/148 mounts, 42 full/3 hybrid/1 legacy of 46; 4 incomplete, 32 full directions converted overnight (91% route UI only, not source code/business logic). RPR99 exact 117/117 full CI success; RPR98 corrected 116/116 full; RPR100/101 CI pending. #195 draft, main v374 unchanged; no real finance/data/bot/group/archive/Storage/permissions/production. Next driver drawer form/remaining history title and vehicle profile wrappers; control #172 paused.


### 01.01.2027 07:55 Тошкент · ChatGPT · A8 Машина ва квартира бош саҳифалари (v375 қоралама)

- Typed full car and apartment home modes (owner/classic), including original header/profile/bell, banner with existing image, percentage, ring counters and chart, monthly/today finance tiles, active rental/driver rows, apartment debt/payment buttons, quick actions and remembered driver list disclosure. Original nhMonths, nhCarData, nhTodayRows, ownerDay, aptOwe, state, monetary formatting, dates and action handlers preserved; exact legacy fallback. 208/208 synthetic four-width DOM/visible style parity including classic/owner/reader, photos, negative, empty, open disclosure, actual navigation and unsaved rental/payment forms. Existing cash-ui93, apt-usd57 and mobile56 combinations all green. Build/39 Vitest/preflight/inventory. RPR101/146 mounts, 41 full/4 hybrid/1 legacy of 46 unchanged; last classic overview and header remain home hybrid. RPR98 corrected full CI 53076157472 116/116 success and mobile green; RPR99 full pending, RPR100 mobile53077540101 success/full53077540056 running. #195 draft, main v374 unchanged; no real finance/data/bot/group/archive/Storage/permissions/production.


### 01.01.2027 07:42 Тошкент · ChatGPT · A8 Эга бош саҳифасининг қолган қисмлари (v375 қоралама)

- Typed brand/theme, receipt count and error, direct quick-action root, waiting cards with original car/driver photos (no zoom), plate, status and amount, fine-debt list (three plus more), grouped expiry/control alerts, debt and empty state. Original dayStat, cashWho, fineOwes, fineOwe, ncItems, order, navigation/action attributes and financial logic unchanged; problem rows share display data with legacy fallback. Initially home test caught direct quick-action root selector; fixed actual DOM root instead of weakening test. 296 targeted four-width synthetic React/fallback DOM and computed styles, normal/sticker photo, receipt/error, hidden sum, grouped insurance, bounded fine debts, direct quick-action root for reader/custom buttons and actual navigation. Existing home57 and fine-payer50 synthetic regressions, mobile56 combinations passed. 39 Vitest/build/preflight/inventory. RPR100/144 mounts, 41 full/4 hybrid/1 legacy of 46 unchanged; home remains hybrid until classic overview/header and car/apt modes migrated. #195 draft only, main v374 unchanged, no real finance, data, bot, archive, group, Storage, permissions, or production. RPR98 corrected design 537/537 locally; corrected full CI pending.


### 01.01.2027 07:35 Тошкент · ChatGPT · A8 Бош саҳифа асосий блоклари (v375 қоралама)

- Typed home view tabs, owner daily date/totals/eye/coverage/paid/wait and apartment due summary, held-cash tile, fleet/monthly income/expense/net/debt and existing HomeMoney, investor cards. Original dayStat, ownerDay, holdCalc, invCalc and all delegated actions unchanged. Reused computed investor display data in fallback to avoid duplicate invCalc, preserved CSS direct selector for tab layouts. 200/200 synthetic four-width DOM/visible computed style parity including yesterday/future/date, hidden sums, one/multiple apartments, negative/empty cash, investor, readonly, receipt, actual navigation and car/apt tab comparisons. Existing home57, cash-hold26, cash-ui93 synthetic regressions and mobile56 page/theme/width combinations green. RPR98 corrected design full local 537/537 (both legacy raw and mounted bonus/ordinary panel), exact corrected #195 CI 53076157472 running/mobile green. RPR99/139 mounts, 41 full/4 hybrid/1 legacy of 46 unchanged; 5 incomplete. Owner waiting car cards, problems/receipt/quick actions and classic/apt/car dashboard remain hybrid. #195 draft, main v374 unchanged; no real data/finance/bot/group/archive/Storage/permissions/production. 39 Vitest/build/preflight/inventory green.


### 01.01.2027 07:20 Тошкент · ChatGPT · A8 Тўловлар ва касса (v375 қоралама)

- Ledger head, net/credit/debit controls, search, date filters, debt totals/filter/sort, period totals, empty/paging, bounded change audit + back navigation typed JSX. Existing HomeTiles, PayChips, PayRows/PayGen, FormBox (including edit), ownerPayments, and original ops/payCovMap/debtCarRows/ownerDay/financial formulas and delegated handlers unchanged. 216/216 synthetic four-width React/fallback DOM, FormData, computed styles, owner/classic/readonly, debt/deposit, date range, query, 69 operations/pagination and 100-row audit disclosure, expense draft opening without save. Preserved heading CSS direct selector; only pre-existing indentation/newlines and icon skin normalized in tests. Existing owner-pay 144 and cash-ui regression suite passed; 39 Vitest/build/preflight/inventory green. RPR98/134 mounts, 41 full/4 hybrid/1 legacy of 46, 5 incomplete; 31 full routes converted overnight. RPR96 exact full CI 114/114/mobile green, RPR97 mobile green/full pending. #195 draft, main v374 unchanged; no real finance/data/bot/group/archive/Storage/permissions/production. Next home dashboard and remaining vehicle/driver profile wrappers; control #172 paused.


### 01.01.2027 07:07 Тошкент · ChatGPT · A8 Машина ва ҳайдовчи календарлари (v375 қоралама)

- Shared calendar month navigation, selected-day banner anchored directly under original bn-box, bottom-sheet title/counters/month notes/legend, selected day status/actions, fine/receipt allocation explanation and history typed JSX. Original calGrid/dayRows/FormBox renderers, rentDays/rdaily/fineDays/payWhy data logic, dates and delegated handlers preserved. Existing compact vehicle day sheet and driver/legacy banner remain their original behavior; no calculation/finance/data changes. 156/156 targeted synthetic four-width exact DOM/FormData and computed action/button/header styles, paid/part/due/off/bonus/repair/fine/empty and month previous/next, details opening and closing, no saves. Fixed caught reserved React key issue for details button before commit; preserve CSS direct-child selectors for typed wrappers. Existing 76 calendar checks, 50 fine-payer, 4 compact vehicle card widths, empty-calendar and rates all green, driver-profile120 retested. Fine-payer test now verifies both legacy raw and actual mounted typed output; rates both raw and actual typed; no weakened original checks. Build, 39 Vitest, preflight/inventory green. RPR97/128 mounts, 40 full/5 hybrid/1 legacy of 46 unchanged. RPR95 exact full 113/113/mobile, earlier RPR94 112/112. #195 draft only, main v374 remains; no real DB/finance/bot/group/archive/Storage/permissions/production. Next dashboard/payment ledger and remaining profile wrappers; control #172 paused.


### 01.01.2027 06:56 Тошкент · ChatGPT · A8 Ҳайдовчи профили UI (v375 қоралама)

- Driver hero, vehicle image/name/plate, driver photo, phone/Telegram link and last edit, debt/blacklist chips, document upload header and original address PDF controls, note header/add/edit form and blacklist form now typed JSX. Existing side tiles, documents, notes rows and slot movement, all original handlers/preexisting data preserved. Restored missing non-sticker mini avatar and history vehicle/driver photo zoom/sticker metadata in shared React components (legacy equivalent). 120/120 synthetic four-width full profile DOM/FormData parity, normalized only pre-existing icon skin to actual emoji codepoint; photo/sticker/empty/auto/manual blacklist/readonly, address PDF drawer, note edit/cancel/blacklist draft without save. Existing mocked drvside-react 173 checks, drvswipe51, driver-expenses5 scenarios, fine-custom-form4 scenarios, fleet-fines green (initial parallel build/resource test timeout rerun after bundle ready). Build, 39 Vitest, preflight/inventory green. RPR96/117 mounts, 40 full/5 hybrid/1 legacy, 6 incomplete, profile calendar/shared wrappers still hybrid. No real file read/write, live save, money, group/archive/Storage, permissions, bot or production. Next shared calendar presentation and vehicle profile, home/money, control #172 paused.


### 01.01.2027 06:42 Тошкент · ChatGPT · A8 Автопарк ва ҳайдовчи рўйхатлари (v375 қоралама)

- Typed primary fleet and driver listing: headings, search, all status filters/counts, original car/driver photos, original two-way cyclic car carousel and driver carousel, quick actions, CarLine row, 30-row paging, owner/classic layouts and existing add forms. Original CARF ordering/driver debt/automatic blacklist, calculations, handlers, upload and swipe/scroll logic unchanged. Found a pre-existing normal driver-photo zoom omission; restored original data-zoom binding, including non-sticker photo. 232/232 targeted synthetic four-width exact DOM/FormData with classic/owner/readonly/empty/edit, 38 cars, 30 row paging, filter/search/open and matching swipe order. Actual mocked regressions: 24-car loop at three widths plus fleet-fines, drvswipe51, rpdet56, mobile56 page/theme/width combinations all green. Build, 39 Vitest, preflight/inventory green; generated mobile screenshots not committed. RPR95/108 mounts, 40 full/5 hybrid/1 legacy of 46 unchanged: meaningful listing progress, profiles and shared form wrappers still hybrid, not claimed complete. Main v374 unchanged; #195 draft only; no actual finance/DB/bot/group/archive/Storage/permissions or production changes. Next driver/vehicle profile sections, home and money; control #172 paused.


### 01.01.2027 06:35 Тошкент · ChatGPT · A8 Рухсатлар ва MCP экранлари (v375 қоралама)

- Typed JSX for permission and MCP presentation (header, loaded list, owner status, capability toggles, requests, empty/error, synthetic link/card and instructions). Original permCall/mcpCall endpoints, owner-only authorization, all mutation/copy/confirm handlers unchanged. Only required screen fields passed to React; no key logging, CHN persistence or detached async rendering. No real keys read/copied/created/revoked, no role or permission changes, no actual external service calls. 132/132 synthetic checks at 320/390 legacy/412/1280 day/night: exact DOM, visible element count, FormData, owner noneditable, empty/error/readonly, draft fields (no submit), help and navigation during simulated response. Existing exact 5-screen design assertion re-run standalone at 390 and 1280, all 6 assertions green; updated marker only, original DOM/text equality unchanged. Build, 39 Vitest, preflight/inventory green. RPR94/106 mounts; 40 full/5 hybrid/1 legacy of 46, 6 incomplete, 30 full routes migrated overnight. RPR90 full 108/108 and all preceding mobile green. #195 draft only; main v374 unchanged; no DB/bot/group/archive/Storage/permissions/finance/production changes. Next vehicle/driver lists, dashboard and payments; control #172 paused.


### 01.01.2027 06:30 Тошкент · ChatGPT · A8 Жарималар тўлиқ UI (v375 қоралама)

- Full typed fines list/head, counters, driver sticker and photo controls, uncertain driver selection, unpaid/discount dates, paid/owner/driver/unknown payer, debt/partial repayment and undo buttons; existing FinePayment/FineIncident JSX reused and FormBox preserved. Legacy fallback keeps pure original HTML; existing fineNow/fineOwe/fineWho, handlers, payment and incident validation, storage and actual records unchanged. 120/120 targeted synthetic checks 320/390 legacy/412/1280 day/night, exact DOM and FormData, owner/readonly/empty, paid/unpaid, check, armed, photo/sticker, edit/cancel/draft no save. Existing mocked fine-payer 50 checks; fine-date-draft 10 scenarios, fine-custom-form 4 scenarios, fleet-fines suite all passed; no external traffic. Build, 39 Vitest, preflight/inventory green. RPR93/101 mounts; 38 full/7 hybrid/1 legacy of 46, 8 incomplete, 28 full routes migrated overnight. Main v374 unchanged; #195 draft, no real database, finance, bot/group/archive/Storage/permissions or production changes. Next perm/mcp keys typed presentation with synthetic data only or remaining hybrid routes; control #172 paused.


### 01.01.2027 06:25 Тошкент · ChatGPT · A8 Инвестор ҳисоби тўлиқ UI (v375 қоралама)

- Both investors/invest route entries share one typed UI: existing return-on-investment panel, receipt archive/filter/status/selector/approval & rejection affordances, investor KPIs and monthly history/payout rows, daily income/expense report, existing forms. Original invCalc/dayData/invPaid/opGroup/groupSum/money formatting, role checks, incoming load, original button handlers and SQL unchanged. No real receipt, financial or permission mutation; no share/copy/upload or source deletion. 108/108 new synthetic four-width exact DOM/FormData, net/gross, empty/loading/error/bot/no-function/busy/read-only, receipt status and date filters, selector/edit without save. Existing 9 invest-panel +40 cash +93 cash-ui mocked regression checks all green (142). Full build, 39 Vitest, preflight and inventory passed. RPR92/99 mounts, 37 full/8 hybrid/1 legacy of 46, 9 incomplete, 27 full route entries migrated overnight (both investor entries share code). Corrected RPR89 CI 107/107; RPR90 mobile green/full 75 green running, RPR91 mobile green/full 36 green running. #195 draft only; main v374 unchanged; no bot, database, group, archive, Storage, permissions or finance changes. Next fines or remaining hybrid sections; control #172 paused.


### 01.01.2027 06:20 Тошкент · ChatGPT · A8 Созламалар тўлиқ UI (v375 қоралама)

- Settings heading, exchange-rate display (same last 10, same formatting), account status/logout, PIN status, install, backup text, language, buttons/profile/MCP navigation typed JSX; existing brand/categories/bot FormBox, exact permissions/handlers and legacy fallback retained. No settings, PIN, logout, permissions or live writes. 76/76 synthetic UI checks at 320/390 legacy/412/1280 day/night with empty/readonly/TG/full, exact DOM and FormData and profile/buttons navigation. Build, 39 Vitest, preflight/inventory passed. RPR91/94 mounts, 35 full/10 hybrid/1 legacy of 46, 11 incomplete, 25 full routes migrated overnight. Corrected RPR89 full CI 53065363451 107/107 and mobile green; RPR90 mobile green, full 53066964294 running 55 green. Main v374 unchanged. #195 draft only, no bot/DB/group/archive/Storage or financial/permission changes. Next investor screens and remaining hybrid routes; control #172 paused.


### 01.01.2027 06:07 Тошкент · ChatGPT · A8 Квартиралар тўлиқ UI (v375 қоралама)

- Квартиралар сарлавҳа, жами банд/бўш, қарз, empty ва мавжуд holist/FormBox сақланган; hoDrawer тўлиқ typed JSX: хона ижарачи/телефон/қарз/қайтариш, уй коммунал ва йиллик солиқ, тўланган чекни таҳрирлаш, янги коммунал/солиқ тўлов формаси. Existing houses/roomsOf/hoCon/state/aptOwe/taxNow/utilAll/hoClose/hoDraw timing, original save/event handlers unchanged; outside #app mounted into original .hps-p and fallback exact. Pay draft not redrawn (same HOS guard).
- 148/148 targeted synthetic tests at 320/390 legacy/412/1280 day/night, owner/readonly, edit/empty, actual drawer typed marker, exact DOM/FormData of room, util, gas and tax forms, deposit-free hidden property binding original first room, open/cancel/back/nav & unsaved utility draft retained. No live saves. Existing apt-page111 and apt-util21 mock regressions all passed, build/39 Vitest/preflight/inventory green. RPR87 full 53062864747 105/105/mobile green; RPR88 actual CI failed only old global documents form marker in design test (fixed in RPR89). Corrected RPR89 exact ab8f7047 mobile green, full 53065363451 59 steps green running. RPR90/93 mounts: 34 full/11 hybrid/1 legacy of 46, 12 incomplete, 24 full routes migrated overnight. #195 draft; main v374 unchanged, no bot/DB/group/archive/Storage/permissions or financial data change. Next driver/vehicle list and remaining hybrid screen sections, generic printable docView; Control #172 paused.


### 01.01.2027 05:54 Тошкент · ChatGPT · A8 тўлиқ дизайн синови кузатуви

- RPR88 local full design completed with 2 marker-only failures (390/1280): global files form is now rendered directly by FormBox inside typed filesPage, but old test recognized only formbox/hxform mount markers. Visible DOM and FormData parity checks were green. No code/finance/data defect found. New strict check recognizes documents form only under [data-rpr=filesPage] when link and file controls are present; explicitly requires documents in seen list, retains original all-page visible count and FormData parity checks. Dedicated files-page 84/84 still green. RPR89 full local design restarted on corrected assertion; no production release. RPR89 version/code unchanged, test-only correction on same draft.


### 01.01.2027 05:52 Тошкент · ChatGPT · A8 Шартномалар ва ижарачи карточкаси тўлиқ UI (v375 қоралама)

- Шартномалар: typed сарлавҳа/қидирув, мавжуд ctlist ва FormBox сақланган, empty card typed. TenantPage шахсий маълумотлар, 4 телефон/Telegram линклари, шартнома, қарз, кечикиш жаримаси, тўлов тарихи, файл рўйхати ва камера/юклаш, коммунал карточка ҳам typed. Ойлик тўлов формаси (USD/UZS, сана, курс, data-left, усул, hidden contract/type, cancel) оригинал aptPayData/state/penalty/aptMonths/aptRate/aptAuto ва event/save logic сақланган. Same legacy fallback; generic receipt/contract printable docView shared outside route remains legacy.
- 140/140 local targeted: 320/390 legacy/412/1280 day/night, root/edit/empty, debt/paid/future/readonly, exact normalized DOM/form controls, actual search, open/cancel payment, dynamic USD→UZS and typed amount unchanged on rate change, correct edit and first confirmation. No real writes. Additional existing synthetic regression 248 checks: ctlist 19, apt-usd 57 (mock payment/currency/double-entry cases), apt-util 21, util 40, apt-page 111, all passed. Build/39 Vitest/preflight/inventory passed. RPR87 full 53062864747 82 green running, RPR88 full 53064383113 40 green running, mobile both passed; RPR89 local design pending.
- RPR89/90 registered mounts, 33 full/12 hybrid/1 legacy of 46, 13 incomplete; 23 full routes migrated overnight. #195 draft only, no production, bot, DB, permissions, financial or group/archive/Storage changes. Next property summary/header and typed hoDraw sections plus remaining hybrid routes. Control #172 paused separate.


### 01.01.2027 05:45 Тошкент · ChatGPT · A8 Ҳужжатлар ва Тафсилотлар тўлиқ UI (v375 қоралама)

- Ҳужжатлар умумий саҳифа: sarlavha, mavjud FormBox upload, empty state, document metadata, original B(asset) access plus same asset regex, "Очиш" and first "Яшириш" confirmation. No actual file retrieval/upload/deletion; synthetic metadata and inert local URLs only. 84/84 local checks, four widths/legacy/day-night, exact DOM/form/type, empty/readonly, invalid asset and void filtering, draft selected object & first confirmation.
- Тафсилотлар: Фаол/Пассив/Ижарада/Бўш typed CarLine, same original carLine appearance and helper inputs; car/driver photos, plate, status, fine count, oil/expiry, owner/mileage, edit and actual links. Existing receipt, report, expected payment and deadline sections retained. 224/224 checks (56 each current 393,320 dark,390 legacy light,1280 dark), including synthetic image assets, exactly normalized DOM, Jan1 totals, correct driver/vehicle/edit links, no saves.
- 308 local targeted checks, 39 Vitest/build/preflight/inventory passed. RPR85 exact full 53060785492 101/101 and mobile success; RPR86 full 53061516902 104/104 and mobile success; RPR87 mobile 53062864780 success, full 53062864747 53 steps running. RPR88/87 registered mounts; 32 full/13 hybrid/1 legacy of 46, 14 incomplete, 22 full routes transferred overnight. #195 draft; main v374, bot, DB, group/archive/Storage, permissions and financial operations untouched. Next contract list/header and tenant details, property/driver/vehicle/fines. #172 control paused.


### 01.01.2027 05:32 Тошкент · ChatGPT · A8 Ижара календари тўлиқ UI (v375 қоралама)

- Ижара календарининг ой/ҳафта/келгуси ижара, объект фильтрлари, ой катаклари/бандлик, ижара карточкалари, ҳафталик timeline, муддат/эслатма рўйхати тўлиқ typed React. Existing FormBox for tasks retained, same open/form data and draft preservation. Shared rpTimelineData model, old calObjs/calItems/rentDays/rdaily/vdv/events and handlers unchanged; no dangerous markup added. Existing task form/old fallback remains.
- 192/192 local synthetic checks: exact normalized DOM at 320/390 legacy/412/1280, day/night, empty/readonly/edit, month/week/upcoming, scope/date/January 1 & December, actual calendar navigation, direct car/contract links, new rental form (no save), task draft retained. Transient help decoration hp/hp-on normalized as previous menu test; all other DOM and form controls compared. Build/39 Vitest/version preflight/inventory green. RPR84 full 53059944046 101/101 and mobile success. RPR85 full 53060785492 68 green running (mobile/local full design success), RPR86 full 53061516902 52 green running (mobile success). RPR87 local full design and calendar regression running.
- RPR87/86 mounts: 30 full/15 hybrid/1 legacy of 46, 16 incomplete, 20 full routes transferred overnight. #195 draft only; main v374, bot, DB, group/archive/Storage, permissions and financial operations untouched. Next remaining hybrid route sections: files, contracts, property, driver list, rpDetail. #172 control paused separately.


### 01.01.2027 05:21 Тошкент · ChatGPT · A8 Машиналар календари тўлиқ UI (v375 қоралама)

- Gantt'нинг ойи, сарлавҳа/легенда, барча кун ва машина қаторлари, танланган кун баннери, тўлов манбаси/тақсимоти, тўлиқ/қисман/қарз, дам/бонус, таъмир/пауза, келгуси ва бўш кун, ҳайдовчи тугмаси ва изоҳ тўлиқ React+TypeScript UI. .bn direct sibling of .gx-wrap in .bn-box, existing bnPlace/calPost timing and scroll unchanged. dayOutData shares original formatting with all legacy calendars; rentDays, rdaily, allocation and original event handlers untouched.
- 372/372 targeted synthetic checks (93 each at 393,320 dark,390 legacy light,1280 dark): exact normalized DOM, original banner geometry/selection, real month/day/close/tap/driver/vehicle actions, 50% partial, ordinary and bonus rest, Jan1 / December boundary. Existing calendar 76 and pay-days 66 checks passed incl old car and driver calendar, 3 page versions; 39 Vitest/build/preflight/inventory passed. CI will run four Gantt configurations. RPR85 mobile 53060785481 and local full design 390/1280 passed; full 53060785492 31 green running; RPR84 full 53059944046 53 green running.
- RPR86/84 mounts: 29 full /16 hybrid /1 legacy of 46, 17 incomplete. 19 full routes migrated overnight. #195 draft only, main v374 unchanged; no bot/DB/group/archive/Storage/permissions/real finance/production. Next remaining hybrid route shells (permission/MCP purely UI mock or contracts/driver list) and generic calendar; control #172 remains separate.


### 01.01.2027 05:14 Тошкент · ChatGPT · A8 Молиявий ҳисобот тўлиқ UI (v375 қоралама)

- Молиявий ҳисобот сарлавҳа, фойда ва давр таққослаши, чизиқли SVG, объектлар тушуми, бандлик, рейтинг, 7/30 кунлик прогноз, кун якуни, устунли/доиравий график ва экспорт/тиклаш назоратларигача тўлиқ React+TypeScript. Original repHeroState, ownerRankState, ncReportState shared with fallback, report.js original print/PDF/mono functions untouched; repData and existing financial helpers retained. No dangerous HTML introduced by JSX.
- 164/164 local synthetic checks: exact normalized DOM and entrance animations at 320/390 legacy/412/1280, light/dark, date/scope/quarter, empty/loss/profit, multi-year and grouped donut, rank disclosure/sort, actual navigation to payments/calendar. No actual restore/export/payment. Build, 39 Vitest, version preflight, inventory passed. RPR83 full 53057831048 100/100/mobile success; RPR84 local full design 390/1280 pass, mobile 53059944050 success, full 53059944046 44 green running. RPR85 design running.
- RPR85/83 registered mounts: 28 full/17 hybrid/1 legacy, 18 incomplete of 46 routes. 18 full UI routes migrated overnight vs main v374; not total code/logic percentage. #195 draft only, no production, no bot, archive, data, permissions or financial changes. Next Gantt day banner and remaining hybrid screen portions; control #172 paused separate.


### 01.01.2027 05:07 Тошкент · ChatGPT · A8 Молиявий ҳисобот тафсилотлари (v375 қоралама)

- Ҳисоботда сана ва объект фильтрлари, тезкор ҳисобот, автомобиль самарадорлиги, кирим/чиқим/фойда/қарз, харажат турлари, авто фойдаси, ҳайдовчилар тўлови ва CSV/JSON/restore тугмалари typed JSX. Оригинал repOps, repExGroups, repCarProfit, repDrvPay, carEcon, money, date and export/restore handlers preserved. Hero, рейтинг, прогноз, график эски: route hybrid, тўлиқ деб белгиланмади.
- 112 synthetic checks passed: four widths including legacy, day/night, empty/profit/loss, scope and pending restore display, exact normalized DOM and card entrance animations, actual scope/date selection, January 1 equal-range quarter selection. No export, restore, database or financial mutation. Build/39 Vitest/preflight/inventory passed. RPR81 full 53056196068 98/98 and mobile green; RPR83 mobile 53057831004 green and full 53057831048 still running.
- RPR84/81 registered mounts, 27 full/18 hybrid/1 legacy (control #172 untouched) of 46 routes, 19 incomplete. Main v374 unchanged, draft #195 only. Next: typed hero + ranking/forecasts/charts, then Gantt banner/remaining hybrid screens. Bot #194 separate, realty-crm blocked, no production.


### 01.01.2027 04:48 Тошкент · ChatGPT · A8 Бугунги тўловлар ва Яна (v375 қоралама)

- Бугунги тўловлар: owner UI тўлиқ typed JSX (7 фильтр, totals, қарзлар, ёпилган ижара, contact links) ва classic daily UI (quick payment confirmation/cancel, return). Existing ownerDay/dayItem/quickPay/rdebt/rdaily/save handlers unchanged. 40 baseline marker reds ->144 local checks passed across four widths, both layouts/roles, exact DOM parity; actual filter and confirmation/cancel only. Money route owner view typed, ledger and forms remain hybrid. Existing cash-ui 93 synthetic checks incl double payment guards and 8x4x2 display pass.
- Яна: classic dynamic menu and owner groups, saved fold, theme, palette, reduced motion and original navigation. 16 missing React marker reds ->76 checks green; exact DOM parity (remove transient haptic decoration as original design test), role/custom buttons, disclosure/layout/theme handlers. Design test now explicitly checks typed menu, no weakened visible/DOM assertions. Mobile 56 layout/theme combinations and navigation/motion/offline passed.
- RPR83, 78 mounts; 46 route entries: 27 full/17 hybrid/2 legacy, 19 incomplete. 17 full routes transferred overnight. Build/39 Vitest/preflight/inventory green, prior RPR79 full CI 53053925980 96 successful steps/mobile green; RPR81 mobile passed and full pending. Local design RPR83 pending. Main v374 unchanged; no financial/data/bot/permission/production change. Next: reports read-only, Gantt banner, remaining route shells/typed controls. Control #172 paused separately.


### 01.01.2027 04:33 Тошкент · ChatGPT · A8 Қўлдаги пул ва ҳужжатдан юз расми (v375 қоралама)

- Қўлдаги пул тўлиқ typed React: санаш, кирим/чиқим, инвесторга берилган/инвестор ўзи тўлаган, депозит ажратилиши, қайдлар, саволлар, манфий баланс, чек ва ойлик ҳисобот. Original holdCalc/holdAfter/holdMark/cashcount/holdSaid unchanged; synthetic only. 16 baseline marker failures ->92 green checks 320/390 legacy/412/1280 day/night, owner/readonly, DOM parity, form/fold. Existing cash-hold 26 checks passed incl mocked count, no double counting, deposit and role.
- Ҳужжатдан юз расми typed JSX: local progress/result grid, old photo preview, select/deselect/rotate/save/retry states. Extraction, privacy, storage and upload code not changed. 24 baseline marker red ->116 green checks across four widths/themes, no actual document reads in new test. Existing faces.js 30 synthetic fixture assertions pass, mock save and rotation, old documents intact. No real data/financial changes.
- RPR81, 75 mounts; 46 routes: 25 full/18 hybrid/3 legacy, 21 incomplete. 15 full routes transferred overnight. Build/39 Vitest/preflight/inventory green, prior RPR78 full CI 53052340161 96 successful steps, mobile green. RPR79 mobile green, full CI pending at latest check. Local RPR81 design running. Main v374 unchanged. Next: migrate remaining owner payment/report UI first, preserve calculators/legacy bridges and no live actions. Control #172 paused separately.


### 01.01.2027 04:13 Тошкент · ChatGPT · A8 Тушум/машина календари (v375 қоралама)

- Тушум тўлиқ typed React: сарлавҳа, давр/гуруҳ/сана, жами, ижара қопланиши, pagination, очилган операция ва асл чек/чек тугмалари. HTML injection from cashOp replaced with typed fields (USD/UZS format, date, note and receipt ID). Same cashG, cashDays, ownerDay, aptC, rate, cashRcpt and original handlers. 14 baseline marker failures -> 53+53 local checks (320 dark, 1280 legacy) passed; date/filter action, car/driver, expanded car/apartment receipt, no live call. Existing cash-ui 93 checks including 8 screens x4 widths x2 themes passed.
- Машиналар календари: ой сарлавҳа, prev/next, counts, legend, day columns typed. Shared per-render ganttG data (no extra recalculation), old banner remains direct child and unchanged. 7 baseline markers red; first test caught 1px missing border from wrapper :last-child, preserved header border; 32+32 actual checks green (320 dark, 1280 legacy) including Jan1 month boundary, selected date, month click, scroll visibility and exact DOM/fallback. Gantt remains hybrid until banner/tip migration.
- RPR79, 73 mounts; 46 route entries: 23 full/18 hybrid/5 legacy, 23 incomplete. 13 routes completed overnight; main v374 unchanged. Build/39 Vitest/preflight/inventory passed; full local design running. Prior RPR78 mobile green, full CI 53052340161 pending. No production, bot, financial formulas/data/group/archive/Storage changes. Next: typed read-only hold/remaining views, preserve formulas and payment/permission behavior.


### 01.01.2027 04:00 Тошкент · ChatGPT · A8 Кунлик рўйхат ва коммунал тўловлар (v375 қоралама)

- Кунлик рўйхат тўлиқ React: сарлавҳа, фильтр, автолар/квартира қаторлари, жами ва қисман тўлов. Эски dayG, aptOwe ва action handlers сақланган. 9 baseline missing-React tests red; 38/38 at 320 dark and 38/38 legacy 1280 light, DOM parity, actual tab/car/driver/rental/apt form target, no save.
- Коммунал тўловлар typed JSX read-only: хона/уй бирлашиши, лицевой счёт, ойлик ва йиллик солиқ, қисман тўланган, чек ва бўш ҳолат; 12 baseline marker red -> 40/40 green 320/390 legacy/412/1280 light/dark. utilCard, utilNow, taxNow, sums ва records unchanged.
- RPR78 / 71 mount, 46 route entries: 22 full/19 hybrid/5 legacy, 24 remain. Draft #195, main v374 untouched. Bot #194 separated; no production, real files, data, finance or group/archive/Storage changes.
- RPR76 exact dc405457 local full design 390/1280 passed; mobile CI 53050088349 green, full 53050088350 pending at last check. Continue Gantt/cash header and other UI, preserve existing financial functions. Plan and script refreshed.


### 01.01.2027 03:40 Тошкент · ChatGPT · A8 Захира, Профиль, Тугмаларим (v375 қоралама)

- Олдинги RPR72 exact 3452f4d full CI 53045602953 **90/90 SUCCESS**; RPR74 exact 5e41a7e mobile 53047631048 success, full CI 53047630808 80 босқич ўтган, ҳали running.
- Захира ва экспорт, Профиль, Тугмаларим тўлиқ typed React presentation. Мавжуд data-x/dropdown/file input/restore/owner check, profSave RPC, Telegram photo ва btnEd move/add/save/reset handlers ўзгармаган. Backup data фақат counts/status, ҳақиқий файл/тиклаш йўқ; owner/staff/readonly ҳолатлари эскисига тенг.
- 32 backup/profile baseline missing React marker red -> **140** local assertions green; 16 btns baseline marker red -> **76** green. Сунъий status/export/profile save, staff селектор/ordering/add/delete/cancel, role, legacy320–1280, day/night ва DOM parity. Real data/auth/server unaffected. Build/39 Vitest/versions/inventory green; updated design test unwraps new typed profile/btns while keeping exact DOM and existing control tests; local full design pending.
- RPR76: 70 mount, 46 route entries 20 full/20 hybrid/6 legacy, 26 incomplete. Roadmap+inventory+check script updated. Main/production v374, bot #194/validation #190 unchanged; owner asleep, no routine chat. Next safe stage: Gantt header/daylist and cashlist header, then contracts/other typed views. Finance/formula untouched. #172 separate.


### 01.01.2027 03:20 Тошкент · ChatGPT · A8 5 йўналиш (v375 қоралама)

- #195 3452f4d RPR72 local full design 390/1280 passed (old hardcoded count fixed by exact source key set); mobile CI 53045602941 green, full 53045602953 56 steps green, still running. Main remains v374.
- Тўлиқ React route: Автомобиллар (сарлавҳа+қидирув), Ижарадаги объектлар, Эслатмалар, Харажатлар ва графиклар (existing typed bodies' headers), GPS кузатувчи (owner view, state, logs, start/stop existing data-gw). Эски fallback, calculation/navigation/server actions unchanged. GPS handlers, threshold, recipients and scheduling unchanged; no real calls.
- 36 baseline red markers for missing shell ownership; 124 green assertions (4 widths incl legacy+night, populated/empty, DOM parity, query focus, exact actions). GPS baseline 16 missing React marker reds; 76 display/role/parity/button assertions green + 23 old mocked GPS behavior checks green. Existing carlist/remlist/expg 42 checks green before GPS, shell recheck green. Build/strict TS, 39 Vitest, version preflight/inventory green; latest full design/CI pending.
- RPR74, 67 mounted components, 46 route entries: 17 full/22 hybrid/7 legacy; 29 remaining. `docs/react-route-inventory.json` and `scripts/check-react-migration.sh` refreshed. No main/production, finance, data, group/archive/Storage/permissions changes.
- Owner sleeping; no routine notification. Next: backup/export read-only UI with synthetic tests, remaining high-value hybrid shell/body (daylist, cashlist, Gantt header, contracts), #172 control separately paused.


### 01.01.2027 03:03 Тошкент · ChatGPT · A8 Қўшиш + React roadmap (v375 қоралама)

- Эга 02:54 «ухламоқчиман, эрталаб режа ва тайёр скрипт»; 02:56 оддий код ва синовда тасдиқ сўрамасликни такрорлади. Main/production ўзгармаган.
- #195 d125b405 Search/mobile green; full CI 53042632730 tests/design.js да RPR count hardcoded 64 (янги 65). Иккала width да бир хил аниқ хато. Source registry'дан **аниқ sorted key list** ва version текшириш, duplicate/минимум 64 guard; assertion заифлаштирилмади.
- «Қўшиш» addpage.tsx: 5 тугма ва SVG, data-goform/data-p handlers аввалгидек. 4 baseline React marker fail, 36 targeted Chromium checks green (320, legacy390, 412, 1280, day/night, 5 actual navigation targets, no save). RPR72: 66 mount, 46 route, 12 full/26 hybrid/8 legacy (34 та тугалланмаган, код фоизи эмас). Build/tsc 39 Vitest/preflight ва route inventory green.
- Тайёр режа: docs/REACT-ROADMAP.md, docs/react-route-inventory.json, tests/react-inventory.cjs, scripts/check-react-migration.sh. Claude учун copy-ready prompt. Тўлиқ дизайн/CI кутилмоқда; база, бот, гуруҳ, архив, Storage, ҳақиқий пул ўзгармаган.
- Кейинги: машина рўйхати сарлавҳа+қидирув, объектлар/эслатмалар/график header parity ва GPS/назорат ва бошқа йўналишлар; #172 алоҳида. Release separate approval, fallback ?react=0.


### 01.01.2027 02:39 Тошкент · ChatGPT · A8 Қидирув (v375 синов нусхаси)

- Эга 02:31–02:33: React+TypeScript'га мустақил, алоҳида синов тармоғида ўтказиш; дизайн ва ҳисоб сақлансин. Main v374 (47886470) да RPR70, 64 mount компоненти; 46 йўналишдан 10 бутун экран React'да, 26 аралаш, 10 асосан эски; бу код сатри фоизи эмас. #172 Назорат алоҳида тўхтатилган.
- Қидирув: `web/src/screens/find.tsx`, `findData`, `findH` fallback, RPR71/65 mount. Ном, телефон, манзил, рақам, сумма, кирим/чиқим, эски навигация, input focus ва keyboard; формула/сақлаш/бот/база ўзгармаган. Янги қатор маълумотлари матн сифатида React'да, HTML inject йўқ.
- 116 Chromium assertions: 320/412/390 legacy/1280, кун/тун, React/classic DOM parity, 7 query, target actions, read-only navigation, overflow/errors. Baseline React marker йиқилди; <уй> query икки қатор (квартира ва шартнома) кутилганини fixture да тўғриланди. npm build/tsc, 39 Vitest, version preflight ўтди. Full CI кутилмоқда; ҳақиқий телефон сессияси синалмаган.
- Тармоқ chatgpt/react-search-a8 #188 exact 91388b3 асосида (календарь Jan1 regression fixes алоҳида тасдиқланмаган). Бот #194 e0bbd9f ва #190 validation-only d36b940 combined 89/89 green, жонлига чиқмаган; bot code бу тармоқда йўқ. Main/production алоҳида рухсат, ?react=0 rollback; қулфни Claude олишдан олдин келишиш. Кейинги: Қўшиш саҳифаси ва қолган йўналишлар, кичик тестли босқичлар.


### 31.12 · v369 · «Шартномалар» рўйхати React'да (Claude)

- 8-босқич 18-қадам: «Шартномалар» саҳифасидаги рўйхат React'да чизилади. Кўриниш атайлаб ўзгармади. Сарлавҳа, қидирув ва «Янги шартнома» формаси эски кодда.
- Ҳисоб ва сақлаш эски кодда қолди: ctListD() (React учун), ctListH() (эски кўриниш, React юкланмаса шу чиқади). «✅ Тўланди», «Очиш» ва «🗑» тугмалари эски умумий ишловчи орқали.
- Синов: tests/ctlist-react.cjs. RPR v65, 62 бўлак (v368 дан кейин). Эга 31.12 09:39 «Чиқар».

### 31.12 · v367 · Ҳайдовчи ҳужжатлари ва 3D белгилар (ChatGPT, ЖОНЛИДА)

- 30-иш: ишончнома, жавобгарлик, паспорт, гувоҳнома ва яшаш манзили алоҳида ойналар; тур ва жорий машинага аниқ боғланган файл, қўлда PDF юклаш. Архивдан кўчириш бекор.
- 3D SVG, RPR v63; legacy, script ва SW версиялари v367. Эга 03:53 фақат илова релизини тасдиқлади. Бот сервери ўзгармаган.
- Жонли релиз: `3828f11` PR #167, Pages 52863001258, main CI 52863003044 79/79 success. Ҳақиқий телефонда ҳали синалмади.
- Орқага: `3828f11` merge ни revert; кэш версиясини янгилаш.

### 31.12 · v366 · «🔔 Эслатмалар» React'да (Claude)

- 8-босқич 17-қадам: «🔔 Эслатмалар» рўйхати (30 кунлик муддатлар) React'да чизилади. Кўриниш атайлаб ўзгармади.
- Ҳисоб ва сақлаш эски кодда қолди: remListD() (React учун), remBodyH() (эски кўриниш, React юкланмаса шу чиқади). «Бажарилди» тугмаси эски умумий ишловчи орқали аввалгидек «Тасдиқлайсизми?» деб сўрайди.
- Синов: tests/remlist-react.cjs (HTML солиштириш, тугма фақат ўша вазифани белгилайди). RPR v62, 60 бўлак (v365 дан кейин).
- Эга 31.12 01:23 «Чиқар». Орқага қайтиш: merge'ни revert ёки ?react=0.

### 31.12 · v365 · Ҳайдовчи карточкаси: ҳамма бўлим ва форма пастдан чиқади, 3D белгилар (Claude)
29-иш, эга 00:31 ва 00:32 да сўради, расмини кўриб 01:05 да «Ҳа, чиқар».
- «Тўлиқ маълумот» расмнинг бурчагидаги «i» белгисида. Тўловлар, Ҳужжатлар, Машиналари, Изоҳлар, Қора рўйхат, Пул олиш ва таҳрирлаш формаси (Гувоҳнома, Паспорт) пастдан чиқади. Ёнга сурилувчи қатор ва йиғма блоклар олинди. Қўнғироқ ва Telegram дарров очилади.
- «Жарима қарзи» блоки олинди: бизга қарзи, «Қарз тўланди», «Қисман тўлади», «Хато» ва «Бошқа сумма ёки сана» жарималар ойнасида. Ҳаммаси тўланган, лекин бизга қарзи бўлса, тепада «Жарима қарзи» кўринади.
- React ва TypeScript: `web/src/screens/drvtiles.tsx` ва `web/src/icons3d.ts` (янги), `drvsheet.tsx`, `drvside.tsx`, `finesheet.tsx`. Маълумоти `dtData`, `DRB`; захира кўриниш `dtH`. RPR v61, 59 бўлак.
- Белгилар: Microsoft Fluent Emoji (MIT, бепул), `e3d/`. Расм юкланмаса чизиқли белги чиқади. Пул ҳисоби ва база ўзгармади.
- Синов: `tests/drvside-react.cjs`, `tests/fine-payer.cjs`, `tests/drvswipe.cjs`, `tests/design.js`. Орқага: шу merge'ни revert ёки ?react=0.
### 31.12 · v364 · «Тафсилотлар» рўйхатлари React'да (Claude)

- 8-босқич 16-қадам: «Тафсилотлар» саҳифасидаги Кирим, Харажатлар, Соф пул оқими, Муддатлар ва «Бугун кутилаётган авто тўлови» рўйхатлари React'да чизилади. Кўриниш атайлаб ўзгармади.
- Ҳисоб эски кодда қолди: rpDetData() (React учун) ва rpDetailH() (эски кўриниш, React юкланмаса шу чиқади). Фаол, Пассив, Ижарада ва Бўш машиналар рўйхати (carLine, конфетти) эски кодда.
- Синов: tests/rpdet-react.cjs. RPR v60, 58 бўлак (v363 ҳайдовчи карточкасидан кейин).
- Эга 30.12 23:54 «Чиқар». Орқага қайтиш: merge'ни revert ёки ?react=0.
### 30.12 · v363 · Ҳайдовчи карточкаси: қарз, рейтинг ва ишончнома пастдан чиқади, қўшимча телефон (Claude)
28-иш, эга 23:27 да сўради, расмини кўриб 23:47 да «Ҳа, карточкани чиқар». Расм ёнида қарз суммаси ва неча кунлиги; босилса нимадан йиғилгани (тўланмаган кунлар, жарималар, баланс, охирги тўловлар) пастдан чиқади. Рейтинг, ишончнома ва жавобгарлик ҳам шундай, муддат ўша ойнада янгиланади.
- React: `web/src/screens/drvsheet.tsx` (янги), `drvside.tsx`, `drvwho.tsx`; маълумоти `drsData`, `drsDays`, эски (захира) чизилиши `drsH`. RPR v59.
- Тепага кўчган эски блоклар олинди (қарз блоки, баланс, рейтинг, тўлов/қарз куни/жарима ўлчагичлари, ишончнома бўлими). Календар, жарималар, Пул олиш, Қўнғироқ, Telegram, гувоҳнома ва паспорт муддатлари жойида.
- Қўшимча телефон (`phone2`) таҳрирлаш формасида ва «Тўлиқ маълумот»да; база структураси ўзгармади.
- Синов: `tests/drvside-react.cjs`, `tests/design.js`, `tests/fine-payer.cjs`. Орқага: шу merge'ни revert ёки ?react=0.

### 30.12 · v362 · Хато журнали кучайтирилди, ташқи хизматсиз (Claude)
27-иш, эга 22:55 да «Ҳа, бошла», 23:06 да «Ха» (жонлига). Ушланган хатолар ҳам (саҳифа чизилмаса, файл юкланмаса, сақланмаса, PDF/Excel чиқмаса) ва кириш олдидаги хатолар `errlog` га тушади; интернет бўлмаса телефонда навбатда туради. Бот функцияларининг `console.error` хатоси ҳам шу журналга ёзилади (`_shared/safe.ts`). Шахсий маълумот матндан олинади: `_shared/errclean.ts`. `rp-errdigest` ҳар 10 дақиқада: янги хато эгага дарров, бир хили кунига бир марта, 22:00–08:00 да хабар йўқ (`_shared/erralert.ts`, ҳолати `rp_config.err_alert`). TypeScript: `web/src/errlog.ts`. Тестлар: `tests/errlog.mjs`, `tests/errlog-ui.cjs`. Жадвал ва маълумот ўзгармади, фақат `rp-errdigest` cron вақти.

### 30.12 · v361 · «📊 Харажатлар ва графиклар» React'да (Claude)

- 8-босқич 15-қадам: «📊 Харажатлар ва графиклар» саҳифаси (hs_exp) React'да чизилади: харажат турлари ва айлана диаграмма, плиткалар, бандлик, тўлов ҳолати ва 6 ойлик устунлар. Кўриниш атайлаб ўзгармади.
- Ҳисоб эски кодда қолди: expData() (React учун) ва expBodyH() (эски кўриниш, React юкланмаса шу чиқади) бир хил homeData() дан. Сарлавҳа эски кодда.
- Синов: tests/expg-react.cjs (эски ва янги HTML 5 ҳолатда айнан бир хил, плитка босилса бўлим очилади). RPR v58 (v360 жарималар ойнасидан кейин).
- Эга 22:53 «Xarajatlarni chiqar». Орқага қайтиш: шу merge'ни revert ёки ?react=0.
### 30.12 · v360 · Жарималар ойнаси пастдан чиқади, машина карточкаси ихчам, React'да (Claude)
26-иш, эга 22:14 да сўради, расмини кўриб 22:24 да «Ҳа, чиқар». Машина карточкасидаги ҳар бир жарима учун алоҳида тугмалар ўрнига битта қатор: нечта жарима ва энг яқин муддатгача қолган вақт (4 та жарима билан 692 → 482 px). Босилса ҳамма жарима пастдан чиқадиган ойнада очилади, биттаси босилса «Ким тўлади?» (амали аввалги `fineOne`). Ҳайдовчи карточкасидаги баннер ўрнига ҳам шу ойна. React `web/src/screens/finesheet.tsx`, ҳисоб `fsList()` / `fsPill()` / `fsData()`, захира `fsH()`. RPR v57, 56 қисм. Тестлар: `tests/drvside-react.cjs` (машина карточкаси ҳам), `tests/fleet-fines.cjs`, `tests/design.js`. Базага тегилмади.

### 30.12 · v359 · «Квартиралар» плиткалари React'да (Claude)
8-босқич 14-қадам, эга «Давом эт» (20:27). Сарлавҳа, «Қўшиш», форма, сонлар ва хона ёки коммунал ойнаси эски кодда қолди; уй ва хона плиткалари маълумоти эски ҳисобдан `hoListData()` орқали келади, React `web/src/screens/holist.tsx` чизади. Захира: `?react=0` ёки эски `hoListH()`. Синов: `tests/holist-react.cjs`. Эга 21:43 «Ha, chiqar».

### 30.12 · v358 · «Тушум» рўйхати React'да (Claude)
8-босқич 13-қадам, эга «Boshla» (18:48). Сарлавҳа, давр ва гуруҳ тугмалари, сана танлаш, жами сумма, «Яна кўрсатиш» ва «Ижара ҳақи қандай қопланган» эски кодда қолди; тўловлар рўйхати маълумоти эски ҳисобдан `cashListData()` орқали келади, React `web/src/screens/cashlist.tsx` чизади. Ҳисоб битта жойда: `cashG()`. Очилган тўлов тафсилоти ҳали эски `cashOp()` HTML'и. Захира: `?react=0` ёки эски `cashRowsH()`. Синов: `tests/cashlist-react.cjs`. Эга 19:28 «Чиқар».

### 30.12 · v357 · Ҳайдовчи карточкаси: рейтинг, ойсимон муддатлар, жарима баннери, React'да (Claude)
25-иш, эга 18:17, 18:32, 18:44 ва 18:51 да сўради, 19:05 да «Ҳа, чиқар». Расм чапда, ёнида: рейтинг (юлдуз, балл, неча кун тўламагани), ишончнома ва жавобгарликнинг ярим ой ёйи (муддат камайган сари қисқаради), жарималар сони ва энг яқин муддатигача қолган вақт. Жарима босилса баннер очилади: ҳар бири алоҳида, биттаси босилса «Ким тўлади?» (Муҳаммадали ёки ҳайдовчи ўзи, машина карточкасидаги билан битта `fineOne()`). Ҳисоб `dhData()` да, чизиш `web/src/screens/drvside.tsx` (RPR v54, 53 қисм), захира `dhSideH()` (`?react=0`). Рейтингдаги қарз куни энди бугунги кунлик нарх билан саналади (`dPrice()`), аввал ижара бошидаги нарх эди: нархи ўзгарган ҳайдовчиларнинг балли ўзгариши мумкин, пул ҳисоби ўзгармайди. `cardbar.js`: расм бўйи ҳам ҳисобга олинади. База ва бот ўзгармади. Синов: `tests/drvside-react.cjs`.

### 30.12 · v356 · «📅 Машиналар календари» React'да (Claude, синов нусхаси)
8-босқич 12-қадам, эга «Ҳа, бошла» (17:17). Сарлавҳа, ой тугмалари, сонлар, изоҳ, кунлар қатори ва катак ойнаси эски кодда қолди; машина қаторлари маълумоти эски ҳисобдан `ganttData()` орқали келади, React `web/src/screens/gantt.tsx` чизади. Ҳисоб битта жойда: `ganttG()`. Захира: `?react=0` ёки эски `ganttRowsH()`. Синов: `tests/gantt-react.cjs`. Эга 19:28 «Чиқар».

### 30.12 · v355 · «Кунлик рўйхат» React'да (Claude, синов нусхаси)
8-босқич 11-қадам, эга «Ҳа, бошла» (15:59). Сарлавҳа, турлар, йиғинди ва квартиралар эски кодда қолди; машина қаторлари маълумоти эски ҳисобдан `dayListData()` орқали келади, React `web/src/screens/daylist.tsx` чизади. Ҳисоб битта жойда: `dayG()`. Захира: `?react=0` ёки эски `dayRowsH()`. Синов: `tests/daylist-react.cjs` (React ва эски HTML айнан бир хил, тугмалар). Эга 19:28 «Чиқар».

### 30.12 · v354 · «Автомобиллар» рўйхати React'да (Claude)
8-босқич 10-қадам, эга «Ҳа, бошла» (14:39). Сарлавҳа ва қидириш эски кодда қолди, рўйхат маълумоти эски ҳисобдан `carlistData()` орқали келади, чизиш `web/src/screens/carlist.tsx`. Эски `carlistCard()` захирада (`?react=0`). tests/carlist-react.cjs эски ва янги HTML'ни солиштиради. Пул формуласи, база ва бот ўзгармади.

### 30.12 · сервер · 23 ва 24-иш: бот қарздорлари ва такрор чек (rp-bot v51)

- «Қарздорлар» ва «Бугунги ҳисобот» машиналарни ҳам кўрсатади; такрор чек бутун тарих бўйича текширилади. PR #148.

### 30.12 · сервер · 22-иш: суғурта муддати (rp-hook v53, rp-hook2 v47)

- Бот полисдаги русча ва кирилл ойларни танийди, тугаш санасини файлга ҳам ёзади, тахминий санани сўрайди. PR #145.

### 30.12 · сервер · 21-иш: бот фарқни сўрайди (rp-hook2 v46, rp-hook v52)
Эга 14:40 «Ҳа, ботга қўй», PR #142. Ҳужжатдаги муддат олдинроқ ёки рақам бошқача бўлса, юборган одамдан «Ҳа / Йўқ». Telegram скриншотининг вақти берилган сана деб олинмайди. `tests/docbot.mjs`.
### 30.12 · сервер · 20-иш: гуруҳда 🆕 (rp-group v16)
Эга 13:47 «Ҳа, ботга қўй», PR #139. Янги ҳужжат ёки чек тушган тугма олдида 🆕, ходим очса йўқолади. Уй мавзусида «← Орқага» тузатилди. `tests/group.mjs`.
### 30.12 · v353 · 16–19-иш (Claude)
Эга 30.12 12:07: «Qolgan ishlarni qil… Agar buzilmaydigan bo'lsa, hozir davom ettir»; чиқаришга 13:18 «Davom etaver». PR #136, rp-hook v51.
- 16: «Тўловлар» қатори очилганда тўлов қайси ижара кунларини ёпгани («📅 Ёпган кунлари»), орадаги дам, бонус, тўхтатилган ва таъмир кунлари ҳам айтилади. Фақат кўрсатади (`payCovMap`, `rentDays`). `tests/pay-days.cjs`.
- 17: `rp-hook`: MIB иловасининг русча жарима экрани чек деб кетмайди; қарор рақами иловада бўлса машинасини айтади, бўлмаса PDF сўрайди. Ҳеч нарса ёзмайди. `tests/finephoto.mjs`.
- 18: `legacy.html` ва `legacy/` қайта йиғилди, `paycf.js` ва `paystatus.js` ҳам қўшилди, `Object.hasOwn` тўлдирмаси. Энди ҳар чиқаришда `./build-legacy.sh`.
- 19: `tests/group.mjs` тасодифий ID сабабли тушмайди (PR 55).
### 30.12 · v352 · «📈 Инвестор панели» React'да (Claude)
8-босқич 9-қадам, эга «Ҳа, бошла» (11:35). Инвестор ҳисобининг юқори қисми: фоиз ва суммалар эски ҳисобдан (`carEcon`, `ops`) `investData()` орқали келади, чизиш `web/src/screens/invest.tsx`. Эски `investPage()` захирада (`?react=0`). Пастки «Инвесторга ҳисоб ва пул топшириш» қисми ўзгармади. tests/invest-react.cjs эски ва янги HTML'ни солиштиради. Пул формуласи, база ва бот ўзгармади.
### 30.12 · сервер · архив ва захира ҳимояси (rp-archive v4, rp-bot v50)
Эга 30.12 11:55 да «Ҳа, жонлига қўй» деган. ChatGPT #124 ва #125 бирга, PR #134.
- Архив 1000 тадан ортиқ ёзувни барқарор тартибда ўқийди, база хатосида чала рўйхат билан ишламайди, «юборилди» белгиси ёзилмаса такрор юбормайди.
- 7 кундан эски ҳисобот файли фақат захирадаги нусхаси байтма-байт бир хил бўлса ўчади.
- Илова ва пул формуласи ўзгармади. Базага битта хизмат белгиси (`arch_beat`) қўшилади.

### 30.12 · v351 · 11-иш: аудитда топилган 4 та камчилик
Эга 30.12 09:19 да «Ҳа, тўрттасини тузат», 11:23 да «Ҳа, жонлига чиқар» деган. PR #130, ee7fb4b.
- А: «Бугунги тўловлар»даги «Барча операциялар ›» рўйхатни очади.
- Б: ҳужжатлардаги «📷 Камера» рухсатсиз қолса, сабаби айтилади ва файл танлаш очилади (camera.js).
- В: хизмат ёзуви сақланаётганда интернет узилса, қайта «Сақлаш» хизмат ёзувини тўлдиради, харажат битта қолади. Ҳақиқий такрор аввалгидек тўхтатилади.
- Г: «Қарздорлик» ва машина карточкасидаги исмларнинг босиладиган жойи каттароқ, кўриниши ўзгармаган.
Синов: tests/audit-fixes.cjs (эски кодда тушади), аудит скриптлари tests/aud/. Пул формуласи, база ва бот ўзгармади. Орқага: шу PR'нинг main'даги бирлашмасини revert.

### 30.12 · v350 · 13-иш: «Жами таннарх» доллари харид кунидаги курсда
Эга 30.12 08:35 да «Ҳа, харид кунидаги курсда» деб танлаган (жонлига чиқариш алоҳида сўралади).
- «Жами расмийлаштириш» ва «Жами таннарх» доллари қаторлардаги долларлар йиғиндиси, ҳар бири ўз кунидаги курсда. Бугунги курс ўзгарса, жами доллар ўзгармайди (tests/cost-usd.cjs).
- Сўмдаги суммалар, фойда, қоплаш фоизи, база ва бот ўзгармади.
### 30.12 · v349 · 10-иш: «Яна» саҳифаси тартибли, «Депозит» белгиси
10-ишнинг жойлашувини эга 30.12 02:47 да «Ҳа, шундай қил» деб танлаган (жонлига чиқариш алоҳида сўралади).
- «Яна»: «Ҳар куни», «Календар ва ҳужжат», «Молия» гуруҳлари, кам керак бўладиган 8 та бўлим битта ёпиқ блокда. 25 та бўлимнинг биронтаси ўчмади (tests/more-menu.cjs ҳар бирини босиб очади).
- Машина карточкасидаги «Депозит» суммаси ёй чизиғи устига чиқмайди, «,00» кўрсатилмайди (tests/car-card.cjs, 360 ва 412).
- Пул ҳисоби, база ва бот ўзгармади.
### 30.12 · v348 · «🕓 Ким ўзгартирди» React'да (Claude)
8-босқич 8-қадам, эга «Ҳа, бошла» (01:49). Рўйхат ва саралаш эски коддан (`AUD`, `audLoad`, `audLines`) `auditData()` орқали келади, чизиш `web/src/screens/audit.tsx`. Эски `auditPage()` захирада (`?react=0`). tests/audit-react.cjs эски ва янги HTML'ни ҳар бир фильтрда айнан солиштиради. Пул формуласи, база ва бот ўзгармади.
### 30.12 · v347 · 3 ва 8-иш: равонлик ва содда машина карточкаси
Эга 30.12 02:17 да «Ҳа, иккаласини чиқар» деган.
- 3-иш: саҳифа алмашганда ойна кенгайиб, пастки қатор 0,3 сония экрандан чиқиб кетарди, тузатилди. Иловага қайтилганда айнан ўша маълумот келса, экран қайта чизилмайди (ўзгарса ёки 1 дақиқадан ошса чизилади). Экран алмашгандан кейин 0,4 сония ичида ўша жойга тушган иккинчи босиш бошқа тугмани очмайди (tests/smooth.cjs, tests/perf.js, tests/sync.cjs).
- 8-иш: «Тўловлар», «Пробег», «Залог», «Ёқилғи», «Шартнома санаси» тугмалари олинди, маълумот ва амаллар қолди. «Жорий ижара маълумотлари» очилиб-ёпилади (tests/car-card.cjs, tests/design.js).
Пул формуласи, база ва бот ўзгармади. Ҳақиқий телефонда ҳали синалмаган. Орқага: шу PR'нинг main'даги бирлашмасини revert.

### 30.12 · v346 · 5, 2 ва 7-иш: айланма карусель, орқага қайтиш, машина календари
Эга 30.12 01:33 да «Ҳа, учаласини чиқар» деган.
- 5-иш: машиналар карусели икки томонга узлуксиз айланади, 15 та чегараси йўқ, экран янгиланганда ўша машинада қолади (tests/fleet-swipe.cjs, ҳақиқий бармоқ ҳаракати, 24 машина).
- 2-иш: «Орқага», «Бекор» ва «Сақлаш»дан кейин олдинги экран, рўйхатдаги жой, фильтр, қидирув, сана ва танланган машина қайтади (tests/return-place.cjs).
- 7-иш: «Машина календари» карточканинг энг пастида очиқ туради, ижарасиз машинада ҳам бор, ҳамма ҳайдовчининг тўлов, қарз, дам ва таъмир кунлари, кун босилса тафсилоти (tests/empty-calendar.cjs). Такрорий календар қўшилмади.
Пул формуласи, база ва бот ўзгармади. Ҳақиқий телефонда ҳали синалмаган. Орқага: шу PR'нинг main'даги бирлашмасини revert.

### 30.12 · v345 · «Охирги операциялар» React'да (Claude, синов нусхаси)
8-босқич 7-қадам, эга «Ҳа, бошла» (00:50). Охирги 5 та операция эски ҳисобдан (`homeData`) `opsData()` орқали келади, чизиш `web/src/screens/ops.tsx`. Эски `hsPage('ops')` захирада (`?react=0`). tests/ops-react.cjs эски ва янги HTML'ни айнан солиштиради, «Чек» тугмасини текширади. Пул формуласи, база ва бот ўзгармади.

### 30.12 · v344 · 6-иш: жаримали машина ранги ва сони
Эга 30.12 00:26 да «Ҳа, жонлига чиқар» деган. Тўланмаган жаримаси бор машинанинг катта карточкаси, очиқ карточкаси ва рўйхатдаги қатори кундузи оч қизғиш, тунда тўқ қизил, чегараси қизил. «⚠ 2 та жарима» сони чиқади, каруселда ҳозир тўланадиган сумма ҳам. Жарима тўлангач ўзи йўқолади. Асоси ChatGPT'нинг #108 и. База, жарима ҳисоби ва бот ўзгармади. Орқага: шу версиянинг merge коммитини revert.

### 29.12 · v343 · Квартира тўловлари рўйхатлари React'да (Claude, синов нусхаси)
8-босқич 6-қадам, эга «Ҳа, бошла» (00:03). «⏰ Кечиккан тўловлар» ва «📅 Яқин тўловлар» эски ҳисобдан (`homeData`) `aptData()` орқали келади, чизиш `web/src/screens/aptlist.tsx`. Эски `hsPage('late'/'soon')` захирада (`?react=0`). tests/aptlist.cjs эски ва янги HTML'ни айнан солиштиради. Пул формуласи, база ва бот ўзгармади.

### 29.12 · v342 · 9 ва 15-иш: «Тўлдирилмаган»да ёзилмаган маълумотлар
Эга 29.12 22:20 да «Ҳа, жонлига чиқар» деган. Ҳайдовчида телефон, паспорт рақами, ЖШШИР, гувоҳнома рақами, туғилган сана, манзил; машинада сотиб олинган нарх, кунлик нарх, VIN, расм йўқ бўлса чиқади. ✏️ босилса ўша майдон очилади, сақлангач рўйхатдан тушади. Доллар нархидан сўм харид кунидаги Марказий банк курси билан ҳисобланади (rp-rate). База ва бот ўзгармади. Орқага: шу версиянинг merge коммитини revert.

### 29.12 · v341 · «Залог баланси» React'да (Claude, синов нусхаси)
8-босқич 5-қадам, эга «Ҳа, бошла» (21:49). Суммалар эски ҳисобдан (`homeData`, `depLbl`) `zalogData()` орқали келади, чизиш `web/src/screens/zalog.tsx`. Эски `zalogPage()` захирада (`?react=0`). tests/zalog-react.cjs эски ва янги HTML'ни айнан солиштиради; tests/zalog.js эски кўринишни текширишда давом этади. Пул формуласи, база ва бот ўзгармади.

### 29.12 · v340 · 14-иш: расм ойнаси ёпилганда қотиш
Эга 29.12 21:33 да «Ха» деган. Камера ёки галерея бекор қилинса, тугмалар ва меню 2 дақиқагача қотарди, энди дарров ишлайди. Танланган расм йўқолмайди. Синов: tests/photo-cancel.cjs. Ҳисоб, база, бот ва дизайн ўзгармади. Орқага: шу версиянинг merge коммитини revert.

### 29.12 · v339 · «Қарздорлик» React'да (Claude)
8-босқич 4-қадам, эга «Қарздорлик» (танлов, 20:25), жонлига «Чиқар» 20:59. Қарзлар эски ҳисобдан (`state`, `rdebt`) `debtsData()` орқали келади, чизиш `web/src/screens/debts.tsx`. Эски `debts()` захирада (`?react=0`). tests/debts.cjs эски ва янги HTML'ни айнан солиштиради (қарзли, курссиз, бўш). Пул формуласи, база ва бот ўзгармади. SMS тугмаси аввалгидек фақат телефон дастурини очади.

### 29.12 · v338 · 4-иш: сотиб олинган нарх шакли
Эга 29.12 20:44 да «Ҳа, жонлига чиқар» деган. «Нархни киритиш», «Таҳрирлаш» ва ижара шакллари ёпиқ блок ичида қолмайди (ChatGPT #97), тўғри нарх майдонида очилади. Нархи бор машинада «✏️ Нархни ўзгартириш» тугмаси. Ижарадаги машинанинг «Ҳолати» бўш кўринмайди. Сақлаш синови: tests/vehicle-edit.cjs. Ҳисоб, база ва бот ўзгармади. Орқага: шу версиянинг merge коммитини revert.

### 29.12 · v337 · «Ойлик ҳисобот» React'да (Claude)
8-босқич 3-қадам, эга «Ойлик ҳисобот» (танлов), жонлига «Ха» 29.12 19:50. Рақамлар эски ҳисобдан (`monCalc`, `holdCalc`) `monData()` орқали келади, чизиш `web/src/screens/month.tsx`. Эски `monPage()` захирада (`?react=0`). tests/month.cjs 2 ойда эски ва янги саҳифани солиштиради. Пул формуласи, база ва бот ўзгармади.

### 29.12 · v336 · 1-иш (молия): янги нарх кўриниши
Эга 29.12 19:33 да «Ха» деган. Нарх ўзгарган кундан «Кунига», ҳисоботдаги ўртача нарх, қарзлар рўйхати, календардаги «≈» ва ботнинг чек солиштириши бугунги нархни олади. Қарз, формула, база ва дизайн ўзгармади. Функция: rp-bot (аввалгиси v48, d7aedd5). rp-carremind коди мосланди, серверда **ўчиқ**. Орқага: шу версиянинг merge коммитини revert, rp-bot v48 (d7aedd5).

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

Эганинг 29.12 кўрсатмаси. Нархлар ва ҳисоблар текширилади, қийматлари, формулалари ва ҳисоботлар ўзгармайди. #95 тўхтатилган. Ундан код олманг, қўшманг ва жонлига чиқарманг. rp-carremind ўчиқ қолади.

### 29.12.2026 · ChatGPT · 1-иш · синов тармоғи

PR #95, chatgpt/molia-narx, код 4cecc42877b491f9c88f3681b30b92d33d2fcda1. Асос claude/vazifalar-12 ae48c3c. Карточка, календарь, қарзлар, ҳисобот ва чек учун санага мос нарх. rp-carremind фақат офлайн синовда, серверда ёқилмасин. main 13c1a62 ўзгартирилмади.

### 29.12 · v335 · «⚠️ Тўлдирилмаган» React'да (Claude, синов нусхаси)
8-босқич (React/TypeScript'га ўтиш) 2-қадам, эга «Ҳа, бошла». Биринчи бутун саҳифа: маълумот `gapsData()` (index.html), чизиш `web/src/screens/gaps.tsx`. Эски `gapsPage()` захирада: React юкланмаса ёки ўчирилса (`?react=0`) ўзи чиқади. Кўриниш ва матн бир хил (tests/gaps.cjs солиштиради). Пул, база ва бот ўзгармади.

### 29.12 · v333 · Кунлик нарх рўйхати (Claude, синов нусхаси)
Эга (29.12 13:30): «2-ойдан −50 000» ўзи ёзилмайди, кунлик нархни ходим ўзи «шу кундан шунча» деб киритади. Ижарага `prices: [{from, daily, by, ts}]` рўйхати қўшилди: қарз танланган кундан янги нархда, олдинги кунлар эски нархда. Машина карточкасида «💵 Кунлик нархни ўзгартириш» (рўйхат, ким киритгани, ҳали бошланмаган нархни икки босишда ўчириш, ўтган сана танланса қарз ўзгаришини олдин кўрсатади). Машина бериш ойнасидан «2-ойдан» майдони олиб ташланди. Рўйхат бўлмаса эски daily2 қоидаси ўқилади (эски ёпиқ ижаралар ўзгармайди). Бир хил ҳисоб: index.html, web/src/calc.ts, rp-bot, rp-hook2, rp-mcp, rp-pdfreport, rp-remind/apt.js. Синовлар: Vitest 22, rental-finance 876 сана × 5 ҳисобчи, pdfreport 240 ижара.

### 29.12 · A8.1 · Синов воситаси (Claude)
8-босқич (React/TypeScript'га ўтиш) биринчи қадами: `web/` га Vitest қўшилди, `web/src/calc.test.ts` да пул қоидалари бўйича 12 та синов (кунлик ҳақ ва қарз, кун алмашиши, қайтарилган машина, 30 кунда 2 кун дам, қўлда дам олиш кунлари, танаффус, қисман/ортиқча/бекор/депозит тўловлар). «2-ойдан −50 000» синови олиб ташланди: эга бу қоидани нарх тарихига алмаштиряпти (29.12). GitHub текширувида ҳар ўзгаришда ишлайди. Илова, бот ва база ўзгармади; r/rp-react.js бир хил.

### 29.12 · v332 · Жарима ойнаси, чегирма вақти, таймер (Claude, эга «Ха» 12:31)
Машина карточкасидаги «🚓 Жарима» белгиси босилса кичик ойна: «💳 Муҳаммадали тўлади» / «👤 Ҳайдовчи ўзи тўлади». Чегирма PDF'даги «тизимга келиб тушган вақти» (`sysAt`) + 15 сутка 50%, + 30 сутка 70%; `sysAt` бўлмаса қарор санаси + 15/30 кун (илгари + 14). 3 кун ва ундан кам қолса белгида таймер (50% ва 70%). Бот қарор PDF'идан `sysAt` ўқийди, тўланмаган жариманинг санаси ва вақтини PDF бўйича ўзи тузатади. Илова, calc.ts, rp-hook, rp-bot (A6 билан бирга, 70de700 устида), rp-hook2, rp-remind бир хил ҳисоблайди. Базага тузилма ўзгармайди (ихтиёрий `sysAt` майдони). script ва sw кэши v332. Орқага: шу бирлаштиришни revert (v331 + A6); функцияларни аввалги версияга қайта деплой.

### 29.12 · A6 кичик йўл · Синовда (Claude)
Ҳайдовчи чекини фақат `rp_config.receipt_approvers` даги ходимлар (Муҳаммадали ва Manzul) тасдиқлайди; тугмали чек уларга, эгага тугмасиз нусха. Ким қарор қилгани `rp_receipts.decided_by` да. Калит бўлмаса аввалги тартиб (фақат эга). Ходимларнинг ўз чеклари (харажат, инвестор, жарима, коммунал) ўзгармади. Жонлига: 1) `supabase/sql/2026-12-29-receipt-decided-by.sql`, 2) rp-bot деплой, 3) калитни ёзиш. Қайтариш: калитни ўчириш (дарҳол аввалги тартиб), керак бўлса `...rollback.sql`.

### 29.12 · v331 · Синовда (Claude)
PR 73 (катта байрам) v330 устига. Базага 29.12 11:00 да `rp_fleet_days` жадвали ва `rp_claim_fleet_day` функцияси қўшилди (эга «Тайёрла»), бошқа ёзувлар ўзгармади. script ва sw кэши v331. Орқага: шу бирлаштиришни revert (v330); базани `supabase/sql/2026-12-29-fleet-day.rollback.sql` билан.

### 29.12 · v330 · Синовда (Claude)
PR 74 (харажат хабари) ва PR 75 (чек ҳолатлари) битта нусхада. script ва sw кэши v330. Базага тегилмайди. Орқага қайтиш: шу бирлаштиришни revert қилиш (v329).

### 29.12 · PR #74 · Синовда
Харажат сақланганда сариқ-тўқ сариқ хабарда сумма чиқади. Ҳисоблаш ва базага ёзиш тартиби сақланди.
29.12 · A5 (#75) синовда. Хабарларда қарор вақти, ходим маълум бўлса исми, авто ва қисман тўлов кўринади.

Батафсили `docs/STATUS.md` да. Бу ерда қисқа рўйхат: сана, нима, қаерда, орқага қайтиш.
Янги ёзув энг тепага.

## 29.12.2026 · Синов

- A3 · [PR 73](https://github.com/byd979-web/Rental-pro/pull/73), design-confetti-a3, 6297d0b. Фақат синов. Ҳамма тўлаганда кунлик табрик ва серверда бир марталик белги. Жонли илова v329 (PR 72). Орқага қайтиш: PR ни қўшмаслик. Ҳақиқий маълумотлар ўзгармади.

## 28.12.2026

- **Илова v329** (PR 72): тўланган машинада кун бўйи конфетти ва яшил нур (`paycf.js`, `paystatus.js`). Дизайн ўзгармаган. Орқага: PR 72 merge коммитини revert → v328.
- **Тўлов ҳолати ҳисоби** (PR 71, b81fa6c): `paystatus.js`, экранга тегмайди.
- **Топшириш тизими (Claude, PR кутяпти):** `AGENTS.md`, `docs/HANDOFF.md`, `TASKS.md`, `BUGS.md`, `CHANGELOG.md`, `ARCHITECTURE.md`, `TESTS.md`, `MODERNIZATION.md`, `PROGRESS.md`; `handoff-lock` тармоғи. Фақат ҳужжат, иловага тегилмаган.
- **Илова v328** (PR 68, b90b1c8): тунги GPS одометри пробеги «Ким ўзгартирди»да кўринмайди; «70% га N кун қолди» ранги. rp-bot v45. Орқага: v327, rp-bot v44 (b216da7).

## 27.12.2026

- **Илова v327** (PR 67): «🕓 Ким ўзгартирди» саҳифаси. rp-bot v44, rp-hook2 v42 (b216da7), rp-hook v48, rp-group v13, rp-mcp v10 (4c96363). База: `rp_audit` (SQL `supabase/sql/2026-12-27-audit*.sql`, захира `rp_backup_20261227_audit`).
- **Ишончнома/жавобгарлик 2-босқич** (PR 64, cca721e): rp-hook v47, rp-group v12. Орқага: rp-hook v46 / rp-group v11 (1ac0d40).
- **Ишончнома санаси карточкага** (PR 62, 1ac0d40): rp-hook v46, rp-group v11, rp-hook2 v40.
- **Бот алмаштиришдан олдин сўрайди** (PR 61, 5c57c63): rp-hook v45, rp-hook2 v39.

## 26.12.2026

- **Road24 жарима** (PR 56, f7e8d54): rp-hook v44. Орқага v43 (3fecd60).
- **Ҳайдовчи ҳужжатлари гуруҳда** (PR 52–54): rp-group v8 → v10 (3789927, 097b63c, 75f2334).
- **v326** (PR 51): «⚠️ Тўлдирилмаган» икки бўлим.
- **Ходимлар тугмалари:** rp-bot v42, rp-hook2 v38 (c3304f9).
- **Кунлик Excel = 1-Google жадвал:** rp-report v8 → v10 (653e660, 1542a67).

## 25.12.2026

- v325: катта JPEG сақлашдан олдин кичраяди. rp-archive, rp-sheet, rp-report (архив каналига). Rent_Manzul гуруҳи боти (PR 48–50).

Олдинги версиялар (v147–v324): `CLAUDE.md` даги бўлимлар ва `git log`.
