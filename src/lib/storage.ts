import { createSessionToken, createSignupToken } from "./auth-token";
import { writeEncrypted, readEncrypted } from "./storage-encrypted";
/* ── Types ── */
export type StoredAccount = {
  accountId: string;
  signupToken: string;
  fullName: string;
  email: string;
  passwordHash: string;
  vehicleReg: string;
  createdAt: string;
};
export type StoredSession = {
  sessionToken: string;
  accountId: string;
  signedInAt: string;
};
export type Vehicle = {
  id: string;
  plate: string;
  location: string;
  qrRef: string;
  plan: {
    price: string;
    status: "active" | "pending" | "expired";
    startDate: string;
    endDate: string;
  };
  stats: { scans: number; alerts: number; replies: number };
};
export type Order = {
  orderId: string;
  vehicleId: string;
  plate: string;
  date: string;
  status: "processing" | "shipped" | "delivered";
};
export type ProfileExtras = {
  dob:      string;
  address:  string;
  city:     string;
  postcode: string;
  country:  string;
};
/* ── Storage keys ── */
export const ACCOUNT_KEY = "notifydrivers_account_v1";
export const ACCOUNTS_KEY = "notifydrivers_accounts_v1";
export const SESSION_KEY = "notifydrivers_session_v1";
export const VEHICLES_KEY = "notifydrivers_vehicles_v1";
export const ORDERS_KEY = "notifydrivers_orders_v1";
export const PROFILE_KEY = "notifydrivers_profile_v1";
/* ── Defaults ── */
export const DEFAULT_PROFILE: ProfileExtras = {
  dob:      "",
  address:  "",
  city:     "",
  postcode: "",
  country:  "GB",
};
/* ── Storage helpers ── */
export function readStorage<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
export function writeStorage<T>(key: string, value: T): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error("[NotifyDrivers] localStorage write failed:", error);
    return false;
  }
}
export function removeStorage(key: string) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(key);
  } catch {
    // no-op
  }
}
/* ── Validation helpers ── */
export function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
export function normalizeVehicleReg(value: string) {
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 10);
}
export function getInitials(name: string) {
  if (!name) return "--";
  return name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
export function formatDateGB(date: Date) {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
function randomIdPart(length: number) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  if (typeof globalThis !== "undefined" && globalThis.crypto?.getRandomValues) {
    const bytes = new Uint8Array(length);
    globalThis.crypto.getRandomValues(bytes);
    return Array.from(bytes, (byte) => chars[byte % chars.length]).join("");
  }
  return Array.from({ length }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join("");
}
export function createAccountId() {
  return `ND-${randomIdPart(8)}`;
}
export function createStarterVehicle(vehicleReg: string, location = "UK"): Vehicle {
  return {
    id: `v_${Date.now()}`,
    plate: normalizeVehicleReg(vehicleReg) || "UNKNOWN",
    location,
    qrRef: `QR-${randomIdPart(6)}`,
    plan: {
      price: "£3.99/mo",
      status: "pending",
      startDate: formatDateGB(new Date()),
      endDate: "—",
    },
    stats: { scans: 0, alerts: 0, replies: 0 },
  };
}
/* ── Clipboard ── */
export function copyToClipboard(text: string): Promise<boolean> {
  const cleaned = text.trim();
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard
      .writeText(cleaned)
      .then(() => true)
      .catch(() => fallbackCopy(cleaned));
  }
  return Promise.resolve(fallbackCopy(cleaned));
}
function fallbackCopy(text: string): boolean {
  try {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.position = "absolute";
    el.style.left = "-9999px";
    document.body.appendChild(el);
    el.select();
    document.execCommand("copy");
    document.body.removeChild(el);
    return true;
  } catch {
    return false;
  }
}
/* ── Account registry helpers ── */
export async function getStoredAccounts(): Promise<StoredAccount[]> {
  const accounts = await readEncrypted<StoredAccount[]>(ACCOUNTS_KEY);
  return accounts || [];
}
export async function migrateLegacyAccounts(): Promise<void> {
  const currentAccount = readStorage<StoredAccount>(ACCOUNT_KEY);
  if (!currentAccount) return;
  const existingAccounts = await getStoredAccounts();
  const alreadyExists = existingAccounts.some(
    (account) =>
      account.accountId === currentAccount.accountId ||
      normalizeEmail(account.email) === normalizeEmail(currentAccount.email)
  );
  if (!alreadyExists) {
    await writeEncrypted(ACCOUNTS_KEY, [currentAccount, ...existingAccounts]);
  }
}
export async function findAccountByEmail(email: string): Promise<StoredAccount | null> {
  const normalized = normalizeEmail(email);
  const accounts = await getStoredAccounts();

  return (
    accounts.find((account) => normalizeEmail(account.email) === normalized) ||
    null
  );
}
export async function getAccountById(accountId: string): Promise<StoredAccount | null> {
  const accounts = await getStoredAccounts();
  return accounts.find((account) => account.accountId === accountId) || null;
}
export async function saveAccountRecord(account: StoredAccount): Promise<boolean> {
  const accounts = await getStoredAccounts();
  const normalizedEmail = normalizeEmail(account.email);

  const existingIndex = accounts.findIndex(
    (item) =>
      item.accountId === account.accountId ||
      normalizeEmail(item.email) === normalizedEmail
  );
  const nextAccounts =
    existingIndex >= 0
      ? accounts.map((item, index) => (index === existingIndex ? account : item))
      : [account, ...accounts];
  const accountsOk = await writeEncrypted(ACCOUNTS_KEY, nextAccounts);
  const currentOk  = await writeEncrypted(ACCOUNT_KEY, account);
  return accountsOk && currentOk;
}
export async function deleteAccountRecord(accountId: string): Promise<boolean> {
  const accounts = await getStoredAccounts();
  const nextAccounts = accounts.filter((account) => account.accountId !== accountId);
  return writeEncrypted(ACCOUNTS_KEY, nextAccounts);
}
export function createSessionRecord(
  account: Pick<StoredAccount, "accountId">
): StoredSession {
  return {
    sessionToken: createSessionToken(),
    accountId: account.accountId,
    signedInAt: new Date().toISOString(),
  };
}
export function saveSessionRecord(session: StoredSession): boolean {
  return writeStorage(SESSION_KEY, session);
}
export async function createNewAccount(input: {
  fullName: string;
  email: string;
  passwordHash: string;
  vehicleReg: string;
}): Promise<StoredAccount> {
  return {
    accountId: createAccountId(),
    signupToken: createSignupToken(),
    fullName: input.fullName.trim(),
    email: normalizeEmail(input.email),
    passwordHash: input.passwordHash,
    vehicleReg: normalizeVehicleReg(input.vehicleReg),
    createdAt: new Date().toISOString(),
  };
}
export async function getSessionAccount(): Promise<StoredAccount | null> {
  const session = readStorage<StoredSession>(SESSION_KEY);
  if (!session?.accountId) return null;
  const account = await getAccountById(session.accountId);
  if (!account) return null;
  await writeEncrypted(ACCOUNT_KEY, account);
  return account;
}
/* ── Account-scoped storage ── */
export function getVehiclesStorageKey(accountId: string) {
  return `${VEHICLES_KEY}_${accountId}`;
}
export function getOrdersStorageKey(accountId: string) {
  return `${ORDERS_KEY}_${accountId}`;
}
export function getProfileStorageKey(accountId: string) {
  return `${PROFILE_KEY}_${accountId}`;
}
export function getVehicles(accountId: string): Vehicle[] {
  return readStorage<Vehicle[]>(getVehiclesStorageKey(accountId)) || [];
}
export function saveVehicles(accountId: string, vehicles: Vehicle[]): boolean {
  return writeStorage(getVehiclesStorageKey(accountId), vehicles);
}

export function getOrders(accountId: string): Order[] {
  return readStorage<Order[]>(getOrdersStorageKey(accountId)) || [];
}
export function saveOrders(accountId: string, orders: Order[]): boolean {
  return writeStorage(getOrdersStorageKey(accountId), orders);
}
export function getProfileExtras(accountId: string): ProfileExtras {
  return readStorage<ProfileExtras>(getProfileStorageKey(accountId)) || {
    ...DEFAULT_PROFILE,
  };
}
export function saveProfileExtras(accountId: string, profile: ProfileExtras): boolean {
  return writeStorage(getProfileStorageKey(accountId), profile);
}
export function clearAccountScopedData(accountId: string) {
  removeStorage(getVehiclesStorageKey(accountId));
  removeStorage(getOrdersStorageKey(accountId));
  removeStorage(getProfileStorageKey(accountId));
}
export function migrateLegacyScopedData(accountId: string) {
  const legacyVehicles = readStorage<Vehicle[]>(VEHICLES_KEY);
  const legacyOrders = readStorage<Order[]>(ORDERS_KEY);
  const legacyProfile = readStorage<ProfileExtras>(PROFILE_KEY);
  if (legacyVehicles?.length && getVehicles(accountId).length === 0) {
    saveVehicles(accountId, legacyVehicles);
  }
  if (legacyOrders?.length && getOrders(accountId).length === 0) {
    saveOrders(accountId, legacyOrders);
  }
  const scopedProfile = readStorage<ProfileExtras>(getProfileStorageKey(accountId));
  if (legacyProfile && !scopedProfile) {
    saveProfileExtras(accountId, legacyProfile);
  }
}
export function deleteAccountCompletely(accountId: string) {
  const currentSession = readStorage<StoredSession>(SESSION_KEY);
  const currentAccount = readStorage<StoredAccount>(ACCOUNT_KEY);
  deleteAccountRecord(accountId);
  clearAccountScopedData(accountId);
  if (currentAccount?.accountId === accountId) {
    removeStorage(ACCOUNT_KEY);
  }
  if (currentSession?.accountId === accountId) {
    removeStorage(SESSION_KEY);
  }
}
