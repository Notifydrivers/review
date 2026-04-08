"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";


export default function PageContent() {
  const router = useRouter();

  // ── Cookie preference state ────────────────────────────────────────────────
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [funcEnabled, setFuncEnabled] = useState(false);

  const saveCookiePrefs = () => {
    if (typeof document === "undefined") return;
    document.cookie = "nd_cookie_consent=1; max-age=31536000; path=/";
    document.cookie = analyticsEnabled
      ? "nd_analytics=1; max-age=7776000; path=/"
      : "nd_analytics=; max-age=0; path=/";
    document.cookie = funcEnabled
      ? "nd_prefs=1; max-age=31536000; path=/"
      : "nd_prefs=; max-age=0; path=/";
  };

  return (
    <>

      {/* ── Back to Home ──────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-6 md:px-8 pt-6">
       <Link
  href="/"
  className="inline-flex items-center gap-2 text-sm text-on-surface-variant hover:text-primary transition-all font-medium"
>
  <span className="material-symbols-outlined text-lg">arrow_back</span>
  {" "}Back to Home
</Link>
      </div>

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="pt-8 pb-8 md:pt-10 md:pb-10 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-[600px] h-[500px] bg-primary/5 rounded-full blur-[160px]" />
        </div>
        <div className="max-w-4xl mx-auto px-6 md:px-8 relative z-10">
          <div className="reveal font-label font-extrabold text-[10px] uppercase tracking-[0.2em] text-primary mb-3">
            Legal
          </div>
          <h1 className="reveal text-3xl md:text-4xl font-black tracking-[-0.03em] leading-[1.1] mb-4">
            Cookies Policy
          </h1>
          <p className="reveal text-sm text-on-surface-variant leading-relaxed max-w-2xl font-medium opacity-80">
            What cookies we use, why we use them, and how to manage your preferences.
          </p>
        </div>
      </section>

      {/* ── Content ───────────────────────────────────────────────────────── */}
      <section className="pb-12 md:pb-16">
        <div className="max-w-4xl mx-auto px-6 md:px-8">
          <div className="prose-legal">

            {/* Last updated badge */}
            <div className="last-updated">
              <span className="material-symbols-outlined text-sm">schedule</span>
              Last updated: March 2026
            </div>

            {/* Intro highlight */}
            <div className="highlight-box">
              <p>
                We use only the cookies we need to run the service and understand how it is used.
                We do not use advertising cookies or sell cookie data to any third party.
              </p>
            </div>

            {/* ── Section 1 ── */}
            <h2>1. What Are Cookies?</h2>
            <p>
              Cookies are small text files placed on your device when you visit a website. They allow
              the site to remember your preferences, keep you logged in, and understand how pages are
              used. You can control cookies through your browser settings at any time.
            </p>

            {/* ── Section 2 ── */}
            <h2>2. Cookies We Use</h2>

            <h3>Essential Cookies</h3>
            <p>These cookies are required for the platform to function. You cannot opt out of these.</p>
            <ul>
              <li><strong>nd_session</strong> — keeps you logged in during your visit. Session duration. First-party.</li>
              <li><strong>nd_auth</strong> — authenticates your account for secure access to notifications and settings. 30-day expiry. First-party.</li>
              <li><strong>nd_csrf</strong> — protects forms against cross-site request forgery. Session duration. First-party.</li>
              <li><strong>nd_cookie_consent</strong> — remembers your cookie preferences so we don't ask again. 1-year expiry. First-party.</li>
            </ul>

            <h3>Analytics Cookies</h3>
            <p>
              These cookies help us understand how visitors use the site so we can improve it.
              No personal data is shared with third parties. You can opt out below.
            </p>
            <ul>
              <li><strong>nd_analytics</strong> — anonymised page view and interaction tracking. 90-day expiry. First-party.</li>
            </ul>

            <h3>Functionality Cookies</h3>
            <p>These cookies remember choices you make to improve your experience.</p>
            <ul>
              <li><strong>nd_prefs</strong> — stores your UI preferences (theme, notification settings). 1-year expiry. First-party.</li>
            </ul>

            {/* ── Section 3 ── */}
            <h2>3. Cookies We Do Not Use</h2>
            <ul>
              <li>We do <strong>not</strong> use advertising or tracking cookies</li>
              <li>We do <strong>not</strong> use Facebook Pixel, Google Ads, or similar ad-tech</li>
              <li>We do <strong>not</strong> share cookie data with data brokers or marketing platforms</li>
              <li>We do <strong>not</strong> use cross-site tracking cookies</li>
            </ul>

            {/* ── Section 4: Preference Toggles ── */}
            <h2>4. Managing Your Preferences</h2>
            <p>
              You can update your cookie preferences at any time using the toggle below, or by
              clearing cookies in your browser settings.
            </p>

            <div
              style={{
                margin: "2rem 0",
                padding: "1.5rem",
                borderRadius: "1.25rem",
                border: "1px solid rgba(73,72,209,.12)",
                background: "rgba(73,72,209,.03)",
              }}
            >
              {/* Essential row — always on */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "1.25rem",
                }}
              >
                <div>
                  <p style={{ fontWeight: 700, fontSize: ".9rem", margin: "0 0 .2rem", color: "#061d32" }}>
                    Essential Cookies
                  </p>
                  <p style={{ fontSize: ".8rem", color: "#464554", margin: 0 }}>
                    Required for the site to function correctly
                  </p>
                </div>
                <div
                  style={{
                    padding: ".35rem .9rem",
                    borderRadius: "99px",
                    background: "rgba(34,197,94,.1)",
                    border: "1px solid rgba(34,197,94,.2)",
                    fontSize: ".75rem",
                    fontWeight: 800,
                    color: "#15803d",
                    fontFamily: "'Manrope',sans-serif",
                  }}
                >
                  Always On
                </div>
              </div>

              {/* Analytics toggle row */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "1.25rem",
                  paddingTop: "1.25rem",
                  borderTop: "1px solid rgba(73,72,209,.08)",
                }}
              >
                <div>
                  <p style={{ fontWeight: 700, fontSize: ".9rem", margin: "0 0 .2rem", color: "#061d32" }}>
                    Analytics Cookies
                  </p>
                  <p style={{ fontSize: ".8rem", color: "#464554", margin: 0 }}>
                    Help us understand how the site is used
                  </p>
                </div>
                <label style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: ".5rem" }}>
                  <div
                    onClick={() => setAnalyticsEnabled((prev) => !prev)}
                    style={{
                      width: "44px",
                      height: "24px",
                      borderRadius: "99px",
                      background: analyticsEnabled ? "#4948d1" : "#c7c4d7",
                      position: "relative",
                      transition: "background .25s",
                      cursor: "pointer",
                    }}
                  >
                    <div
                      style={{
                        width: "18px",
                        height: "18px",
                        background: "white",
                        borderRadius: "50%",
                        position: "absolute",
                        top: "3px",
                        left: analyticsEnabled ? "23px" : "3px",
                        transition: "left .25s",
                        boxShadow: "0 1px 4px rgba(0,0,0,.15)",
                      }}
                    />
                  </div>
                </label>
              </div>

              {/* Functionality toggle row */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingTop: "1.25rem",
                  borderTop: "1px solid rgba(73,72,209,.08)",
                }}
              >
                <div>
                  <p style={{ fontWeight: 700, fontSize: ".9rem", margin: "0 0 .2rem", color: "#061d32" }}>
                    Functionality Cookies
                  </p>
                  <p style={{ fontSize: ".8rem", color: "#464554", margin: 0 }}>
                    Remember your preferences and settings
                  </p>
                </div>
                <label style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: ".5rem" }}>
                  <div
                    onClick={() => setFuncEnabled((prev) => !prev)}
                    style={{
                      width: "44px",
                      height: "24px",
                      borderRadius: "99px",
                      background: funcEnabled ? "#4948d1" : "#c7c4d7",
                      position: "relative",
                      transition: "background .25s",
                      cursor: "pointer",
                    }}
                  >
                    <div
                      style={{
                        width: "18px",
                        height: "18px",
                        background: "white",
                        borderRadius: "50%",
                        position: "absolute",
                        top: "3px",
                        left: funcEnabled ? "23px" : "3px",
                        transition: "left .25s",
                        boxShadow: "0 1px 4px rgba(0,0,0,.15)",
                      }}
                    />
                  </div>
                </label>
              </div>

              {/* Save button */}
              <div
                style={{
                  marginTop: "1.25rem",
                  paddingTop: "1.25rem",
                  borderTop: "1px solid rgba(73,72,209,.08)",
                }}
              >
                <button
                  onClick={saveCookiePrefs}
                  style={{
                    background: "linear-gradient(135deg,#4948d1,#923492)",
                    color: "white",
                    padding: ".6rem 1.5rem",
                    borderRadius: "99px",
                    fontSize: ".82rem",
                    fontWeight: 700,
                    border: "none",
                    cursor: "pointer",
                    fontFamily: "'Manrope',sans-serif",
                  }}
                >
                  Save preferences
                </button>
              </div>
            </div>

            {/* ── Section 5 ── */}
            <h2>5. Browser Controls</h2>
            <p>You can also manage cookies directly in your browser. Instructions for major browsers:</p>
            <ul>
              <li>
                <a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener">
                  Google Chrome
                </a>
              </li>
              <li>
                <a
                  href="https://support.mozilla.org/en-US/kb/cookies-information-websites-store-on-your-computer"
                  target="_blank"
                  rel="noopener"
                >
                  Mozilla Firefox
                </a>
              </li>
              <li>
                <a
                  href="https://support.apple.com/en-gb/guide/safari/sfri11471/mac"
                  target="_blank"
                  rel="noopener"
                >
                  Apple Safari
                </a>
              </li>
              <li>
                <a
                  href="https://support.microsoft.com/en-us/microsoft-edge/delete-cookies-in-microsoft-edge"
                  target="_blank"
                  rel="noopener"
                >
                  Microsoft Edge
                </a>
              </li>
            </ul>
            <p>Note: disabling essential cookies will prevent you from logging in to your NotifyDrivers account.</p>

            {/* ── Section 6 ── */}
            <h2>6. Contact</h2>
            <p>
              For questions about our use of cookies:{" "}
              <a
                href="mailto:contact@notifydrivers.co.uk"
                className="text-primary font-semibold text-sm hover:underline"
              >
                contact@notifydrivers.co.uk
              </a>
            </p>

          </div>
        </div>
      </section>
    </>
  );
}
