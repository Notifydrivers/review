"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Turnstile } from "@marsidev/react-turnstile";
import type { TurnstileInstance } from "@marsidev/react-turnstile";
import { signIn, signUp, getSession } from "@/lib/auth.service";
import { normalizeEmail, isValidEmail, normalizeVehicleReg } from "@/lib/storage";
import Image from "next/image";
type AuthMode = "signin" | "signup";

function getPasswordStrength(password: string) {
  if (!password) return { label: "", score: 0, color: "bg-slate-200" };

  let score = 0;

  if (password.length >= 8) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { label: "Weak", score, color: "bg-red-500" };
  if (score === 2) return { label: "Fair", score, color: "bg-amber-500" };
  if (score === 3) return { label: "Good", score, color: "bg-amber-500" };

  return { label: "Strong", score: 4, color: "bg-emerald-500" };
}

export default function PageContent() {
  const router = useRouter();

  const [mode, setMode] = useState<AuthMode>("signin");

  const [signInEmail, setSignInEmail] = useState("");
  const [signInPassword, setSignInPassword] = useState("");
  const [signInShowPassword, setSignInShowPassword] = useState(false);
  const [signInError, setSignInError] = useState("");

  const [fullName, setFullName] = useState("");
  const [signUpEmail, setSignUpEmail] = useState("");
  const [vehicleReg, setVehicleReg] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [signUpShowPassword, setSignUpShowPassword] = useState(false);
  const [signUpShowConfirmPassword, setSignUpShowConfirmPassword] = useState(false);
  const [signUpError, setSignUpError] = useState("");
  const [agreeToPolicies, setAgreeToPolicies] = useState(false);

  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSigningUp, setIsSigningUp] = useState(false);

  // ── Turnstile state for both forms ──
  const [signInTurnstileToken, setSignInTurnstileToken] = useState<string | null>(null);
  const [signUpTurnstileToken, setSignUpTurnstileToken] = useState<string | null>(null);
  const signInTurnstileRef = useRef<TurnstileInstance>(null);
  const signUpTurnstileRef = useRef<TurnstileInstance>(null);

  useEffect(() => {
    const existingSession = getSession();
    if (existingSession?.accountId) {
      router.replace("/dashboard");
    }
  }, [router]);

  const passwordStrength = useMemo(
    () => getPasswordStrength(signUpPassword),
    [signUpPassword]
  );

  function clearErrors() {
    setSignInError("");
    setSignUpError("");
  }

  // Reset Turnstile when switching modes so widget is always fresh
  function switchMode(newMode: AuthMode) {
    setMode(newMode);
    clearErrors();
    setSignInTurnstileToken(null);
    setSignUpTurnstileToken(null);
    signInTurnstileRef.current?.reset();
    signUpTurnstileRef.current?.reset();
  }

  async function handleSignIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSignInError("");

    if (!signInTurnstileToken) {
      setSignInError("Please complete the security check.");
      return;
    }

    setIsSigningIn(true);
    try {
      const result = await signIn({ email: signInEmail, password: signInPassword });
      if (!result.success) {
        setSignInError(result.error ?? "Sign in failed.");
        signInTurnstileRef.current?.reset();
        setSignInTurnstileToken(null);
        return;
      }
      router.replace(result.redirectTo ?? "/dashboard");
    } catch {
      setSignInError("Something went wrong. Please try again.");
      signInTurnstileRef.current?.reset();
      setSignInTurnstileToken(null);
    } finally {
      setIsSigningIn(false);
    }
  }

  async function handleSignUp(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSignUpError("");

    const name = fullName.trim();
    const email = normalizeEmail(signUpEmail);
    const reg = normalizeVehicleReg(vehicleReg);

    if (name.length < 2) { setSignUpError("Please enter your full name."); return; }
    if (!email || !isValidEmail(email)) { setSignUpError("Please enter a valid email address."); return; }
    if (!reg || reg.length < 2) { setSignUpError("Please enter your vehicle registration."); return; }
    if (signUpPassword.length < 8) { setSignUpError("Password must be at least 8 characters."); return; }
    if (signUpPassword !== confirmPassword) { setSignUpError("Passwords do not match."); return; }
    if (!agreeToPolicies) { setSignUpError("Please accept the Terms of Service and Privacy Policy."); return; }
    if (!signUpTurnstileToken) { setSignUpError("Please complete the security check."); return; }

    setIsSigningUp(true);
    try {
      const result = await signUp({
        fullName: name,
        email,
        password: signUpPassword,
        vehicleReg: reg,
      });
      if (!result.success) {
        setSignUpError(result.error ?? "Sign up failed.");
        signUpTurnstileRef.current?.reset();
        setSignUpTurnstileToken(null);
        return;
      }
      router.replace(result.redirectTo ?? "/dashboard");
    } catch {
      setSignUpError("Something went wrong. Please try again.");
      signUpTurnstileRef.current?.reset();
      setSignUpTurnstileToken(null);
    } finally {
      setIsSigningUp(false);
    }
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.10),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(217,70,239,0.08),transparent_24%),linear-gradient(180deg,#f8fafc_0%,#eef2ff_52%,#f8fafc_100%)] text-slate-900">
      <main className="mx-auto w-full max-w-7xl px-4 pb-10 pt-8 sm:px-6 lg:px-8 lg:pb-14 lg:pt-12">
        <div className="grid w-full items-start gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <section className="order-1">
            <div className="mx-auto max-w-2xl lg:mx-0">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-indigo-700 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Built for the UK
              </div>

              <h1 className="max-w-2xl text-[42px] font-black leading-[0.98] tracking-tight text-slate-950 sm:text-[54px] lg:text-[72px]">
                Manage vehicle alerts with a cleaner, smarter experience.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                NotifyDrivers helps people contact a vehicle owner quickly when
                there is an issue with a parked car, without exposing personal
                contact details.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                <span className="inline-flex items-center rounded-full border border-white/70 bg-white/85 px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm">
                  Private contact
                </span>
                <span className="inline-flex items-center rounded-full border border-white/70 bg-white/85 px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm">
                  UK-first
                </span>
                <span className="inline-flex items-center rounded-full border border-white/70 bg-white/85 px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm">
                  Fast alerts
                </span>
              </div>

              <div className="mt-7 rounded-[28px] border border-white/70 bg-white/80 p-5 shadow-[0_18px_45px_rgba(15,23,42,0.06)] backdrop-blur sm:p-6">
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-sm font-bold uppercase tracking-[0.18em] text-slate-500">
                      How it works
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      A simple 3-step flow for first contact.
                    </p>
                  </div>

                  <div className="w-fit rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
                    Secure flow
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4">
                    <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-slate-500">
                      Step 1
                    </div>
                    <div className="mt-2 text-sm font-bold text-slate-950">
                      Scan QR
                    </div>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      Someone sees the vehicle issue and scans the sticker.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4">
                    <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-slate-500">
                      Step 2
                    </div>
                    <div className="mt-2 text-sm font-bold text-slate-950">
                      Send alert
                    </div>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      A short, respectful message is submitted instantly.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4">
                    <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-slate-500">
                      Step 3
                    </div>
                    <div className="mt-2 text-sm font-bold text-slate-950">
                      Driver notified
                    </div>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      The vehicle owner receives the alert privately.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="order-2 self-start">
            <div className="mx-auto w-full max-w-[500px] rounded-[30px] border border-white/70 bg-white/88 p-6 shadow-[0_28px_85px_-24px_rgba(79,70,229,0.20)] backdrop-blur-xl sm:p-7">
              <div className="mb-7 text-center">
                
               <span className="text-2xl font-black text-gradient tracking-tighter">
  NotifyDrivers
</span>
              <Image
  src="/logo.webp"
  alt="NotifyDrivers"
  width={200}
  height={162}
  className="h-20 w-auto mx-auto"
/>
                <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-[34px]">
                  {mode === "signin" ? "Welcome back" : "Create your account"}
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
                  {mode === "signin"
                    ? "Sign in to manage your vehicle alerts."
                    : "Create your account to get started."}
                </p>
              </div>

              <div className="mb-7 grid grid-cols-2 rounded-2xl bg-indigo-50 p-1.5">
                <button
                  type="button"
                  onClick={() => switchMode("signin")}
                  className={`h-12 rounded-xl px-4 text-sm font-extrabold transition ${
                    mode === "signin"
                      ? "bg-white text-slate-950 shadow-sm"
                      : "text-slate-600"
                  }`}
                  aria-pressed={mode === "signin"}
                >
                  Sign In
                </button>

                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className={`h-12 rounded-xl px-4 text-sm font-extrabold transition ${
                    mode === "signup"
                      ? "bg-white text-slate-950 shadow-sm"
                      : "text-slate-600"
                  }`}
                  aria-pressed={mode === "signup"}
                >
                  Create Account
                </button>
              </div>

              {/* ── Sign In Form ── */}
              {mode === "signin" ? (
                <form className="space-y-5" onSubmit={handleSignIn} noValidate>
                  <div>
                    <label
                      htmlFor="signin-email"
                      className="mb-2 block text-xs font-extrabold uppercase tracking-[0.18em] text-slate-700"
                    >
                      Email
                    </label>
                    <input
                      id="signin-email"
                      type="email"
                      value={signInEmail}
                      onChange={(e) => setSignInEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 sm:text-base"
                      autoComplete="email"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="signin-password"
                      className="mb-2 block text-xs font-extrabold uppercase tracking-[0.18em] text-slate-700"
                    >
                      Password
                    </label>

                    <div className="relative">
                      <input
                        id="signin-password"
                        type={signInShowPassword ? "text" : "password"}
                        value={signInPassword}
                        onChange={(e) => setSignInPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 pr-16 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 sm:text-base"
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setSignInShowPassword((current) => !current)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl px-3 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 sm:text-sm"
                      >
                        {signInShowPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>

                  {/* ── Turnstile — Sign In ── */}
                  <div className="flex justify-center">
                    <Turnstile
                      ref={signInTurnstileRef}
                      siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
                      onSuccess={(token) => setSignInTurnstileToken(token)}
                      onExpire={() => setSignInTurnstileToken(null)}
                      onError={() => {
                        setSignInTurnstileToken(null);
                        setSignInError("Security check failed. Please refresh and try again.");
                      }}
                    />
                  </div>

                  {signInError ? (
                    <div
                      role="alert"
                      className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                    >
                      {signInError}
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    disabled={isSigningIn || !signInTurnstileToken}
                    className="flex h-12 w-full items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-6 text-sm font-black text-white shadow-lg shadow-indigo-200 transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70 sm:text-base"
                  >
                    {isSigningIn ? "Signing In..." : "Sign In"}
                  </button>
                </form>
              ) : (
                /* ── Sign Up Form ── */
                <form className="space-y-5" onSubmit={handleSignUp} noValidate>
                  <div>
                    <label
                      htmlFor="signup-name"
                      className="mb-2 block text-xs font-extrabold uppercase tracking-[0.18em] text-slate-700"
                    >
                      Full Name
                    </label>
                    <input
                      id="signup-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 sm:text-base"
                      autoComplete="name"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="signup-email"
                      className="mb-2 block text-xs font-extrabold uppercase tracking-[0.18em] text-slate-700"
                    >
                      Email
                    </label>
                    <input
                      id="signup-email"
                      type="email"
                      value={signUpEmail}
                      onChange={(e) => setSignUpEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 sm:text-base"
                      autoComplete="email"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="signup-vehicle-reg"
                      className="mb-2 block text-xs font-extrabold uppercase tracking-[0.18em] text-slate-700"
                    >
                      Vehicle Registration
                    </label>
                    <input
                      id="signup-vehicle-reg"
                      type="text"
                      value={vehicleReg}
                      onChange={(e) => setVehicleReg(normalizeVehicleReg(e.target.value))}
                      placeholder="AB12 CDE"
                      className="h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 text-sm uppercase outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 sm:text-base"
                      autoComplete="off"
                      autoCapitalize="characters"
                      maxLength={10}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="signup-password"
                      className="mb-2 block text-xs font-extrabold uppercase tracking-[0.18em] text-slate-700"
                    >
                      Password
                    </label>

                    <div className="relative">
                      <input
                        id="signup-password"
                        type={signUpShowPassword ? "text" : "password"}
                        value={signUpPassword}
                        onChange={(e) => setSignUpPassword(e.target.value)}
                        placeholder="Create a password"
                        className="h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 pr-16 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 sm:text-base"
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        onClick={() => setSignUpShowPassword((current) => !current)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl px-3 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 sm:text-sm"
                      >
                        {signUpShowPassword ? "Hide" : "Show"}
                      </button>
                    </div>

                    <div className="mt-3">
                      <div className="mb-2 flex gap-2">
                        {[0, 1, 2, 3].map((index) => (
                          <div
                            key={index}
                            className={`h-2 flex-1 rounded-full transition-colors ${
                              passwordStrength.score > index
                                ? passwordStrength.color
                                : "bg-slate-200"
                            }`}
                          />
                        ))}
                      </div>
                      <div className="text-sm font-semibold text-slate-600">
                        {passwordStrength.label}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="signup-confirm-password"
                      className="mb-2 block text-xs font-extrabold uppercase tracking-[0.18em] text-slate-700"
                    >
                      Confirm Password
                    </label>

                    <div className="relative">
                      <input
                        id="signup-confirm-password"
                        type={signUpShowConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        className="h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 pr-16 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 sm:text-base"
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        onClick={() => setSignUpShowConfirmPassword((current) => !current)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl px-3 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 sm:text-sm"
                      >
                        {signUpShowConfirmPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>

                  {/* ── Turnstile — Sign Up ── */}
                  <div className="flex justify-center">
                    <Turnstile
                      ref={signUpTurnstileRef}
                      siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
                      onSuccess={(token) => setSignUpTurnstileToken(token)}
                      onExpire={() => setSignUpTurnstileToken(null)}
                      onError={() => {
                        setSignUpTurnstileToken(null);
                        setSignUpError("Security check failed. Please refresh and try again.");
                      }}
                    />
                  </div>

                  {signUpError ? (
                    <div
                      role="alert"
                      className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                    >
                      {signUpError}
                    </div>
                  ) : null}
               <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      checked={agreeToPolicies}
                      onChange={(e) => setAgreeToPolicies(e.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>
                      I agree to the{" "}
                      <Link
                        href="/terms"
                        className="font-semibold text-indigo-700 hover:underline"
                      >
                        Terms of Service
                      </Link>{" "}
                      and{" "}
                      <Link
                        href="/privacy"
                        className="font-semibold text-indigo-700 hover:underline"
                      >
                        Privacy Policy
                      </Link>
                      .
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={isSigningUp || !signUpTurnstileToken}
                    className="flex h-12 w-full items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-6 text-sm font-black text-white shadow-lg shadow-indigo-200 transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70 sm:text-base"
                  >
                    {isSigningUp ? "Creating Account..." : "Create Account"}
                  </button>
                </form>
              )}

              <div className="mt-7 border-t border-slate-200 pt-5 text-center text-sm text-slate-500">
                Private vehicle contact for modern UK roads
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
