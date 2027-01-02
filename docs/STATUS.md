# Rental Pro: умумий иш ҳолати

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

### A8 · 2.0.4 (V382) · Жорий ишончнома ва жавобгарлик TypeScript’да · синов

01.01.2027 · Dot. Эга 18:26 давом эттиришни сўради. Жонли 2.0.3 (V381), main 9d9b837: 126/126 main CI ва жонли тўрт файл хэши тасдиқланган.

`web/src/document-permits.ts`: жорий ҳужжатни машина/ҳайдовчи/тур бўйича танлаш, янги ҳужжатнинг устуворлиги, қайтарилган ижара ва тарих саналарини кўриш, сарлаш TypeScript’га кўчди. Асосий муддат қоидалари, маълумотлар ва тарих ўзгармади. Номаълум ёки бир нечта фаол ижарада эски қоида сақланади. Фақат ўқиш, база/бот/архив/реал ҳисобларга тегилмади. Эски JS захира йўли сақланади.

Сунъий синов: 108/108 TypeScript ва эски йўл (320/412/1280, index ва legacy; ҳақиқатан иккала код йўли ишлагани текширилди), 61/61 Vitest, 8 версия синови, гувоҳнома ва ҳужжат слотлари, муддат ранглари, TypeScript/Vite ва legacy build ўтди. Қолган текширувлар ва PR CI ҳолати handoff-lock/LOCK.md да. Янги релиз учун алоҳида тасдиқ керак.


### A8 · 2.0.3 (V381) · Кунлик ижара ва нархлар тарихи TypeScript’да · синов

01.01.2027 · ChatGPT. #205 (1c43b87) давоми. #203 → #204 → #205 → ушбу қоралама. Жонли v377. Эга рухсатисиз чиқарилмайди.

web/src/calc.ts ичидаги кунлик нарх, дам олиш, танаффус ва жами ижара ҳисоблари makeRentalRates орқали уланди. Сана ўзгарганда функциялар янгиланади. Мижоз маълумотлари ёки суммалар кэшланмайди. Нархлар рўйхатида муаллиф, вақт ва иккинчи ой нархи белгиси сақланади. Эски JavaScript захираси бор. Бот, база, реал тўловлар ўзгармади.

Сунъий синовлар: 876 сана ва 7 тўлов ҳолати, 60 ҳайдовчи ҳисоби, 6464 таққослаш (шу жумладан 772 уланган ижара натижаси), машина ижара экрани 152/152, 4 маҳаллий файлда Vitest 37/37, версия текшируви ва TypeScript/Vite ўтди. Охирги CI натижаси GitHub Actions ва handoff-lock/LOCK.md да.


### A8 · 2.0.2 (V380) · Ҳайдовчи баланси, қарз кунлари ва рейтинг · синов

01.01.2027 · ChatGPT. #204 (562dce7) давоми, #203 → #204 → ушбу қоралама. Жонли v377. Алоҳида рухсатсиз чиқарилмайди.

web/src/driver-metrics.ts орқали drvBal, dPrice, dDays ва drvScore ҳисоблари уланди. Мавжуд ижара кунлари, нарх ўзгариши, тўлов, жарима ва депозит қоидалари ҳамда эски захира йўли сақланди. Рейтингда ижара қарзи жаримадан алоҳида. Версия ва тарихда рақам 2.0.2 (V380) кўринишида. База, ҳақиқий тўловлар ва ботга ўзгариш йўқ.

Маҳаллий сунъий синовлар: 60 та ҳайдовчи ҳисоби бир хил ва маълумот ўзгармади. 876 сана, 7 тўлов сценарийси ва 5692 таққослаш ўтди. Профиль 356/356, созламалар 144/144, Vitest 12/12 (учта маҳаллий файл), TypeScript/Vite ва версия текшируви ўтди. GitHub Actions натижалари ва кейинги ҳолат handoff-lock/LOCK.md да.


### A8 · v2.0.1 (build 379) · Машина ва ҳайдовчи фильтрлари TypeScript’да · синов

01.01.2027 · ChatGPT. Эга React ва TypeScript кўчиришни давом эттиришни сўради. Жонли v377 (4e47fc6), Dot #203 (a9f64d7) асосида алоҳида синов. #203 аввал кўриб чиқилади. Жонлига алоҳида рухсат керак.

Машина қидируви ва ҳолат фильтрлари, ҳайдовчи қидируви (иккинчи телефон ҳам), гуруҳлар, сонлар ва саралаш web/src/list-filters.ts га кўчди. Мавжуд ҳисоб ва ҳолат функциялари, рўйхат тартиби, дизайн ва захира йўли сақланди. База ва бот ўзгармади. Ҳар янги версияда тест ичидаги 2.0.1 қийматини алмаштириш зарурати бартараф этилди. build 379 да аввалги тест хатоси такрорланди, янгиланган 8 та версия текшируви ўтди.

Маҳаллий натижа — 308/308 автопарк ва ҳайдовчилар (36 янги фильтр таққослаш), 8/8 қидирув ва фильтр бирлик синови, TypeScript/Vite ва версия текшируви ўтди. Охирги CI ҳолатини LOCK.md ва GitHub Actions дан текширинг.


### 01.01.2027 15:41 Тошкент · Dot · Семантик версия ва янгиланиш тарихи (v378 қоралама)
- Эга тасдиқлади: версия авлоди, янги функциялар ва тузатилган хатолар кўринсин. `v2.0.0 (build 378)` — янги тизимнинг биринчи рақами; v375–377 тарихда асл build рақами билан қолади. `web/release-history.json` ягона манба. Катта ўзгариш MAJOR, янги функция MINOR, фақат тузатиш PATCH; аниқ build доим оширилади. Ҳар чиқаришда янги ёзув ва сана киритиб `node scripts/sync-release-history.cjs`, React build, `bash build-legacy.sh`, preflight ва синовлар бажарилсин. CI эски/етишмаган/нотўғри версия ёзувини рад этади. Саҳифа билан бирга тарих кэшланади, янги рақам эски саҳифага нотўғри қўйилмайди. Созламалар → Захира нусха → Янгиланишлар тарихи. #202 exact 5db742e асосида алоҳида синов; жонли v376 ўзгармаган, #202 merge/deploy учун алоҳида рухсат. Бот, база, ҳисоб ва ҳақиқий маълумотлар ўзгармаган.


### 01.01.2027 · ChatGPT · PR #202 · v377 синов, RPR111

A8. Қидирувда searchData TypeScript орқали ишлайди. Мавжуд list/ops, инвестор ва сумма форматлари ҳамда React ўчирилганда findData захира йўли сақланди. Илова версияси «Яна → Созлама ва кам керак бўладиганлар → Созламалар → Захира нусха» ичида саҳифа сўраган rp-react.js рақамидан олинади. v376 даги доимий 296 ёзуви 16 ҳолатда такрорланди. Синов тармоғида 92/92 созлама ва 148/148 қидирув синови ўтди (320/390/412/1280). npm build, 4 қидирув Vitest, version-preflight ва inventory ўтди. legacy.html қайта йиғилганда аввал етишмаган reportPeriod уланиши ҳам тикланди.

Жонли v376 (a7fae221) ўзгармади. База, бот ва ҳақиқий тўловларга тегилмади. Олдинги dd8a002 натижасини янги кодга қўлламанг. Охирги CI ва checkpoint handoff-lock/LOCK.md да. Алоҳида рухсатсиз merge ёки deploy йўқ.


### 01.01.2027 14:39 Тошкент · ChatGPT · v376 жонли, A8 қидирув синови (#202)
Эга рухсат берди. PR #201 (000fd9ed) main’га қўшилди (a7fae221). GitHub Pages 53120128784 муваффақиятли. Бош саҳифа очилди, кундузги ва тунги режим текширилди. Telegram шахсий кабинетига кирилмади. База, бот, ҳуқуқлар ва реал тўловларга тегилмади.

A8 #202 қораламада web/src/search-data.ts ва search-data.test.ts. 32 сунъий сўров натижаси v376 findData билан бир хил. Жонли қидирув ҳали эски кодда. Кейинги қадам — RPR орқали мавжуд list/ops, pname, opInvL ва пул форматларини сақлаб улаш, эски fallback, қайта йиғиш, tests/find-react.cjs ва тўлиқ CI. Алоҳида рухсатсиз чиқарилмайди.

#201 CI 53116868690 125/125, mobile + backup 53116868684 ўтди. Main 53120133335 ва #202 якуний ҳолатини GitHub Actions ҳамда handoff-lock/LOCK.md дан текширинг.

### 01.01.2027 14:03 Тошкент · ChatGPT · Claude #200 давоми (v376 синов)
- Эга 13:58 Claude лимитидан кейин давом эттиришни ва бот жонли серверига тегмасликни сўради. Алоҳида `chatgpt/v376-fleet-fix` тармоғи #200 `df17aac9f8a0dafc0385b29bf42f9358f0e94e9c` устида, base main v375 `9df2b0b`. Claude #200 ва main ўзгармайди. RPR110, 182 компонент, 46/46 route UI; JS bridge/fallback қолган.
- Exact CI 53110245286 98 босқич ўтган, `tests/fleet-root-react.cjs` 32/232 DOM parity йиқилган. Айнан шу head маҳаллий 232/32 қайта такрорланди. Манбада `<summary data-rpr=carAddSummary>` тўғри native disclosure; тест уни ўринбосар div деб DOM snapshot'дан ўчирган. React ва fallback markup/ҳаракат аслида мос. Фақат тестнинг normalization қисми native summary'ни сақлаб, mounting-only data-rpr/data-k атрибутларини олади; бошқа DOM/FormData текшируви ўзгармаган. 40 қўшимча actual click checks: 320/390/412/1280, иккала режимда ёпиқ/очиқ, inner disclosure, киритиш, ёпиш; `checkVisibility` native details hidden content учун. Қайта чизишда ички fold ҳолати сақланишини ҳисобга олган. Ҳеч қандай submit/save йўқ.
- Маҳаллий 272/272 fleet, 176/176 overview, TypeScript, Vitest 42/42, version preflight ва route inventory ўтди. Илова, бот, база, молия, архив, гуруҳ ва ҳисоб формуласи файлларига тегилмади. CI exact янги head керак; main/жонли v375 ўзгармаган. Эга тасдиғисиз merge/deploy йўқ. Bot server access blocked; жонли ботни тўхтатиш йўқ.

### 01.01.2027 12:55 Тошкент · Claude · 55-иш, «Ҳисобот» давр тугмаси (#188) · v375 (эга 12:48 «Ҳа, саналарни чиқар»)

- v375: босилган давр тугмаси ёнади, суммалар ўзгармаган, GitHub синови 88/88. Орқага: merge'ни revert ва кэш рақамини ошириш. Тафсилоти `docs/PROGRESS.md`.

### 01.01.2027 10:50 Тошкент · Claude · 53-иш, ойлик PDF ҳисобот · rp-pdfreport v12 ЖОНЛИДА

- Эга 01.01 10:12 «Ҳа, тузат», 10:17 «Ҳа, ўрнат» (pdf-lib 1.17.1 ва @pdf-lib/fontkit 1.1.1, фақат Claude'нинг иш компьютерига). Тармоқ `claude/pdf-oylik-cpu`, main `4788647` устида.
- **Сабаб (журнал):** ойлик юбориш биринчи марта 01.01 10:05 да ишлади, 2,8 сония CPU сарфлаб тўхтади (`WORKER_RESOURCE_LIMIT`, чегара 2 сония). 7 кунлик ҳисобот ўша функцияда 1,0 сония сарфлайди. Юбориш фақат файл тўлиқ тайёр бўлгандан кейин бошланади; декабрь ҳисоботи юборилганининг изи йўқ.
- **Тузатиш (фақат `rp-pdfreport/pdfs.ts`):** бир хил матн бир марта терилади (`fontkitOnce`); ишлатилмайдиган ҳарф силжитиш (GPOS) ҳисоби қилинмайди; устунга сиғдириш ярмига бўлиб изланади (`fitText`). Ҳисоб-китоб (`index.ts`) ва чизиш коди ўзгармаган.
- **Ўлчов (ҳақиқий pdf-lib, сунъий маълумот: 13 машина, 2093 операция, декабрда 252 та; 5 тадан ўлчов):** ойлик 2,2–2,4 → 0,65–0,78 сония CPU, 7 кунлик 1,1–1,2 → 0,43–0,50. Маҳаллий 7 кунлик эски вақт серверникига яқин (1,1 ва 1,0). Серверда янги код ҳали ўлчанмаган.
- **Бир хиллик:** эски ва янги PDF байтма-байт бир хил: ойлик ва 7 кунлик, 21 машина билан, ҳамда эмодзи, арабча, ўзбекча апостроф ва бошқа ноёб белгили 3 та тўплам (жами 8 жуфт). Маҳаллий шрифт Noto Sans'нинг 2020 йилги нусхаси, сервердаги нусха янгироқ бўлиши мумкин.
- **Синовлар:** `tests/pdfreport-cpu.mjs` (янги, CI'га қўшилди), pdfreport, formulas, remind, mcp маҳаллий ўтди.
- **CI:** run 53093926755 (бу тармоқ) 25-қадамда тўхтади: `gantt-react.cjs` ойнинг 1-кунида йиқилади (ўтган кун жорий ойда йўқ), PDF'га алоқаси йўқ, #194/#196 да ҳам шундай. Шу синовларнинг #188/#190 даги тузатиши билан бирлаштирилган нусха (`claude/pdf-oylik-tekshiruv`, фақат синов, main'га қўшилмайди): run 53094377507, 87/87 ўтди.
- **ЖОНЛИДА (01.01 10:46 Тошкент, эга 10:45 «Ҳа, PDF'ни чиқар»):** `rp-pdfreport` v12 → `d6d35146470a3d09e907d1a9906200ad70f3d11f` (`claude/pdf-oylik-chiqarish` = жонли `d7aedd5` + фақат `pdfs.ts`; бу тармоқ ўчирилмасин). **Орқага:** боғланишни `d7aedd5297e5ed73401ac1a8cc1d01fa527464bf` га қайтариш. база ва cron ўзгармади.
- **main'га қўшилди (эга 11:06 «Ҳа, main'га қўш», 11:34 «PDF'ни ҳозир қўш»):** 3 та синов январь саналари сабабли йиқилиб турганда, эганинг бир марталик рухсати билан (`docs/BUGS.md`, тузатиши #188). Илова файллари (index.html, legacy.html, sw.js, r/) ўзгармаган. Жонли функция қайта қўйилмади. Келгусида main'дан чиқарилса, янгироқ `_shared/safe.ts` ҳам бирга чиқади.
- **Жонлида текширилди:** 11:01 даги одатий ҳисобот v12 да 200, 3 кишига кетди, 0,50 сония CPU (v11 да 1,0). 11:03 да декабрь ҳисоботи эганинг 10:58 «Ҳа, ҳисоботни юбор»и билан бир марта юборилди: 200, 3 кишига (эга, Manzul, Мухаммадали), 0,63 сония CPU, чегара 2 сония.
- **Ҳисоботга кирмайдиган ёзувлар (эски қоида, ўзгартирилмади):** машинага боғланмаган ёки сотилган машинадаги харажатлар ва квартира тушуми КИРИМ/ЧИҚИМ га қўшилмайди.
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


### A8: бонус кун синови, RPR98 test-only

- RPR97 full CI 53073738537 failed two design assertions (390/1280) because dayPanel now returns typed mount placeholders rather than raw bonus text; its 156/156 synthetic mounted tests passed. Corrected only the design test: assert original raw legacy panel and actual detached mounted typed bonus/normal panels, existing date/status/difference/financial equivalence assertions unchanged. 390 local design bonus check green; complete two-width design running. RPR98 app code unchanged; no production or real data changes.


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


### 31.12.2026 17:51 Тошкент · ChatGPT · v374 ЖОНЛИДА, 42-иш якунланди

- Эга 17:25:49 «Ха чикар» деб тасдиқлади. #176 exact head `d0cd673c49ec6d578c25bfad663bd842af795b6f`, full CI 52961186860 87/87 ва mobile 52961186882 икки job success. Main merge `0e71a3c5b7e644c4d106e94da57207538cd1b0da` candidate билан файллар бир хил. Pages 52964356712 success; жонли index/legacy/React/sw HTTP 200 ва хэшлар мос: a7be82941ed5a526feb15db9c2ab4551166719d9 / 1c2086ad87ffdc2516e62f1728c95d1a2e47cb5e / a4a19965d94004584f7a34f37c0e755cfbd20178 / 971f2ac62a1f1f84a650bb376373faa84f050e33. Якуний main CI 52964358122 87/87 success.
- RPR70, 64 компонент: React+TypeScript тўлов санаси ва сумма дарров кўринади, тақвим/қўлда сана, қоидабузарлик куни алоҳида тарихли owner-only таҳрир. fineNow/fineWrite/finePaySave ўзгармаган; бот/база/реал молия маълумотлари ўзгармаган. Реал телефон сессияси синалмаган. Орқага: #176 merge revert ва кэш янгилаш.
- Claude #172 тўхтатилган, эски v373 рақами; кейинги ишда main v374 билан солиштириб, янги v375 ёки ўша пайтдаги бўш рақамни танлаш керак. Эга чек OCR/тезлик/инвестор чиқими учун Claude'га алоҳида топшириқ олди; бот, база, молия ва жонлига алоҳида рухсат. Параллел таҳрир қилмаслик.

### 31.12.2026 16:48 Тошкент · ChatGPT · v373 ЖОНЛИДА, 41-иш якунланди

- Эга 16:08 «Ха чикар» деб тасдиқлади. #175 exact head `34d1bc8931b4906b674f3126d8900d3b9cc30ba2`, full 86/86 ва mobile success. Main merge `128bca02bcadea0fc37ef17148ecfd5e4be8738f` candidate билан бир хил. Pages 52956260493 success, index/legacy/React/sw 4 HTTP 200 ва аниқ хэшлар мос. Якуний main CI 52956261807 86/86 success.
- Сана ва сумма қораламаси redraw пайтида сақланади. Бот, база, ҳисоб формулалари ва ҳақиқий жарима ёзувлари ўзгармаган. Эга 16:32–16:33 янги кўринадиган форма ва алоҳида қоидабузарлик санасини таҳрирлашни сўради; бу 42-иш, v374 алоҳида синов нусхаси. #172 Claude тўхтатилган, 16:31 эга навбатни ChatGPT’га берди. Жонли v374 тасдиғи йўқ.

### 31.12.2026 16:05 Тошкент · ChatGPT · v373 41-иш (синов нусхаси)

- Эга 15:58 жарималар бўлимида «Бошқа сумма ёки сана» ишламайди деди. Сунъий 320px синовда сана 27.12 танлангандан кейин render() бугунги 31.12 санага қайтариши аниқланди. Форма қораламаси (сана, қўлдаги сумма, усул ва харажат белгиси) фақат жорий жарима/амалга сақланади; realtime redraw фокусни бўлмайди, бекор қилинса бошқа жаримага ўтмайди. TypeScript draft helper, мавжуд эски fallback/ҳисоб йўли.
- fineNow, fineWrite, finePaySave молиявий алгоритмлари байтгача ўзгармаган. Санага мос чегирма, эга чиқими бир марта, ҳайдовчи ўзи тўлади, бекор, алоқа узилиши ва такрор тестлари. Реал ёзувлар ўзгармаган.
- CI тезлиги: source/bundle/cache version preflight браузер ўрнатилишидан олдин, барча тўлиқ тестлар сақланган. Fine-calc эски тестдаги ҳақиқий вақтга боғлиқлик synthetic clock билан ажратилди, deadline олдин/айнан вақт тестлари қўшилди.
- Жонли v372; v373 RPR69 алоҳида PR/CI, жонлига тасдиқ алоҳида. Бот OCR Claude вазифаси, база ва молия ўзгармаган.

### 31.12.2026 16:02 Тошкент · ChatGPT · v372 ЖОНЛИДА, 39–40-иш якунланди

- Эга 15:21 жонлига чиқаришни тасдиқлади. #174 exact head `639e71eafdedc66714b06bb69f69e66ab8439e03`, PR full 83/83 ва mobile success. Main merge `ec18e5bda7aa7e5180346a55a9d8a2ee52aeea4f` (candidate билан файлар бир хил). Pages 52950010238 success, 4 жонли файл HTTP 200 ва хэшлар мос; main CI 52950011360 83/83 success.
- RPR68. Ихчам машина карточкаси, жарима юқорида, ярим ойлар контрасти; LexUZ модда ва текширилган қисмлар бўйича жарима тури. Тарихий барча қисмлар, реал телефон сессия ва бот OCR текширилмаган; бот/база/молия ўзгармаган. Орқага: #174 merge revert ва кэш янгилаш.
- Кейинги 41-иш: эга 15:58 жарималарда «Бошқа сумма ёки сана» тугмаси/сана танлашни тузатишни сўради. Сунъий синов ва янги UI релизи алоҳида. Claude'га бот OCR навбати вазифасини эга ўзи юборади; параллел файл таҳрири йўқ.

### 31.12.2026 14:58 Тошкент · ChatGPT · v372 синов нусхаси (39–40)

- Эга 14:39 да карточкани ихчамлаштириш, ярим ойлар сиғиши ва жарима қизил фонда оқ рақамларни тўқ қилишни сўради; 14:45 да 360px макетни маъқуллади. React CarTop/CSS, мобил баландлик -22%, жарима юқорида, GPS/календарь тугмалари кўринади. 320–430 ва desktop, light/dark, жаримали/жаримасиз синтетик синов.
- МЖтК LexUZ (https://lex.uz/docs/-97664) йўл ҳаракати моддалар луғати, аниқ текширилган қисмлар; 128⁴ 1-қисм тўхташ чизиғи, 2-қисм тақиқловчи сигнал. 15/15 unit, TS build, car-card, layout, cardbar, empty-calendar маҳаллий ўтди. Асл жарима, тўлов/сумма/ҳайдовчи ўзгармайди. Тарихий қисмлар ва бот OCR алоҳида.
- Жонли v371; v372 алоҳида PR/CI, main тасдиғи йўқ. React RPR68, 62 компонент. Қайтиш: ?react=0 / ?carcard=0, ёки келажакда merge revert. Реал Telegram сессияси ҳали синалмаган.

### 31.12.2026 14:56 Тошкент · ChatGPT · v371 ЖОНЛИДА, 36–38-иш якунланди

- Эга 14:33 тасдиқлади; PR #173 head `b6223f78e24849093e39f1c4da290d708ddfd685`, main merge `32b946c68c57c03fe9449f4a24fcc66d60cc90f1`. PR full 82/82 ва mobile success; Pages 52940459089 success, 6 жонли файл (index, legacy, React, SW, cardbar, legacy/cardbar) HTTP 200 ва хэшлари мос. Main CI 52940460373 82/82 success.
- RPR67. Харажат қатори йирик, ягона юқори календарь тугмаси, GPS ойнаси ва аниқ манзил, мой ярим ойи; жорий машина/ҳайдовчи ишончномасини ўқиш, кун/тун контрасти. Реал 260 санаси ва реал Yandex геокодер синалмаган, бот, база, молиявий формулалар ўзгармаган. Орқага: #173 merge revert ва кэш янгилаш.
- 39–40: эга 14:39–14:48 ихчам карточка макетини маъқуллади ва МЖтК модда/қисмдан турини чиқариш, React + TypeScript сўради. Янги жонли тасдиқ йўқ; синов нусхаси алоҳида.

### 31.12.2026 13:05 Тошкент · ChatGPT · v370 ЖОНЛИДА, 35-иш якунланди

- Эга 12:18 тасдиқлади; PR #171 head `37dfb4b9069c32004851acbfacf06d3582ab8853`, main merge `0838767ce16fdf712991bae805480caa21f064af`. PR 82/82 ва mobile success; Pages 52922488256 success, 12:21 да жонли 4 файл HTTP 200 ва Git хэшлари мос. Main CI 52922490436 биринчи уриниш 20 дақиқа лимити, иккинчи уриниш 82/82 success.
- React RPR66, 62 компонент. Ҳайдовчи «Тўлиқ маълумот» ичида минган давридаги харажатлар сони, жами ва тафсилотлари. Иконкалар, ҳақиқий маълумотлар, бот, база ёки молиявий формулалар ўзгармаган. Ҳақиқий Telegram телефон сессияси эга синовида. Орқага: #171 merge revert ва кэш янгилаш.
- 36-иш: эга 13:00–13:01 да харажат қатори шрифти ва босиш белгисини каттароқ, машина календарини GPS билан юқори қаторда битта тугма қилиб, пастдаги эски тугмани олиб ташлаш ва карта ҳаволаси очилганда GPS ойнаси ёпилишини сўради. Синов нусхаси, жонли тасдиғи алоҳида. Манзил фақат ишончли GPS нуқтасидан; топилмаса тахмин йўқ.

### 31.12.2026 10:34 Тошкент · ChatGPT · v368 ЖОНЛИ, 34-иш якунланди

- Эга 09:36 тасдиқлаган #170, head d724a59cb19255a81162eb9664ed0430b259d8fd, main merge cffb0f7da311704f11a5819cd66d1ae19c6caa87. PR 80/80 ва mobile CI success; Pages 52906797720 success, 10:13 жонли index.html, sw.js, r/rp-react.js, legacy.html HTTP 200 ва Git хэшлари мос. Main CI 52906799249 success.
- 3 ярим ой, фото, фара, дастлабки навигация, GPS, харажат/молия, жарима тури ва календар кун ойналари. Бот, база, ҳақиқий маълумотлар ва молиявий формулалар ўзгармаган. Эгага 10:13 хабар берилган; ҳақиқий телефон сессияси эга синовида.
- Орқага: ?carcard=0; PR #170 merge revert ва SW кэшни янгилаш.
- 35-иш: эга 10:21 тасдиқлаган ҳайдовчи «Тўлиқ маълумот» харажатлар accordion, фақат эски ℹ️ белгиси. Алоҳида #171 draft c883119, 5 маҳаллий синов ўтди; full CI эски тестда сарлавҳа регрессияси сабаб қайта синов талаб қилади, mobile success. Жонли тасдиқ йўқ. Эга 10:33 ботда PDF автоматик боғлашни Claude'га беряпти; #169 тестлари success, бот деплойнга ChatGPT тегмайди.


### 31.12.2026 09:54 Тошкент · ChatGPT · v368 ҳақиқий touch регрессияси

- 360 px мобил CDP синовида календар ойи сурилганда машина ҳам алмашиши аниқланди. Календар ҳаракати машина суришидан ажратилди; қўшни машина React юқори қисми 3 ярим ой билан бир хил чизилади. Мобил синови икки йўналиш, машина ID ва preview баландлиги мослигини тасдиқлади.
- Фара бир марта милтиллаши аввалги cardbar синовида сақланган (эга 09:50 махсус таъкидлади). Параллел тез суриш текшируви мустақил қайта синовда ўтди. Якуний янги head CI кутилмоқда; main/жонли ҳали v367.

### 31.12.2026 · ChatGPT · 34-иш, v368 релиз синови

- Эга 09:36 машина карточкасини React + TypeScript'да, мавжуд фото, ҳайдовчи, меню ва ҳисобларни сақлаб жонлига чиқаришни тасдиқлади. Main v367 2b59e27 ҳозирча ўзгармайди.
- Олти бўлим, 3 та ярим ой муддати, GPS ва Yandex, харажатлар, молия ва харид деталлари, жарима тури, мавжуд календар кун деталлари пастдан очилади; ой горизонтал сурилади. Ҳақиқий маълумот ва формулалар ўзгармайди.
- Маҳаллий 320/360/412/1280, purchase, cost-usd, empty-calendar, vehicle-edit, cardbar ва mobile синовлари ўтди. Якуний GitHub CI ва Pages тасдиғи кутилмоқда. #155/#165/#168/#169 алоҳида сақланади.
- Орқага: ?carcard=0 аввалги машина кўриниши; ?react=0 legacy; релиз merge revert ва кэш янгилаш. Бот ва база ўзгармайди.


### 31.12.2026 04:57 Тошкент · ChatGPT · 30-иш илова қисми, v367 ЖОНЛИДА

- **v367 ЖОНЛИДА:** эга 31.12 03:53 «Ха»; PR #167, main `3828f11c17a444297f19349ac54b48f80f1a5215` (04:34). React RPR v63, 60 компонент, legacy ва SW v367. Ҳайдовчи карточкаси: ҳужжатлар алоҳида тури билан пастдан очилади, қўлда PDF/манзил юклаш, 3D SVG. 31-иш бекор, архивдан PDF кўчирилмади.
- **Синов ва жонли:** PR `8872490` — 52860070981 79/79 ва 52860070920 mobile success; Pages 52863001258 success, 04:35 public index/sw/react/legacy HTTP 200 ва 4 та файл хэшлари аниқ релиз билан тенг. Main CI 52863003044 79/79 success (04:57 текширилди).
- **Чегара:** ҳақиқий телефонда Telegram ва ходим аккаунтлари алоҳида синалмади. Ботга `permit.js` манба тузатиши серверга чиқарилмаган, автоматик бот PDF йўналтириши қолган; база, тўловлар, ҳақиқий ҳужжатлар ўзгармади. #165 Claude ва #155 Dot алоҳида сақланди.
- **Орқага:** `3828f11c17a444297f19349ac54b48f80f1a5215` merge ни revert, кейин кэш версиясини янгилаш.

### 31.12.2026 03:54 Тошкент · ChatGPT · 30-иш, v367 РЕЛИЗГА ТАЙЁРЛАНМОҚДА

- Эга 03:53 «Ха» деб #167 иловани жонлига чиқаришни тасдиқлади. Жорий main v366 `3a83388` сақланади, янги релиз ҳали жонлида эмас.
- Ҳайдовчи карточкасида алоҳида ҳужжат ойналари, қўлда PDF/манзил юклаш, аниқ ҳужжат ID ва янги 3D SVG белгилар. Архивдан PDF олинмайди (31-иш бекор).
- #167 `62e8784` CI 52851341689 (79/79) ва 52851341730 success. v367 учун script ва SW кэш версияси янгиланди, RPR v63, legacy қайта ясалди. Якуний релиз CI текширилади.
- База, ҳақиқий ҳужжат, тўлов ва бот серверига тегилмайди. `permit.js` манба синови серверга чиқарилмаган. Орқага: v367 merge ни revert, кэш версиясини янгилаш.

### 31.12.2026 01:25 Тошкент · Claude · 29-иш, v365 ЖОНЛИДА

- **Ҳайдовчи карточкаси** (эга 01:05 «Ҳа, чиқар»), PR #164, fa923bb: «Тўлиқ маълумот» расм ёнидаги «i» белгисида; Тўловлар, Ҳужжатлар, Машиналари, Изоҳлар, Қора рўйхат, Пул олиш ва таҳрирлаш пастдан чиқади; «Жарима қарзи» амаллари жарималар ойнасида; белгилар 3D (Fluent Emoji, MIT). RPR v61, 59 бўлак.
- **Синов:** `tests/drvside-react.cjs`, `tests/fine-payer.cjs`, `tests/drvswipe.cjs`, `tests/design.js`, тўлиқ CI ўтди. Ҳақиқий телефонда ҳали кўрилмади. База, бот ва пул ҳисоби ўзгармади.
- **v364** (эга 30.12 23:54 «Чиқар»), PR #159, 4ea1622: «Тафсилотлар» рўйхатлари React'да (Master update).
- **Орқага:** fa923bb ни revert ёки `?react=0`.

### 31.12.2026 00:06 Тошкент · Claude · 28-иш, v363 ЖОНЛИДА

- **Ҳайдовчи карточкаси** (эга 30.12 23:47 «Ҳа, карточкани чиқар»), PR #161, 66cdc29: қарз суммаси ва неча кунлиги расм ёнида; қарз, рейтинг ва ишончнома босилса батафсили пастдан чиқади; тепага кўчган эски блоклар олинди; қўшимча телефон (`phone2`) киритилади.
- **Синов:** `tests/drvside-react.cjs`, `tests/design.js`, тўлиқ CI ўтди. Ҳақиқий телефонда ҳали кўрилмади. База структураси, бот ва пул ҳисоби ўзгармади.
- **Орқага:** 66cdc29 ни revert ёки `?react=0`.

### 30.12.2026 23:37 Тошкент · Claude · 27-иш, v362 ва хато журнали ЖОНЛИДА

- **Хато журнали кучайтирилди** (эга 23:06 ва 23:23 «Ха»), PR #160, 98c0ad9: илова ва ботда ушланган хатолар ҳам `errlog` га тушади; исм, телефон, паспорт, рақам ва сумма матндан олиб ташланади. Янги хато Telegram'да 10 дақиқа ичида келади, бир хили кунига бир марта, 22:00–08:00 жим. Ташқи хизмат (Sentry) уланмади.
- **Сервер:** rp-errdigest v3, rp-hook v54, rp-hook2 v48, rp-bot v52, rp-group v17 (ҳаммаси 98c0ad9). Cron `rp-errdigest` ҳар 10 дақиқада (`supabase/sql/2026-12-30-errdigest-cron.sql`).
- **Синов:** `tests/errlog.mjs`, `tests/errlog-ui.cjs`, `tests/safe.mjs`, тўлиқ CI ўтди. Ҳақиқий хато билан ҳали кўрилмади.
- **v361** (эга 22:53 «Xarajatlarni chiqar»), PR #156, 8bf4241: «Харажатлар ва графиклар» React'да.
- **Орқага (27-иш):** 98c0ad9 ни revert; rp-errdigest f2ac4ab, rp-hook ва rp-hook2 d2abeb2, rp-bot 25b635f, rp-group cd27789; cron `6 4 * * *`.

### 30.12.2026 22:47 Тошкент · Claude · 26-иш, v360 ЖОНЛИДА

- **Жарималар ойнаси** (эга 22:24 «Ҳа, чиқар»), PR #157, e6673c4: машина карточкасида жарималар битта ихчам қаторда (сони ва энг яқин муддати), босилса рўйхат пастдан чиқади, биттаси босилса «Ким тўлади?» (мавжуд `fineOne()`). Ҳайдовчи карточкасидаги баннер ўрнига ҳам шу ойна. React `finesheet.tsx`, ҳисоб `fsList()` / `fsData()`.
- **Синов:** `tests/drvside-react.cjs` (машина карточкаси ҳам), `tests/fleet-fines.cjs`, тўлиқ CI ўтди. Ҳақиқий телефонда ҳали кўрилмади. База, бот ва пул ҳисоби ўзгармади.
- **v359** (эга 21:43 «Ha, chiqar»), PR #154, 4a373d0: «Квартиралар» плиткалари React'да. **v358** (эга 19:28 «Чиқар»), PR #151, 635fe6f: «Тушум» рўйхати React'да.
- **Орқага:** e6673c4 ни revert ёки `?react=0` (эски чизилиш).

### 30.12.2026 19:35 Тошкент · Claude · 25-иш, v357 ЖОНЛИДА

- **Ҳайдовчи карточкаси** (эга 19:05 «Ҳа, чиқар»), PR #152, eb90ba7: расм чапда, ёнида рейтинг, ишончнома ва жавобгарликнинг ойсимон муддати, жарималар сони ва энг яқин муддати. Жарима босилса баннер, ичида «Ким тўлади?» (мавжуд `fineOne()`). React `drvside.tsx`, RPR v54, 53 қисм; legacy.html қайта ясалди.
- **Рейтинг:** қарз куни бугунги кунлик нархда саналади (аввал ижара бошидаги нарх эди), карточкадаги кун билан бир хил. Пул ҳисоби ўзгармади.
- **Синов:** `tests/drvside-react.cjs` (янги), тўлиқ CI ўтди. Ҳақиқий телефонда ҳали кўрилмади. База ва бот ўзгармади.
- **v356** (эга 18:06 «Чиқар»), PR #149, 565c6f8: «Машиналар календари» React'да.
- **Янги доимий қоида** (эга 18:48): ҳар бир янги ўзгариш дарров React ва TypeScript'да ёзилади (эски кодда фақат маълумот тайёрлаш ва захира қолади).
- **Орқага:** eb90ba7 ни revert ёки `?react=0` (эски чизилиш).

### 30.12.2026 17:25 Тошкент · Claude · 23 ва 24-иш, rp-bot v51 ЖОНЛИДА

- **24-иш** (эга 17:09 «Ҳа, ботга қўй»), PR #148, 25b635f: ботдаги «Қарздорлар» ва «Бугунги ҳисобот» машина ижарасини ҳам кўрсатади (олдин фақат квартиралар). Ҳисоб иловадаги «Қарздорлик» билан бир хил: rtotal − тўловлар, тугаган ижара қарзи ҳам. Узун рўйхат қатор чегарасида кесилади.
- **23-иш** (ChatGPT #138 асосида): такрор чек бутун тарих бўйича текширилади (олдин 1000 тагача). Тарих ўқилмаса тўлов ёзилмайди, қайта юбориш сўралади.
- **Синов:** `tests/botreport.mjs`, `tests/receipt.mjs`, тўлиқ CI ўтди. Маълумот ўзгармади.
- **v355** (эга 16:33 «Чиқар»), PR #146, 6662d43: «Кунлик рўйхат» React'да, legacy.html қайта ясалди. Орқага: 6662d43 ни revert ёки ?react=0.
- **Орқага (23, 24):** rp-bot ни b6b4a50 билан қайта қўйиш, 25b635f ни revert. Илова v355 ўзгармади.

### 30.12.2026 16:08 Тошкент · Claude · 22-иш, rp-hook v53 ва rp-hook2 v47 ЖОНЛИДА

- **Суғурта муддати** (эга 15:00 «Ҳа, қил», 15:56 «Ҳа, ботга қўй»), PR #145, d2abeb2: бот полисдаги русча ва кирилл ойларни ҳам танийди; тугаш санаси машинадан ташқари файлнинг ўзига ҳам ёзилади; тугаш санаси ўқилмаса, «бошланиш + 12 ой» тахмини ўзи ёзилмайди, юборган одамдан сўралади; муддати ўтган полис янги санани алмаштиришга таклиф қилинмайди.
- **Синов:** `tests/policy.mjs` (сунъий полислар), ҳамма бот синовлари ва тўлиқ CI ўтди. Ҳақиқий янги полис билан ҳали кўрилмади.
- **v354** (эга 15:00 «Чиқар»), PR #143, cb7c2ba: «Автомобиллар» рўйхати React'да, legacy.html қайта ясалди. Орқага: cb7c2ba ни revert ёки ?react=0.
- **Орқага (22-иш):** rp-hook ва rp-hook2 ни 9034e93 билан қайта қўйиш, d2abeb2 ни revert. Илова v354 ўзгармади.

### 30.12.2026 14:55 Тошкент · Claude · 21-иш, rp-hook2 v46 ва rp-hook v52 ЖОНЛИДА

- **Қоида** (эга 14:40 «Ҳа, ботга қўй»), PR #142, 9034e93: ҳужжатдаги муддат иловадагидан олдинроқ ёки паспорт/гувоҳнома рақами бошқача бўлса, бот юборган одамдан шахсий чатда «Ҳа / Йўқ» сўрайди (рақамнинг охирги 3 таси кўринади). Туғилган санаси ёки ЖШШИРи бошқа ва муддати ўтган ҳужжат таклиф қилинмайди, огоҳлантирилади. Жарима санаси сўралмайди, гуруҳда жим.
- **Маълумот** (эга 14:34 «Ҳа, тузат»): 332 ҳайдовчисининг паспорти 12.05.2025 – 11.05.2035 (эски 12.06.2025 – 11.06.2035). Захира: `rp_backup_20261230_pass332` (RLS ёқилган).
- **Аниқлик текшируви** (эга 14:10 «Ҳа, текшир», фақат ўқиш): паспорт, ЖШШИР, VIN ва PDF жарима санаси/суммаси тўғри ўқилган. Қўлда: 889 ҳайдовчисининг ЖШШИРи, 808 ҳайдовчисининг гувоҳнома рақами, 509 рақами («SD» ёки «GD»). Суғурта саналарини текшириб бўлмади.
- **Орқага:** rp-hook2 ни 2711eed, rp-hook ни dada06e билан қайта қўйиш, 9034e93 ни revert. Илова v353 ўзгармади.

### 30.12.2026 13:58 Тошкент · Claude · лицензия саналари тўғриланди (маълумот)

- **Эга 13:55 «Ҳа, тўғрила»:** иловадаги лицензия санаси ҳужжатдагига тенглаштирилди: 358 → 12.08.2027 (эски 12.12.2027), 738 → 08.11.2027 (эски 07.11.2027), 889 → 28.10.2027 (бўш эди).
- **Захира:** `rp_backup_20261230_licdates` (3 та ёзув, RLS ёқилган). Бошқа майдонлар ўзгармади, тарихда «Claude» деб турибди.
- **Орқага:** шу жадвалдан licenseUntil ни қайтариш. Код ва версия ўзгармади (v353).

### 30.12.2026 13:50 Тошкент · Claude · 20-иш, rp-group v16 ЖОНЛИДА

- **rp-group v16** = cd27789, PR #139, эга 13:47 «Ҳа, ботга қўй». Гуруҳ карточкасида янги ҳужжат ёки чек тушган тугма олдида 🆕, ходим очса йўқолади (ҳаммага битта). `rp_config`: `gns0` (белги бошланган вақт), `gns:<мавзу>` (кўрилгани).
- **Тузатилди:** уй мавзусида ҳужжатлар тагидаги «← Орқага» «Эскирган тугма» дерди.
- **Орқага:** rp-group ни 2711eed билан қайта қўйиш, cd27789 ни revert. Илова v353 ўзгармади.

### 30.12.2026 13:25 Тошкент · Claude · v353 ЖОНЛИДА

- **v353:** 16–19-иш, PR #136, dada06e, эга 13:18 «Davom etaver» («16, 17 ва 18-ишни жонлига чиқарайми?» саволига). Орқага: dada06e ни revert.
- **rp-hook v51** = dada06e. Орқага: аввалги коммит 3d92ef8 билан қайта қўйиш. Бошқа функциялар ўзгармади.
- **v352:** «Инвестор панели» React, PR #133, 1eaa58a (Master update). Орқага: 1eaa58a ни revert ёки ?react=0.
- **Ҳар чиқаришда:** версия оширилгандан кейин `./build-legacy.sh` ишлатилсин (эски браузерлар саҳифаси).
- **Ҳақиқий телефонда синалмаган:** v338–v353.

### 30.12.2026 12:02 Тошкент · Claude · архив ва захира ҳимояси СЕРВЕРДА

- **rp-archive v4, rp-bot v50:** PR #134, b6b4a50 (ChatGPT #124 + #125 ва иккита тузатиш), эга 11:55 «Ҳа, жонлига қўй». Илова v351 ўзгармади.
- **Текширилди:** архив 12:00 даги чақирувда хатосиз жавоб берди, бот ишга тушди ва бегона сўровни рад этди. **Кутиляпти:** янги код билан биринчи тунги захира 31.12 02:30 да.
- **Орқага:** rp-archive ни 2711eed, rp-bot ни de0db6b коммитига қайта қўйиш (verify_jwt=false).
- **#124 ва #125** шу PR ичида, алоҳида чиқарилмасин.
- **Ҳақиқий телефонда синалмаган:** v338–v351.

### 30.12.2026 11:28 Тошкент · Claude · v351 ЖОНЛИДА

- **v351:** аудитда топилган А–Г тузатишлари, PR #130, ee7fb4b, эга 11:23 «Ҳа, жонлига чиқар». Орқага: ee7fb4b ни revert. Пул формуласи, база ва бот ўзгармади.
- **12 та ишлик рўйхат:** 1–11 ва 13–15 жонлида, 12 (ҳамкорлик) доимий.
- **Ҳақиқий телефонда синалмаган:** v338–v351.

### 30.12.2026 09:15 Тошкент · Claude · 11-иш: аудит тугади, жонли v350 ўзгармади

- **Натижа:** пул ҳисобида фарқ 0, захира тикланади, ҳуқуқлар жойида. Тўртта камчилик: docs/BUGS.md А–Г. Эга 09:19 «Ҳа, тўрттасини тузат»: `claude/v351` да тузатилди, жонлига алоҳида «ҳа» керак.
- **Тармоқ:** `claude/v351` (тузатишлар, ҳужжат ва `tests/aud/`), main'га қўшилмаган.
- **Қоралама, жонлида эмас:** #124, #125 (ChatGPT). **Ҳақиқий телефонда синалмаган:** v338–v350.

### 30.12.2026 09:02 Тошкент · Claude · v350 ЖОНЛИДА

- **v350:** 13-иш («Жами таннарх» доллари ҳар қаторнинг ўз кунидаги курсида), PR #128, 46c4fde, эга 08:57 «Ҳа, жонлига чиқар». Орқага: 46c4fde ни revert. Сўмдаги суммалар, фойда, база ва бот ўзгармади.
- **Маълумотда етишмайди:** 509, 808 ва 358 да нарх фақат $ да, сўми бўш; 808 да харид санаси ҳам йўқ. Эгага айтилди, Claude ўзгартирмади.
- **Қоралама, жонлида эмас:** #124 (архив) ва #125 (захира текшируви), ChatGPT. Ҳар бирига эганинг алоҳида «ҳа»си.
- **Ҳақиқий телефонда синалмаган:** v338–v350.
- **Кейинги:** 11 (тўлиқ аудит).

### 30.12.2026 08:35 Тошкент · Claude · v349 ЖОНЛИДА

- **v349:** 10-иш («Яна» саҳифаси гуруҳларга бўлинди, 25 та бўлимнинг биронтаси ўчмади) ва «Депозит» белгисидаги сумма, PR #126, 8227f04, эга 08:25 «Ҳа, иккаласини чиқар». Орқага: 8227f04 ни revert. Пул формуласи, база ва бот ўзгармади.
- **v348:** «Ким ўзгартирди» React, PR #120, e18deb1, эга 02:31 «Чиқар». Орқага: e18deb1 ни revert ёки ?react=0.
- **Қоралама, жонлида эмас:** #124 (архив) ва #125 (захира текшируви), ChatGPT. Ҳар бирига эганинг алоҳида «ҳа»си.
- **Ҳақиқий телефонда синалмаган:** v338–v349.
- **Кейинги:** 13 (эганинг қарори), 11 (тўлиқ аудит).

### 30.12.2026 02:37 Тошкент · Claude · v347 ЖОНЛИДА

- **v347:** 3-иш (равонлик) ва 8-иш (содда машина карточкаси), PR #122, 28e0b2c, эга 02:17 «Ҳа, иккаласини чиқар». Орқага: 28e0b2c ни revert. Пул формуласи, база ва бот ўзгармади. #112 нинг ўрнига шу иш чиқди, алоҳида чиқарилмасин.
- **Кейинги версия v348:** «Ким ўзгартирди» React, PR #120, эга 02:31 «Чиқар» (Master update).
- **Синов тармоғида:** `claude/8-ish-kartochka`: «Депозит» белгисидаги сумма ёй устига чиқмайди. 10-иш: «Яна» жойлашуви расми тайёр. Ҳар бирига алоҳида «ҳа».
- **Ҳақиқий телефонда синалмаган:** v338–v347.
- **Кейинги:** 10, 13 (эганинг қарори), 11 (тўлиқ аудит).

### 30.12.2026 01:52 Тошкент · Claude · v345 ва v346 ЖОНЛИДА

- **v345:** «Охирги операциялар» React'да, PR #118, 28abacf, эга 01:29 «Чиқар». Орқага: 28abacf ни revert ёки ?react=0.
- **v346:** 5-иш (айланма карусель), 2-иш (орқага қайтиш), 7-иш (машина календари), PR #119, 4779c61, эга 01:33 «Ҳа, учаласини чиқар». Орқага: 4779c61 ни revert. Пул формуласи, база ва бот ўзгармади. #109, #110, #111 шу версия ичида, алоҳида чиқарилмасин.
- **База (30.12 01:43, эга «Ҳимояни ёқ»):** `rp_backup_20261229_docnames` захира жадвалида қаторлар ҳимояси (RLS) ёқилди, сиёсат қўшилмади, ёзув ўчирилмади. Орқага: шу ҳимояни ўчириш.
- **Синов тармоғида:** 3-иш `claude/3-ish-ravonlik`, 8-иш `claude/8-ish-kartochka` (3-иш устида). Ҳар бирига эганинг алоҳида «ҳа»си керак.
- **Ҳақиқий телефонда синалмаган:** v338–v346.
- **Кейинги:** 10, 13 (эганинг қарори), 11 (тўлиқ аудит).

### 30.12.2026 00:50 Тошкент · Claude · v343 ва v344 ЖОНЛИДА

- **Навбат:** эга 30.12 00:02 да ишни ChatGPT'дан Claude'га қайтарди. ChatGPT'нинг #108–#114 қораламалари сақланди, кўриги docs/TASKS.md 0-бўлимда.
- **v343:** квартира тўловлари рўйхатлари («Кечиккан», «Яқин») React'да, PR #115, 6acd21c. Орқага: 6acd21c ни revert ёки ?react=0.
- **v344:** 6-иш, жаримали машина ранги ва сони, PR #116, 43bafe5, эга 00:26 «Ҳа, жонлига чиқар». Орқага: 43bafe5 ни revert. База ва бот ўзгармади. #108 шу версия ичида, алоҳида чиқарилмасин.
- **Синов тармоғида:** 5-иш, `claude/5-ish-karusel` (#109 асосида). Карусель узлуксиз айланади, ҳақиқий бармоқ синови (CDP) ўтди. Жонлига эганинг «ҳа»си керак.
- **Ҳақиқий телефонда синалмаган:** v338–v344.
- **Кейинги:** 2 (#110), 7 (#111), 3 (#112). Эганинг қарори керак: 8, 10, 13.

### 29.12.2026 22:40 Тошкент · Claude → ChatGPT · v342 жонлида, иш топширилди

Эга 22:19 да ишни ChatGPT'га ўтказишни сўради, 22:20 да 9 ва 15-ишга «Ҳа, жонлига чиқар» деди.

- **v342:** 9 ва 15-иш («Тўлдирилмаган»), PR #106, merge 6cf0713, Pages «success», тўлиқ синов ўтди. Орқага: шу PR'нинг merge коммитини revert. База ва бот ўзгармади.
- **`chatgpt/fleet-checks` (6f3542b, 16b7034) шу версия ичида,** алоҳида чиқарилмасин. Курс энди сервердаги rp-rate орқали олинади.
- **Ҳақиқий телефонда синалмаган:** v338, v340, v342 ўзгаришлари. Эга хабар берса, аввал шуни текшириш.
- **Очиқ савол ва камчиликлар:** docs/TASKS.md 13-иш («Жами таннарх» доллари) ва docs/BUGS.md.
- **Кейинги иш:** 6-иш (жаримали машина ранги ва сони). Аввал режа ва эганинг «ҳа»си, кейин код. Тартиб: 6, 5, 2, 7, 8, 3, 10, 11, сўнг 13. 8-ишдан олдин эга тугмалар жадвалини тасдиқлайди.
- **Кейинги версия рақами:** v343 (main'дан текширинг).

### 29.12.2026 22:05 Тошкент · Claude · v340 ЖОНЛИДА (14-иш) · 9 ва 15-иш (кейин v342 бўлиб чиқди)

**v340:** эга 21:33 «Ха». PR #103, main 571592e, Pages success. Расм ойнаси бекор қилинганда қотиш йўқолди. Орқага: 571592e ни revert.

**9 ва 15-иш** (эга 21:22 «Ҳа, бошла», курс 19:24 «Курс қолсин»). Тармоқ `claude/toldirilmagan` (main v340 + ChatGPT 6f3542b, 16b7034).

- **Рўйхат:** ҳайдовчида телефон, паспорт рақами, ЖШШИР, гувоҳнома рақами, туғилган сана, манзил; машинада сотиб олинган нарх (сўм ёки $), кунлик нарх, VIN, расм. Ҳар бири сони билан.
- **Босилса:** ✏️ белгиси шу майдонни очади (data-edit + data-rp-focus), сақлангач белги чиқиб кетади, рўйхат ўз жойида қолади. Қолган белги ва исм карточкани очади.
- **Эски ҳайдовчи:** аввалдан бўш мажбурий майдон бошқа майдонни сақлашга тўсиқ бўлмайди. Янги ҳайдовчида телефон ва паспорт аввалгидек мажбурий.
- **Курс:** харид кунидаги Марказий банк курси энди сервердаги rp-rate орқали олинади (браузердан cbu.uz эмас), ҳеч нарса базага ёзилмайди.
- **Файллар:** index.html (gapsList, gapsCars, gapsData, gapsPage, purchaseQuote, edit.ret), web/src/screens/gaps.tsx, r/rp-react.js, tests/gaps.cjs, tests/purchase.cjs. База ва бот ўзгармади. GitHub CI 52569909752 тўлиқ ўтди. Ҳақиқий телефонда синалмаган.

### 29.12.2026 20:45 Тошкент · Claude · 4-иш (нарх шакли) · синов нусхаси

Тармоқ `claude/narx-shakli` (main v337 + ChatGPT #97 447759d). Эга 19:53 «Ҳа, якунла», 20:44 «Ҳа, жонлига чиқар». **v338 жонлида** (PR #102, main 51b0164, Pages ўтди).

- **Тузатилди:** таҳрир шакли ёпиқ «Қўшиш» блокида қолиб кетмайди (#97). Нарх блокидаги тугма шаклни айнан «Сотиб олинган нарх» майдонида очади. Нархи бор машинада ҳам «✏️ Нархни ўзгартириш» тугмаси бор (аввал тугма йўқ эди). Ижарадаги машинанинг «Ҳолати» бўш кўринмайди.
- **Файллар:** index.html (cars, cvCost, data-edit босилиши), web/src/screens/cvcost.tsx, r/rp-react.js, tests/vehicle-edit.cjs, tests/shot.js, shot.yml.
- **Синов (tests/vehicle-edit.cjs, Chromium):** аввалги ҳамма қиймат кўринади; ёзиб бекор қилиш; сақлашда фақат нарх ўзгаради, ижара ва пул тегилмайди; интернет узилса ёзилгани қолади; икки марта босилса бир марта ёзилади; манфий нарх ўтмайди; ижара таҳририда нарх рўйхати ва дам кунлари сақланади.
- **GitHub CI:** run 52552394045 (b88e4ee) тўлиқ ўтди. Ҳақиқий телефонда синалмади.
- **База, ҳисоб, бот:** ўзгармади. **Орқага:** merge коммитини revert.
- **Билиш керак:** «Йили» ёки «Кунлик ижара нархи» бўш машинада шакл аввал шуларни сўрайди (мажбурий майдон). Ҳозирги 13 та машинада иккаласи ҳам тўлдирилган.
- **Кейинги қадам:** 14-иш (расм олиш бекор қилинганда илова қотади), эганинг «ҳа»си керак. Кейин 9-иш. Орқага: 51b0164 ни revert.

### 29.12.2026 20:00 Тошкент · Claude · v336 ЖОНЛИДА · 1-иш (молия)

Эга 19:33 «Ха». PR #98, main de0db6b. rp-bot v49 (de0db6b), аввалгиси v48 (d7aedd5). rp-carremind серверда ўчиқ («gone»). База ўзгармади.

- **Текширилди:** CI 3/3 ўтди, GitHub Pages de0db6b ни чиқарди (success). Ҳозирги 12 та очиқ ижара ҳисоби эски (v335) ва янги (v336) кодда солиштирилди: қарзлар 29.12, 04.01, 05.01 ва 25.01 да бир хил. «Кунига» фақат нархи ўзгарган машинада янгиланади: 821 05.01 дан 350 000 (аввал 400 000 кўринар эди).
- **Текширилмади:** ҳақиқий телефон; ботнинг янги нусхаси ҳали жонли сўров олмади (биринчи режали иши 21:00).
- **Орқага:** de0db6b ни revert, rp-bot index.ts да d7aedd5 SHA.
- **Кейинги:** 4-иш (#97: сақлашни синаш), кейин 9-иш (`chatgpt/fleet-checks` 16b7034). Ҳар бирига эганинг «ҳа»си керак.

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

Эганинг 29.12 кўрсатмаси. Нархлар ва ҳисоблар текширилади, қийматлари, формулалари ва ҳисоботлар ўзгармайди. #95 тўхтатилган. Ундан код олманг, қўшманг ва жонлига чиқарманг. rp-carremind ўчиқ қолади.

A8, 3-қадам. #92 design-month 466ea13 + #94 5d82534 (фақат синов тузатиши). #94 CI 52519819112 ўтди. A7 #93 CI 52519145431 ҳам ўтди. main 13c1a62 ўзгармади.

### 29.12.2026 · ChatGPT · 1-иш · синов тармоғи

PR #95, chatgpt/molia-narx, код 4cecc42877b491f9c88f3681b30b92d33d2fcda1. Асос claude/vazifalar-12 ae48c3c. Карточка, календарь, қарзлар, ҳисобот ва чек учун санага мос нарх. rp-carremind фақат офлайн синовда, серверда ёқилмасин. main 13c1a62 ўзгартирилмади.

A7 аввал #77 да бажарилган. Қўшимча синхронлаш #93 (038dba2) алоҳида. A8 3-қадам React «Ойлик ҳисобот» #92. Карточкани ёпиб текширадиган синов #94 (5d82534), асос design-month. Кейинги қадам — CI натижаларини кўриш ва эга билан ойлик ҳисоботни телефонда текшириш. #94 ни #92 га, #95 ни Claude тармоғига ёки main га қўшиш ва жонлига чиқариш тасдиқланмаган.

**12 та иш рўйхати (Claude, 29.12 17:30)** — эганинг янги 12 та иши аввалги қолган ишлар билан ягона рўйхатда: `docs/TASKS.md`. 1-иш (молия) режаси тайёр, эганинг «ҳа»сини кутади. Жонлида ўзгариш йўқ (v335).

**v335 жонли: «⚠️ Тўлдирилмаган» React'да (Claude, 29.12 16:35)** — 8-босқич 2-қадам, эга «Чиқар». PR 89 main b296740. Маълумот `gapsData()`, чизиш `web/src/screens/gaps.tsx`, эски `gapsPage()` захирада. Эски ва янги скриншотлар пикселгача бир хил; tests/gaps.cjs солиштиради. Бот ва база ўзгармади. Орқага: b296740 ни revert (→ v334) ёки `?react=0`. LOCK бўш.

**v334 жонли: гуруҳ тугмалари (Claude, 29.12 15:52)** — эга «Чиқар» (15:32). PR 88, main 2711eed. Гуруҳда ‹ › стрелкалар йўқ: бўлим босилса, ҳамма файл (изоҳида тури, машина, сана, жарима тури, ҳайдовчи) ва карточкага сиғмаган рўйхат мавзуга бирданига, «← Орқага» билан (10 дақиқадан кейин ўзи олинади, асли базада ва архивда). Ҳар ёзув ўз блокида (━━ чизиқ), ҳайдовчилар рангли белги, харажатлар тур белгиси ва ойлик жами, рақам +998… ва «Telegram'да ёзиш». «💬 Изоҳлар» → «💬 Умумий суҳбат»: мавзуга ёзилган матн/овоз сақлангач мавзудан олинади (мавзу тоза), жавоб бўлса нимага жавоб экани (re) сақланади. Файллар аввалгидек фақат тугмасида. Ботга матн харажат («332 таъмир 5 000 000 …»): «инвестор»сиз ҳам, «✅ Ёзиш» билан, тўлиқ матни изоҳда, машина мавзусига ва каналга тушади (ижара, қарз, жарима, «инвесторга», савол — олинмайди). Архив канали: матн харажат ва гуруҳ изоҳлари бир марта матн бўлиб (arc:t:*). Иловада рақам ёнида ✈️ Telegram (эски ва React). Функциялар: rp-group v15, rp-hook2 v45, rp-archive v3 (олдингилари v14 3d92ef8 / v44 d7aedd5 / v2 3d92ef8). Қайтариш: revert 2711eed + олдинги функция версиялари. Базага ёзилмади.

**v333 жонли: кунлик нарх рўйхати (Claude, 29.12 14:40)** — эга «Чиқар». «2-ойдан −50 000» ўзи ёзилмайди; нархни ходим машина карточкасида «шу кундан шунча» деб киритади (`rentals.prices`). PR 85 (PR 84 Vitest билан) main d7aedd5; rp-bot v48, rp-hook2 v44, rp-mcp v11, rp-pdfreport v11, rp-remind v13 (олдингилари v47 b676ec5 / v43 b676ec5 / v10 4c96363 / v10 7fe688b / v12 b676ec5). 6 та очиқ ижаранинг 2-ойдан нархи prices га кўчирилди (05.01–25.01 дан, daily2 сақланди). Захира `rp_backup_20261229_rentals` (47). Орқага: d7aedd5 ни revert + функциялар олдинги версияга; prices ни ўчирилса эски daily2 қоидаси ишлайди. LOCK бўш.

Бу файл Rental Pro устида ишлайдиган ҳамма сунъий интеллект (Claude, ChatGPT) учун битта. Ҳар иш шу ерда ёзилади.

## 29.12.2026 21:30 Тошкент · Claude · 14-иш: расм ойнаси ёпилганда қотиш (синов нусхаси)

Тармоқ `claude/surat-tugma` (main v338). Эга 21:05 «Ҳа, тузат». Жонлига алоҳида «ҳа» керак.

- **Сабаб:** файл тугмаси босилганда `pickAt` ёқилиб, `render()` 2 дақиқагача тўхтарди (v165). Илова камерасида «Бекор» босилса, тўхташ ечилмасди, ҳамма тугма ва меню қотарди.
- **Тузатиш:** camera.js бекорда `cancel` юборади. index.html: эга саҳифани ўзи босса ёки орқага қайтса, кутиш тугайди, фақат фондаги қайта чизиш кутади. camera.js?v2 (index.html ва sw.js).
- **Синов:** tests/photo-cancel.cjs (камера бекор, камера олиш, галерея сигналсиз, файл танлаш, орқага; янги ва эски кўриниш). Эски кодда йиқилади, янгисида ўтади. GitHub CI 52561784595 (edc3caa) тўлиқ ўтди. Ҳақиқий телефонда синалмаган.
- **Қолди:** эга «чиқар» деса, навбатдаги бўш версия рақами билан main. Орқага: merge коммитини revert. База ва бот ўзгармайди.

## 29.12.2026 21:50 Тошкент · Claude · v339 жонлида
- «Қарздорлик» саҳифаси React'да чизилади (8-босқич 4-қадам), PR #101, main ec2d0d7. Қарзлар эски ҳисобдан (debtsData), эски debts() захирада. tests/debts.cjs эски ва янги HTML'ни айнан солиштиради, расмлар пикселгача бир хил.
- Орқага: ec2d0d7 ни revert ёки ?react=0. Бот ва база ўзгармади. LOCK бўш, кейинги версия v340.

## 29.12.2026 20:25 Тошкент · Claude · v337 жонлида
- «Ойлик ҳисобот» саҳифаси React'да чизилади (8-босқич 3-қадам), PR #92, main 56048e3. Рақамлар эски ҳисобдан (monData), эски monPage захирада. Эски ва янги расмлар пикселгача бир хил, tests/month.cjs 2 ойда солиштиради.
- Орқага: 56048e3 ни revert ёки ?react=0. Бот ва база ўзгармади. LOCK бўш, кейинги версия v338.

## Ким ишлаяпти

- **Ҳозир:** `handoff-lock` тармоғидаги `LOCK.md` га қаранг (тартиби `docs/HANDOFF.md` да). 28.12 дан шу ер асосий.
- 28.12: Claude «MASTER UPDATE» A0 (топшириш файллари, тармоқ `claude/handoff-docs`).

- 29.12: A3 · [PR 73](https://github.com/byd979-web/Rental-pro/pull/73), design-confetti-a3, 6297d0b. Фақат синов. Ҳамма тўлаганда кунлик табрик ва серверда бир марталик белги. Жонли илова v329 (PR 72).

## Қоидалар (ҳар ким учун)

1. Ишни бошлашдан олдин `AGENTS.md`, `docs/HANDOFF.md`, шу файл ва `CLAUDE.md` ни тўлиқ ўқинг.
2. `main` нинг энг охирги ҳолатини олинг (`git pull`). Бошқасининг ишини ҳеч қачон устидан ёзманг, доим устига қўшинг.
3. «Ким ишлаяпти» бўлимида бошқа одам турган бўлса, ишламанг. Бўш бўлса, ўзингизни ёзинг (ном ва вақт).
4. Ҳар иш алоҳида тармоқда (branch). GitHub текшируви («Иловани текшириш») ўтмагунча `main` га қўйилмайди.
5. Шу файлни ўша ишнинг ўзида янгиланг: нима қилинди, нима қолди, кейинги қадам.
6. Иш тугаса, «Ким ишлаяпти» ни бўшатинг.
7. Бу файлга парол, калит, токен, телефон, паспорт ёки бошқа шахсий маълумот ёзилмайди.

## Хавфсизлик қоидалари

- Ўзгаришдан олдин захира: эски версия рақами ёки нусхаси ёзиб қўйилади.
- Файл Supabase'дан фақат нусхаси архивда (Telegram канал) борлиги ва очилиши текширилгандан кейин олинади.
- Архив каналидан ва Rent_Manzul гуруҳидан ҳеч нарса ўчирилмайди.
- «Учет бизнеса» Excel файлига тегилмайди, у фақат ўқилади.
- Бир нарсани тузатиб, бошқасини бузманг: ҳамма эски синовлар ўтиши керак.
- Функциялар GitHub'даги аниқ коммитга боғлаб қўйилади (`raw.githubusercontent.com/.../<коммит>/...`).

## Қилинган ишлар

- 29.12 (Claude): **PDF ҳужжат номи билан** (эга «Бошла», «Ха янгила», PR 83, main 3d92ef8). Бот каналга ва гуруҳга ташлайдиган файл номи ва изоҳи: тури, машина рақами (ёки ҳайдовчи, уй), сана; жарима PDF'ида қоидабузарлик тури ва ўша куни ҳайдаган ҳайдовчи: «Жарима_332_16.12.2026_қизил чироқ_Bektemirov Baxodirjon.pdf», изоҳ «📄 Жарима PDF · 332 · 16.12.2026 даги жарима · қизил чироқ · …». Умумий қисм `_shared/docname.js` (docName, docCap, fineType, fineOf, article, renameKind). rp-archive: ичи бир хил файл (sha256) каналга қайта ташланмайди (`arc:` ёзувида `same`), ҳажми бир хил эскиларини ҳам солиштиради. rp-group: гуруҳга PDF янги ном билан («hujjat.pdf» эмас), эски Telegram нусхаси қайта юкланади (`gfi:` да `n:1`), Telegram «кутинг» деганда олдиндан юкламайди; тур ўзгарса `documents.name` ҳам ўзгаради. rp-hook: жарима тури `vtype`, ҳодиса куни `vdate` (ҳайдовчи шу кунга қараб топилади), модда «1284 moddasi» → 128⁴ (аввал 284), жарима PDF ёзувига `ref`, `on`, `vt`. Функциялар: rp-hook v50, rp-group v14, rp-archive v2 (3d92ef8). Олдингилари: rp-hook v49 (b676ec5), rp-group v13 (4c96363), rp-archive v1 (706f54e), нусхалари захира папкасида. Базада (захира жадвали `rp_backup_20261229_docnames`): 15 та ҳужжат номи турига мосланди (`nameOld` да эскиси), 7 та жарима PDF'ига ref/on/vt, 7 та жаримага vtype/vdate ва модда тузатилди; суммалар ва ҳайдовчиларга тегилмади (7 тасида ҳайдовчи ҳодиса кунига тўғри эди). Каналдаги эски файллар ўчирилмади ва номи ўзгармади. Синов: archive.mjs, group.mjs, finephoto.mjs ва CI тўлиқ ўтди. Орқага: PR 83 merge коммитини revert + функцияларни олдинги версияга; номлар `nameOld` дан.
- 29.12 (Claude): **v332, жарима ойнаси ва таймер** (эга «Ха», PR 80, main b676ec5). Машина карточкасидаги қизил «Жарима» босилса кичик ойна: «💳 Муҳаммадали тўлади» / «👤 Ҳайдовчи ўзи тўлади» (Жарималар бўлимидаги тугмалар билан бир хил иш). Чегирма муддати PDF'даги «тизимга келиб тушган вақти» (`fines.sysAt`) + 15 сутка (50%), + 30 сутка (70%); `sysAt` бўлмаса қарор санаси 23:59 дан. 3 кун ёки кам қолса чипда «⏱ N кун : N соат : N дақиқа» таймери (50% ва 70% учун). Бот PDF'дан қарор санаси ва келиб тушган вақтни ўзи ўқийди (`sysAtOf`), тўланмаган такрор жаримани сўрамасдан тузатади (`dateWas`, `fixNote`), тўланганига тегмайди. Бир хил қоида: index.html `fineNow`, web/src/calc.ts, rp-hook `fineCalc`, rp-bot/rp-hook2 `finePay`, rp-remind/apt.js. Функциялар (b676ec5, PR 81 ҳам ичида): rp-hook v49, rp-bot v47, rp-hook2 v43, rp-remind v12. Олдингилари: rp-hook v48 (4c96363), rp-bot v46 (70de700), rp-hook2 v42 (b216da7), rp-remind v11 (53790de), нусхалари захира папкасида. Базада: 3 та жаримага `sysAt` ёзилди (захира `fines-sysat-2026-12-29-before.json`); 332 нинг 1 320 000 лик жаримаси санаси 15.12 → 16.12; 358 жаримаси тўланди деб белгиланди. Орқага қайтиш: PR 80 merge коммитини revert (→ v331) ва функцияларни олдинги версияга. Синов: fine.js, finebot.js, finephoto.mjs, remind.mjs, receipt.mjs, design.js, fine-payer.cjs ва CI тўлиқ ўтди.
- 28.12 (Claude): **v329, конфетти** (Master update A2, эга «Ҳа, маъқул», PR 72). Бугун учун тўлиқ тўлаган машина карточкаси орқасида (Машиналар тепасидаги катта карточка, рўйхат қатори, очилган машина) кун бўйи майда конфетти ва енгил яшил нур. Ҳисоб `paystatus.js` (PR 71): иловадаги `rentDays`/`rdebt`, эски қарз аввал ёпилади; қисман, бекор қилинган, дам/таъмир/танаффус кунида йўқ; Тошкент куни алмашса қайта ҳисобланади. Чизиш `paycf.js`: карточка орқасига битта canvas (z-index -1, pointer-events none), фақат экрандагилар ҳаракатланади, 30 кадр, орқа фонда тўхтайди, «ҳаракатни камайтириш»да ҳаракатсиз. Ўчириш: консолда `RPCF.set(false)`. Синов: `node tests/paycf.cjs` (24), `node --experimental-strip-types tests/paystatus.mjs` (24). legacy.html қайта йиғилмади (эски браузерда конфетти йўқ). Орқага қайтиш: PR 72 нинг merge коммитини revert қилиш (v328 га қайтади).
- 27.12 (Claude): **🕓 Ким ўзгартирди** (эга «Бошла», «Ҳа, қўй»). Базадаги ҳар қўшиш, ўзгартириш, ўчириш `rp_audit` жадвалига тушади: ким, қачон, эскиси → янгиси. Ёзувни `rp_docs` даги `rp_audit_trg` триггери ўзи қўяди (SQL: `supabase/sql/2026-12-27-audit.sql`, `audit2`, `audit3`; қайтариш файллари ёнида; базага асосий чат қўйган, захира `rp_backup_20261227_audit`). Ким: иловада ходимнинг ўз Telegram ҳисоби, бот ва MCP эса `x-rp-tg`/`x-rp-by`/`x-rp-src` сарлавҳаси (`_shared/actor.js`, функцияда `wrapServe()` ва `createClient` `fetch`). GPS майдонлари (gps*, kmLog) журналга кирмайди. Иловада «Яна» → «🕓 Ким ўзгартирди» (v327), машина карточкасида «📜 Тарих» ичида, ҳайдовчида «📝 Изоҳлар» ичида тугма. Ботда ходимларнинг яширин тугмаси «🕓 Ким ўзгартирди» ва `/tarix` (`_shared/auditfmt.js`). **Эслатма:** ходимлар тугмасига янги матн қўшилса, `rp-hook2` даги `STAFF_BTN` рўйхатига ҳам қўшинг (синов `tests/xlbutton.mjs`). Версиялар: rp-bot v44, rp-hook2 v42 (b216da7), rp-hook v48, rp-group v13, rp-mcp v10 (4c96363). Олдингилари: rp-bot v43/rp-hook2 v41 (4c96363), rp-hook v47/rp-group v12 (cca721e), rp-mcp v9 (6beef90), нусхалари захира папкасида. Синов: `node tests/actor.mjs`, `node tests/audit-bot.mjs`, `tests/audit-sql.mjs` (PGlite керак). legacy.html қайта йиғилмади (эски браузерда саҳифа йўқ).
- 28.12 (Claude): **🕓 Ким ўзгартирди v328** (PR 68, b90b1c8). Тунги GPS одометри ўзи ёзган пробег (`odoKm`, `odoDate`, шу пайтдаги `mileage`) илова ва ботда кўрсатилмайди, журналда қолади; қўлда ёзилган пробег кўринади. Жарима «70% га N кун қолди» ранги (`.due-o`) кундузи #c2410c, тунда #fb923c (контраст синови v252 шу сабабдан main'да ҳам йиқилаётган эди). rp-bot v45 (b90b1c8), олдинги v44 = b216da7.
- 27.12 (Claude): ишончнома/жавобгарлик 2-босқич (эга: «подтверждение qilishim shart bo'lishi kerak emas», «srogi o'tgan ... eski ishonchnomani tashladingiz deb xabar», «o'sha haydovchini topib, o'sha haydovchiga qo'yish kerak avtomat»). «✅ Ҳа / ❌ Йўқ» олиб ташланди. Муддати ўтган ёки карточкадагидан эски ҳужжат: ёзилмайди, юборганга «сиз эски ишончнома (жавобгарлик) ташладингиз». Ичида бошқа ижарадаги ҳайдовчининг исми бўлса: сана ва файл (`documents.link`, эскиси `linkOld`) ўша ҳайдовчи ва унинг машинасига; бир нечта исм бўлса ёзилмайди. rp-hook v47, rp-group v12 = коммит cca721e (PR 64). Эскилари: rp-hook v46, rp-group v11 (1ac0d40), нусхаси захира папкасида. rp-hook2 ўзгармади (v40). Очиқ: MIB иловасининг русча жарима скриншоти (рақам ва санасиз, «Стоимость штрафа … К оплате») ҳали жарима деб ўқилмайди, 26.12 да Мухаммадали юборгани шу сабабли қўлда киритилган.
- 27.12 (Claude): бот ўқиган ишончнома ва жавобгарлик санаси машина карточкасига ўзи ёзилади (эга: «o'zi avtomatik ravishda datasini kiritish kerak», «Сўрамасдан ёзсин»). Сабаб: бот PDF ни ўқиб, санани фақат файл ёнига (`documents.until`) ёзарди, карточка эса `permits` дан олади. Энди `_shared/permit.js`: шу машинанинг ҳозирги ҳайдовчисига `permits` (proxy/liab) ёзуви; йўқ бўлса очилади, кейинги сана сўрамасдан ёзилади (`prevUntil`, `history`), олдинги сана ёки ичида бошқа ижарадаги ҳайдовчи исми бўлса «✅ Ҳа / ❌ Йўқ» (`chg:`). Юборган одамга шахсий хабар. Аввал сақланган файл қайта юборилса ҳам ишлайди. Эски (архив) файл, бўш машина, муддати ўтган ҳужжатда ёзилмайди. Гуруҳда изоҳида «ишончнома» деб ёзилган расм ҳам ўқилади. rp-hook v46, rp-group v11, rp-hook2 v40 (фақат «Муддати» ёзуви учун) = коммит 1ac0d40 (PR 62). Эскилари: rp-hook v45 (5c57c63), rp-group v10 (75f2334), rp-hook2 v39 (5c57c63), нусхалари захира папкасида. Синов: `node tests/permit.mjs`, `node tests/pdf.mjs`, `node tests/group.mjs`.
- 27.12 (Claude): бот бор маълумотни алмаштиришдан олдин сўрайди (эга: «Сўрасин»). rp-hook v45, rp-hook2 v39 (5c57c63, PR 61). Техпаспорт, полис, скриншот, гувоҳнома/паспортдан: бўш жой ўзи тўлади, бор қиймат бошқача бўлса юборган одамга шахсий чатда «✅ Ҳа / ❌ Йўқ». «Ҳа»да эскиси `history` да. Умумий қисм `_shared/change.js`, саволлар `rp_config` «chg:<id>». Эскилари: rp-hook v44 (f7e8d54), rp-hook2 v38 (c3304f9), нусхалари захира папкасида. Синов: `node tests/docbot.mjs`.
- 27.12 (Claude): `tests/calendar.cjs` main'да қизил эди (PR 57/58 календарга `id="dcal"` берган, синов уни «йиғилган календарь» деб оларди). Фақат синов тузатилди, илова кодига тегилмади.

- 26.12 (Claude): 285 да Road24 жарима қарори техпаспорт деб сақланган эди. Тузатилди: ҳужжат «Жарима» турида, номи «Жарима_ST…», машина ранги аввалгидек бўш, жарима битта ёзув (440 000, ҳайдовчиси билан). Захира: жадвал `rp_backup_20261226_285`. 285 нинг эски ҳужжат расмлари базада, захираларда ва архивда йўқ (эга архив каналини текширди: «Йўқ").
- 26.12 (Claude): rp-hook v44 (f7e8d54, PR 56): Road24 «Jarima solish to'g'risidagi qaror» жарима бўлиб ёзилади, техпаспорт ёки полис деб олинмайди. Эскиси v43 (3fecd60), қайтариш учун нусха захира папкасида. Синов: `node tests/finephoto.mjs`.

- **24–25.12:** Rent_Manzul гуруҳи боти (PR 48), тугмалар тезлашди (PR 49, 50), бот базанинг ёнига (Мумбай) кўчди.
- **25.12:** ҳар машина бўйича архив (ZIP) Drive'да.
- **25.12, 1-босқич:** иловадан юклаб олинган ҳисобот файллари (`exports/`) 7 кундан кейин тунги захирада ўчади, фақат захира нусхаси бўлса. `rp-bot` коммит 89bebe9.
- **25.12, 9-босқич:** таймер ёзувлари (`cron.job_run_details`) ҳар якшанба 7 кундан эскиси ўчади (`rp-cronlog-clean`).
- **25.12, архив канали:** эга каналдан хабарни ботга forward қилса, бот канални эслаб қолади (`rp_config` даги `arch_chan`). Канал «Rental_Pro (архив)» уланди. `rp-hook2` коммит 9ed7bdc.
- **25.12, 4-босқич:** иловада 300 КБ дан катта JPEG расм сақлашдан олдин 1800 пикселгача кичраяди (v325). PNG ва PDF ўзгармайди.
- **25.12, 7-босқич (сервер қисми):** `rp-sheet` функцияси Google жадвал(лар)га ҳисобни юборади, жадвал скрипти `tools/google-sheet/Code.gs`. Коммит 9b7a76a.

- **26.12, v326 (PR 51):** «⚠️ Тўлдирилмаган»да икки бўлим: 🚗 Машиналар (техпаспорт, суғурта/ОСАГО, техкўрик, лицензия; ижарадагида ишончнома ва жавобгарлик) ва 👤 Ҳайдовчилар (паспорт, гувоҳнома/права, телефон, расм, муддатлар, бот). Фақат йўқ ёки муддати ўтгани кўринади. Синов `tests/gaps.cjs`. Ҳисобга тегилмади.
- **26.12, журнал:** `_shared/safe.ts` да `errText` энди база хатосини «[object Object]» эмас, мазмуни билан ёзади (PR 51). Функциялар кейинги ўрнатишда олади, ҳозир ҳеч бир функция қайта ўрнатилмади.
- **26.12, тунги текширув:** таймерлар 24 соатда хатосиз; архив канали 332/332 файл; бот 200 жавоб беряпти. Бекзод ботда Start босмагани учун унга PDF ва эслатма бормаяпти («chat not found»), бу эганинг иши.

- **26.12, «🪪 Ҳайдовчи ҳужжатлари» (PR 52, эганинг «Ҳа!»си билан):** гуруҳдаги ҳар машина мавзусида тепада ҳозирги ҳайдовчи (бўш бўлса охиргиси), исми ва битта паспорт расми, ‹ › варақлаш йўқ. Тугмалар: «📂 Ҳамма ҳужжатлари», «🚖 Автопарк ҳайдовчилари», «🗂 Чиқиб кетган ҳайдовчилар» ҳужжатларни мавзуга юборади (ҳар ҳайдовчи: исми, кейин фақат унинг ҳужжатлари; расмлар альбом, PDF алоҳида). «← Орқага» босилганда юборилганлар дарров олинади, бўлмаса cron 10 дақиқада олади (`grz:<хабар>`); навбат `grq:<мавзу>`, 429 бўлса кутади. Файллар базада қолади, ҳисобга тегилмади. `rp-group` v8 = коммит 3789927 (олдингиси v7 = 281182e, қайтариш учун). Деплойдан кейин `{force:true}` синхронлаш ўтди: 13 машинанинг ҳаммасида янги кўриниш тайёр (`grw:` да `rows`). Синов `tests/group.mjs`. Эслатма: `grw:` да эски кўриниш сақланиб қолади, шунинг учун view.js ўзгарса деплойдан кейин `{force:true}` юборилсин.

- **26.12 кечқурун, ҳайдовчи ҳужжатлари тузатиши (PR 53, эганинг «boshlayver»и билан):** юборилган ҳужжатларнинг биринчи ва охирги хабарида «← Орқага» (`gp:x:<мавзу>`, `closeDocs`: ҳаммаси олинади, карточка бошига қайтади). Кетган ҳайдовчида (`view.js` `worked`, `owes`, `notes`): 🏁 Ишдан кетган, 🗓 машина ва санадан санагача, неча кун (топширган куни кирмайди, кетма-кет ижаралар битта қатор), ⏱ жами, 💰 қарзи (rp-bot `driverDebt` дагидек: ижара ҳақи − тўлови, тўланмаган жарима ҳозирги фоизда, биз тўлаган жарима қолдиғи) ёки ✅ қарзи йўқ, 📝 изоҳлари (`note` ва `ownerNotes`, 3 тагача). Фақат ўқийди. `rp-group` v9 = коммит 097b63c (олдингиси v8 = 3789927). Деплойдан кейин `{force:true}`: 13 машина тайёр. Жонли текширув: 10 дақиқалик захира ўчириш ишлади (эга юборган 60 та хабар ўзи олинди). Гуруҳ «мавзулар рўйхати» бўлиб очилишини бот бошқара олмайди (Telegram'да ҳар кимнинг ўзи ёки админ «Список/Вкладки»). Навбатда, эганинг «ҳа»си билан: 🆕 янги нарса белгиси, ҳужжат ўқишни текшириш.

- **26.12 23:05, юз расми ва кунлар (PR 54):** «🪪 Ҳайдовчи ҳужжатлари» тепасида аввал ҳайдовчининг юз расми («Фото»), бўлмаса паспорт олди (`RANK`); юборилганда ҳам юз расми биринчи (`drvDocs` тартиби). Ҳозирги ҳайдовчида «🗓 КК.ОО.ЙЙЙЙ дан, N кун» (`since`, кетма-кет ижара бошидан, бугун ҳам киради): тепада, «📂» ва «🚖» сарлавҳасида. `rp-group` v10 = коммит 75f2334 (олдингиси v9 = 097b63c). Деплойдан кейин `{force:true}`: 13 машинанинг ҳаммасида тепада «Фото» ва кунлар. Ижарадаги 13 ҳайдовчининг ҳаммасида юз расми бор.

## Жараёнда

- **Ходимлар тугмалари (26.12, эганинг «Ҳа, қил», «Ҳа, қўй», «Иккаласи ҳам»):** `rp-bot` v42 ва `rp-hook2` v38 (коммит c3304f9). Ходимларга (rp_allowed) яширин пастки тугмалар: «📊 Excel ҳозир», «📋 Бугунги ҳисобот», «⚠️ Қарздорлар», «💾 Захира нусха», «🔗 Ижарачи ҳаволаси», «✖️ Ёпиш» (`one_time_keyboard`, бир босилгач ёпилади); `/excel` 1-Google жадвални шахсий чатга юборади (дақиқада бир марта). Ҳайдовчиларнинг DKB тугмалари ва гуруҳ ўзгармади. Telegram'да эга, Манзул ва Мухаммадали учун чатга алоҳида «/» рўйхати (setMyCommands scope=chat, /excel билан) ва кўк «Очиш» меню тугмаси (setChatMenuButton) қўйилди; бот умумий менюси ҳали «commands». Бекзод ботни бошламаган, унга кейин қўйилади. Янги ходим қўшилса буларни қўлда қўйиш керак (кейин автомат қилиш мумкин). Олдинги версиялар: rp-bot 89bebe9, rp-hook2 9ed7bdc.
- **Кунлик Excel = 1-Google жадвалнинг ўзи (26.12, эганинг «1-йўл» ва «Ҳа, калит билан» жавоблари):** `rp-report` v8 (коммит 653e660, `rp-report/sheetx.ts`) ҳар куни 23:00 да 1-жадвалнинг скриптидан махфий калит билан .xlsx олади ва архив каналига «Rental Pro ҳисоб КК.ОО.ЙЙЙЙ.xlsx» номи билан юборади; хато бўлса эски Excel юборилади. Калит `rp_config.sheet_export_key` да ва эганинг 1-жадвалдаги скрипт нусхасида (GitHub'да `EXPORT_KEY = ''`, яъни экспорт ўчиқ). 1-жадвалнинг appsscript.json'ига рухсатлар қўлда ёзилди: spreadsheets, script.external_request, drive.readonly. 26.12 02:00 (Тошкент) синов: жадвал ~500 КБ .xlsx берди, каналга 1 та файл юборилди. 1-жадвалда энди 653e660 скрипти (Итог тузатиши ҳам бор), 2-жадвалда 3060c36. 26.12 03:00 (Тошкент): файл очилганда жорий ой варағи («Декабрь 26») кўринади — `rp-report/xlview.ts` xlsx ичидаги activeTab ва tabSelected белгисини алмаштиради, варақлар тартиби ўзгармайди (Google экспортида bookViews/sheetViews бўлмагани учун қўшилади). `rp-report` v10, коммит 1542a67. Журналда `sheetx: ...` ва `sent <ном>` сатрлари: қайси файл кетгани кўринади. Синов: Telegram «Rental Pro ҳисоб 26.12.2026.xlsx» ни қабул қилди.

- **7-босқич:** 25.12 22:46 (Тошкент) 1-жадвал «Rental Pro ҳисоб (автомат)» уланди: `sheet_cfg` да манзили (манзил махфий, бу ерга ёзилмайди), `rp-sheet` ҳар дақиқада ишлайди, биринчи тўлиқ юбориш ўтди, ойлик варақлар, Расходы, Год, Инвестор ва «Ҳамма ёзувлар» тўлди. 25.12 23:12 (Тошкент) 2-жадвал (иккинчи Google ҳисоб) ҳам уланди: `sheet_cfg.urls` да иккита манзил, иккаласига тўлиқ юбориш ўтди (иккала скрипт «ok» деб жавоб берди).
- **8-босқич:** кунлик Excel (`rp-report`, коммит 706f54e) серверга қўйилди, фақат архив каналига юборади. Жадвали `rp-excel-kanal` (ҳар куни 18:00 UTC = 23:00 Тошкент) 25.12 да эганинг «ҳа»си билан қўйилди.
- **2-босқич (канал қисми):** `rp-archive` ҳар 5 дақиқада 8 тагача файлнинг асл нусхасини архив каналига ташлайди, ҳажми текширилади, `rp_config` даги `arc:<файл>` га ёзилади. Ҳеч нарсани ўчирмайди. Функция серверга қўйилди (коммит 706f54e), жадвали `rp-archive` (ҳар 5 дақиқа) 25.12 да эганинг «ҳа»си билан қўйилди. Биринчи марта 8 та файл юборилиб, ҳажми текширилди; қолганлари тахминан 3,5 соатда тушади. Гуруҳдаги «Архив» мавзуси ҳали қилинмаган.

- **Жадвал «Учет бизнеса» кўринишида (25.12, эганинг «Ҳа, ўтказ»и билан):** иккала Google жадвалда 19.12 нусхадаги 23 та варақ (Hisobchi_log қўшилмади), эски кўринишнинг захира нусхалари 1-ҳисоб Drive'ида. Скрипт v2 (`tools/google-sheet/Code.gs`, коммит 3060c36) фақат пул катакларини тўлдиради: 2026 декабрдан бошлаб ойлик варақ (Карта/Нал, «Сумма» формуласи ҳар кунда), машина харажатлари 35-қатордан, «Расходы» ой блоки, «Год» қатори. Эски ойлар 19.12 нусхадагидек. Янги машина/уй ойлик варақ охирига устун бўлиб қўшилади. 2-жадвалда 3060c36 версияси турибди; 1-жадвалда олдинги v2 (0c0b708) турибди, «Итог» жами қаторидаги янги устун учун формула бу ой қўлда тузатилди, кейин эга скриптни 1-жадвалга ҳам қайта қўяди. 25.12 23:51 (Тошкент) иккала жадвалга юбориш ўтди, «Год» декабр иккаласида бир хил.

## Кейинги қадамлар (тартиб билан)

- Эга қоидаси (27.12): бот ҳар ҳужжатни албатта ўқисин, бир усулда чиқмаса бошқасида, маълумотни аниқ ёзсин. Ҳужжат ўқиш аниқлигини текшириш алоҳида босқич (эганинг «ҳа»си керак).

0. **PR 55 (фақат синов файли, эга «Кейин» деди 26.12):** `tests/group.mjs` да «қайта саралаш» синови баъзан тушарди (тасодифий UUID `00bad` дан олдин сараланарди). Тузатиш тармоқда `claude/test-resort-flaky`, текширув ўтган, эганинг «ҳа»сидан кейин main'га қўшилади.

1. **2-босқич (гуруҳ қисми):** чек нусхаси Rent_Manzul гуруҳидаги «Архив» мавзусига ҳам тушсин.
2. **3-босқич:** `rp-backups` даги файл нусхалари каналга кўчсин, тиклаш синалсин, кейин Supabase'дан олинсин.
3. **4-босқич (бот қисми):** ботга келган катта расмлар ҳам сиқилсин, асли каналда қолсин.
4. **5-босқич:** эски катта расмлар сиқилсин (асли каналда текширилгандан кейин).
5. **6-босқич:** чеклар Supabase'да 2 ой, кейин каналда қолади; тўлов ёзуви базада қолади. Ҳужжатлар ўзи ўчмайди.
6. **Истаган пайтда Excel тугмаси (эга «ҳа» деди):** ботда/иловада тугма, `sheetx.ts` орқали 1-жадвалнинг Excel'и дарров келади. Аввал режа ва расм кўрсатилади.
8. **Компьютер дастури (режа):** Google жадвални компьютерда алоҳида Excel файлга нусхалаш. Эганинг «ҳа»сидан кейин.
