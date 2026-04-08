// src/lib/alert.service.ts
// ─────────────────────────────────────────────────────────────────
// All alert flow logic lives here — components never call the
// alert API directly.
//
// TODAY:   Simulates success immediately (no backend)
// FUTURE:  Set NEXT_PUBLIC_API_URL → routes to real backend
//          Components don't change at all.
// ─────────────────────────────────────────────────────────────────

import { API_BASE, hasBackend } from "./api.config";

// ── Types ──────────────────────────────────────────────────────────

export interface AlertTokenInfo {
  plate:      string;
  location:   string;
  isActive:   boolean;
  planStatus: "active" | "pending" | "paused" | "expired";
}

export interface SendAlertInput {
  token:   string;
  reasons: string[];
  note:    string;
  channel?: "whatsapp" | "sms";
}

export interface SendAlertResult {
  success:  boolean;
  alertId?: string;
  sentAt?:  string;
  error?:   string;
}

export interface AlertStatusResult {
  replied:   boolean;
  replyText: string | null;
  repliedAt: string | null;
}

// ── Validate token ──────────────────────────────────────────────────
// Called when the alert page loads — checks the token is valid
// and returns vehicle details to display to the passerby.
// ─────────────────────────────────────────────────────────────────

export async function getAlertTokenInfo(
  token: string
): Promise<AlertTokenInfo | null> {
  // ── FUTURE: Real backend ────────────────────────────────────────
  if (hasBackend) {
    try {
      const res = await fetch(`${API_BASE}/alert/${token}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) return null;
      return res.json();
    } catch {
      return null;
    }
  }

  // ── TODAY: Return a simulated vehicle for any token ─────────────
  // In production this data comes from the backend database.
  return {
    plate:      "AB12 CDE",
    location:   "United Kingdom",
    isActive:   true,
    planStatus: "active",
  };
}

// ── Send alert ────────────────────────────────────────────────────
// Called when the passerby clicks Send on the alert landing page.
// ─────────────────────────────────────────────────────────────────

export async function sendAlert(
  input: SendAlertInput
): Promise<SendAlertResult> {
  // ── FUTURE: Real backend ────────────────────────────────────────
  if (hasBackend) {
    try {
      const res = await fetch(`${API_BASE}/alert/${input.token}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reasons: input.reasons,
          note:    input.note,
          channel: input.channel ?? "whatsapp",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error ?? "Failed to send alert." };
      }
      return {
        success: true,
        alertId: data.alertId,
        sentAt:  data.sentAt,
      };
    } catch {
      return { success: false, error: "Network error. Please try again." };
    }
  }

  // ── TODAY: Simulate success ─────────────────────────────────────
  // In production this calls Twilio + OpenAI via the backend.
  await new Promise((resolve) => setTimeout(resolve, 800));
  return {
    success: true,
    alertId: `alert_${Date.now()}_demo`,
    sentAt:  new Date().toISOString(),
  };
}

// ── Poll for driver reply ─────────────────────────────────────────
// Called every 3 seconds after sending — checks if driver replied.
// ─────────────────────────────────────────────────────────────────

export async function getAlertStatus(
  token: string,
  alertId: string
): Promise<AlertStatusResult> {
  // ── FUTURE: Real backend ────────────────────────────────────────
  if (hasBackend) {
    try {
      const res = await fetch(
        `${API_BASE}/alert/${token}/status?alertId=${encodeURIComponent(alertId)}`,
        { method: "GET" }
      );
      if (!res.ok) return { replied: false, replyText: null, repliedAt: null };
      return res.json();
    } catch {
      return { replied: false, replyText: null, repliedAt: null };
    }
  }

  // ── TODAY: Simulate driver reply after 6 seconds ────────────────
  // In production this reads from the database (updated by Twilio webhook).
  const sentAt = alertId.split("_")[1];
  const elapsed = sentAt ? Date.now() - Number(sentAt) : 0;

  if (elapsed >= 6000) {
    return {
      replied:   true,
      replyText: "So sorry about that! I'm heading out now — will sort it in about 2 minutes.",
      repliedAt: new Date().toISOString(),
    };
  }

  return { replied: false, replyText: null, repliedAt: null };
}
