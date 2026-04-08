// src/lib/contact.service.ts
// ─────────────────────────────────────────────────────────────────
// Contact form submissions go through here — not directly from
// the page component.
//
// TODAY:   Hits your Next.js /api/contact route (Zoho SMTP)
// FUTURE:  Set NEXT_PUBLIC_API_URL → hits your real backend instead
// ─────────────────────────────────────────────────────────────────
import { API_BASE, hasBackend } from "./api.config";
import type { ContactInput, ContactResult } from "./types";
export async function sendContactMessage(input: ContactInput): Promise<ContactResult> {
  // ── FUTURE: Real backend ──────────────────────────────────────
  if (hasBackend) {
    const res = await fetch(`${API_BASE}/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error ?? "Failed to send." };
    return { success: true };
  }
  // ── TODAY: Next.js API route → Zoho SMTP ─────────────────────
  const res = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const data = await res.json();
    return { success: false, error: data.error ?? "Failed to send." };
  }
  return { success: true };
}
