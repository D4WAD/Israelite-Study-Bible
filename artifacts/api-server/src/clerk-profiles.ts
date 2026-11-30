import { clerkClient } from "@clerk/express";

type Profile = { firstName: string | null; lastName: string | null; email: string | null; profileImageUrl: string | null };
const cache = new Map<string, { value: Profile | null; until: number }>();
export function forgetClerkProfile(id: string) { cache.delete(id); }

// Community/recipient/admin lists need OTHER people's identity, which cannot
// come from the requester's JWT. Batch those explicit display reads, outside
// the authentication bridge. Never write Clerk identity to users columns.
export async function clerkProfiles(ids: string[]) {
  const unique = [...new Set(ids.filter(Boolean))];
  const missing = unique.filter(id => (cache.get(id)?.until ?? 0) < Date.now());
  for (let i = 0; i < missing.length; i += 100) {
    const batch = missing.slice(i, i + 100);
    const native = batch.filter(id => id.startsWith("user_"));
    const legacy = batch.filter(id => !id.startsWith("user_"));
    const found = [
      ...(native.length ? (await clerkClient.users.getUserList({ userId: native, limit: 100 })).data : []),
      ...(legacy.length ? (await clerkClient.users.getUserList({ externalId: legacy, limit: 100 })).data : []),
    ];
    for (const id of batch) cache.set(id, { value: null, until: Date.now() + 60_000 });
    for (const user of found) {
      cache.set(user.externalId ?? user.id, { until: Date.now() + 60_000, value: {
        firstName: user.firstName, lastName: user.lastName,
        email: user.primaryEmailAddress?.emailAddress ?? null, profileImageUrl: user.imageUrl,
      } });
    }
    // Bound the cache, which contains display identity only, never credentials.
    if (cache.size > 2000) for (const key of [...cache.keys()].slice(0, cache.size - 2000)) cache.delete(key);
  }
  return new Map(unique.map(id => [id, cache.get(id)?.value ?? null]));
}

export async function withDisplayProfiles<T extends Record<string, any>>(
  rows: T[], idField: string, nameField: string, imageField: string,
) {
  const profiles = await clerkProfiles(rows.map(row => row[idField]).filter(value => typeof value === "string"));
  return rows.map(row => {
    const profile = profiles.get(row[idField]);
    return profile ? { ...row,
      [nameField]: [profile.firstName, profile.lastName].filter(Boolean).join(" ") || profile.email || "ISB Reader",
      [imageField]: profile.profileImageUrl,
      ...(nameField === "name" ? { email: profile.email } : {}),
    } : row;
  });
}
