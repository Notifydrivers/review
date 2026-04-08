// src/app/dashboard/error.tsx
// Catches runtime errors specifically in the dashboard
"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[NotifyDrivers] Dashboard error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.08),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(217,70,239,0.06),transparent_26%),linear-gradient(180deg,#f8fafc_0%,#eef2ff_50%,#f8fafc_100%)] flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center">

        <div className="flex justify-center mb-8">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/logo.webp"
              alt="NotifyDrivers"
              style={{ height: "42px", width: "auto" }}
            />
            <span className="text-2xl font-black text-gradient tracking-tighter">
              NotifyDrivers
            </span>
          </Link>
        </div>

        <div className="rounded-[1.5rem] border border-rose-200 bg-white p-8 shadow-sm">
          <div className="flex justify-center mb-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-100">
              <span className="material-symbols-outlined text-3xl text-rose-500">
                error
              </span>
            </div>
          </div>
          <h1 className="text-xl font-black text-slate-950 tracking-tight mb-3">
            Dashboard error
          </h1>
          <p className="text-slate-500 text-sm leading-relaxed mb-6">
            Something went wrong loading your dashboard. Your data is safe.
            Try refreshing or signing back in.
          </p>

          <div className="flex flex-col gap-3">
            <button
              onClick={reset}
              className="w-full rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 py-3 text-sm font-black text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5"
            >
              Try again
            </button>
            <Link
              href="/signup"
              className="w-full rounded-xl border border-slate-200 bg-white py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
            >
              Sign in again
            </Link>
            <Link
              href="/"
              className="text-sm font-semibold text-indigo-600 hover:underline"
            >
              Back to homepage
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
