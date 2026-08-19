#!/usr/bin/env bash
set -euo pipefail

# Reconcile dependencies from the merged package manifest and lockfile.
npm install --no-audit --no-fund

# Catch build or bundling failures before workflow reconciliation restarts the app.
npm run build