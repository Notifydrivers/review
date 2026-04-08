// src/lib/auth.service.ts
// ─────────────────────────────────────────────────────────────────
// Pages ONLY call this file for auth — never storage directly.
//
// TODAY:   Routes through local storage (your existing storage.ts)
// FUTURE:  Set NEXT_PUBLIC_API_URL in Vercel → routes to real backend
//          Pages don't change at all.
// ─────────────────────────────────────────────────────────────────
import { API_BASE, hasBackend } from "./api.config";
import type { SignInInput, SignUpInput, AuthResult, UserProfile } from "./types";
import { hashPassword, verifyPassword } from "./crypto";
import { checkRateLimit, recordFailure, clearAttempts } from "./rate-limit";
// Local storage imports — only used when no backend is connected
import {
  normalizeEmail,
  isValidEmail,
  normalizeVehicleReg,
  migrateLegacyAccounts,
  findAccountByEmail,
  createNewAccount,
  saveAccountRecord,
  createSessionRecord,
  saveSessionRecord,
  readStorage,
  SESSION_KEY,
  ACCOUNT_KEY,
  type StoredSession,
  type StoredAccount,
} from "./storage";
// ─────────────────────────────────────────────────────────────────
// SIGN IN
// ─────────────────────────────────────────────────────────────────
export async function signIn(input: SignInInput): Promise<AuthResult> {
  const email = normalizeEmail(input.email);
  const { password } = input;
  // ── FUTURE: Real backend ──────────────────────────────────────
  if (hasBackend) {
    const res = await fetch(`${API_BASE}/auth/signin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error ?? "Sign in failed." };
    return { success: true, redirectTo: "/dashboard" };
  }
  // ── TODAY: Local storage fallback ────────────────────────────
  const limited = checkRateLimit(email);
if (limited) return { success: false, error: limited };
  if (!email || !isValidEmail(email)) {
    return { success: false, error: "Please enter a valid email address." };
  }
  if (!password) {
    return { success: false, error: "Please enter your password." };
  }
  const account = await findAccountByEmail(email);
   if (!account) {
  return { success: false, error: "No account found. Please create an account first." };
}
  const passwordOk = await verifyPassword(password, account.passwordHash);
if (!passwordOk) {
  recordFailure(email);
  return { success: false, error: "Incorrect email or password." };
}
  const accountOk = saveAccountRecord(account);
  const sessionOk = saveSessionRecord(createSessionRecord(account));

  if (!accountOk || !sessionOk) {
    return { success: false, error: "Unable to save session. Browser storage may be full." };
  }
  clearAttempts(email);
  return { success: true, redirectTo: "/dashboard" };
}
// ─────────────────────────────────────────────────────────────────
// SIGN UP
// ─────────────────────────────────────────────────────────────────
export async function signUp(input: SignUpInput): Promise<AuthResult> {
  const name = input.fullName.trim();
  const email = normalizeEmail(input.email);
  const reg = normalizeVehicleReg(input.vehicleReg);
  const { password } = input;
  // ── FUTURE: Real backend ──────────────────────────────────────
  if (hasBackend) {
    const res = await fetch(`${API_BASE}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: name, email, password, vehicleReg: reg }),
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error ?? "Sign up failed." };
    return { success: true, redirectTo: "/dashboard" };
  }
  // ── TODAY: Local storage fallback ────────────────────────────
 const existing = await findAccountByEmail(email);
if (existing) {
  return { success: false, error: "This email is already registered. Please sign in." };
}

  const passwordHash = await hashPassword(password);
  const newAccount = await createNewAccount({ fullName: name, email, passwordHash, vehicleReg: reg });
  const accountOk = saveAccountRecord(newAccount);
  const sessionOk = saveSessionRecord(createSessionRecord(newAccount));
  if (!accountOk || !sessionOk) {
    return { success: false, error: "Unable to save account. Browser storage may be full." };
  }
  return { success: true, redirectTo: "/dashboard" };
}
// ─────────────────────────────────────────────────────────────────
// SIGN OUT
// ─────────────────────────────────────────────────────────────────
export async function signOut(): Promise<void> {
  // ── FUTURE: Real backend ──────────────────────────────────────
  if (hasBackend) {
    await fetch(`${API_BASE}/auth/signout`, { method: "POST" });
    return;
  }
  // ── TODAY: Clear local session ───────────────────────────────
  localStorage.removeItem(SESSION_KEY);
}
// ─────────────────────────────────────────────────────────────────
// GET CURRENT SESSION
// ─────────────────────────────────────────────────────────────────
export function getSession(): StoredSession | null {
  migrateLegacyAccounts();
  // ── FUTURE: Real backend would use cookies/JWT — no change here
  return readStorage<StoredSession>(SESSION_KEY);
}
// ─────────────────────────────────────────────────────────────────
// GET CURRENT USER PROFILE
// ─────────────────────────────────────────────────────────────────
export async function getUserProfile(): Promise<UserProfile | null> {
  // ── FUTURE: Real backend ──────────────────────────────────────
  if (hasBackend) {
    const res = await fetch(`${API_BASE}/auth/me`);
    if (!res.ok) return null;
    return res.json();
  }
  // ── TODAY: Read from local storage ───────────────────────────
  const account = readStorage<StoredAccount>(ACCOUNT_KEY);
  if (!account) return null;

  return {
    id: account.accountId,
    fullName: account.fullName,
    email: account.email,
    vehicleReg: account.vehicleReg,
    createdAt: account.createdAt,
  };
}
