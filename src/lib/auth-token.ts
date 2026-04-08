// src/lib/auth-token.ts

const TOKEN_ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
function secureRandomString(length: number): string {
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error(
      "[NotifyDrivers] Web Crypto API unavailable. Token generation aborted."
    );
  }
  // Rejection sampling eliminates modulo bias.
  // Bytes >= 248 are discarded and redrawn (256 - (256 % 62) = 248).
  const limit = 256 - (256 % TOKEN_ALPHABET.length);
  const result: string[] = [];

  while (result.length < length) {
    const batch = new Uint8Array(length * 2);
    globalThis.crypto.getRandomValues(batch);
  for (let i = 0; i < batch.length; i++) {
  const byte = batch[i];
  if (byte < limit) {
    result.push(TOKEN_ALPHABET[byte % TOKEN_ALPHABET.length]);
    if (result.length === length) break;
  }
}
  }
  return result.join("");
}
export function createSignupToken() {
  return `ndsu_${Date.now()}_${secureRandomString(32)}`;
}
export function createSessionToken() {
  return `ndss_${Date.now()}_${secureRandomString(32)}`;
}
