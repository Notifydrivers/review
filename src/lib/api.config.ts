// src/lib/api.config.ts
// ─────────────────────────────────────────────────────────────────
// SINGLE place to control whether the app talks to a real backend
// or uses local storage fallback.
//
// TODAY:   NEXT_PUBLIC_API_URL is not set → uses local storage
// FUTURE:  Set NEXT_PUBLIC_API_URL=https://your-backend.com in Vercel
//          → automatically switches every service to real API
// ─────────────────────────────────────────────────────────────────

export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? null;

// Convenience helper used in service files
export const hasBackend = API_BASE !== null;
