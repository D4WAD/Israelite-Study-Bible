import { ReplitConnectors } from "@replit/connectors-sdk";

export class RevenueCatError extends Error {
  constructor(public status: number, method: string, path: string, type: string) {
    super(`RevenueCat ${method} ${path}: HTTP ${status} (${type})`);
  }
}

// Server-side maintenance scripts only. Never import into the web/iOS bundle.
export async function revenueCatRequest<T = any>(path: string, method = "GET", body?: unknown): Promise<T> {
  if (!path.startsWith("/v2/")) throw new Error("Expected a relative RevenueCat v2 API path");
  const response = await new ReplitConnectors().proxy("revenuecat", path, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({})) as { type?: string };
    throw new RevenueCatError(response.status, method, path, error.type || "request_failed");
  }
  return await response.json() as T;
}

export function revenueCatProjectPath() {
  const id = process.env.REVENUECAT_PROJECT_ID;
  if (!id) throw new Error("REVENUECAT_PROJECT_ID must be configured before running this script");
  return `/v2/projects/${encodeURIComponent(id)}`;
}

export async function revenueCatList(path: string): Promise<any[]> {
  const items: any[] = [];
  let next: string | null = `${path}?limit=100`;
  for (let page = 0; next && page < 20; page++) {
    if (!next.startsWith(path)) throw new Error("Unexpected RevenueCat pagination path");
    const response: { items: any[]; next_page?: string | null } = await revenueCatRequest(next);
    if (!Array.isArray(response.items)) throw new Error("Unexpected RevenueCat list response");
    items.push(...response.items);
    next = response.next_page || null;
  }
  if (next) throw new Error("RevenueCat pagination exceeded the maintenance-script safety limit");
  return items;
}
