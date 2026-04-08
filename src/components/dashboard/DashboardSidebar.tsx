// src/components/dashboard/DashboardSidebar.tsx
// Left navigation sidebar for the dashboard.

"use client";

import Link from "next/link";
import { Icon } from "@/components/dashboard/DashboardShared";
import { NAV_ITEMS } from "@/lib/dashboard-utils";
import type { Panel, DashboardAccount, DashboardSummary } from "@/types/dashboard";

export function DashboardSidebar({
  account,
  summary,
  initials,
  activePanel,
  sidebarOpen,
  signingOut,
  onSwitchPanel,
  onCloseSidebar,
  onSignOut,
}: {
  account: DashboardAccount;
  summary: DashboardSummary;
  initials: string;
  activePanel: Panel;
  sidebarOpen: boolean;
  signingOut: boolean;
  onSwitchPanel: (panel: Panel) => void;
  onCloseSidebar: () => void;
  onSignOut: () => void;
}) {
  return (
    <aside
      className={`fixed left-0 top-[68px] z-40 h-[calc(100dvh-68px)] w-[280px] border-r border-slate-200/70 bg-white/95 px-5 py-6 backdrop-blur-xl transition-transform duration-300 lg:sticky lg:top-[68px] lg:block lg:translate-x-0 ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      }`}
      aria-label="Dashboard navigation"
    >
      {/* User info card */}
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-50/50 to-fuchsia-50/30 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-sm font-black text-white shadow-lg shadow-indigo-200">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-black text-slate-900">
              {account.fullName}
            </p>
            <p className="mt-0.5 font-mono text-[11px] font-semibold tracking-wider text-slate-500">
              {account.accountId}
            </p>
          </div>
        </div>
        <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          {summary.activeVehicles} active of {summary.totalVehicles} vehicle
          {summary.totalVehicles !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Navigation */}
      <nav className="mt-6 space-y-1" aria-label="Primary">
      
        {NAV_ITEMS.map((item) => (
          <button
            key={item.panel}
            type="button"
            onClick={() => onSwitchPanel(item.panel)}
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
              activePanel === item.panel
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600 hover:bg-slate-50"
            }`}
            aria-current={activePanel === item.panel ? "page" : undefined}
          >
            <Icon
              name={item.icon}
              filled={activePanel === item.panel}
              className={`text-lg ${
                activePanel === item.panel ? "text-indigo-600" : ""
              }`}
            />
            {item.label}
          </button>
        ))}
      </nav>

      {/* Help box */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-slate-500">
          Need help?
        </p>
        <Link
          href="/contact"
          className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-indigo-700"
        >
          Contact support{" "}
          <Icon name="arrow_forward" className="text-sm" />
        </Link>
      </div>

      {/* Sign out */}
      <button
        type="button"
        onClick={onSignOut}
        disabled={signingOut}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-600 transition hover:bg-rose-100 disabled:opacity-70"
      >
        <Icon
          name={signingOut ? "progress_activity" : "logout"}
          className={`text-base ${signingOut ? "animate-spin" : ""}`}
        />
        {signingOut ? "Signing out…" : "Sign out"}
      </button>
    </aside>
  );
}
