// src/components/dashboard/AlertsPanel.tsx
"use client";

import { Icon } from "@/components/dashboard/DashboardShared";
import { COUNTRY_OPTIONS } from "@/lib/dashboard-utils";
import type { DashboardAccount, ProfileExtras } from "@/types/dashboard";

export function AlertsPanel({
  account,
  profileForm,
  profileDirty,
  savingProfile,
  onProfileChange,
  onSaveProfile,
  onCopy,
  onDeleteAccount,
}: {
  account: DashboardAccount;
  profileForm: ProfileExtras;
  profileDirty: boolean;
  savingProfile: boolean;
  onProfileChange: (updates: Partial<ProfileExtras>) => void;
  onSaveProfile: () => void;
  onCopy: (text: string) => void;
  onDeleteAccount: () => void;
}) {
  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-indigo-600">
          Account & Delivery
        </p>
        <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-950 md:text-3xl">
          Account details and delivery address
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Keep your delivery address up to date so we can post your QR stickers
          to the right place. Alert settings are managed per vehicle.
        </p>
      </div>

      {/* Account identity */}
      <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-indigo-600">
          Account identity
        </p>

        <div className="mt-4 space-y-3">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5">
            <Icon name="fingerprint" filled className="text-lg text-indigo-600" />
            <span className="font-mono text-sm font-black tracking-[1.5px] text-slate-900">
              {account.accountId}
            </span>
            <button
              type="button"
              onClick={() => onCopy(account.accountId)}
              className="ml-auto rounded-lg p-1.5 text-indigo-600 transition hover:bg-indigo-100"
              aria-label="Copy account ID"
            >
              <Icon name="content_copy" className="text-base" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                Full name
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {account.fullName}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                Email
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {account.email}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Delivery details */}
      <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-indigo-600">
          Delivery address
        </p>
        <p className="mt-2 text-sm text-slate-500">
          This address is used to post your QR stickers.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-600">
              Date of birth
            </span>
            <input
              type="date"
              value={profileForm.dob}
              onChange={(e) => onProfileChange({ dob: e.target.value })}
              className="h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            />
          </label>
        </div>

        <label className="mt-4 block">
          <span className="mb-2 block text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-600">
            Address
          </span>
          <input
            type="text"
            value={profileForm.address}
            onChange={(e) => onProfileChange({ address: e.target.value })}
            placeholder="42 Queen Street"
            className="h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          />
        </label>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <label className="block">
            <span className="mb-2 block text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-600">
              City
            </span>
            <input
              type="text"
              value={profileForm.city}
              onChange={(e) => onProfileChange({ city: e.target.value })}
              placeholder="Bristol"
              className="h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-600">
              Postcode
            </span>
            <input
              type="text"
              value={profileForm.postcode}
              onChange={(e) =>
                onProfileChange({ postcode: e.target.value.toUpperCase() })
              }
              placeholder="BS1 4QT"
              maxLength={8}
              className="h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 text-sm uppercase outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-600">
              Country
            </span>
            <select
              value={profileForm.country}
              onChange={(e) => onProfileChange({ country: e.target.value })}
              className="h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            >
              {COUNTRY_OPTIONS.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={onSaveProfile}
          disabled={savingProfile || !profileDirty}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-black text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60"
        >
          <Icon
            name={savingProfile ? "progress_activity" : "save"}
            className={`text-base ${savingProfile ? "animate-spin" : ""}`}
          />
          {savingProfile ? "Saving…" : "Save details"}
        </button>
      </div>

      {/* Danger zone */}
      <div className="rounded-[1.5rem] border border-rose-200 bg-white p-6">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-rose-600">
          Danger zone
        </p>
        <p className="mt-2 text-sm text-slate-500">
          Deleting your account removes linked vehicles, profile data, QR
          mappings, and order history permanently. This cannot be undone.
        </p>
        <div className="mt-4 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3">
          <p className="text-xs font-bold text-rose-700">
            Type <span className="font-mono tracking-widest">DELETE</span> in
            the confirmation box to proceed.
          </p>
        </div>
        <button
          type="button"
          onClick={onDeleteAccount}
          className="mt-4 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-5 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-100"
        >
          <Icon name="delete_forever" className="text-base" /> Delete account
        </button>
      </div>

    </div>
  );
}
