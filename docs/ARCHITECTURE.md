# ARCHITECTURE — Rental Pro қандай тузилган (28.12 ҳолати)

## Умумий расм

```
Телефон (Telegram Mini App) / веб-сайт
        │  index.html (+ r/rp-react.js), backend.js, sw.js
        ▼
Supabase (бир лойиҳа, Мумбай)
  ├─ Postgres: rp_docs (асосий маълумот), rp_receipts, rp_allowed, rp_profiles, rp_audit, rp_config ...
  ├─ Realtime: backend.js 'rp-<uid>' каналида postgres_changes (бошқа телефондаги ўзгариш дарҳол келади)
  ├─ Storage: расм, PDF, чеклар
  └─ Edge functions (Deno): ботлар ва таймерлар
        │
        ▼
Telegram: бот (ходим ва ҳайдовчилар), Rent_Manzul ёпиқ гуруҳи (мавзулар), архив канали
Google жадваллар (rp-sheet) → кунлик Excel архив каналига (rp-report)
```

## Илова (GitHub Pages, `main` тармоғидан)

| Файл | Вазифаси |
|---|---|
| `index.html` | Асосий илова (~870 КБ, битта файл, эски JS). Ҳозирги версия v328. |
| `web/src/*` → `r/rp-react.js` | React + TypeScript қисмлари (42 та, кодининг ~13%). 18.12 дан тўхтаган. Йиғиш: `cd web && npm ci && npm run build`. CI `r/` бир хиллигини текширади. |
| `legacy.html`, `legacy/` | Эски браузерлар учун нусха (`build-legacy.sh`). v327 дан кейин йиғилмаган. |
| `backend.js` | Supabase уланиши, Telegram орқали кириш, кэш, Realtime. Илова `window.claude.use('db'|...)` орқали чақиради. |
| `sw.js`, `manifest.webmanifest` | PWA (офлайн кэш, ўрнатиш). |
| `config.js` | Supabase манзили ва очиқ калит (махфий эмас). |
| `cardbar.js`, `nav.js`, `notif.js`, `report.js`, `pdf.js`, `xl.js`, `camera.js`, `mrz.js`, `vdoc.js`, `lock.js` | Ёрдамчи модуллар. |

Вақт: илова `rpTashkentDate()` орқали Asia/Tashkent кунини олади, кун алмашганини дақиқада бир текширади.

## Маълумотлар (`rp_docs`)

Ҳар ёзув: `user_id`, `coll` (тўплам), `id`, `data` (JSON), `updated_at`. Асосий тўпламлар:

| coll | Нима |
|---|---|
| `ops` | Ҳамма пул ҳаракати: `type` (кирим/чиқим), `kind`, `amount`, `date`, `vehicle`, `rental`, `method`, `void` (бекор қилинган), `src`, `history`. Тўлов ва харажат шу ерда. |
| `rentals` | Ижаралар (машина ↔ ҳайдовчи, нарх, бошланиш/тугаш, танаффус). |
| `vehicles`, `drivers`, `properties` | Машиналар, ҳайдовчилар, уйлар. |
| `documents`, `permits` | Ҳужжат файллари; ишончнома/жавобгарлик муддатлари. |
| `pending` | Тасдиқ кутаётган ёзувлар. |
| `fines`, `payouts`, `investors`, `contracts`, `acts`, `gnotes`, `history`, `settings`, `tasks` | Қолганлари. |

Бошқа жадваллар:
- `rp_receipts` — ботга келган чеклар: `status` (pending/approved/rejected), `amount`, `paid_date`, `txn`, `fingerprint`, `decided_at`. **Ким қарор қилгани сақланмайди** (BUGS.md).
- `rp_allowed` — ходимлар: `tg_id`, `role` (owner/user), `can_approve`, `report`, `note`.
- `rp_audit` — «🕓 Ким ўзгартирди» журнали (`rp_docs` даги триггер ёзади).
- `rp_config` — созламалар ва навбатлар (калит-қиймат).
- `rp_backup_*` — қўлда олинган захира жадваллари.

## Edge функциялар (`supabase/functions`)

| Функция | Вазифаси |
|---|---|
| `rp-hook` | Telegram webhook олди қатлами: жарима скриншоти, суғурта/техкўрик, ишончнома PDF |
| `rp-hook2` | Ҳайдовчи ҳужжатлари, ходим тугмалари, харажат чеклари |
| `rp-bot` | Асосий бот: чеклар, баланс, кунлик хабар, захира |
| `rp-group` | Rent_Manzul гуруҳи мавзулари ва карточкалари |
| `rp-auth` | Telegram орқали иловага кириш |
| `rp-mcp` | MCP сервери (ҳар одамга алоҳида калит) |
| `rp-gpswatch` | GPS кузатувчи, тезлик >100 огоҳлантириши |
| `rp-remind`, `rp-pdfreport`, `rp-report`, `rp-sheet`, `rp-archive`, `rp-errdigest`, `rp-sendfile`, `rp-pdf`, `rp-tgphoto` | Таймерлар, ҳисоботлар, архив, ёрдамчилар |
| `_shared/*` | Умумий код: `actor.js` (ким қилди), `change.js` (ўзгаришни сўраш), `permit.js`, `doctype.js`, `pdf.js`, `auditfmt.js`, `safe.ts` |

Функциялар GitHub'даги аниқ коммитга боғланади: сервердаги `index.ts` фақат `raw.githubusercontent.com/.../<коммит>/...` ни импорт қилади. Орқага қайтиш = олдинги коммитни кўрсатувчи версияни қайта қўйиш (нусхалари `/mnt/project-files/rental-pro/backups/`).
Олиб ташланган функциялар: `supabase/functions/REMOVED.md`.

## Ходимлар ва ваколатлар (28.12 эга)

- Бекзод — раҳбар.
- Муҳаммадали — иш юритувчи, чекларни тасдиқловчи. Manzul — унинг иккинчи аккаунти (битта одам).
- Дилмурод — дастурни ривожлантирувчи ва назорат қилувчи.
- Ҳозирги базада ҳали эски ҳолат (BUGS.md): тўртала ходим тасдиқлай олади.
