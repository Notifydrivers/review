// src/components/dashboard/VehiclesPanel.tsx
"use client";

import { useState } from "react";
import {
  Icon,
  StatusBadge,
  StickerPreview,
  EmptyState,
} from "@/components/dashboard/DashboardShared";
import {
  formatDateGB,
  getStickerLabel,
} from "@/lib/dashboard-utils";
import type { Panel, Vehicle, ToastTone, VehicleAlertSettings } from "@/types/dashboard";

export function VehiclesPanel({
  vehicles,
  onAddVehicle,
  onSwitchPanel,
  onSetOrderVehicleId,
  onCopy,
  onShowToast,
  onSaveVehicleAlerts,
  onActivateVehicle,
}: {
  vehicles: Vehicle[];
  onAddVehicle: () => void;
  onSwitchPanel: (panel: Panel) => void;
  onSetOrderVehicleId: (id: string) => void;
  onCopy: (text: string) => void;
  onShowToast: (message: string, tone: ToastTone) => void;
  onSaveVehicleAlerts: (vehicleId: string, settings: VehicleAlertSettings) => Promise<void>;
  onActivateVehicle: (vehicleId: string, qrCode: string) => Promise<void>;
}) {
  // Per-vehicle alert form state — keyed by vehicleId
  const [alertForms, setAlertForms] = useState<Record<string, VehicleAlertSettings>>({});
  const [savingAlerts, setSavingAlerts] = useState<Record<string, boolean>>({});
  const [activationCodes, setActivationCodes] = useState<Record<string, string>>({});
  const [activating, setActivating] = useState<Record<string, boolean>>({});

  function getAlertForm(vehicle: Vehicle): VehicleAlertSettings {
    return alertForms[vehicle.id] ?? {
      alertPhone:        vehicle.alertPhone,
      alertChannel:      vehicle.alertChannel,
      quietHoursEnabled: vehicle.quietHoursEnabled,
      quietHoursStart:   vehicle.quietHoursStart,
      quietHoursEnd:     vehicle.quietHoursEnd,
    };
  }

  function updateAlertForm(vehicleId: string, updates: Partial<VehicleAlertSettings>) {
    setAlertForms((prev) => ({
      ...prev,
      [vehicleId]: { ...getAlertForm(vehicles.find((v) => v.id === vehicleId)!), ...updates },
    }));
  }

  async function handleSaveAlerts(vehicle: Vehicle) {
    setSavingAlerts((prev) => ({ ...prev, [vehicle.id]: true }));
    try {
      await onSaveVehicleAlerts(vehicle.id, getAlertForm(vehicle));
      onShowToast("Alert settings saved", "success");
    } catch {
      onShowToast("Failed to save alert settings", "error");
    } finally {
      setSavingAlerts((prev) => ({ ...prev, [vehicle.id]: false }));
    }
  }

  async function handleActivate(vehicle: Vehicle) {
    const code = activationCodes[vehicle.id]?.trim().toUpperCase();
    if (!code) {
      onShowToast("Please enter your QR activation code.", "error");
      return;
    }
    setActivating((prev) => ({ ...prev, [vehicle.id]: true }));
    try {
      await onActivateVehicle(vehicle.id, code);
      onShowToast("Vehicle activated successfully!", "success");
    } catch {
      onShowToast("Activation failed. Check your QR code and try again.", "error");
    } finally {
      setActivating((prev) => ({ ...prev, [vehicle.id]: false }));
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-indigo-600">
            Vehicles
          </p>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-950 md:text-3xl">
            Manage vehicle protection
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Each vehicle has its own alert number, QR sticker, and plan status.
            Up to 5 vehicles per account.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddVehicle}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-5 py-3 text-sm font-black text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl"
        >
          <Icon name="add_circle" className="text-base" /> Add vehicle
        </button>
      </div>

      {/* Vehicles list */}
      {vehicles.length === 0 ? (
        <EmptyState
          icon="directions_car"
          title="No vehicles linked"
          message="Add a vehicle to start using NotifyDrivers."
          action={
            <button
              type="button"
              onClick={onAddVehicle}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-black text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <Icon name="add_circle" className="text-base" /> Add vehicle
            </button>
          }
        />
      ) : (
        <div className="space-y-5">
          {vehicles.map((vehicle, index) => {
            const alertForm    = getAlertForm(vehicle);
            const isSaving     = savingAlerts[vehicle.id] ?? false;
            const isActivating = activating[vehicle.id] ?? false;
            const activationCode = activationCodes[vehicle.id] ?? "";

            return (
              <div
                key={vehicle.id}
                className="rounded-[1.5rem] border border-slate-200 bg-white shadow-sm"
              >
                {/* ── Vehicle header + stats ── */}
                <div className="p-6">
                  <div className="flex flex-col gap-5 lg:flex-row">
                    <div className="flex-1">

                      {/* Header */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-4">
                          <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                            vehicle.isPrimary || index === 0
                              ? "bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 shadow-lg shadow-indigo-200"
                              : "border border-slate-200 bg-slate-50"
                          }`}>
                            <Icon
                              name="directions_car"
                              filled
                              className={`text-2xl ${vehicle.isPrimary || index === 0 ? "text-white" : "text-slate-500"}`}
                            />
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-mono text-lg font-black tracking-[2px] text-slate-900">
                                {vehicle.plate}
                              </p>
                              {vehicle.isPrimary || index === 0 ? (
                                <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-indigo-600">
                                  Primary
                                </span>
                              ) : null}
                              {vehicle.isActivated ? (
                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-emerald-600">
                                  Active
                                </span>
                              ) : (
                                <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-600">
                                  Awaiting activation
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {vehicle.nickname
                                ? `${vehicle.nickname} · ${vehicle.location}`
                                : vehicle.location}
                            </p>
                          </div>
                        </div>
                        <StatusBadge status={vehicle.plan.status} />
                      </div>

                      {/* Stats */}
                      <div className="mt-5 grid grid-cols-3 gap-3">
                        {([
                          { label: "Scans",   value: vehicle.stats.scans,   color: "text-indigo-700" },
                          { label: "Alerts",  value: vehicle.stats.alerts,  color: "text-emerald-700" },
                          { label: "Replies", value: vehicle.stats.replies, color: "text-slate-900" },
                        ] as const).map((stat) => (
                          <div key={stat.label} className="rounded-xl bg-slate-50 p-3 text-center">
                            <p className={`text-lg font-black ${stat.color}`}>{stat.value}</p>
                            <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                              {stat.label}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* Plan details */}
                      <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4">
                        {[
                          { label: "Start",   value: formatDateGB(vehicle.plan.startDate) },
                          { label: "Renewal", value: formatDateGB(vehicle.plan.renewalDate || vehicle.plan.nextChargeAt) },
                          { label: "Amount",  value: vehicle.plan.price },
                          { label: "Sticker", value: getStickerLabel(vehicle.sticker.status) },
                        ].map((item) => (
                          <div key={item.label} className="rounded-lg bg-slate-50 px-3 py-2">
                            <p className="font-semibold text-slate-400">{item.label}</p>
                            <p className="font-bold text-slate-800">{item.value}</p>
                          </div>
                        ))}
                      </div>

                      {/* Notify ID */}
                      <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                              Notify ID
                            </p>
                            <p className="mt-1 font-mono text-sm font-black tracking-wider text-slate-900">
                              {vehicle.isActivated ? vehicle.qrPublicRef : "••••••••••••"}
                            </p>
                          </div>
                          {vehicle.isActivated && (
                            <button
                              type="button"
                              onClick={() => onCopy(vehicle.qrPublicRef)}
                              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                            >
                              <Icon name="content_copy" className="text-base" />
                              Copy Notify ID
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Sticker preview */}
                    <div className="lg:w-[220px]">
                      {vehicle.isActivated ? (
                        <StickerPreview
                          plate={vehicle.plate}
                          qrPublicRef={vehicle.qrPublicRef}
                          status={vehicle.plan.status}
                        />
                      ) : (
                        <div className="relative overflow-hidden rounded-2xl border-2 border-dashed border-amber-200 bg-amber-50/50 p-4 text-center">
                          <Icon name="qr_code_2" className="text-4xl text-amber-300" />
                          <p className="mt-2 text-xs font-bold text-amber-600">
                            Activate your sticker to reveal QR
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => { onSetOrderVehicleId(vehicle.id); onSwitchPanel("billing"); }}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 py-2.5 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100"
                    >
                      <Icon name="shopping_bag" className="text-base" /> Order sticker
                    </button>
                    <button
                      type="button"
                      onClick={() => onShowToast("Connect your replacement sticker endpoint here.", "info")}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                      <Icon name="restart_alt" className="text-base" /> Replace sticker
                    </button>
                  </div>
                </div>

                {/* ── QR Activation section ── */}
                {!vehicle.isActivated && (
                  <div className="border-t border-amber-100 bg-amber-50/40 px-6 py-5">
                    <div className="flex items-center gap-2 mb-3">
                      <Icon name="credit_card" filled className="text-lg text-amber-600" />
                      <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-amber-700">
                        Activate your sticker
                      </p>
                    </div>
                    <p className="text-sm text-slate-500 mb-4">
                      Enter the QR activation code printed on your sticker and welcome letter.
                      This works like activating a new bank card.
                    </p>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <input
                        type="text"
                        value={activationCode}
                        onChange={(e) => setActivationCodes((prev) => ({
                          ...prev,
                          [vehicle.id]: e.target.value.toUpperCase(),
                        }))}
                        placeholder="e.g. NDSU-XXXX-XXXX-XXXX"
                        maxLength={24}
                        className="h-12 flex-1 rounded-2xl border border-amber-200 bg-white px-4 font-mono text-sm font-bold uppercase tracking-widest outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-100"
                      />
                      <button
                        type="button"
                        onClick={() => handleActivate(vehicle)}
                        disabled={isActivating || !activationCode.trim()}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-3 text-sm font-black text-white shadow-lg shadow-amber-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60"
                      >
                        <Icon
                          name={isActivating ? "progress_activity" : "check_circle"}
                          className={`text-base ${isActivating ? "animate-spin" : ""}`}
                        />
                        {isActivating ? "Activating…" : "Activate"}
                      </button>
                    </div>
                  </div>
                )}

                {/* ── Per-vehicle alert settings ── */}
                <div className={`border-t border-slate-100 px-6 py-5 ${!vehicle.isActivated ? "opacity-50 pointer-events-none" : ""}`}>
                  <div className="flex items-center gap-2 mb-3">
                    <Icon name="notifications_active" filled className="text-lg text-indigo-600" />
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-indigo-600">
                      Alert settings for this vehicle
                    </p>
                    {!vehicle.isActivated && (
                      <span className="ml-auto text-[10px] font-bold text-slate-400">
                        Activate sticker first
                      </span>
                    )}
                  </div>

                  {/* Alert channel */}
                  <div className="grid gap-3 sm:grid-cols-2 mb-4">
                    <button
                      type="button"
                      onClick={() => updateAlertForm(vehicle.id, { alertChannel: "whatsapp" })}
                      className={`rounded-2xl border-2 px-4 py-3 text-left transition ${
                        alertForm.alertChannel === "whatsapp"
                          ? "border-emerald-300 bg-emerald-50"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <p className="text-sm font-black text-slate-950">WhatsApp</p>
                      <p className="mt-0.5 text-xs text-slate-500">Fast, private mobile alerts.</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateAlertForm(vehicle.id, { alertChannel: "sms" })}
                      className={`rounded-2xl border-2 px-4 py-3 text-left transition ${
                        alertForm.alertChannel === "sms"
                          ? "border-indigo-300 bg-indigo-50"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <p className="text-sm font-black text-slate-950">SMS</p>
                      <p className="mt-0.5 text-xs text-slate-500">Reliable, no app needed.</p>
                    </button>
                  </div>

                  {/* Phone number */}
                  <label className="block mb-4">
                    <span className="mb-2 block text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-600">
                      Alert phone number for this vehicle
                    </span>
                    <input
                      type="tel"
                      value={alertForm.alertPhone}
                      onChange={(e) => updateAlertForm(vehicle.id, { alertPhone: e.target.value })}
                      placeholder="+44 7700 000000"
                      className="h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                    />
                  </label>

                  {/* Quiet hours */}
                  <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] mb-4">
                    <label className="block">
                      <span className="mb-2 block text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-600">
                        Quiet hours start
                      </span>
                      <input
                        type="time"
                        value={alertForm.quietHoursStart}
                        onChange={(e) => updateAlertForm(vehicle.id, { quietHoursStart: e.target.value })}
                        className="h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-600">
                        Quiet hours end
                      </span>
                      <input
                        type="time"
                        value={alertForm.quietHoursEnd}
                        onChange={(e) => updateAlertForm(vehicle.id, { quietHoursEnd: e.target.value })}
                        className="h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                      />
                    </label>
                    <label className="mt-8 inline-flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={alertForm.quietHoursEnabled}
                        onChange={(e) => updateAlertForm(vehicle.id, { quietHoursEnabled: e.target.checked })}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      Enable quiet hours
                    </label>
                  </div>

                  <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-6 text-slate-600">
                    Standard messaging or data charges from your mobile provider may apply.
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSaveAlerts(vehicle)}
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-black text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60"
                  >
                    <Icon
                      name={isSaving ? "progress_activity" : "save"}
                      className={`text-base ${isSaving ? "animate-spin" : ""}`}
                    />
                    {isSaving ? "Saving…" : "Save alert settings"}
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
