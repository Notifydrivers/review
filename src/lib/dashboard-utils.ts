// src/lib/dashboard-utils.ts
// All constants, helper functions, and local data builders for the dashboard.

import { normalizeVehicleReg } from "@/lib/storage";
import { getVehicles, getOrders, getProfileExtras, saveVehicles } from "@/lib/storage";
import { migrateLegacyScopedData } from "@/lib/storage";
import { ApiError } from "@/lib/dashboard-api";
import type { StoredAccount } from "@/lib/storage";
import type {
  ProfileExtras,
  Vehicle,
  Order,
  DashboardData,
  DashboardSummary,
  RecentActivity,
  VehiclePlanStatus,
  StickerStatus,
  OrderStatus,
  Panel,
} from "@/types/dashboard";

// ── Constants ──────────────────────────────────────────────────

export const DEFAULT_PROFILE: ProfileExtras = {
  dob:      "",
  address:  "",
  city:     "",
  postcode: "",
  country:  "GB",
};
export const ADDITIONAL_VEHICLE_PRICE = "£3.99 / month";
export const STICKER_PRICE = "£4.99";

export const NAV_ITEMS: { panel: Panel; icon: string; label: string }[] = [
  { panel: "overview",  icon: "dashboard",            label: "Overview" },
  { panel: "vehicles",  icon: "directions_car",        label: "Vehicles" },
  { panel: "alerts",    icon: "notifications_active",  label: "Alerts & Profile" },
  { panel: "billing",   icon: "receipt_long",          label: "Billing" },
];

export const COUNTRY_OPTIONS = [
  { code: "GB", label: "United Kingdom" },
  { code: "IE", label: "Ireland" },
  { code: "FR", label: "France" },
  { code: "DE", label: "Germany" },
  { code: "ES", label: "Spain" },
  { code: "IT", label: "Italy" },
  { code: "NL", label: "Netherlands" },
  { code: "BE", label: "Belgium" },
  { code: "PT", label: "Portugal" },
  { code: "AT", label: "Austria" },
  { code: "CH", label: "Switzerland" },
  { code: "SE", label: "Sweden" },
  { code: "NO", label: "Norway" },
  { code: "DK", label: "Denmark" },
  { code: "FI", label: "Finland" },
  { code: "PL", label: "Poland" },
  { code: "US", label: "United States" },
  { code: "CA", label: "Canada" },
  { code: "AU", label: "Australia" },
  { code: "NZ", label: "New Zealand" },
] as const;

export const ORDER_STEPS = [
  "Processing",
  "Printed",
  "Shipped",
  "Delivered",
] as const;

export const STRIPE_PAYMENT_LINK_URL =
  process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK_URL?.trim() ?? "";
export const STRIPE_BILLING_PORTAL_URL =
  process.env.NEXT_PUBLIC_STRIPE_BILLING_PORTAL_URL?.trim() ?? "";

// ── Utility functions ──────────────────────────────────────────

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function getInitials(name?: string | null): string {
  if (!name) return "ND";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "ND"
  );
}

export function normalisePlate(input: string): string {
  return input.replace(/\s+/g, " ").trim().toUpperCase();
}

export function formatDateGB(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTimeShort(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function getOrderStepIndex(status: string): number {
  if (status === "printed")   return 1;
  if (status === "shipped")   return 2;
  if (status === "delivered") return 3;
  return 0;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError)  return error.message;
  if (error instanceof Error)     return error.message;
  return "Something went wrong. Please try again.";
}

export function getStickerLabel(status: StickerStatus): string {
  const map: Record<StickerStatus, string> = {
    not_ordered: "Not ordered",
    ordered:     "Ordered",
    in_transit:  "In transit",
    delivered:   "Delivered",
    replaced:    "Replaced",
  };
  return map[status];
}

export function getVehicleIdentityBadgeLabel(status: VehiclePlanStatus): string {
  const map: Record<VehiclePlanStatus, string> = {
    active:  "Active",
    pending: "Activation pending",
    paused:  "Paused",
    expired: "Expired",
  };
  return map[status];
}

export function getVehicleIdentityMessage(status: VehiclePlanStatus): string {
  const map: Record<VehiclePlanStatus, string> = {
    active:  "Your vehicle is live for private contact alerts.",
    pending: "Your vehicle is being prepared for private contact alerts.",
    paused:  "Private contact alerts are currently paused for this vehicle.",
    expired: "Your vehicle is not currently active for private contact alerts.",
  };
  return map[status];
}

export function getRecentScanValue(lastScanAt?: string | null): string {
  return lastScanAt ? formatDateTimeShort(lastScanAt) : "No scans yet";
}

export function getPlanStatusValue(status: VehiclePlanStatus): string {
  const map: Record<VehiclePlanStatus, string> = {
    active:  "Active",
    pending: "Not active yet",
    paused:  "Paused",
    expired: "Expired",
  };
  return map[status];
}

export function getStickerActionLabel(status: StickerStatus): string {
  if (status === "not_ordered") return "Order sticker";
  return "Order replacement sticker";
}

export function getNotifyId(accountId?: string | null): string {
  return String(accountId ?? "").trim();
}

export function normaliseVehiclePlanStatus(value: unknown): VehiclePlanStatus {
  if (
    value === "active" ||
    value === "pending" ||
    value === "paused" ||
    value === "expired"
  ) {
    return value;
  }
  return "pending";
}

export function normaliseOrderStatus(value: unknown): OrderStatus {
  if (
    value === "processing" ||
    value === "printed" ||
    value === "shipped" ||
    value === "delivered" ||
    value === "cancelled"
  ) {
    return value;
  }
  return "processing";
}

export function isApiUnavailableError(error: unknown): boolean {
  if (error instanceof ApiError) {
    return [404, 405, 500, 501, 502, 503, 504].includes(error.status);
  }
  return error instanceof TypeError;
}

// ── Local data builders ────────────────────────────────────────

export function buildLocalVehicleRecord(
  plate: string,
  accountId: string,
  location: string,
  nickname?: string | null,
  isPrimary = false
) {
  return {
    id:          `veh_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    plate:       normalizeVehicleReg(plate) || "UNKNOWN",
    location,
    nickname:    nickname || null,
    createdAt:   new Date().toISOString(),
    isPrimary,
    qrRef:       accountId,
    qrPublicRef: getNotifyId(accountId),
    isActivated:       false,
    qrToken:           null,
    alertPhone:        "",
    alertChannel:      "" as const,
    quietHoursEnabled: false,
    quietHoursStart:   "22:00",
    quietHoursEnd:     "07:00",
    plan: {
      price:        "£3.99/mo",
      status:       "pending",
      startDate:    new Date().toISOString(),
      endDate:      null,
      renewalDate:  null,
      nextChargeAt: null,
    },
    sticker: {
      status:        "not_ordered",
      lastOrderedAt: null,
    },
    stats: {
      scans:       0,
      alerts:      0,
      replies:     0,
      lastScanAt:  null,
      lastAlertAt: null,
    },
  };
}
export function mapLocalVehicle(
  rawVehicle: Record<string, any>,
  orderList: Record<string, any>[],
  index: number,
  accountId: string
): Vehicle {
  const latestOrder =
    orderList.find((order) => order.vehicleId === rawVehicle.id) ?? null;
  const stickerStatus = rawVehicle?.sticker?.status
    ? (rawVehicle.sticker.status as StickerStatus)
    : latestOrder
      ? "ordered"
      : "not_ordered";

 return {
    id:           String(rawVehicle.id ?? `veh_local_${index}`),
    plate:        String(rawVehicle.plate ?? "UNKNOWN"),
    location:     String(rawVehicle.location ?? "United Kingdom"),
    qrPublicRef:  getNotifyId(accountId),
    qrPreviewUrl: rawVehicle.qrPreviewUrl ?? null,
    nickname:     rawVehicle.nickname ?? null,
    createdAt:    rawVehicle.createdAt ?? null,
    isPrimary:    Boolean(rawVehicle.isPrimary) || index === 0,
    isActivated:  Boolean(rawVehicle.isActivated) ?? false,
    qrToken:      rawVehicle.qrToken ?? null,
    alertPhone:        String(rawVehicle?.alertPhone ?? ""),
    alertChannel:      (rawVehicle?.alertChannel ?? "") as import("@/types/dashboard").AlertPreference,
    quietHoursEnabled: Boolean(rawVehicle?.quietHoursEnabled ?? false),
    quietHoursStart:   String(rawVehicle?.quietHoursStart ?? "22:00"),
    quietHoursEnd:     String(rawVehicle?.quietHoursEnd ?? "07:00"),
    plan: {
      price:        String(rawVehicle?.plan?.price ?? "£3.99/mo"),
      status:       normaliseVehiclePlanStatus(rawVehicle?.plan?.status),
      startDate:    rawVehicle?.plan?.startDate ?? null,
      endDate:      rawVehicle?.plan?.endDate ?? null,
      renewalDate:  rawVehicle?.plan?.renewalDate ?? null,
      nextChargeAt: rawVehicle?.plan?.nextChargeAt ?? null,
    },
    sticker: {
      status:        stickerStatus,
      lastOrderedAt: rawVehicle?.sticker?.lastOrderedAt ?? latestOrder?.date ?? null,
    },
    stats: {
      scans:       Number(rawVehicle?.stats?.scans ?? 0),
      alerts:      Number(rawVehicle?.stats?.alerts ?? 0),
      replies:     Number(rawVehicle?.stats?.replies ?? 0),
      lastScanAt:  rawVehicle?.stats?.lastScanAt ?? null,
      lastAlertAt: rawVehicle?.stats?.lastAlertAt ?? null,
    },
  };
}

export function mapLocalOrder(rawOrder: Record<string, any>): Order {
  return {
    orderId:      String(rawOrder.orderId ?? `ORD-${Date.now()}`),
    vehicleId:    String(rawOrder.vehicleId ?? ""),
    plate:        String(rawOrder.plate ?? "UNKNOWN"),
    date:         String(rawOrder.date ?? new Date().toISOString()),
    status:       normaliseOrderStatus(rawOrder.status),
    amount:       String(rawOrder.amount ?? STICKER_PRICE),
    courier:      rawOrder.courier ?? null,
    trackingCode: rawOrder.trackingCode ?? null,
    invoiceUrl:   rawOrder.invoiceUrl ?? null,
  };
}

export function buildLocalDashboard(
  sessionAccount: StoredAccount,
  vehicleSnapshot?: Record<string, any>[],
  orderSnapshot?: Record<string, any>[],
  profileSnapshot?: Partial<ProfileExtras>
): DashboardData {
  migrateLegacyScopedData(sessionAccount.accountId);

  let rawVehicles =
    (vehicleSnapshot ??
      (getVehicles(sessionAccount.accountId) as Record<string, any>[])) ?? [];

  const rawOrders = (
    (orderSnapshot ??
      (getOrders(sessionAccount.accountId) as Record<string, any>[])) ?? []
  ).map((order) => ({ ...order }));

  const rawProfile = {
    ...DEFAULT_PROFILE,
    ...((profileSnapshot ??
      (getProfileExtras(sessionAccount.accountId) as Partial<ProfileExtras>)) ??
      {}),
  };

  if (rawVehicles.length === 0 && (sessionAccount as any).vehicleReg) {
    rawVehicles = [
      buildLocalVehicleRecord(
        String((sessionAccount as any).vehicleReg),
        sessionAccount.accountId,
        "United Kingdom",
        null,
        true
      ),
    ];
    saveVehicles(sessionAccount.accountId, rawVehicles as any);
  }

  const vehicles = rawVehicles.map((vehicle, index) =>
    mapLocalVehicle(vehicle, rawOrders, index, sessionAccount.accountId)
  );
  const orders = rawOrders.map(mapLocalOrder);

  const summary: DashboardSummary = {
    totalVehicles:   vehicles.length,
    activeVehicles:  vehicles.filter((v) => v.plan.status === "active").length,
    totalScans:      vehicles.reduce((sum, v) => sum + v.stats.scans, 0),
    totalAlerts:     vehicles.reduce((sum, v) => sum + v.stats.alerts, 0),
    totalReplies:    vehicles.reduce((sum, v) => sum + v.stats.replies, 0),
    latestOrderStatus: orders[0]?.status ?? null,
  };

  const activity: RecentActivity[] = [];

  if (vehicles[0]) {
    activity.push({
      id:        `vehicle-${vehicles[0].id}`,
      label:     `Vehicle ${vehicles[0].plate} is linked`,
      meta:      vehicles[0].plan.status === "active"
        ? "Service is live"
        : "Awaiting activation",
      timestamp: vehicles[0].createdAt ?? new Date().toISOString(),
      icon:      "directions_car",
    });
  }

  if (orders[0]) {
    activity.push({
      id:        `order-${orders[0].orderId}`,
      label:     `Sticker order ${orders[0].orderId}`,
      meta:      `${orders[0].plate} · ${orders[0].status}`,
      timestamp: orders[0].date,
      icon:      "receipt_long",
    });
  }

  const primaryVehicleAlert = vehicles[0]?.alertChannel;
  if (primaryVehicleAlert) {
    activity.push({
      id:        "alert-pref",
      label:     "Alert preference configured",
      meta:      primaryVehicleAlert === "whatsapp" ? "WhatsApp" : "SMS",
      timestamp: new Date().toISOString(),
      icon:      "notifications_active",
    });
  }

  return {
    account: {
      accountId: sessionAccount.accountId,
      fullName:  sessionAccount.fullName,
      email:     sessionAccount.email,
      createdAt: (sessionAccount as any).createdAt ?? null,
    },
    vehicles,
    orders,
    profile: rawProfile,
    activity,
    summary,
  };
}
