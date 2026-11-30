import { queryClient } from "./queryClient";

export async function clearAccountState(userId: string) {
  // Cancel first so late responses cannot repopulate the deleted account cache.
  await queryClient.cancelQueries();
  queryClient.clear();
  try {
    sessionStorage.clear();
    localStorage.removeItem(`isb-welcome-seen:${userId}`);
    for (const key of ["isb-location-enabled", "isb-location-lat", "isb-location-lng", "isb-push-auto-subscribed", "isb-push-opted-out"]) {
      localStorage.removeItem(key);
    }
  } catch { /* Storage can be disabled by the browser. */ }
  // Do not remove the public offline Bible library or browser app installation.
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    const subscription = await registration?.pushManager?.getSubscription();
    await subscription?.unsubscribe();
    for (const notification of await registration?.getNotifications() ?? []) notification.close();
  } catch { /* Server subscriptions are already revoked; local cleanup is best effort. */ }
}
