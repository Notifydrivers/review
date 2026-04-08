// src/lib/storage-encrypted.ts
// Encrypts sensitive localStorage values using AES-GCM (Web Crypto API).
// A unique encryption key is generated once per browser and stored locally.

const ENC_KEY_STORE = "notifydrivers_enc_key_v1";

async function getOrCreateEncKey(): Promise<CryptoKey> {
  const raw = localStorage.getItem(ENC_KEY_STORE);

  if (raw) {
    const buf = Uint8Array.from(atob(raw), c => c.charCodeAt(0));
    return crypto.subtle.importKey(
      "raw", buf, "AES-GCM", false, ["encrypt", "decrypt"]
    );
  }

  const key = await crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]
  );
  const exported = await crypto.subtle.exportKey("raw", key);
  const b64 = btoa(
    String.fromCharCode(...Array.from(new Uint8Array(exported)))
  );
  localStorage.setItem(ENC_KEY_STORE, b64);
  return key;
}

/** Encrypt and store a value in localStorage. */
export async function writeEncrypted<T>(
  storageKey: string,
  value: T
): Promise<boolean> {
  try {
    const key = await getOrCreateEncKey();
    const iv  = crypto.getRandomValues(new Uint8Array(12));
    const enc = new TextEncoder();
    const ct  = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      enc.encode(JSON.stringify(value))
    );
    const ivB64 = btoa(String.fromCharCode(...Array.from(iv)));
    const ctB64 = btoa(
      String.fromCharCode(...Array.from(new Uint8Array(ct)))
    );
    localStorage.setItem(storageKey, JSON.stringify({ iv: ivB64, ct: ctB64 }));
    return true;
  } catch {
    return false;
  }
}

/** Decrypt and read a value from localStorage. */
export async function readEncrypted<T>(
  storageKey: string
): Promise<T | null> {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    const { iv: ivB64, ct: ctB64 } = JSON.parse(raw);
    const key = await getOrCreateEncKey();
    const iv  = Uint8Array.from(atob(ivB64), c => c.charCodeAt(0));
    const ct  = Uint8Array.from(atob(ctB64), c => c.charCodeAt(0));
    const pt  = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      ct
    );
    return JSON.parse(new TextDecoder().decode(pt)) as T;
  } catch {
    return null;
  }
}
