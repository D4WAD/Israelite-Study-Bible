#!/usr/bin/env bash
set -euo pipefail

# Reconcile dependencies from the merged package manifest and lockfile.
pnpm install --frozen-lockfile

# Add only the new development outbox; do not reconcile unrelated legacy tables.
NODE_ENV=development pnpm --filter @workspace/scripts run ensure-account-cleanup-dev

# The managed artifact workflows own builds and their PORT/BASE_PATH settings.
# Do not invoke the legacy root npm build or a full legacy schema push here.