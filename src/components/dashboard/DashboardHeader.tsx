// src/components/dashboard/DashboardHeader.tsx
// Mobile top bar for the dashboard — logo, hamburger menu, account avatar.

"use client";

import Link from "next/link";
import { Icon } from "@/components/dashboard/DashboardShared";
import type { Panel } from "@/types/dashboard";
import Image from "next/image";
export function DashboardHeader({
  initials,
  sidebarOpen,
  onToggleSidebar,
  onSwitchPanel,
}: {
  initials: string;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onSwitchPanel: (panel: Panel) => void;
}) {
  return (
    <header className="sticky top-0 z-50 flex h-[68px] items-center justify-between border-b border-slate-200/70 bg-white/95 px-4 backdrop-blur-xl sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 lg:hidden"
          aria-label={sidebarOpen ? "Close navigation" : "Open navigation"}
        >
          <Icon
            name={sidebarOpen ? "close" : "menu"}
            className="text-xl"
          />
        </button>
       <Link href="/" className="flex items-center gap-2.5">
  <Image
  src="/logo.webp"
  alt="NotifyDrivers"
  width={300}
  height={243}
  style={{ height: "38px", width: "auto" }}
  priority
/>
  <span className="text-2xl font-black tracking-tighter text-gradient">
    NotifyDrivers
  </span>
</Link>
        
      </div>
      <button
        type="button"
        onClick={() => onSwitchPanel("alerts")}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-xs font-black text-white shadow-md shadow-indigo-200 transition hover:shadow-lg"
        aria-label="Open account settings"
      >
        {initials}
      </button>
    </header>
  );
}
