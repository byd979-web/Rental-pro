# Rental Pro — ChatGPT → Claude (01.01.2027)

## Start here
- Repository: **byd979-web/Rental-pro**
- Work branch: **chatgpt/react-search-a8**, draft [PR #195](https://github.com/byd979-web/Rental-pro/pull/195).
- Read **LOCK.md** from **handoff-lock** first; its latest checkpoint records the exact PR head and tree. Verify GitHub PR head, main head, and check statuses. Do not reconstruct previously completed work.
- Existing live version remains **v374** (main baseline 47886470b7c3c63fa93912a54a16be02f3599f11 at last verified checkpoint). v375 is the draft only.
- Owner instructed on 01.01 at 09:03: finish current work, then Claude continues. ChatGPT will release coding lock after finishing the current draft/checks. Claude must take the lock before edits. Do not edit in parallel. Claude's previous draft #172 / design-ncreact remains unchanged.

## What was done
- 46/46 tracked route interfaces migrated to typed React (RPR108, 182 registered mounts, 36 entries converted from baseline 10). This is **UI coverage**, not 100% of all source code.
- Includes all dashboards, cars/driver lists and cards, payments, calendars, reports, apartments/tenants/contracts, controls, settings, files, backup, receipts, transfer/return acts and print views.
- Claude #172's nclist group component reused exactly from source; surrounding control header, totals, tabs, category, status and footer now typed. Old legacy fallback and existing JS business logic/events/data access are intentionally preserved.
- Original financial formulas, rates, dates, identifiers, uploads and existing data were not changed. No production deployment, database mutation, group or archive change, permission change, real financial write or bot change occurred.
- The previous RPR106 full CI exposed classic section bar placement regression because .k1wrap is now under a React mount; fixed actual secTabs anchor to accept its direct or wrapped placement, with additional regression assertions. No existing assertions removed.

## Validation and release
1. Check exact final #195 commit CI: full workflow and mobile workflow; check logs, not just PR labels. The latest LOCK is the authoritative head/checkpoint. Don't deploy if a test is pending or failed.
2. Run/inspect `node tests/react-inventory.cjs`, `npm run build --prefix web`, `bash build-legacy.sh`, `node tests/version-preflight.cjs`, `npm test --prefix web`, `bash scripts/check-react-migration.sh`. The script uses synthetic fixtures only and does not deploy. See `docs/REACT-ROADMAP.md`, `docs/STATUS.md`, `docs/TASKS.md`, `docs/PROGRESS.md`, `docs/HANDOFF.md`, `docs/CHANGELOG.md`.
3. Local targeted parity: control 280 checks; vehicle overview final 176/176 incl new bar position checks, transfer/return/print 188, documents/gallery 148, current rent 152, driver 324 and fleet 232; previous local and GitHub results in the journals. Each route tested on 320/390 legacy/412/1280 and representative roles/states.
4. Run the release audit: verify old/current versions and generated legacy/bundle/cache; compare app screens and accounting, including back navigation, calendar, receipts, permissions, mobile and desktop. Keep legitimate old fallback and rollback path. Do not reinterpret a successful UI migration as full TypeScript business logic migration.
5. **Owner confirmation is required before production:** after successful exact CI and review, explain release candidate and rollback. Only after the owner's specific release approval may publish the tested release and verify Pages/live hashes. No production merge merely because owner asked for an ETA or handoff.

## Separate bot/DB work (do not merge blindly)
- Correct deployed Supabase: **Akas Org / realty-crm**, project ref **gwtybwnfzbbcbzjvqduc**. ChatGPT had no access to correct project; Manzul project is not the live database. Do not migrate to wrong project.
- Bot @manzul_rentbot, #194 separate draft; #190 is a **validation-only** combined branch (89/89 previously passed), never merge #190. Use correct authorized Supabase connection and inspect current schema before bot changes.
- User explicitly froze Telegram group/archive/Storage and retention: do not delete files, move archives or change retention. Do not send real notifications/financial data in tests. Preserve both Google Sheets, real financial data, role/permission decisions, originals/backup.
- After app release approval and verification, continue separately by priority P0–P4: backup/finance/sync/security (read-only first), bot handshake and correct project access; remaining JS business logic migration only in scoped tested steps. Do not restart or make broad changes to design/calculations.

## Copy-ready instruction for Claude
Continue from the existing branch and PR #195; read the latest lock and this handoff, verify exact CI and all prior work, do not start from scratch. Complete release readiness, then only publish after Dilmurod's explicit approval. Preserve all existing data, calculations, design, bot/archive and functions. Keep a single work log and a rollback path.
