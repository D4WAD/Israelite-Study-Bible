import type { SessionCleanupReason } from "./session-cleanup-policy";

type Dependencies = {
  readScope: () => Promise<string | null>;
  scopeForOwner: (owner: string) => Promise<string>;
  disable: () => Promise<void>;
};

/** Preserve same-owner push consent across provider mounts and Clerk refreshes.
 * Reconcile only a verified owner (or confirmed sign-out), never "still loading".
 * Serialize departures so late restoration work cannot unlink a newer owner. */
export function createPushOwnershipLifecycle(deps: Dependencies) {
  let pending: Promise<void> = Promise.resolve();
  function enqueue(work: () => Promise<void>) {
    const next = pending.catch(() => {}).then(work);
    pending = next;
    return next;
  }
  return {
    cleanup(reason: SessionCleanupReason = "depart") {
      return reason === "restore" ? Promise.resolve() : enqueue(deps.disable);
    },
    restoreOwner(owner: string | null | undefined, isCurrent: () => boolean = () => true) {
      if (owner === undefined) return Promise.resolve(); // Clerk still restoring.
      return enqueue(async () => {
        const saved = await deps.readScope();
        const expected = owner === null ? null : await deps.scopeForOwner(owner);
        if (!isCurrent()) return;
        if (saved && saved !== expected) await deps.disable();
      });
    },
  };
}
