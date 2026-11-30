// Restoration sanitizes private caches/files without revoking device consent.
// Explicit sign-out/deletion still performs complete departure cleanup.
export type SessionCleanupReason = "restore" | "depart";
