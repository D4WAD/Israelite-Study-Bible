export function decodePushKey(value: string) {
  const padded = value + "=".repeat((4 - value.length % 4) % 4);
  const decoded = atob(padded.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(decoded, char => char.charCodeAt(0));
}

export async function registerPushSubscription(
  manager: PushManager,
  publicKey: string,
  save: (subscription: PushSubscriptionJSON) => Promise<void>,
) {
  const key = decodePushKey(publicKey);
  let subscription = await manager.getSubscription();
  const existingKey = subscription?.options.applicationServerKey;
  const matches = existingKey && new Uint8Array(existingKey).length === key.length &&
    new Uint8Array(existingKey).every((byte, index) => byte === key[index]);

  if (subscription && !matches) {
    if (!await subscription.unsubscribe()) {
      throw new Error("Could not reconnect notifications. Please try again.");
    }
    subscription = null;
  }
  subscription ??= await manager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: key,
  });
  // Browser permission alone is not proof the server registered this device.
  await save(subscription.toJSON());
}
