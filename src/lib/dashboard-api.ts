// src/lib/dashboard-api.ts
// All API configuration and request logic for the dashboard.

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

export const API_ROUTES = {
  dashboard:      "/api/dashboard",
  vehicles:       "/api/dashboard/vehicles",
  profile:        "/api/dashboard/profile",
  alerts:         "/api/dashboard/alerts",
  orderSticker:   "/api/dashboard/orders/stickers",
  billingSetup:   "/api/dashboard/billing/setup",
  signOut:        "/api/auth/logout",
  deleteAccount:  "/api/account",
  // ── Per-vehicle endpoints (id appended at call site) ──────────
  vehicleAlerts:   "/api/dashboard/vehicles",  // PATCH /:id/alerts
  vehicleActivate: "/api/dashboard/vehicles",  // PATCH /:id/activate
};

export function buildApiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalisedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalisedPath}`;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const headers = new Headers(init.headers ?? {});
  const hasBody = init.body !== undefined && init.body !== null;
  if (hasBody && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const response = await fetch(buildApiUrl(path), {
    ...init,
    credentials: "include",
    headers,
    cache: "no-store",
  });
 const isJson = response.headers
    .get("content-type")
    ?.includes("application/json");
  const payload = isJson
    ? await response.json().catch(() => null)
    : null;

  if (!response.ok) {
    const message =
      payload?.message ||
      payload?.error ||
      response.statusText ||
      "Something went wrong.";
    throw new ApiError(message, response.status);
  }

  if (payload && typeof payload === "object" && "data" in payload) {
    return payload.data as T;
  }

  return (payload as T) ?? ({} as T);
}
