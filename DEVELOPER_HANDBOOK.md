# NotifyDrivers — Developer Handbook
> Last updated: April 2026  
> Stack: Next.js 14 · TypeScript · Tailwind CSS · Vercel

---

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Folder Structure](#3-folder-structure)
4. [Pages & Routes](#4-pages--routes)
5. [Components](#5-components)
6. [Library & Services](#6-library--services)
7. [Types](#7-types)
8. [Data Flow](#8-data-flow)
9. [Key Patterns](#9-key-patterns)
10. [Environment Variables](#10-environment-variables)
11. [Security Measures](#11-security-measures)
12. [Backend Readiness](#12-backend-readiness)

---

## 1. Project Overview

NotifyDrivers is a UK-based vehicle communication platform. It lets anyone scan a QR sticker on a parked vehicle and send an anonymous alert to the driver via WhatsApp or SMS — without knowing the driver's personal details.

**Core user flows:**
- **Public / Passerby** → scans QR → selects reason → sends message → sees chat confirmation
- **Driver / Owner** → signs up → registers vehicle → orders QR sticker → receives alerts → manages account via dashboard

---

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS v3 |
| Icons | Material Symbols Outlined (Google CDN) |
| Fonts | Inter + Manrope (Google Fonts) |
| Bot protection | Cloudflare Turnstile |
| Email | Nodemailer via Zoho SMTP |
| Hosting | Vercel |
| Package manager | npm |

---

## 3. Folder Structure

```
src/
├── app/                        ← Next.js App Router pages and API routes
│   ├── layout.tsx              ← Root layout (global header, footer, fonts)
│   ├── globals.css             ← Global CSS variables and base styles
│   ├── page.tsx                ← Home page route
│   ├── PageContent.tsx         ← Home page UI component
│   │
│   ├── about/                  ← /about
│   ├── contact/                ← /contact
│   ├── cookies/                ← /cookies
│   ├── pricing/                ← /pricing
│   ├── privacy/                ← /privacy
│   ├── product/                ← /product
│   ├── terms/                  ← /terms
│   ├── signup/                 ← /signup (sign in + sign up combined)
│   │
│   ├── dashboard/              ← /dashboard (protected, auth required)
│   │   ├── page.tsx            ← Route entry, sets page metadata
│   │   └── PageContent.tsx     ← Slim orchestrator (~480 lines)
│   │
│   ├── alert/                  ← /alert routes (public, no auth)
│   │   ├── page.tsx            ← Redirects /alert → /alert/demo
│   │   └── [token]/            ← /alert/[token] — QR scan landing
│   │       ├── page.tsx        ← Route entry, reads token from URL
│   │       ├── AlertContent.tsx ← Orchestrator: landing ↔ chat view
│   │       ├── AlertLanding.tsx ← Reason selection + send form
│   │       ├── AlertChat.tsx   ← Chat view after message is sent
│   │       └── alert.css       ← Scoped styles for the alert flow
│   │
│   └── api/
│       └── contact/
│           └── route.ts        ← POST /api/contact (Turnstile + Zoho email)
│
├── components/
│   ├── Header.tsx              ← Public site header (hidden on /alert, /dashboard)
│   ├── Footer.tsx              ← Public site footer (hidden on /alert, /dashboard)
│   └── dashboard/              ← Dashboard-specific components
│       ├── DashboardHeader.tsx ← Dashboard top bar (logo, hamburger, avatar)
│       ├── DashboardSidebar.tsx ← Left navigation sidebar
│       ├── DashboardShared.tsx ← Shared UI: Icon, StatusBadge, SummaryCard,
│       │                          StickerPreview, SetupProgress, OrderTracker,
│       │                          EmptyState, LoadingShell
│       ├── OverviewPanel.tsx   ← Overview tab content
│       ├── VehiclesPanel.tsx   ← Vehicles tab content
│       ├── AlertsPanel.tsx     ← Alerts & Profile tab content
│       └── BillingPanel.tsx    ← Billing tab content
│
├── lib/
│   ├── api.config.ts           ← Backend toggle (hasBackend, API_BASE)
│   ├── auth-token.ts           ← Secure token generation (PBKDF2, Web Crypto)
│   ├── auth.service.ts         ← signIn, signUp, signOut, getSession, getUserProfile
│   ├── contact.service.ts      ← sendContactForm (calls /api/contact)
│   ├── crypto.ts               ← hashPassword, verifyPassword (PBKDF2)
│   ├── dashboard-api.ts        ← API_BASE_URL, API_ROUTES, apiRequest, ApiError
│   ├── dashboard-utils.ts      ← Constants, helper functions, local data builders
│   ├── rate-limit.ts           ← Sign-in brute force protection (5 attempts → lockout)
│   ├── storage.ts              ← localStorage read/write, account/session/vehicle data
│   ├── storage-encrypted.ts    ← AES-GCM encrypted localStorage helpers
│   └── types.ts                ← Shared auth/contact types (SignInInput, UserProfile etc.)
│
└── types/
    └── dashboard.ts            ← All dashboard TypeScript types (Vehicle, Order, etc.)
```

---

## 4. Pages & Routes

### Public Marketing Pages
These pages are visible to everyone. They use the global `Header` and `Footer`.

| Route | File | Purpose |
|---|---|---|
| `/` | `app/page.tsx` + `PageContent.tsx` | Home / landing page |
| `/about` | `app/about/` | About the company |
| `/product` | `app/product/` | Product features and how it works |
| `/pricing` | `app/pricing/` | Pricing plans |
| `/contact` | `app/contact/` | Contact form (uses Turnstile + Zoho) |
| `/privacy` | `app/privacy/` | Privacy policy |
| `/terms` | `app/terms/` | Terms of service |
| `/cookies` | `app/cookies/` | Cookie policy |

**Pattern:** Every page follows `page.tsx` (metadata + route shell) + `PageContent.tsx` (actual UI). Never put UI directly in `page.tsx`.

---

### Auth Page
| Route | File | Purpose |
|---|---|---|
| `/signup` | `app/signup/` | Combined sign in and sign up form. Handles both modes via `AuthMode` state toggle. Redirects to `/dashboard` on success. |

**Note:** This page handles both sign in and sign up in a single component using a `mode` state (`"signin"` or `"signup"`). To change either form, edit `src/app/signup/PageContent.tsx`.

---

### Dashboard (Protected)
| Route | File | Purpose |
|---|---|---|
| `/dashboard` | `app/dashboard/` | Main authenticated area. Checks session on load — redirects to `/signup` if no session found. |

The dashboard has **4 panels** controlled by a `Panel` state:

| Panel | Component | Purpose |
|---|---|---|
| `overview` | `OverviewPanel.tsx` | Greeting, summary stats, vehicle identity, recent activity |
| `vehicles` | `VehiclesPanel.tsx` | List vehicles, add vehicle, order stickers |
| `alerts` | `AlertsPanel.tsx` | Alert preferences, quiet hours, profile details, danger zone |
| `billing` | `BillingPanel.tsx` | Order stickers, order tracking, payment methods |

**How panels work:** `PageContent.tsx` holds all state and passes props down to each panel. Panels are purely presentational — they receive data and callbacks as props, they never fetch data themselves.

---

### Alert Flow (Public QR Scan)
| Route | File | Purpose |
|---|---|---|
| `/alert` | `app/alert/page.tsx` | Redirects to `/alert/demo` (dev fallback) |
| `/alert/[token]` | `app/alert/[token]/` | Main QR scan flow |

**The alert flow has 3 components:**

| Component | Purpose |
|---|---|
| `AlertContent.tsx` | Orchestrator. Controls which view is shown (landing or chat). Passes `reasons` and `note` from landing to chat. |
| `AlertLanding.tsx` | The form a passerby sees after scanning. Lets them select a reason (lights on, blocking, emergency etc.), optionally add a note, and send the alert. |
| `AlertChat.tsx` | Shown after sending. Displays the sent message and a simulated driver reply. **Currently uses a hardcoded 6-second timer — replace with real SSE/polling when backend is ready.** |

**⚠️ Important:** The vehicle plate in `AlertChat.tsx` is currently hardcoded as `"AB12 CDE"`. This must be replaced with real data from the backend when the alert token system is built.

---

### API Routes (Next.js Server)
| Route | File | Purpose |
|---|---|---|
| `POST /api/contact` | `app/api/contact/route.ts` | Receives contact form submissions. Validates Turnstile token server-side, then sends email via Zoho SMTP. |

---

## 5. Components

### Global Components
| Component | File | Used on | Notes |
|---|---|---|---|
| `Header` | `components/Header.tsx` | All pages except `/alert/*` and `/dashboard/*` | Sticky top nav. Hides itself on alert and dashboard routes via `usePathname()` check. |
| `Footer` | `components/Footer.tsx` | All pages except `/alert/*` and `/dashboard/*` | Same hiding logic as Header. |

**To add a new authenticated page** (e.g. `/settings`) that should hide the public header/footer, open both `Header.tsx` and `Footer.tsx` and add to the pathname check:
```typescript
if (pathname.startsWith("/alert") || pathname.startsWith("/dashboard") || pathname.startsWith("/settings")) return null;
```

---

### Dashboard Components
| Component | File | Purpose |
|---|---|---|
| `DashboardHeader` | `dashboard/DashboardHeader.tsx` | Mobile top bar. Contains logo, hamburger toggle, avatar button. Props: `initials`, `sidebarOpen`, `onToggleSidebar`, `onSwitchPanel`. |
| `DashboardSidebar` | `dashboard/DashboardSidebar.tsx` | Left navigation. Contains user info card, nav items, help link, sign out button. Slides in on mobile. |
| `DashboardShared` | `dashboard/DashboardShared.tsx` | 8 shared UI components used across all panels. Import individually by name. |

**Shared UI components in DashboardShared.tsx:**

| Component | Purpose |
|---|---|
| `Icon` | Wrapper for Material Symbols icons. Props: `name`, `filled`, `className`. |
| `StatusBadge` | Coloured pill badge for statuses (active, pending, expired etc.) |
| `SummaryCard` | Stat card with icon, label, value, and meta text. Used in Overview. |
| `StatusChip` | Compact inline status chip. Used in the hero bar. |
| `StickerPreview` | Visual preview of the QR sticker card. Shows plate, Notify ID, plan status. |
| `SetupProgress` | Progress bar showing account setup completion steps. |
| `OrderTracker` | Step tracker for sticker order fulfilment stages. |
| `EmptyState` | Centred empty state with icon, title, message, and optional action button. |
| `LoadingShell` | Full-screen animated skeleton shown while dashboard loads. |

---

## 6. Library & Services

### `src/lib/api.config.ts`
Controls whether the app talks to a real backend or uses localStorage fallback.
```typescript
export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? null;
export const hasBackend = API_BASE !== null;
```
**To connect the backend:** set `NEXT_PUBLIC_API_URL=https://your-api.com` in Vercel environment variables. Every service file switches automatically.

---

### `src/lib/auth.service.ts`
The only file pages should call for authentication. Never call storage directly from a page.

| Function | Purpose |
|---|---|
| `signIn(input)` | Validates credentials, creates session. Routes to backend if `hasBackend`. |
| `signUp(input)` | Creates account with hashed password. Routes to backend if `hasBackend`. |
| `signOut()` | Clears session. Routes to backend if `hasBackend`. |
| `getSession()` | Returns current session from localStorage. |
| `getUserProfile()` | Returns current user profile. Routes to backend if `hasBackend`. |

---

### `src/lib/crypto.ts`
Password hashing using the browser's built-in Web Crypto API (PBKDF2-SHA256). No npm packages.

| Function | Purpose |
|---|---|
| `hashPassword(password)` | Hashes a raw password with a random salt. Call at signup only. |
| `verifyPassword(password, stored)` | Verifies a raw password against a stored hash. Call at signin only. |

**⚠️ Note:** Client-side hashing is a prototype measure. When the backend is connected, remove this and hash server-side with bcrypt (cost 12) or Argon2id instead.

---

### `src/lib/storage.ts`
All localStorage operations. Handles accounts, sessions, vehicles, orders, and profile data.

| Key | Data stored |
|---|---|
| `notifydrivers_account_v1` | Current signed-in account (encrypted) |
| `notifydrivers_accounts_v1` | All registered accounts array (encrypted) |
| `notifydrivers_session_v1` | Current session (sessionToken + accountId) |
| `notifydrivers_enc_key_v1` | AES-GCM encryption key |
| `notifydrivers_vehicles_v1_[accountId]` | Vehicles for a specific account |
| `notifydrivers_orders_v1_[accountId]` | Orders for a specific account |
| `notifydrivers_profile_v1_[accountId]` | Profile extras for a specific account |

---

### `src/lib/storage-encrypted.ts`
AES-GCM encryption helpers for sensitive localStorage values.

| Function | Purpose |
|---|---|
| `writeEncrypted(key, value)` | Encrypts and stores a value |
| `readEncrypted(key)` | Decrypts and returns a value |

---

### `src/lib/rate-limit.ts`
Brute force protection for the sign-in form.
- **5 failed attempts** → 15 minute lockout per email
- Uses `sessionStorage` (clears when browser closes)
- Functions: `checkRateLimit(email)`, `recordFailure(email)`, `clearAttempts(email)`

---

### `src/lib/dashboard-api.ts`
All API configuration and the `apiRequest` fetch wrapper for the dashboard.

| Export | Purpose |
|---|---|
| `API_BASE_URL` | Base URL from `NEXT_PUBLIC_API_BASE_URL` env var |
| `API_ROUTES` | Object of all backend endpoint paths |
| `buildApiUrl(path)` | Prepends base URL to a path |
| `ApiError` | Custom error class with `status` code |
| `apiRequest<T>(path, init)` | Typed fetch wrapper with credentials and JSON handling |

---

### `src/lib/dashboard-utils.ts`
All constants, helper functions, and local data builders for the dashboard.

**Constants:** `DEFAULT_PROFILE`, `NAV_ITEMS`, `COUNTRY_OPTIONS`, `ORDER_STEPS`, `STICKER_PRICE`, `STRIPE_PAYMENT_LINK_URL`, `STRIPE_BILLING_PORTAL_URL`

**Key functions:** `getGreeting()`, `formatDateGB()`, `getInitials()`, `buildLocalDashboard()`, `isApiUnavailableError()`, `getErrorMessage()`

---

### `src/lib/auth-token.ts`
Generates cryptographically secure tokens using Web Crypto API.

| Function | Output format | Purpose |
|---|---|---|
| `createSignupToken()` | `ndsu_[timestamp]_[32 chars]` | Unique token per signup, used for QR mapping |
| `createSessionToken()` | `ndss_[timestamp]_[32 chars]` | Session identifier |

Uses **rejection sampling** to eliminate modulo bias. Throws if Web Crypto is unavailable (no silent fallback).

---

## 7. Types

### `src/lib/types.ts`
Shared auth and contact types used across services and pages.
- `SignInInput`, `SignUpInput`, `AuthResult`
- `UserProfile`
- `ContactInput`, `ContactResult`
- `ApiResponse<T>`

### `src/types/dashboard.ts`
All TypeScript types for the dashboard feature.
- `Panel`, `DataMode`, `ToastTone`
- `Vehicle`, `Order`, `ProfileExtras`
- `DashboardAccount`, `DashboardData`, `DashboardSummary`
- `RecentActivity`
- `VehicleMutationResponse`, `ProfileMutationResponse`, `OrderMutationResponse`, `BillingSetupResponse`

---

## 8. Data Flow

### Sign Up Flow
```
/signup PageContent
  → signUp() in auth.service.ts
    → hashPassword() in crypto.ts
    → createNewAccount() in storage.ts
    → saveAccountRecord() → writeEncrypted() → localStorage
    → saveSessionRecord() → localStorage
  → router.push("/dashboard")
```

### Sign In Flow
```
/signup PageContent
  → checkRateLimit() in rate-limit.ts  ← blocks if too many attempts
  → signIn() in auth.service.ts
    → findAccountByEmail() → readEncrypted() → localStorage
    → verifyPassword() in crypto.ts
    → saveSessionRecord() → localStorage
    → clearAttempts() in rate-limit.ts
  → router.push("/dashboard")
```

### Dashboard Load Flow
```
/dashboard PageContent (on mount)
  → getSessionAccount() → readEncrypted() → localStorage
  → if no session → router.replace("/signup")
  → apiRequest(API_ROUTES.dashboard)
    → if backend available → fetch real data
    → if backend unavailable (404/500/TypeError) → buildLocalDashboard()
      → getVehicles() + getOrders() + getProfileExtras() from localStorage
  → applyDashboard(data) → sets all React state
```

### Alert Flow (QR Scan)
```
User scans QR → /alert/[token]
  → AlertContent.tsx (orchestrator)
    → shows AlertLanding.tsx
      → user selects reasons + types note → clicks Send
      → [TODO: POST /alert/:token/send to backend]
      → currently: simulates success immediately
      → calls onSuccess(reasons, note)
    → AlertContent switches view to AlertChat.tsx
      → shows sent message
      → [TODO: poll GET /alert/:token/status for real driver reply]
      → currently: hardcoded reply appears after 6 seconds
```

---

## 9. Key Patterns

### Page = Shell + PageContent
Every route follows this pattern:
```
page.tsx          ← Next.js route file, sets metadata only
PageContent.tsx   ← All UI and logic, marked "use client"
```
This keeps metadata server-side while UI stays client-side.

---

### Backend Toggle Pattern
```typescript
// api.config.ts
export const hasBackend = process.env.NEXT_PUBLIC_API_URL != null;

// auth.service.ts
if (hasBackend) {
  // call real API
} else {
  // use localStorage fallback
}
```
Set `NEXT_PUBLIC_API_URL` in Vercel to flip the entire app to real backend. No page code changes needed.

---

### Dashboard Props Pattern
`PageContent.tsx` owns all state. Panels are purely presentational:
```
PageContent.tsx (state owner)
  → OverviewPanel   (receives data + callbacks as props)
  → VehiclesPanel   (receives data + callbacks as props)
  → AlertsPanel     (receives data + callbacks as props)
  → BillingPanel    (receives data + callbacks as props)
```
Panels never call APIs or access localStorage directly.

---

### Confirm Dialog Pattern
Dangerous actions (sign out, delete account) go through `openConfirm()`:
```typescript
openConfirm({
  title: "...",
  message: "...",
  tone: "danger",        // shows warning icon + red button
  confirmLabel: "DELETE", // what the button says
  onConfirm: handleDeleteAccount,
})
```
For `tone: "danger"`, the user must type `DELETE` in the input box before the button activates.

---

## 10. Environment Variables

| Variable | Where set | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Vercel | Backend API base URL. When set, app switches from localStorage to real backend. |
| `NEXT_PUBLIC_API_BASE_URL` | Vercel | Dashboard-specific backend URL (can be same as above). |
| `NEXT_PUBLIC_STRIPE_PAYMENT_LINK_URL` | Vercel | Stripe payment link for sticker orders. |
| `NEXT_PUBLIC_STRIPE_BILLING_PORTAL_URL` | Vercel | Stripe billing portal URL. |
| `TURNSTILE_SECRET_KEY` | Vercel (server only) | Cloudflare Turnstile secret for contact form bot protection. |
| `ZOHO_USER` | Vercel (server only) | Zoho email address for contact form sending. |
| `ZOHO_PASS` | Vercel (server only) | Zoho app-specific password. |

**Rule:** Variables starting with `NEXT_PUBLIC_` are visible in the browser. Never put secrets in `NEXT_PUBLIC_` variables.

---

## 11. Security Measures

| Measure | Implementation | File |
|---|---|---|
| Password hashing | PBKDF2-SHA256, 100,000 iterations, random salt | `crypto.ts` |
| Encrypted storage | AES-GCM 256-bit, per-browser key | `storage-encrypted.ts` |
| Brute force protection | 5 attempts → 15 min lockout per email | `rate-limit.ts` |
| Bot protection | Cloudflare Turnstile (server-side verify) | `api/contact/route.ts` |
| HTTP security headers | CSP, X-Frame-Options, HSTS, Referrer-Policy | `next.config.mjs` |
| Secure token generation | Web Crypto API with rejection sampling | `auth-token.ts` |
| Session minimisation | Session stores only token + accountId, no email | `storage.ts` |

---

## 12. Backend Readiness

The frontend is fully prepared for a real backend. These endpoints are already called in the code — they just need to be built:

| Method | Endpoint | Called from | Status |
|---|---|---|---|
| `POST` | `/auth/signup` | `auth.service.ts` | Frontend ready |
| `POST` | `/auth/signin` | `auth.service.ts` | Frontend ready |
| `POST` | `/auth/signout` | `auth.service.ts` | Frontend ready |
| `GET` | `/auth/me` | `auth.service.ts` | Frontend ready |
| `GET` | `/api/dashboard` | `dashboard/PageContent.tsx` | Frontend ready |
| `GET` | `/api/dashboard/vehicles` | `dashboard-api.ts` | Frontend ready |
| `POST` | `/api/dashboard/vehicles` | `dashboard/PageContent.tsx` | Frontend ready |
| `PUT` | `/api/dashboard/profile` | `dashboard/PageContent.tsx` | Frontend ready |
| `PUT` | `/api/dashboard/alerts` | `dashboard/PageContent.tsx` | Frontend ready |
| `POST` | `/api/dashboard/orders/stickers` | `dashboard/PageContent.tsx` | Frontend ready |
| `POST` | `/api/dashboard/billing/setup` | `dashboard/PageContent.tsx` | Frontend ready |
| `POST` | `/api/auth/logout` | `dashboard/PageContent.tsx` | Frontend ready |
| `DELETE` | `/api/account` | `dashboard-api.ts` | Frontend ready |
| `GET` | `/alert/:token` | To be built | Needs backend |
| `POST` | `/alert/:token/send` | To be built | Needs backend |
| `GET` | `/alert/:token/status` | To be built | Needs backend |

**Recommended backend stack:** Node.js + Express · PostgreSQL · Prisma ORM · Twilio (WhatsApp/SMS) · Stripe (billing)

---

*This document should be updated whenever a new file is added, a route changes, or a pattern is introduced.*




─────────────────────────────────────────────
CHANGE LOG — April 2026 (Post Phase 3 Update)
─────────────────────────────────────────────

1. ALERT SETTINGS MOVED TO VEHICLE LEVEL
   Alert phone, alert channel, and quiet hours are
   now per-vehicle fields (not account-level).
   Removed from ProfileExtras. Added to Vehicle type.
   Files changed: types/dashboard.ts, storage.ts,
   dashboard-utils.ts, AlertsPanel.tsx, VehiclesPanel.tsx

2. QR ACTIVATION FLOW ADDED
   Each vehicle now has isActivated + qrToken fields.
   Drivers activate their sticker via a bank-card-style
   input in the Vehicles panel.
   Files changed: VehiclesPanel.tsx, PageContent.tsx

3. ALERTS PANEL SIMPLIFIED
   Now shows account identity + delivery address only.
   Alert settings section removed (moved to Vehicles panel).

4. TWO NEW API ENDPOINTS
   PATCH /api/dashboard/vehicles/:id/alerts
   PATCH /api/dashboard/vehicles/:id/activate
   Full contracts in API_CONTRACTS.md — Appendix E

5. PROFILEEXTRAS TYPE SIMPLIFIED
   Removed: phone, alertPreference, quietHoursEnabled,
             quietHoursStart, quietHoursEnd
   Kept: dob, address, city, postcode, country
