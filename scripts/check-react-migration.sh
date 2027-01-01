#!/usr/bin/env bash
# Local/CI check only. Synthetic test fixtures, no deploy/SQL/live messages.
set -euo pipefail
cd "$(dirname "$0")/.."
node tests/react-inventory.cjs
(cd web && npm ci --no-audit --no-fund && npm run build && npm test)
node tests/version-preflight.cjs
git diff --exit-code -- r/rp-react.js
# Playwright required (npm install --no-save playwright@1.49.1; npx playwright install chromium).
for test in find-react add-react a8-shells-react gpswatch-react backup-profile-react btns-react daylist-react util-react hold-react faces-react owner-pay-react menu-react reports-react cashlist-react gantt-react calendar-react files-page-react ctlist-react tenant-react ho-page-react settings-react access-react invest-react invest-detail-react fines-page-react fleet-root-react driver-profile-react car-rent-react car-details-react car-overview-react car-act-react ncpanel-react profile-calendar-react ledger-react owner-dashboard-react home-modes-react home-classic-react rpdet-react mobile; do
  node "tests/$test.cjs"
done
node tests/driver-doc-slots.mjs
node tests/drvside-react.cjs
node tests/drvswipe.cjs
GANTT_FILE=legacy.html GANTT_WIDTH=390 GANTT_THEME=light node tests/gantt-react.cjs
GANTT_WIDTH=320 GANTT_THEME=dark node tests/gantt-react.cjs
GANTT_WIDTH=1280 GANTT_THEME=dark node tests/gantt-react.cjs
RPDET_FILE=legacy.html RPDET_WIDTH=390 RPDET_THEME=light node tests/rpdet-react.cjs
RPDET_WIDTH=320 RPDET_THEME=dark node tests/rpdet-react.cjs
RPDET_WIDTH=1280 RPDET_THEME=dark node tests/rpdet-react.cjs
mkdir -p shots
node tests/gpswatch.js
node tests/design.js
# Full CI: .github/workflows/check.yml + shot.yml; verify exact head before any release.
