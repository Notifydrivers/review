// src/types/dashboard.ts
// All shared TypeScript types for the dashboard.

export type Panel = "overview" | "vehicles" | "alerts" | "billing";
export type DataMode = "api" | "local";
export type ToastTone = "success" | "error" | "info";
export type AlertPreference = "whatsapp" | "sms" | "";
export type VehiclePlanStatus = "active" | "pending" | "paused" | "expired";
export type StickerStatus =
  | "not_ordered"
  | "ordered"
  | "in_transit"
  | "delivered"
  | "replaced";
export type OrderStatus =
  | "processing"
  | "printed"
  | "shipped"
  | "delivered"
  | "cancelled";

export type DashboardAccount = {
  accountId: string;
  fullName:  string;
  email:     string;
  createdAt?: string | null;
};

export type Vehicle = {
  id:           string;
  plate:        string;
  location:     string;
  qrPublicRef:  string;
  qrPreviewUrl?: string | null;
  nickname?:    string | null;
  createdAt?:   string | null;
  isPrimary?:   boolean;
  // ── QR activation ──────────────────────────────────────────────
  isActivated:  boolean;
  qrToken?:     string | null;   // assigned but hidden until activation
  // ── Per-vehicle alert settings ─────────────────────────────────
  alertPhone:         string;
  alertChannel:       AlertPreference;
  quietHoursEnabled:  boolean;
  quietHoursStart:    string;
  quietHoursEnd:      string;
  // ── Plan & sticker ─────────────────────────────────────────────
  plan: {
    price:        string;
    status:       VehiclePlanStatus;
    startDate?:   string | null;
    endDate?:     string | null;
    renewalDate?: string | null;
    nextChargeAt?:string | null;
  };
  sticker: {
    status:         StickerStatus;
    lastOrderedAt?: string | null;
  };
  stats: {
    scans:        number;
    alerts:       number;
    replies:      number;
    lastScanAt?:  string | null;
    lastAlertAt?: string | null;
  };
};

// ── Vehicle alert settings (used for PATCH /vehicles/:id/alerts) ──
export type VehicleAlertSettings = {
  alertPhone:        string;
  alertChannel:      AlertPreference;
  quietHoursEnabled: boolean;
  quietHoursStart:   string;
  quietHoursEnd:     string;
};

export type Order = {
  orderId:       string;
  vehicleId:     string;
  plate:         string;
  date:          string;
  status:        OrderStatus;
  amount:        string;
  courier?:      string | null;
  trackingCode?: string | null;
  invoiceUrl?:   string | null;
};

// ── ProfileExtras — delivery details only (alert settings moved to Vehicle) ──
export type ProfileExtras = {
  dob:      string;
  address:  string;
  city:     string;
  postcode: string;
  country:  string;
};

export type RecentActivity = {
  id:        string;
  label:     string;
  meta:      string;
  timestamp: string;
  icon:      string;
};

export type DashboardSummary = {
  totalVehicles:       number;
  activeVehicles:      number;
  totalScans:          number;
  totalAlerts:         number;
  totalReplies:        number;
  latestOrderStatus?:  OrderStatus | null;
};

export type DashboardData = {
  account:   DashboardAccount;
  vehicles:  Vehicle[];
  orders:    Order[];
  profile:   ProfileExtras;
  activity?: RecentActivity[];
  summary?:  DashboardSummary;
};

export type DashboardResponse = DashboardData | { dashboard: DashboardData };

export type VehicleMutationResponse = {
  dashboard?: DashboardData;
  vehicle?:   Vehicle;
  message?:   string;
};

export type ProfileMutationResponse = {
  dashboard?: DashboardData;
  profile?:   ProfileExtras;
  message?:   string;
};

export type OrderMutationResponse = {
  dashboard?:   DashboardData;
  order?:       Order;
  vehicle?:     Vehicle;
  redirectUrl?: string;
  message?:     string;
};

export type BillingSetupResponse = {
  redirectUrl?: string;
  message?:     string;
};
