#!/usr/bin/env bash
set -euo pipefail

# Reconcile dependencies from the merged package manifest and lockfile.
npm install --no-audit --no-fund

# Add only the new development outbox; do not reconcile unrelated legacy tables.
NODE_ENV=development npx tsx scripts/ensure-account-cleanup-dev.ts

# Catch build or bundling failures before workflow reconciliation restarts the app.
npm run build