---
name: Deployment advisory freshness
description: Handling stale no-fix metadata in publish dependency security reports.
---

Verify the current official upstream advisory and available package releases before treating a deployment report's “no fix available” as definitive.

**Why:** A publish report marked the Capacitor iOS advisory as having no fix, although the official advisory already listed patched releases. Updating the existing platform package preserved native support and cleared the critical finding.

**How to apply:** For package-firewall failures, check the official advisory's affected and patched ranges, install a compatible patched release through the normal package manager, update the deployment lockfile, and verify the resolved tree. Do not bypass the firewall or remove a platform merely because the report's remediation metadata is stale.
