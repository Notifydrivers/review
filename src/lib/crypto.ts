// src/lib/crypto.ts
// Password hashing using the browser's built-in Web Crypto API.
// Zero npm packages needed.
const ITERATIONS = 100_000;
/** Hash a raw password. Call this at signup only. */
export async function hashPassword(password: string): Promise<string> {
  const enc    = new TextEncoder();
  const keyMat = await crypto.subtle.importKey(
    "raw", enc.encode(password),
    { name: "PBKDF2" }, false, ["deriveBits"]
  );
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
    keyMat, 256
  );
  const toHex = (buf: Uint8Array) =>
      Array.from(buf).map(b => b.toString(16).padStart(2, "0")).join("");
  return `${toHex(salt)}$${toHex(new Uint8Array(bits))}`;
}
/** Verify a raw password against a stored hash. Call this at signin only. */
export async function verifyPassword(
  password: string,
  stored: string
): Promise<boolean> {
  const [saltHex, hashHex] = stored.split("$");
  if (!saltHex || !hashHex) return false;
  const salt   = new Uint8Array(saltHex.match(/.{2}/g)!.map(h => parseInt(h, 16)));
  const enc    = new TextEncoder();
  const keyMat = await crypto.subtle.importKey(
    "raw", enc.encode(password),
    { name: "PBKDF2" }, false, ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
    keyMat, 256
  );
  const attempt = Array.from(new Uint8Array(bits))
  .map(b => b.toString(16).padStart(2, "0")).join("");
  return attempt === hashHex;
}
