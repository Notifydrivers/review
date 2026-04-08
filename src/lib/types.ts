// src/lib/types.ts
// ─────────────────────────────────────────────────────────────────
// All shared data shapes live here.
// Works with both local storage AND a real backend — nothing changes
// in your pages when you swap the data source.
// ─────────────────────────────────────────────────────────────────
// ── Auth ──────────────────────────────────────────────────────────
export interface SignInInput {
  email: string;
  password: string;
}
export interface SignUpInput {
  fullName: string;
  email: string;
  password: string;
  vehicleReg: string;
}
export interface AuthResult {
  success: boolean;
  error?: string;         // human-readable error message
  redirectTo?: string;    // where to send the user after success
}
// ── User / Account ────────────────────────────────────────────────
export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  vehicleReg: string;
  createdAt: string;
}
// ── Contact Form ──────────────────────────────────────────────────
export interface ContactInput {
  name: string;
  email: string;
  subject: string;
  message: string;
  turnstileToken: string;
}
export interface ContactResult {
  success: boolean;
  error?: string;
}
// ── API Response wrapper (used when real backend is connected) ────
export interface ApiResponse<T = void> {
  success: boolean;
  data?: T;
  error?: string;
  statusCode?: number;
}
