# LOCK — ким ишлаяпти (тартиби: main'даги docs/HANDOFF.md)

holder: Claude
task: A2 — тўланган машинада кун бўйи конфетти ва яшил нур (docs/TASKS.md, docs/MODERNIZATION.md 2-бўлим)
branch: design-confetti
commit: 86f8d00
pr: 72 (қоралама, синов нусхаси, main'га қўшилмаган, жонли иловага чиқмаган)
since: 2026-12-28 21:00 Тошкент
updated: 2026-12-28 22:20 Тошкент

## Бажарилди
- A0 Топшириш тизими: PR 70, main'га қўшилган (1c2339b). AGENTS.md, docs/HANDOFF.md, TASKS, BUGS, CHANGELOG, ARCHITECTURE, TESTS, MODERNIZATION, PROGRESS.
- A1 Тўлов ҳолати ҳисоби: PR 71, main'га қўшилган (b81fa6c). paystatus.js + tests/paystatus.mjs (24/24), CI'да Node 22 қадами.
- A2 (жараёнда): paycf.js — карточка орқасига битта canvas (z-index -1, pointer-events none), фақат экрандагилар ҳаракатланади, 30 кадр, орқа фонда тўхтайди, «ҳаракатни камайтириш»да ҳаракатсиз. index.html да фақат 2 та script қатори, sw.js кэш рўйхатига 2 файл. tests/paycf.cjs (19 текширув, CI'да). tests/shot.js PAYDEMO, shot.yml да 360/412 скриншотлар.
- Скриншот натижаси: катта карточкада ва очилган машина карточкасида конфетти кўринади. Рўйхат қаторида (article.rp-listing) canvas бор ва чизилган, лекин расмда кўринмаяпти — сабаби текширилмоқда.

## Кейинги вазифа
1. Рўйхат қаторидаги конфетти кўринмаслигини тузатиш, скриншотларни қайта олиш.
2. PR 72 даги CI («Иловани текшириш», tests/paycf.cjs) натижасини текшириш.
3. Скриншотларни эгага кўрсатиш, «ҳа»сини олиш. Ундан кейин A3 (ҳамма тўлаганда катта байрам).

files: paycf.js, paystatus.js, index.html (2 script қатори), sw.js, tests/paycf.cjs, tests/shot.js, .github/workflows/check.yml, .github/workflows/shot.yml
