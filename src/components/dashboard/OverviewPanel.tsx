// src/components/dashboard/OverviewPanel.tsx
"use client";

import {
  Icon,
  StatusBadge,
  SummaryCard,
  StatusChip,
  StickerPreview,
  SetupProgress,
  EmptyState,
} from "@/components/dashboard/DashboardShared";
import {
  getGreeting,
  getVehicleIdentityBadgeLabel,
  getVehicleIdentityMessage,
  getRecentScanValue,
  getStickerLabel,
  getPlanStatusValue,
  getStickerActionLabel,
  formatDateTimeShort,
} from "@/lib/dashboard-utils";
import type {
  Panel,
  Vehicle,
  DashboardSummary,
  RecentActivity,
} from "@/types/dashboard";

export function OverviewPanel({
  firstName,
  summary,
  primaryVehicle,
  recentActivity,
  setupSteps,
  setupComplete,
  onAddVehicle,
  onSwitchPanel,
  onSetOrderVehicleId,
  onRefresh,
}: {
  firstName: string;
  summary: DashboardSummary;
  primaryVehicle: Vehicle | null;
  recentActivity: RecentActivity[];
  setupSteps: { label: string; done: boolean }[];
  setupComplete: boolean;
  onAddVehicle: () => void;
  onSwitchPanel: (panel: Panel) => void;
  onSetOrderVehicleId: (id: string) => void;
  onRefresh: () => void;
}) {
  return (
    <div className="space-y-6">
      {/* Hero card */}
      <div className="overflow-hidden rounded-[1.75rem] border border-white/70 bg-gradient-to-br from-white via-indigo-50/40 to-fuchsia-50/20 p-6 shadow-sm lg:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-indigo-600">
              Dashboard Overview
            </p>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-950 md:text-3xl">
              {getGreeting()}, {firstName}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-500">
              Manage private vehicle contact settings, QR protection, order
              fulfilment, and account data from one secure place.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onAddVehicle}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-5 py-3 text-sm font-black text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <Icon name="add_circle" className="text-base" /> Add vehicle
            </button>
            <button
              type="button"
              onClick={() => onSwitchPanel("billing")}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
            >
              <Icon name="shopping_bag" className="text-base" /> Order sticker
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <StatusChip
            icon="shield"
            label="Vehicle status"
            value={`${summary.activeVehicles}/${summary.totalVehicles} active`}
            color="text-emerald-600"
          />
          <StatusChip
  icon="notifications_active"
  label="Alerts"
  value={
    primaryVehicle?.alertChannel
      ? primaryVehicle.alertChannel === "whatsapp"
        ? "WhatsApp"
        : "SMS"
      : "Not set"
  }
  color={
    primaryVehicle?.alertChannel
      ? "text-indigo-600"
      : "text-slate-400"
  }
/>
          <StatusChip
            icon="qr_code_2"
            label="Scans"
            value={`${summary.totalScans}`}
            color="text-indigo-600"
          />
          <StatusChip
            icon="receipt_long"
            label="Latest order"
            value={
              summary.latestOrderStatus
                ? summary.latestOrderStatus
                : "No orders"
            }
            color={
              summary.latestOrderStatus
                ? "text-emerald-600"
                : "text-slate-400"
            }
          />
        </div>
      </div>

      {/* Setup progress */}
      {!setupComplete && setupSteps.length > 0 ? (
        <SetupProgress steps={setupSteps} />
      ) : null}

      {/* Summary cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon="directions_car"
          label="Vehicles"
          value={`${summary.totalVehicles}`}
          meta="Linked to your account"
        />
        <SummaryCard
          icon="qr_code_scanner"
          label="Scans"
          value={`${summary.totalScans}`}
          meta="Total QR scans received"
        />
        <SummaryCard
          icon="campaign"
          label="Alerts"
          value={`${summary.totalAlerts}`}
          meta="Private notifications sent"
        />
        <SummaryCard
          icon="reply"
          label="Replies"
          value={`${summary.totalReplies}`}
          meta="Driver responses received"
        />
      </div>

      {/* Vehicle identity + activity */}
      <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
        {/* Vehicle identity */}
        <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-indigo-600">
                Your vehicle
              </p>
              <h2 className="mt-2 text-xl font-black text-slate-950">
                Vehicle identity
              </h2>
            </div>
            {primaryVehicle ? (
              <StatusBadge
                status={primaryVehicle.plan.status}
                label={getVehicleIdentityBadgeLabel(primaryVehicle.plan.status)}
              />
            ) : null}
          </div>

          {primaryVehicle ? (
            <div className="mt-5 space-y-5">
              <StickerPreview
                plate={primaryVehicle.plate}
                qrPublicRef={primaryVehicle.qrPublicRef}
                status={primaryVehicle.plan.status}
              />

              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 px-4 py-3">
                <p className="text-xs font-semibold text-slate-600">
                  {getVehicleIdentityMessage(primaryVehicle.plan.status)}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-indigo-700">
                  Your Notify ID is the same code used for your account and QR sticker.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                    Recent scans
                  </p>
                  <p className="mt-2 text-sm font-bold text-slate-900">
                    {getRecentScanValue(primaryVehicle.stats.lastScanAt)}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                    Sticker status
                  </p>
                  <p className="mt-2 text-sm font-bold text-slate-900">
                    {getStickerLabel(primaryVehicle.sticker.status)}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                    Plan status
                  </p>
                  <p className="mt-2 text-sm font-bold text-slate-900">
                    {getPlanStatusValue(primaryVehicle.plan.status)}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => onSwitchPanel("vehicles")}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Manage vehicles
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSetOrderVehicleId(primaryVehicle.id);
                    onSwitchPanel("billing");
                  }}
                  className="flex-1 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100"
                >
                  {getStickerActionLabel(primaryVehicle.sticker.status)}
                </button>
              </div>

              <p className="text-xs text-slate-500">
                Your personal contact details stay private when someone scans your sticker.
              </p>
            </div>
          ) : (
            <div className="mt-5">
              <EmptyState
                icon="directions_car"
                title="No vehicle linked yet"
                message="Add your first vehicle to activate your Notify ID and start receiving private contact alerts."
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
            </div>
          )}
        </div>

        {/* Recent activity */}
        <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-indigo-600">
                Recent activity
              </p>
              <h2 className="mt-2 text-xl font-black text-slate-950">
                Account timeline
              </h2>
            </div>
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
              aria-label="Refresh dashboard"
            >
              <Icon name="refresh" className="text-lg" />
            </button>
          </div>

          {recentActivity.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                icon="timeline"
                title="No activity yet"
                message="Orders, alerts, scans, and fulfilment updates will appear here."
              />
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {recentActivity.slice(0, 6).map((item) => (
                <div key={item.id} className="flex gap-3">
                  <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                    <Icon name={item.icon} filled className="text-lg" />
                  </div>
                  <div className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <p className="text-sm font-bold text-slate-900">
                      {item.label}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{item.meta}</p>
                    <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                      {formatDateTimeShort(item.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
