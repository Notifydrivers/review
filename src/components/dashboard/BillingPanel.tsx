// src/components/dashboard/BillingPanel.tsx
"use client";

import {
  Icon,
  StatusBadge,
  EmptyState,
  OrderTracker,
} from "@/components/dashboard/DashboardShared";
import {
  STICKER_PRICE,
  formatDateGB,
  getOrderStepIndex,
} from "@/lib/dashboard-utils";
import type { Vehicle, Order } from "@/types/dashboard";

export function BillingPanel({
  vehicles,
  orders,
  orderVehicleId,
  ordering,
  settingUpBilling,
  onSetOrderVehicleId,
  onOrderSticker,
  onPaymentSetup,
}: {
  vehicles: Vehicle[];
  orders: Order[];
  orderVehicleId: string;
  ordering: boolean;
  settingUpBilling: boolean;
  onSetOrderVehicleId: (id: string) => void;
  onOrderSticker: () => void;
  onPaymentSetup: () => void;
}) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-indigo-600">
          Billing
        </p>
        <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-950 md:text-3xl">
          Stickers, payments, and fulfilment
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Connect real Stripe checkout or billing portal endpoints and live
          order fulfilment here.
        </p>
      </div>

      {/* Order stickers */}
      <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-indigo-600">
              Order QR stickers
            </p>
            <h2 className="mt-2 text-xl font-black text-slate-950">
              Weatherproof physical sticker
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Each sticker uses your account Notify ID, with tracked fulfilment
              and secure backend mapping.
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700">
            <Icon name="qr_code_2" filled className="text-2xl" />
          </div>
        </div>

        {/* Price */}
        <div className="mt-5 rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5">
          <p className="text-sm font-semibold text-slate-600">Sticker price</p>
          <p className="mt-1 text-3xl font-black text-slate-950">
            {STICKER_PRICE}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Per sticker · delivery typically 3–5 working days · excl. VAT
          </p>
        </div>

        {/* Features */}
        <div className="mt-5 rounded-xl bg-slate-50 p-4">
          <p className="mb-2 text-[11px] font-bold text-slate-900">
            Every sticker includes:
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              "Unique QR linked to one vehicle",
              "Weatherproof & UV resistant",
              "Delivery tracking support",
              "Instant activation on arrival",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 text-[11px] text-slate-500"
              >
                <Icon
                  name="check_circle"
                  filled
                  className="text-xs text-emerald-500"
                />
                {item}
              </div>
            ))}
          </div>
        </div>

        {/* Vehicle selector */}
        <label className="mt-5 block">
          <span className="mb-2 block text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-600">
            Choose vehicle
          </span>
          <select
            value={orderVehicleId}
            onChange={(e) => onSetOrderVehicleId(e.target.value)}
            className="h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 font-mono text-sm font-semibold tracking-wider outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          >
            {vehicles.length === 0 ? (
              <option value="">No vehicles available</option>
            ) : (
              vehicles.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.plate} — {vehicle.location}
                </option>
              ))
            )}
          </select>
        </label>

        {/* Actions */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onOrderSticker}
            disabled={ordering || vehicles.length === 0}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 py-3.5 text-sm font-black text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60"
          >
            <Icon
              name={ordering ? "progress_activity" : "shopping_bag"}
              className={`text-base ${ordering ? "animate-spin" : ""}`}
            />
            {ordering ? "Processing…" : `Order now — ${STICKER_PRICE}`}
          </button>

          <button
            type="button"
            onClick={onPaymentSetup}
            disabled={settingUpBilling}
            className="flex flex-1 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white py-3.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            <Icon
              name={settingUpBilling ? "progress_activity" : "credit_card"}
              className={`text-base ${settingUpBilling ? "animate-spin" : ""}`}
            />
            {settingUpBilling ? "Redirecting…" : "Manage payment method"}
          </button>
        </div>
      </div>

      {/* Order tracking */}
      <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-indigo-600">
              Order tracking
            </p>
            <h2 className="mt-2 text-xl font-black text-slate-950">
              Sticker fulfilment
            </h2>
          </div>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-700">
            {orders.length} order{orders.length !== 1 ? "s" : ""}
          </span>
        </div>

        {orders.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              icon="receipt_long"
              title="No sticker orders yet"
              message="Your sticker orders, shipment updates, and invoices will appear here."
            />
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {orders.map((order) => (
              <div
                key={order.orderId}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-black text-slate-900">
                      QR sticker for {order.plate}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      {formatDateGB(order.date)} · {order.orderId}
                    </p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>

                <OrderTracker
                  currentStep={getOrderStepIndex(order.status)}
                />

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {[
                    { label: "Amount",        value: order.amount },
                    { label: "Courier",       value: order.courier || "Pending" },
                    { label: "Tracking code", value: order.trackingCode || "Not assigned yet" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-3"
                    >
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                        {item.label}
                      </p>
                      <p className="mt-1 text-sm font-bold text-slate-900">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>

            {order.invoiceUrl ? (<a href={order.invoiceUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-indigo-700">View invoice <Icon name="open_in_new" className="text-sm" /></a>) : null}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Payment methods */}
      <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-indigo-600">
          Payment methods
        </p>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-6 text-center">
          <Icon name="credit_card" className="text-3xl text-slate-300" />
          <p className="mt-2 text-sm font-semibold text-slate-600">
            Secure billing ready
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Connect this button to Stripe Billing Portal, SetupIntent, or your
            payment-service route.
          </p>
        </div>

        <button
          type="button"
          onClick={onPaymentSetup}
          disabled={settingUpBilling}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-60"
        >
          <Icon
            name={settingUpBilling ? "progress_activity" : "add_card"}
            className={`text-base ${settingUpBilling ? "animate-spin" : ""}`}
          />
          {settingUpBilling
            ? "Opening secure setup…"
            : "Add or manage payment method"}
        </button>
      </div>
    </div>
  );
}
