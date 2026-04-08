// src/components/dashboard/DashboardShared.tsx
// Shared UI components used across all dashboard panels.

"use client";

import type { ReactNode } from "react";
import type { VehiclePlanStatus, StickerStatus } from "@/types/dashboard";
import { ORDER_STEPS } from "@/lib/dashboard-utils";

// ── Icon ──────────────────────────────────────────────────────

export function Icon({
  name,
  filled,
  className = "",
}: {
  name: string;
  filled?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`material-symbols-outlined ${className}`}
      style={filled ? { fontVariationSettings: "'FILL' 1" } : undefined}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}

// ── StatusBadge ───────────────────────────────────────────────

export function StatusBadge({
  status,
  label,
}: {
  status: string;
  label?: string;
}) {
  const map: Record<string, string> = {
    active:     "border-emerald-200 bg-emerald-50 text-emerald-700",
    pending:    "border-amber-200 bg-amber-50 text-amber-700",
    paused:     "border-slate-200 bg-slate-100 text-slate-700",
    expired:    "border-rose-200 bg-rose-50 text-rose-700",
    processing: "border-amber-200 bg-amber-50 text-amber-700",
    printed:    "border-indigo-200 bg-indigo-50 text-indigo-700",
    shipped:    "border-indigo-200 bg-indigo-50 text-indigo-700",
    delivered:  "border-emerald-200 bg-emerald-50 text-emerald-700",
    cancelled:  "border-rose-200 bg-rose-50 text-rose-700",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-bold capitalize ${
        map[status] ?? "border-slate-200 bg-slate-50 text-slate-600"
      }`}
    >
      {label ?? status.replace(/_/g, " ")}
    </span>
  );
}

// ── SummaryCard ───────────────────────────────────────────────

export function SummaryCard({
  icon,
  label,
  value,
  meta,
}: {
  icon: string;
  label: string;
  value: string;
  meta: string;
}) {
  return (
    <div className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700">
          <Icon name={icon} filled className="text-2xl" />
        </div>
        <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
          {label}
        </span>
      </div>
      <p className="mt-4 text-2xl font-black tracking-tight text-slate-950">
        {value}
      </p>
      <p className="mt-1 text-xs text-slate-500">{meta}</p>
    </div>
  );
}

// ── StatusChip ────────────────────────────────────────────────

export function StatusChip({
  icon,
  label,
  value,
  color,
}: {
  icon: string;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5">
      <Icon name={icon} filled className={`text-lg ${color}`} />
      <div className="min-w-0">
        <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
          {label}
        </p>
        <p className="truncate text-[12px] font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );
}

// ── StickerPreview ────────────────────────────────────────────

export function StickerPreview({
  plate,
  qrPublicRef,
  status,
}: {
  plate: string;
  qrPublicRef: string;
  status: VehiclePlanStatus;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-indigo-200/70 bg-gradient-to-br from-indigo-50 via-white to-fuchsia-50/20 p-4">
      <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-indigo-100/30" />
      <div className="absolute -bottom-3 -left-3 h-12 w-12 rounded-full bg-fuchsia-100/20" />

      <div className="relative flex items-center gap-3.5">
        <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 shadow-lg shadow-indigo-200/50">
          <Icon name="qr_code_2" filled className="text-2xl text-white" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[15px] font-black tracking-[2.5px] text-slate-900">
            {plate}
          </p>
          <p className="font-mono mt-0.5 text-[10px] font-bold tracking-wider text-indigo-600">
            {qrPublicRef}
          </p>
          <div className="mt-1.5 flex items-center gap-1.5">
            <span
              className={`inline-block h-1.5 w-1.5 rounded-full ${
                status === "active"
                  ? "bg-emerald-500"
                  : status === "pending"
                    ? "bg-amber-500"
                    : status === "paused"
                      ? "bg-slate-500"
                      : "bg-rose-500"
              }`}
            />
            <span className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-500">
              {status === "active"
                ? "Protected"
                : status === "pending"
                  ? "Awaiting activation"
                  : status === "paused"
                    ? "Paused"
                    : "Expired"}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-indigo-100/60 pt-2">
        <span className="text-[8px] font-bold uppercase tracking-[0.15em] text-slate-400">
          NotifyDrivers UK
        </span>
        <span className="text-[8px] font-bold uppercase tracking-[0.15em] text-indigo-400">
          Linked to your QR sticker
        </span>
      </div>
    </div>
  );
}

// ── SetupProgress ─────────────────────────────────────────────

export function SetupProgress({
  steps,
}: {
  steps: { label: string; done: boolean }[];
}) {
  const completed = steps.filter((step) => step.done).length;
  const percentage = Math.round((completed / steps.length) * 100);

  return (
    <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-indigo-600">
            Setup Progress
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {completed} of {steps.length} steps complete
          </p>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-indigo-100 bg-indigo-50 text-sm font-black text-indigo-700">
          {percentage}%
        </div>
      </div>

      <div className="mb-5 mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 transition-all duration-700"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="space-y-2.5">
        {steps.map((step, index) => (
          <div key={step.label} className="flex items-center gap-3">
            <div
              className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full ${
                step.done
                  ? "bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-white"
                  : "border-2 border-slate-200 bg-white text-slate-400"
              }`}
            >
              {step.done ? (
                <Icon name="check" className="text-sm" />
              ) : (
                <span className="text-[10px] font-bold">{index + 1}</span>
              )}
            </div>
            <span
              className={`text-sm ${
                step.done ? "font-semibold text-slate-800" : "text-slate-400"
              }`}
            >
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── OrderTracker ──────────────────────────────────────────────

export function OrderTracker({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {ORDER_STEPS.map((label, index) => (
        <div key={label} className="flex flex-1 flex-col items-center">
          <div className="flex w-full items-center">
            {index > 0 && (
              <div
                className={`h-0.5 flex-1 ${
                  index <= currentStep ? "bg-indigo-500" : "bg-slate-200"
                }`}
              />
            )}
            <div
              className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                index < currentStep
                  ? "bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-white"
                  : index === currentStep
                    ? "border-2 border-indigo-500 bg-indigo-50 text-indigo-700"
                    : "border-2 border-slate-200 bg-white text-slate-400"
              }`}
            >
              {index < currentStep ? (
                <Icon name="check" className="text-sm" />
              ) : (
                index + 1
              )}
            </div>
            {index < ORDER_STEPS.length - 1 && (
              <div
                className={`h-0.5 flex-1 ${
                  index < currentStep ? "bg-indigo-500" : "bg-slate-200"
                }`}
              />
            )}
          </div>
          <span
            className={`mt-1.5 text-[8px] font-bold uppercase tracking-wider ${
              index <= currentStep ? "text-indigo-600" : "text-slate-400"
            }`}
          >
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}

// ── EmptyState ────────────────────────────────────────────────

export function EmptyState({
  icon,
  title,
  message,
  action,
}: {
  icon: string;
  title: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-[1.5rem] border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
      <Icon name={icon} className="text-4xl text-slate-300" />
      <p className="mt-3 text-lg font-black text-slate-600">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{message}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

// ── LoadingShell ──────────────────────────────────────────────

export function LoadingShell() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.08),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(217,70,239,0.06),transparent_26%),linear-gradient(180deg,#f8fafc_0%,#eef2ff_50%,#f8fafc_100%)]">
      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-44 rounded-[1.75rem] bg-white/70" />
          <div className="grid gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-32 rounded-[1.5rem] bg-white/70" />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="h-80 rounded-[1.5rem] bg-white/70" />
            <div className="h-80 rounded-[1.5rem] bg-white/70" />
          </div>
        </div>
      </div>
    </div>
  );
}
