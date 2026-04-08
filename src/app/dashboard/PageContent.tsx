"use client";

import Link from "next/link";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  SESSION_KEY,
  deleteAccountCompletely,
  getOrders,
  getProfileExtras,
  getSessionAccount,
  getVehicles,
  normalizeVehicleReg,
  removeStorage,
  saveOrders,
  saveProfileExtras,
  saveVehicles,
} from "@/lib/storage";
import { signOut } from "@/lib/auth.service";
import { copyToClipboard } from "@/lib/storage";
import { apiRequest, ApiError } from "@/lib/dashboard-api";
import { API_ROUTES } from "@/lib/dashboard-api";
import {
  DEFAULT_PROFILE,
  buildLocalDashboard,
  getInitials,
  isApiUnavailableError,
  getErrorMessage,
  normalisePlate,
  getNotifyId,
} from "@/lib/dashboard-utils";
import type {
  Panel,
  DataMode,
  ToastTone,
  DashboardData,
  ProfileExtras,
  Vehicle,
  Order,
  DashboardSummary,
  RecentActivity,
  VehicleMutationResponse,
  ProfileMutationResponse,
  OrderMutationResponse,
  BillingSetupResponse,
  DashboardResponse,
  VehicleAlertSettings,
} from "@/types/dashboard";
import { LoadingShell, Icon } from "@/components/dashboard/DashboardShared";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { OverviewPanel } from "@/components/dashboard/OverviewPanel";
import { VehiclesPanel } from "@/components/dashboard/VehiclesPanel";
import { AlertsPanel } from "@/components/dashboard/AlertsPanel";
import { BillingPanel } from "@/components/dashboard/BillingPanel";

export default function PageContent() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [initialError, setInitialError] = useState("");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [dataMode, setDataMode] = useState<DataMode>("api");
  const [activePanel, setActivePanel] = useState<Panel>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [profileForm, setProfileForm] = useState<ProfileExtras>(DEFAULT_PROFILE);
  const [profileDirty, setProfileDirty] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: ToastTone } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dashboardAbortRef = useRef<AbortController | null>(null);
  const addVehicleInputRef = useRef<HTMLInputElement>(null);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [newPlate, setNewPlate] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newNickname, setNewNickname] = useState("");
  const [orderVehicleId, setOrderVehicleId] = useState("");

  const [savingProfile, setSavingProfile] = useState(false);
  const [addingVehicle, setAddingVehicle] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const [settingUpBilling, setSettingUpBilling] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: string;
    tone: "default" | "danger";
    confirmLabel: string;
    onConfirm: () => Promise<void> | void;
  } | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const account   = dashboard?.account   ?? null;
  const vehicles  = dashboard?.vehicles  ?? [];
  const orders    = dashboard?.orders    ?? [];

  const firstName = useMemo(
    () => account?.fullName?.trim().split(/\s+/)[0] ?? "",
    [account]
  );

  const initials = useMemo(
    () => getInitials(account?.fullName),
    [account]
  );

  const primaryVehicle = useMemo(
    () => vehicles.find((v) => v.isPrimary) ?? vehicles[0] ?? null,
    [vehicles]
  );

  const recentActivity = useMemo<RecentActivity[]>(() => {
    if (dashboard?.activity?.length) return dashboard.activity;
    return [];
  }, [dashboard]);

  const summary = useMemo<DashboardSummary>(
    () =>
      dashboard?.summary ?? {
        totalVehicles:  vehicles.length,
        activeVehicles: vehicles.filter((v) => v.plan.status === "active").length,
        totalScans:     vehicles.reduce((s, v) => s + v.stats.scans, 0),
        totalAlerts:    vehicles.reduce((s, v) => s + v.stats.alerts, 0),
        totalReplies:   vehicles.reduce((s, v) => s + v.stats.replies, 0),
        latestOrderStatus: orders[0]?.status ?? null,
      },
    [dashboard, vehicles, orders]
  );

 const setupSteps = useMemo(
  () => [
    { label: "Account created",         done: true },
    { label: "Vehicle linked",          done: vehicles.length > 0 },
    { label: "Alert preference set",    done: vehicles.some((v) => Boolean(v.alertChannel)) },
    { label: "Sticker ordered",         done: orders.length > 0 },
    { label: "Delivery details filled", done: Boolean(profileForm.address) },
  ],
  [vehicles, orders, profileForm]
);

  const setupComplete = useMemo(
    () => setupSteps.every((s) => s.done),
    [setupSteps]
  );

  // ── Toast ──────────────────────────────────────────────────────
  const showToast = useCallback((message: string, tone: ToastTone = "info") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, tone });
    toastTimerRef.current = setTimeout(() => setToast(null), 4000);
  }, []);

  // ── Confirm dialog ─────────────────────────────────────────────
  const openConfirm = useCallback(
    (config: {
      title: string;
      message: string;
      tone?: "default" | "danger";
      confirmLabel: string;
      onConfirm: () => Promise<void> | void;
    }) => {
      setConfirmState({
        tone: "default",
        ...config,
      });
    },
    []
  );

  // ── Apply dashboard data ───────────────────────────────────────
  const applyDashboard = useCallback((data: DashboardData) => {
    setDashboard(data);
    setProfileForm((prev) => ({ ...DEFAULT_PROFILE, ...data.profile, ...prev }));
    if (data.vehicles.length > 0 && !orderVehicleId) {
      setOrderVehicleId(data.vehicles[0].id);
    }
  }, [orderVehicleId]);

  // ── Load dashboard ─────────────────────────────────────────────
  const loadDashboard = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      dashboardAbortRef.current?.abort();
      dashboardAbortRef.current = new AbortController();

      try {
        const sessionAccount = await getSessionAccount();
        if (!sessionAccount) {
          router.replace("/signup");
          return;
        }

        try {
          const raw = await apiRequest<DashboardResponse>(API_ROUTES.dashboard);
          const data: DashboardData =
            raw && "dashboard" in raw ? raw.dashboard : (raw as DashboardData);
          applyDashboard(data);
          setDataMode("api");
          setInitialError("");
        } catch (error) {
          if (sessionAccount && isApiUnavailableError(error)) {
            try {
              const localDashboard = buildLocalDashboard(sessionAccount);
              applyDashboard(localDashboard);
              setDataMode("local");
              setInitialError("");
            } catch {
              setInitialError("Unable to load your dashboard data.");
            }
          } else {
            setInitialError(getErrorMessage(error));
          }
        }
      } finally {
        setLoading(false);
      }
    },
    [router, applyDashboard]
  );

  useEffect(() => {
    void loadDashboard();
    return () => dashboardAbortRef.current?.abort();
  }, [loadDashboard]);

  // ── Switch panel ───────────────────────────────────────────────
  const switchPanel = useCallback((panel: Panel) => {
    setActivePanel(panel);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // ── Copy ───────────────────────────────────────────────────────
  const handleCopy = useCallback(
    async (text: string) => {
      const ok = await copyToClipboard(text);
      showToast(ok ? "Copied to clipboard" : "Copy failed", ok ? "success" : "error");
    },
    [showToast]
  );

  // ── Save profile ───────────────────────────────────────────────
  const handleSaveProfile = useCallback(async () => {
    setSavingProfile(true);
    try {
      const sessionAccount = await getSessionAccount();
      if (!sessionAccount) return;

      if (dataMode === "local") {
        saveProfileExtras(sessionAccount.accountId, profileForm);
        setProfileDirty(false);
        showToast("Profile saved", "success");
        return;
      }
      const result = await apiRequest<ProfileMutationResponse>(
          API_ROUTES.profile,
      { method: "PATCH", body: JSON.stringify(profileForm) }
      );
      if (result.dashboard) applyDashboard(result.dashboard);
      setProfileDirty(false);
      showToast("Profile saved", "success");
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setSavingProfile(false);
    }
  }, [profileForm, dataMode, applyDashboard, showToast]);

  // ── Save alert settings ────────────────────────────────────────
  const handleSaveAlertSettings = useCallback(async () => {
  // Alert settings are now per-vehicle — handled by handleSaveVehicleAlerts
  // This function is kept as a no-op until fully removed in a later step
}, []);

  // ── Add vehicle ────────────────────────────────────────────────
  const handleAddVehicle = useCallback(async () => {
    const plate = normalisePlate(newPlate);
    if (!plate) {
      showToast("Please enter a valid vehicle registration.", "error");
      return;
    }
    setAddingVehicle(true);
    try {
      const sessionAccount = await getSessionAccount();
      if (!sessionAccount) return;

      if (dataMode === "local") {
        const current = getVehicles(sessionAccount.accountId) as unknown as Vehicle[];
        const next = [
          ...current,
          {
            id:          `veh_${Date.now()}`,
            plate,
            location:    newLocation || "United Kingdom",
            nickname:    newNickname || null,
            createdAt:   new Date().toISOString(),
            isPrimary:   current.length === 0,
            qrRef:       sessionAccount.accountId,
            qrPublicRef: getNotifyId(sessionAccount.accountId),
            isActivated:       false,
            qrToken:           null,
            alertPhone:        "",
            alertChannel:      "" as const,
            quietHoursEnabled: false,
            quietHoursStart:   "22:00",
            quietHoursEnd:     "07:00",
            plan: {
              price:        "£3.99/mo",
              status:       "pending" as const,
              startDate:    new Date().toISOString(),
              endDate:      null,
              renewalDate:  null,
              nextChargeAt: null,
            },
            sticker: { status: "not_ordered" as const, lastOrderedAt: null },
            stats:   { scans: 0, alerts: 0, replies: 0, lastScanAt: null, lastAlertAt: null },
          },
        ];
        saveVehicles(sessionAccount.accountId, next as any);
        const updated = buildLocalDashboard(sessionAccount);
        applyDashboard(updated);
        setShowAddVehicle(false);
        setNewPlate("");
        setNewLocation("");
        setNewNickname("");
        showToast("Vehicle added", "success");
        return;
      }
      const result = await apiRequest<VehicleMutationResponse>(
        API_ROUTES.vehicles,
        { method: "POST", body: JSON.stringify({ plate, location: newLocation, nickname: newNickname }) }
      );
      if (result.dashboard) applyDashboard(result.dashboard);
      setShowAddVehicle(false);
      setNewPlate("");
      setNewLocation("");
      setNewNickname("");
      showToast("Vehicle added", "success");
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setAddingVehicle(false);
    }
  }, [newPlate, newLocation, newNickname, dataMode, applyDashboard, showToast]);
  
// ── Save vehicle alert settings ────────────────────────────────
  const handleSaveVehicleAlerts = useCallback(async (
    vehicleId: string,
    settings: VehicleAlertSettings
  ) => {
    if (dataMode === "local") {
      const sessionAccount = await getSessionAccount();
      if (!sessionAccount) return;
      const current = getVehicles(sessionAccount.accountId) as unknown as Vehicle[];
      const updated = current.map((v) =>
        v.id === vehicleId ? { ...v, ...settings } : v
      );
      saveVehicles(sessionAccount.accountId, updated as any);
      const refreshed = buildLocalDashboard(sessionAccount);
      applyDashboard(refreshed);
      return;
    }
    const result = await apiRequest<VehicleMutationResponse>(
      `${API_ROUTES.vehicleAlerts}/${vehicleId}/alerts`,
      { method: "PATCH", body: JSON.stringify(settings) }
    );
    if (result.dashboard) applyDashboard(result.dashboard);
  }, [dataMode, applyDashboard]);

  // ── Activate vehicle ───────────────────────────────────────────
  const handleActivateVehicle = useCallback(async (
    vehicleId: string,
    qrCode: string
  ) => {
    if (dataMode === "local") {
      const sessionAccount = await getSessionAccount();
      if (!sessionAccount) return;
      const current = getVehicles(sessionAccount.accountId) as unknown as Vehicle[];
      const updated = current.map((v) =>
        v.id === vehicleId ? { ...v, isActivated: true, qrToken: qrCode } : v
      );
      saveVehicles(sessionAccount.accountId, updated as any);
      const refreshed = buildLocalDashboard(sessionAccount);
      applyDashboard(refreshed);
      return;
    }
   const result = await apiRequest<VehicleMutationResponse>(
      `${API_ROUTES.vehicleActivate}/${vehicleId}/activate`,
      { method: "PATCH", body: JSON.stringify({ qrCode }) }
    );
    if (result.dashboard) applyDashboard(result.dashboard);
  }, [dataMode, applyDashboard]);

  // ── Order sticker ──────────────────────────────────────────────
  const handleOrderSticker = useCallback(async () => {
    if (!orderVehicleId) {
      showToast("Please select a vehicle.", "error");
      return;
    }
    setOrdering(true);
    try {
      const sessionAccount = await getSessionAccount();
      if (!sessionAccount) return;

      if (dataMode === "local") {
        const currentOrders = getOrders(sessionAccount.accountId) as Order[];
        const vehicle = vehicles.find((v) => v.id === orderVehicleId);
        const newOrder: Order = {
          orderId:      `ORD-${Date.now()}`,
          vehicleId:    orderVehicleId,
          plate:        vehicle?.plate ?? "UNKNOWN",
          date:         new Date().toISOString(),
          status:       "processing",
          amount:       "£4.99",
          courier:      null,
          trackingCode: null,
          invoiceUrl:   null,
        };
        saveOrders(sessionAccount.accountId, [newOrder, ...currentOrders] as any);
        const updated = buildLocalDashboard(sessionAccount);
        applyDashboard(updated);
        showToast("Sticker order placed", "success");
        return;
      }
      const result = await apiRequest<OrderMutationResponse>(
        API_ROUTES.orderSticker,
        { method: "POST", body: JSON.stringify({ vehicleId: orderVehicleId }) }
      );
      if (result.redirectUrl) { window.location.href = result.redirectUrl; return; }
      if (result.dashboard) applyDashboard(result.dashboard);
      showToast("Sticker order placed", "success");
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setOrdering(false);
    }
  }, [orderVehicleId, vehicles, dataMode, applyDashboard, showToast]);

  // ── Payment setup ──────────────────────────────────────────────
  const handlePaymentSetup = useCallback(async () => {
    setSettingUpBilling(true);
    try {
      const result = await apiRequest<BillingSetupResponse>(
        API_ROUTES.billingSetup,
        { method: "POST" }
      );
      if (result.redirectUrl) window.location.href = result.redirectUrl;
      else showToast(result.message ?? "Billing setup ready.", "info");
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setSettingUpBilling(false);
    }
  }, [showToast]);

  // ── Sign out ───────────────────────────────────────────────────
  const handleSignOut = useCallback(async () => {
    setSigningOut(true);
    try {
      await signOut();
      router.replace("/signup");
    } catch {
      router.replace("/signup");
    }
  }, [router]);

  // ── Delete account ─────────────────────────────────────────────
  const handleDeleteAccount = useCallback(async () => {
    try {
      const sessionAccount = await getSessionAccount();
      if (sessionAccount) deleteAccountCompletely(sessionAccount.accountId);
      removeStorage(SESSION_KEY);
      router.replace("/");
    } catch {
      router.replace("/");
    }
  }, [router]);

  // ── Loading / error states ─────────────────────────────────────
  if (loading) return <LoadingShell />;

  if (initialError && !dashboard) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-sm text-center">
          <Icon name="error" className="text-4xl text-rose-400" />
          <p className="mt-4 text-lg font-black text-slate-800">{initialError}</p>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-3 text-sm font-bold text-white"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!account) return <LoadingShell />;

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.08),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(217,70,239,0.06),transparent_26%),linear-gradient(180deg,#f8fafc_0%,#eef2ff_50%,#f8fafc_100%)]">

      {/* Header */}
      <DashboardHeader
        initials={initials}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
        onSwitchPanel={switchPanel}
      />

      <div className="mx-auto flex max-w-[1400px]">

        {/* Sidebar overlay */}
        {sidebarOpen && (
          <button
            type="button"
            className="fixed inset-0 z-30 bg-slate-950/20 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          />
        )}

        {/* Sidebar */}
        <DashboardSidebar
          account={account}
          summary={summary}
          initials={initials}
          activePanel={activePanel}
          sidebarOpen={sidebarOpen}
          signingOut={signingOut}
          onSwitchPanel={switchPanel}
          onCloseSidebar={() => setSidebarOpen(false)}
          onSignOut={() =>
            openConfirm({
              title:        "Sign out",
              message:      "You will be signed out from your NotifyDrivers dashboard on this device.",
              confirmLabel: "Sign out",
              onConfirm:    handleSignOut,
            })
          }
        />

        {/* Main content */}
        <main className="min-h-[calc(100dvh-68px)] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-[980px]">

            {activePanel === "overview" && (
              <OverviewPanel
                firstName={firstName}
                summary={summary}
                primaryVehicle={primaryVehicle}
                recentActivity={recentActivity}
                setupSteps={setupSteps}
                setupComplete={setupComplete}
                onAddVehicle={() => setShowAddVehicle(true)}
                onSwitchPanel={switchPanel}
                onSetOrderVehicleId={setOrderVehicleId}
                onRefresh={() => void loadDashboard(true)}
              />
            )}

            {activePanel === "vehicles" && (
              <VehiclesPanel
                vehicles={vehicles}
                onAddVehicle={() => setShowAddVehicle(true)}
                onSwitchPanel={switchPanel}
                onSetOrderVehicleId={setOrderVehicleId}
                onCopy={(text) => void handleCopy(text)}
                onShowToast={showToast}
                onSaveVehicleAlerts={handleSaveVehicleAlerts}
                onActivateVehicle={handleActivateVehicle}
              />
            )}

            {activePanel === "alerts" && (
  <AlertsPanel
    account={account}
    profileForm={profileForm}
    profileDirty={profileDirty}
    savingProfile={savingProfile}
    onProfileChange={(updates) => {
      setProfileForm((prev) => ({ ...prev, ...updates }));
      setProfileDirty(true);
    }}
    onSaveProfile={handleSaveProfile}
    onCopy={(text) => void handleCopy(text)}
    onDeleteAccount={() =>
      openConfirm({
        title:        "Delete your account?",
        message:      "This is permanent and cannot be undone. Type DELETE in the box below to confirm.",
        tone:         "danger",
        confirmLabel: "DELETE",
        onConfirm:    handleDeleteAccount,
      })
    }
  />
)}

            {activePanel === "billing" && (
              <BillingPanel
                vehicles={vehicles}
                orders={orders}
                orderVehicleId={orderVehicleId}
                ordering={ordering}
                settingUpBilling={settingUpBilling}
                onSetOrderVehicleId={setOrderVehicleId}
                onOrderSticker={handleOrderSticker}
                onPaymentSetup={handlePaymentSetup}
              />
            )}

          </div>
        </main>
      </div>

      {/* Add vehicle modal */}
      {showAddVehicle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/25 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Add vehicle"
          onClick={(e) => { if (e.target === e.currentTarget) setShowAddVehicle(false); }}
        >
          <div className="w-full max-w-md rounded-[1.75rem] border border-white/70 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-indigo-600">
                  Add vehicle
                </p>
                <h2 className="mt-1 text-xl font-black text-slate-950">
                  Link a new vehicle
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddVehicle(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50"
              >
                <Icon name="close" className="text-xl" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <label className="block">
                <span className="mb-2 block text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-600">
                  Vehicle registration <span className="text-rose-500">*</span>
                </span>
                <input
                  ref={addVehicleInputRef}
                  type="text"
                  value={newPlate}
                  onChange={(e) => setNewPlate(e.target.value.toUpperCase())}
                  placeholder="AB12 CDE"
                  maxLength={10}
                  className="h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 font-mono text-sm font-bold uppercase tracking-widest outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-600">
                  Location
                </span>
                <input
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="United Kingdom"
                  className="h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-600">
                  Nickname <span className="font-normal text-slate-400">(optional)</span>
                </span>
                <input
                  type="text"
                  value={newNickname}
                  onChange={(e) => setNewNickname(e.target.value)}
                  placeholder="My car, Work van…"
                  className="h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </label>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setShowAddVehicle(false)}
                className="flex-1 rounded-xl border border-slate-200 bg-white py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleAddVehicle()}
                disabled={addingVehicle || !newPlate.trim()}
                className="flex-1 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 py-3 text-sm font-black text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 disabled:opacity-60"
              >
                {addingVehicle ? "Adding…" : "Add vehicle"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm dialog */}
{confirmState && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/25 p-4 backdrop-blur-sm"
    role="dialog"
    aria-modal="true"
  >
    <div className="w-full max-w-sm rounded-[1.75rem] border border-white/70 bg-white p-6 shadow-2xl">
      <div className="flex items-center gap-3 mb-4">
        {confirmState.tone === "danger" && (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-100">
            <Icon name="warning" filled className="text-xl text-rose-600" />
          </div>
        )}
        <h2 className="text-lg font-black text-slate-950">
          {confirmState.title}
        </h2>
      </div>
      <p className="text-sm text-slate-500">{confirmState.message}</p>
      {confirmState.tone === "danger" && (
        <input
          type="text"
          placeholder='Type DELETE to confirm'
          id="confirm-delete-input"
          className="mt-4 h-12 w-full rounded-2xl border border-rose-300 bg-white px-4 font-mono text-sm font-bold uppercase tracking-widest outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
        />
      )}
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={() => setConfirmState(null)}
          disabled={confirmBusy}
          className="flex-1 rounded-xl border border-slate-200 bg-white py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={confirmBusy}
          onClick={async () => {
            if (confirmState.tone === "danger") {
              const input = document.getElementById("confirm-delete-input") as HTMLInputElement;
              if (input?.value.trim().toUpperCase() !== "DELETE") {
                input?.focus();
                return;
              }
            }
            setConfirmBusy(true);
            try { await confirmState.onConfirm(); }
            finally {
              setConfirmBusy(false);
              setConfirmState(null);
            }
          }}
          className={`flex-1 rounded-xl py-3 text-sm font-black text-white transition disabled:opacity-60 ${
            confirmState.tone === "danger"
              ? "bg-rose-500 hover:bg-rose-600"
              : "bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600"
          }`}
        >
          {confirmBusy ? "Please wait…" : confirmState.confirmLabel}
        </button>
      </div>
    </div>
  </div>
)}

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full px-5 py-3 text-sm font-bold text-white shadow-xl transition-all ${
            toast.tone === "success"
              ? "bg-emerald-600"
              : toast.tone === "error"
                ? "bg-rose-500"
                : "bg-slate-800"
          }`}
        >
          {toast.message}
        </div>
      )}

    </div>
  );
}
