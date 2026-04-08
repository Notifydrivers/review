// src/lib/rate-limit.ts
// Tracks failed sign-in attempts per email in sessionStorage.
// 5 failures → 15 minute lockout.

const MAX_ATTEMPTS = 5;
const LOCKOUT_MS   = 15 * 60 * 1000;

type AttemptRecord = {
  count: number;
  lockedUntil: number | null;
};

function key(email: string): string {
  return `nd_attempts_${email.toLowerCase()}`;
}

function getRecord(email: string): AttemptRecord {
  try {
    const raw = sessionStorage.getItem(key(email));
    return raw ? JSON.parse(raw) : { count: 0, lockedUntil: null };
  } catch {
    return { count: 0, lockedUntil: null };
  }
}

function saveRecord(email: string, record: AttemptRecord): void {
  try {
    sessionStorage.setItem(key(email), JSON.stringify(record));
  } catch {
    // silent fail — rate limiting is best-effort
  }
}

/** Returns null if OK to proceed, or an error string if locked out. */
export function checkRateLimit(email: string): string | null {
  const rec = getRecord(email);
  if (rec.lockedUntil && Date.now() < rec.lockedUntil) {
    const mins = Math.ceil((rec.lockedUntil - Date.now()) / 60000);
    return `Too many attempts. Try again in ${mins} minute${mins !== 1 ? "s" : ""}.`;
  }
  return null;
}

/** Call this after every FAILED sign-in attempt. */
export function recordFailure(email: string): void {
  const rec = getRecord(email);
  const isExpired = rec.lockedUntil && Date.now() >= rec.lockedUntil;
  const newCount  = (isExpired ? 0 : rec.count) + 1;
  saveRecord(email, {
    count: newCount,
    lockedUntil: newCount >= MAX_ATTEMPTS ? Date.now() + LOCKOUT_MS : null,
  });
}

/** Call this after a SUCCESSFUL sign-in — clears the counter. */
export function clearAttempts(email: string): void {
  try {
    sessionStorage.removeItem(key(email));
  } catch {
    // silent fail
  }
}
