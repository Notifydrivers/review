"use client";

import Link from "next/link";

// ─────────────────────────────────────────────────────────────────
// Gradient helpers
// ─────────────────────────────────────────────────────────────────
const gradientBg = "bg-gradient-to-br from-[#4948d1] to-[#923492]";
const gradientText =
  "bg-gradient-to-r from-[#4948d1] to-[#923492] bg-clip-text text-transparent";

// ─────────────────────────────────────────────────────────────────
// Data: Personal Plan Features
// ─────────────────────────────────────────────────────────────────
const PERSONAL_FEATURES = [
  "Register 1 vehicle and get 2 QR stickers free on your first sign-up.",
  "WhatsApp, SMS & push notifications",
  "Full AI moderation pipeline",
  "AI tone & language preferences",
  "Smart AI-generated driver replies",
  "Multilingual support",
];

// ─────────────────────────────────────────────────────────────────
// Data: Trust Strip
// ─────────────────────────────────────────────────────────────────
const TRUST_ITEMS = [
  { icon: "lock", color: "text-primary", title: "GDPR Compliant", desc: "Privacy by design" },
  { icon: "cancel_schedule_send", color: "text-safe", title: "Cancel Anytime", desc: "No lock-in contracts" },
  { icon: "credit_card_off", color: "text-primary", title: "No Card for Free", desc: "Free tier, no payment needed" },
  { icon: "support_agent", color: "text-tertiary", title: "UK-Based Support", desc: "Real people, fast responses" },
];

// ─────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────
export default function PageContent() {
  return (
    <>
      {/* ── Breadcrumb ── */}
      <div className="max-w-7xl mx-auto px-6 md:px-8 pt-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-on-surface-variant hover:text-primary transition-all font-medium"
        >
          <span className="material-symbols-outlined text-lg">arrow_back</span>
          Back to Home
        </Link>
      </div>

      {/* ── Hero ── */}
      <section className="pt-10 pb-8 md:pt-14 md:pb-10 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-primary/5 rounded-full blur-[160px]" />
        </div>
        <div className="max-w-4xl mx-auto px-6 md:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/5 border border-primary/10 text-primary text-[10px] font-extrabold mb-6 tracking-[0.2em] uppercase font-label">
            <span className="flex h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            Simple, transparent pricing
          </div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-black tracking-[-0.04em] leading-[0.95] mb-5">
            Pay for what
            <br />
            <span className={gradientText}>you actually use.</span>
          </h1>
          <p className="text-lg md:text-xl text-on-surface-variant leading-relaxed max-w-2xl mx-auto font-medium opacity-90">
            Simple annual pricing for individuals. Custom plans for businesses
            and fleets of any size.
          </p>
        </div>
      </section>

      {/* ── Pricing Cards ── */}
      <section className="pb-20 md:pb-24">
        <div className="max-w-6xl mx-auto px-6 md:px-8">
          <div className="grid lg:grid-cols-2 gap-6 lg:gap-8 items-start max-w-4xl mx-auto">
            {/* Personal Pro */}
            <div className="relative rounded-[2.5rem] bg-on-background text-white p-11 shadow-[0_0_0_2px_#4948d1,0_24px_64px_-16px_rgba(73,72,209,0.25),0_4px_16px_-4px_rgba(0,0,0,0.06)] lg:scale-[1.03] hover:-translate-y-1.5 transition-all duration-400">
              <div className="mb-6 pt-2">
                <div
                  className={`w-12 h-12 rounded-xl ${gradientBg} flex items-center justify-center mb-5 shadow-lg shadow-primary/30`}
                >
                  <span className="material-symbols-outlined text-2xl text-white">
                    person
                  </span>
                </div>
                <p className="font-label font-extrabold text-[10px] uppercase tracking-[0.2em] text-[#c1c1ff] mb-2">
                  Personal
                </p>
                <div className="flex items-end gap-2 mb-1">
                  <span className="text-4xl font-black text-white">£7.99</span>
                  <span className="text-base font-semibold text-slate-400 pb-1">
                    /Annual
                  </span>
                </div>
                <p className="text-slate-400 text-sm">
                  Annual billing · excl. VAT · 1 vehicle
                </p>
              </div>

              <Link
                href="/signup"
                className="block w-full text-center px-6 py-3.5 rounded-full text-sm font-bold bg-white text-primary hover:bg-surface-container shadow-xl hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-300 mb-8"
              >
                Join Waitlist — Get Early Access
              </Link>

              <ul className="space-y-3.5 text-sm">
                {PERSONAL_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-lg text-safe shrink-0">
                      check_circle
                    </span>
                    <span className="text-slate-200">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Fleet & Business */}
            <div className="relative rounded-[2.5rem] bg-surface-container-lowest border border-outline-variant/15 shadow-sm p-10 hover:-translate-y-1.5 hover:shadow-lg transition-all duration-400">
              <div className="mb-6">
                <div className="w-12 h-12 rounded-xl bg-tertiary/8 flex items-center justify-center mb-5">
                  <span className="material-symbols-outlined text-2xl text-tertiary">
                    local_shipping
                  </span>
                </div>
                <p className="font-label font-extrabold text-[10px] uppercase tracking-[0.2em] text-tertiary mb-2">
                  Fleet &amp; Business
                </p>
                <div className="flex items-end gap-2 mb-1">
                  <span className="text-3xl font-black text-on-surface">
                    Contact us
                  </span>
                </div>
                <p className="text-on-surface-variant text-sm">
                  Tailored pricing for your fleet
                </p>
              </div>

              <a
                href="mailto:contact@notifydrivers.co.uk"
                className="block w-full text-center px-6 py-3.5 rounded-full text-sm font-bold border-2 border-tertiary/30 text-tertiary hover:bg-tertiary/5 hover:border-tertiary/50 hover:-translate-y-0.5 transition-all duration-300 mb-8"
              >
                contact@notifydrivers.co.uk
              </a>
            </div>
          </div>

          {/* VAT note */}
          <p className="text-center text-xs text-on-surface-variant/60 mt-6 font-medium">
            All prices shown exclude VAT. UK customers subject to 20% VAT.
            Annual billing only.
          </p>
        </div>
      </section>

      {/* ── Trust Strip ── */}
      <section className="py-12 bg-surface-container-low border-y border-outline-variant/8">
        <div className="max-w-5xl mx-auto px-6 md:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {TRUST_ITEMS.map((item) => (
              <div key={item.title}>
                <span
                  className={`material-symbols-outlined text-3xl ${item.color} mb-2 block`}
                >
                  {item.icon}
                </span>
                <p className="text-sm font-bold">{item.title}</p>
                <p className="text-[11px] text-on-surface-variant mt-1">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="py-8 md:py-12 mb-2">
        <div className="max-w-5xl mx-auto px-6 md:px-8">
          <div className="relative rounded-[2.5rem] md:rounded-[4rem] p-12 md:p-20 text-center overflow-hidden shadow-2xl">
            <div
              className={`absolute inset-0 ${gradientBg} opacity-95`}
            />
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
                backgroundSize: "32px 32px",
              }}
            />
            <div className="relative z-10 text-white">
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-black mb-6 tracking-tighter">
                Join the waitlist today.
              </h2>
              <p className="text-white/80 text-lg md:text-xl mb-10 max-w-xl mx-auto font-medium">
                Get early access to NotifyDrivers and be first on UK roads.
              </p>
              <div className="flex justify-center mb-8">
                <Link
                  href="/signup"
                  className="bg-white text-primary px-10 py-4 rounded-full text-base font-black hover:bg-surface-container shadow-xl transition-all duration-300 hover:-translate-y-1"
                >
                  Join the Waitlist
                </Link>
              </div>
              <div className="flex flex-wrap justify-center gap-6 text-white/60 text-xs font-semibold">
                <span>✓ Annual billing · £7.99/Annual excl. VAT</span>
                <span>✓ No lock-in</span>
                <span>✓ UK launch priority</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
