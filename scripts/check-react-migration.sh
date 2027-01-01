#!/usr/bin/env bash
# Local/CI check only. Synthetic test fixtures, no deploy/SQL/live messages.
set -euo pipefail
cd "$(dirname "$0")/.."
node tests/react-inventory.cjs
(cd web && npm ci --no-audit --no-fund && npm run build && npm test)
node tests/version-preflight.cjs
git diff --exit-code -- r/rp-react.js
# Playwright required (npm install --no-save playwright@1.49.1; npx playwright install chromium).
for test in find-react add-react a8-shells-react gpswatch-react backup-profile-react btns-react daylist-react util-react hold-react faces-react owner-pay-react menu-react reports-react cashlist-react gantt-react rpdet-react mobile; do
  node "tests/$test.cjs"
done
mkdir -p shots
node tests/gpswatch.js
node tests/design.js
# Full CI: .github/workflows/check.yml + shot.yml; verify exact head before any release.
