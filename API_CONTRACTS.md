# API Contracts — NotifyDrivers
> Version: 1.0 | Created: April 2026  
> These contracts define the exact shape of every request and response between the frontend and backend.  
> **Both sides must honour these contracts exactly. If either side changes a field name or type, update this file first.**

---

## Ground Rules

**Base URL**  
Set `NEXT_PUBLIC_API_URL=https://your-api.com` in Vercel. All frontend service files prepend this automatically.

**Authentication**  
All protected endpoints (marked 🔒) require a valid session. The backend must set an `HttpOnly; Secure; SameSite=Strict` cookie named `nd_session` on sign-in. The frontend sends `credentials: "include"` on every request automatically via `apiRequest()`.

**Response envelope**  
All responses follow this shape:
```json
{
  "success": true,
  "data": { ... },
  "error": "Human-readable message if success is false",
  "statusCode": 200
}
```
For simplicity, endpoints may also return their payload directly (without the envelope). The frontend handles both via the `apiRequest()` wrapper in `dashboard-api.ts`.

**Error responses**  
Always return a JSON body with an `error` string, never an empty body:
```json
{ "error": "Email already registered." }
```

**HTTP methods used**  
`GET` — read only, no body  
`POST` — create new resource  
`PATCH` — partial update (only fields sent should be updated)  
`PUT` — full replacement  
`DELETE` — remove resource  

---

## Endpoint Index

| # | Method | Endpoint | Auth | Group |
|---|--------|----------|------|-------|
| 1 | POST | `/auth/signup` | Public | Auth |
| 2 | POST | `/auth/signin` | Public | Auth |
| 3 | POST | `/auth/signout` | 🔒 | Auth |
| 4 | GET | `/auth/me` | 🔒 | Auth |
| 5 | GET | `/api/dashboard` | 🔒 | Dashboard |
| 6 | POST | `/api/dashboard/vehicles` | 🔒 | Dashboard |
| 7 | PATCH | `/api/dashboard/profile` | 🔒 | Dashboard |
| 8 | PATCH | `/api/dashboard/alerts` | 🔒 | Dashboard |
| 9 | POST | `/api/dashboard/orders/stickers` | 🔒 | Dashboard |
| 10 | POST | `/api/dashboard/billing/setup` | 🔒 | Dashboard |
| 11 | POST | `/api/auth/logout` | 🔒 | Dashboard |
| 12 | DELETE | `/api/account` | 🔒 | Dashboard |
| 13 | GET | `/alert/:token` | Public | Alert |
| 14 | POST | `/alert/:token/send` | Public | Alert |
| 15 | GET | `/alert/:token/status` | Public | Alert |
| 16 | POST | `/contact` | Public | Contact |

---

## Group 1 — Auth

---

### 1. POST /auth/signup
Creates a new account and returns a session cookie.

**Request body**
```json
{
  "fullName":   "Jane Smith",
  "email":      "jane@example.com",
  "password":   "MyPassword123!",
  "vehicleReg": "AB12 CDE"
}
```

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| fullName | string | ✅ | 2–100 chars, trim whitespace |
| email | string | ✅ | Valid email format, lowercase, unique |
| password | string | ✅ | Min 8 chars, at least 1 uppercase, 1 number |
| vehicleReg | string | ✅ | UK format, uppercase, max 10 chars |

**Success response — 201 Created**
```json
{
  "success": true,
  "data": {
    "accountId": "ND-ABCD1234",
    "fullName":  "Jane Smith",
    "email":     "jane@example.com"
  }
}
```
Also sets cookie: `nd_session=<token>; HttpOnly; Secure; SameSite=Strict; Path=/`

**Error responses**

| Status | Error |
|--------|-------|
| 400 | "Missing required fields." |
| 400 | "Password must be at least 8 characters." |
| 409 | "This email is already registered." |
| 500 | "Unable to create account. Please try again." |

**Backend notes**
- Hash password server-side with bcrypt (cost factor 12) or Argon2id before storing
- Generate `accountId` with format `ND-[8 random uppercase alphanumeric chars]`
- Generate a unique `signupToken` (format: `ndsu_[timestamp]_[32 random chars]`) — this is the token embedded in QR stickers
- Create the first vehicle record using `vehicleReg` automatically
- Set session cookie on success

---

### 2. POST /auth/signin
Validates credentials and returns a session cookie.

**Request body**
```json
{
  "email":    "jane@example.com",
  "password": "MyPassword123!"
}
```

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| email | string | ✅ | Normalize to lowercase before lookup |
| password | string | ✅ | Raw password, verified against stored hash |

**Success response — 200 OK**
```json
{
  "success": true,
  "data": {
    "accountId": "ND-ABCD1234",
    "fullName":  "Jane Smith",
    "email":     "jane@example.com"
  }
}
```
Also sets cookie: `nd_session=<token>; HttpOnly; Secure; SameSite=Strict; Path=/`

**Error responses**

| Status | Error |
|--------|-------|
| 400 | "Missing required fields." |
| 401 | "Incorrect email or password." |
| 429 | "Too many attempts. Try again in 15 minutes." |
| 500 | "Sign in failed. Please try again." |

**Backend notes**
- Use a single generic error for wrong email OR wrong password — never reveal which one is wrong
- Implement rate limiting: 5 failed attempts per email → 15-minute lockout
- Log failed attempts per IP as well as per email

---

### 3. POST /auth/signout
🔒 Invalidates the current session.

**Request body** — none

**Success response — 200 OK**
```json
{ "success": true }
```
Also clears the `nd_session` cookie.

**Error responses**

| Status | Error |
|--------|-------|
| 401 | "Not authenticated." |

---

### 4. GET /auth/me
🔒 Returns the current authenticated user's profile.

**Request body** — none

**Success response — 200 OK**
```json
{
  "success": true,
  "data": {
    "id":         "ND-ABCD1234",
    "fullName":   "Jane Smith",
    "email":      "jane@example.com",
    "vehicleReg": "AB12 CDE",
    "createdAt":  "2026-04-07T10:00:00.000Z"
  }
}
```

**Error responses**

| Status | Error |
|--------|-------|
| 401 | "Not authenticated." |

---

## Group 2 — Dashboard

All endpoints in this group require authentication (🔒). Return 401 if session is missing or expired.

---

### 5. GET /api/dashboard
🔒 Returns the full dashboard data for the authenticated user in a single request.

**Request body** — none

**Success response — 200 OK**
```json
{
  "account": {
    "accountId": "ND-ABCD1234",
    "fullName":  "Jane Smith",
    "email":     "jane@example.com",
    "createdAt": "2026-04-07T10:00:00.000Z"
  },
  "vehicles": [
    {
      "id":           "veh_1234567890",
      "plate":        "AB12 CDE",
      "location":     "United Kingdom",
      "qrPublicRef":  "ND-ABCD1234",
      "qrPreviewUrl": null,
      "nickname":     null,
      "createdAt":    "2026-04-07T10:00:00.000Z",
      "isPrimary":    true,
      "plan": {
        "price":        "£3.99/mo",
        "status":       "pending",
        "startDate":    "2026-04-07T10:00:00.000Z",
        "endDate":      null,
        "renewalDate":  null,
        "nextChargeAt": null
      },
      "sticker": {
        "status":        "not_ordered",
        "lastOrderedAt": null
      },
      "stats": {
        "scans":       0,
        "alerts":      0,
        "replies":     0,
        "lastScanAt":  null,
        "lastAlertAt": null
      }
    }
  ],
  "orders": [],
  "profile": {
    "dob":               "",
    "phone":             "",
    "address":           "",
    "city":              "",
    "postcode":          "",
    "country":           "GB",
    "alertPreference":   "",
    "quietHoursEnabled": false,
    "quietHoursStart":   "22:00",
    "quietHoursEnd":     "07:00"
  },
  "activity": [
    {
      "id":        "vehicle-veh_1234567890",
      "label":     "Vehicle AB12 CDE is linked",
      "meta":      "Awaiting activation",
      "timestamp": "2026-04-07T10:00:00.000Z",
      "icon":      "directions_car"
    }
  ],
  "summary": {
    "totalVehicles":      1,
    "activeVehicles":     0,
    "totalScans":         0,
    "totalAlerts":        0,
    "totalReplies":       0,
    "latestOrderStatus":  null
  }
}
```

**Vehicle plan status values:** `active` | `pending` | `paused` | `expired`  
**Sticker status values:** `not_ordered` | `ordered` | `in_transit` | `delivered` | `replaced`  
**Order status values:** `processing` | `printed` | `shipped` | `delivered` | `cancelled`

**Error responses**

| Status | Error |
|--------|-------|
| 401 | "Not authenticated." |
| 500 | "Failed to load dashboard data." |

---

### 6. POST /api/dashboard/vehicles
🔒 Adds a new vehicle to the authenticated user's account.

**Request body**
```json
{
  "plate":    "XY21 ZAB",
  "location": "United Kingdom",
  "nickname": "Work van"
}
```

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| plate | string | ✅ | Uppercase, max 10 chars, UK format |
| location | string | ❌ | Defaults to "United Kingdom" |
| nickname | string | ❌ | Max 50 chars, null if not provided |

**Success response — 201 Created**
```json
{
  "vehicle": {
    "id":          "veh_9876543210",
    "plate":       "XY21 ZAB",
    "location":    "United Kingdom",
    "qrPublicRef": "ND-ABCD1234",
    "nickname":    "Work van",
    "createdAt":   "2026-04-07T11:00:00.000Z",
    "isPrimary":   false,
    "plan": { "status": "pending", "price": "£3.99/mo", "startDate": "2026-04-07T11:00:00.000Z", "endDate": null, "renewalDate": null, "nextChargeAt": null },
    "sticker": { "status": "not_ordered", "lastOrderedAt": null },
    "stats": { "scans": 0, "alerts": 0, "replies": 0, "lastScanAt": null, "lastAlertAt": null }
  },
  "message": "Vehicle XY21 ZAB added successfully."
}
```

**Error responses**

| Status | Error |
|--------|-------|
| 400 | "Vehicle registration is required." |
| 400 | "Invalid vehicle registration format." |
| 409 | "This vehicle is already registered to your account." |
| 401 | "Not authenticated." |

**Backend notes**
- All vehicles share the same `qrPublicRef` (= the account's `accountId`)
- Generate a unique vehicle `id` server-side
- Create a QR token mapping in the database linking this vehicle to the account's `signupToken`

---

### 7. PATCH /api/dashboard/profile
🔒 Updates the user's delivery and contact details. Only fields included in the request should be updated.

**Request body**
```json
{
  "dob":      "1990-01-15",
  "phone":    "+44 7700 900000",
  "address":  "42 Queen Street",
  "city":     "Bristol",
  "postcode": "BS1 4QT",
  "country":  "GB"
}
```

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| dob | string | ❌ | ISO date format YYYY-MM-DD |
| phone | string | ❌ | E.164 format recommended |
| address | string | ❌ | Max 200 chars |
| city | string | ❌ | Max 100 chars |
| postcode | string | ❌ | Max 10 chars, uppercase |
| country | string | ❌ | ISO 3166-1 alpha-2 country code |

**Success response — 200 OK**
```json
{
  "profile": {
    "dob":      "1990-01-15",
    "phone":    "+44 7700 900000",
    "address":  "42 Queen Street",
    "city":     "Bristol",
    "postcode": "BS1 4QT",
    "country":  "GB",
    "alertPreference":   "whatsapp",
    "quietHoursEnabled": false,
    "quietHoursStart":   "22:00",
    "quietHoursEnd":     "07:00"
  },
  "message": "Profile updated successfully."
}
```

**Error responses**

| Status | Error |
|--------|-------|
| 400 | "Invalid country code." |
| 401 | "Not authenticated." |

---

### 8. PATCH /api/dashboard/alerts
🔒 Updates the user's alert preferences and quiet hours settings.

**Request body**
```json
{
  "alertPreference":   "whatsapp",
  "quietHoursEnabled": true,
  "quietHoursStart":   "22:00",
  "quietHoursEnd":     "07:00"
}
```

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| alertPreference | string | ❌ | `"whatsapp"` or `"sms"` or `""` |
| quietHoursEnabled | boolean | ❌ | true or false |
| quietHoursStart | string | ❌ | HH:MM format (24-hour) |
| quietHoursEnd | string | ❌ | HH:MM format (24-hour) |

**Success response — 200 OK**
```json
{
  "profile": {
    "dob":               "1990-01-15",
    "phone":             "+44 7700 900000",
    "address":           "42 Queen Street",
    "city":              "Bristol",
    "postcode":          "BS1 4QT",
    "country":           "GB",
    "alertPreference":   "whatsapp",
    "quietHoursEnabled": true,
    "quietHoursStart":   "22:00",
    "quietHoursEnd":     "07:00"
  },
  "message": "Alert settings updated successfully."
}
```

**Error responses**

| Status | Error |
|--------|-------|
| 400 | "Invalid alert preference. Must be 'whatsapp' or 'sms'." |
| 400 | "Invalid time format for quiet hours." |
| 401 | "Not authenticated." |

**Backend notes**
- The phone number from the profile is the number Twilio will send alerts to
- Validate that a phone number exists before allowing `alertPreference` to be set
- Quiet hours are in the account's local timezone — store timezone alongside these settings in the database

---

### 9. POST /api/dashboard/orders/stickers
🔒 Places a sticker order for a specific vehicle.

**Request body**
```json
{
  "vehicleId": "veh_1234567890"
}
```

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| vehicleId | string | ✅ | Must belong to the authenticated user |

**Success response — 201 Created**
```json
{
  "order": {
    "orderId":      "ORD-1712481600000",
    "vehicleId":    "veh_1234567890",
    "plate":        "AB12 CDE",
    "date":         "2026-04-07T10:00:00.000Z",
    "status":       "processing",
    "amount":       "£4.99",
    "courier":      null,
    "trackingCode": null,
    "invoiceUrl":   null
  },
  "message": "Sticker order placed successfully."
}
```

**Alternative: redirect to Stripe Checkout**
```json
{
  "redirectUrl": "https://checkout.stripe.com/pay/cs_live_...",
  "message":     "Redirecting to checkout."
}
```
When `redirectUrl` is present, the frontend will immediately redirect the user to that URL.

**Error responses**

| Status | Error |
|--------|-------|
| 400 | "Vehicle ID is required." |
| 403 | "This vehicle does not belong to your account." |
| 404 | "Vehicle not found." |
| 401 | "Not authenticated." |

**Backend notes**
- If using Stripe: create a Checkout Session and return `redirectUrl`
- If fulfilling directly: create the order record and trigger your fulfilment system
- Update vehicle's `sticker.status` to `"ordered"` when order is placed
- Store delivery address from the user's profile at time of order (in case profile changes later)

---

### 10. POST /api/dashboard/billing/setup
🔒 Creates or retrieves a Stripe Billing Portal session for managing payment methods.

**Request body** — none

**Success response — 200 OK**
```json
{
  "redirectUrl": "https://billing.stripe.com/session/...",
  "message":     "Redirecting to billing portal."
}
```

**Error responses**

| Status | Error |
|--------|-------|
| 401 | "Not authenticated." |
| 500 | "Unable to create billing session." |

---

### 11. POST /api/auth/logout
🔒 Alias for sign out used by the dashboard. Invalidates session and clears cookie.

**Request body** — none

**Success response — 200 OK**
```json
{ "message": "Signed out successfully." }
```

**Error responses**

| Status | Error |
|--------|-------|
| 401 | "Not authenticated." |

---

### 12. DELETE /api/account
🔒 Permanently deletes the authenticated user's account and all associated data.

**Request body** — none

**Success response — 200 OK**
```json
{ "message": "Account deleted successfully." }
```

**Error responses**

| Status | Error |
|--------|-------|
| 401 | "Not authenticated." |
| 500 | "Failed to delete account." |

**Backend notes — cascade delete in this order:**
1. Cancel any active Stripe subscriptions
2. Delete all vehicle records for this account
3. Delete all order records
4. Delete all alert records
5. Delete profile extras
6. Invalidate all active sessions
7. Delete the account record
8. Clear the session cookie in the response

---

## Group 3 — Alert (QR Scan Flow)

These endpoints are public — no authentication required. They are the core product feature and handle the passerby → driver notification loop.

---

### 13. GET /alert/:token
Validates a QR token and returns the vehicle/owner details needed to render the alert landing page. Deliberately returns minimal data — never exposes the owner's personal details.

**URL params**

| Param | Type | Description |
|-------|------|-------------|
| token | string | The `signupToken` value embedded in the QR sticker (format: `ndsu_[timestamp]_[32 chars]`) |

**Request body** — none

**Success response — 200 OK**
```json
{
  "plate":       "AB12 CDE",
  "location":    "United Kingdom",
  "isActive":    true,
  "planStatus":  "active"
}
```

| Field | Type | Description |
|-------|------|-------------|
| plate | string | Vehicle registration plate |
| location | string | Vehicle location label |
| isActive | boolean | Whether this vehicle is on an active plan |
| planStatus | string | `active` / `pending` / `paused` / `expired` |

**Error responses**

| Status | Error |
|--------|-------|
| 404 | "This QR code is not registered." |
| 410 | "This vehicle's plan is no longer active." |

**Backend notes**
- Look up the `signupToken` in the vehicles/accounts table
- Never return the owner's name, email, phone, or address
- Log every scan: record timestamp, IP address, and token for analytics (`stats.scans`)

---

### 14. POST /alert/:token/send
Sends an alert to the vehicle owner via WhatsApp or SMS. This is the core product action.

**URL params**

| Param | Type | Description |
|-------|------|-------------|
| token | string | The `signupToken` from the QR sticker |

**Request body**
```json
{
  "reasons": ["Blocking car", "Lights left on"],
  "note":    "Hi, your car is blocking my driveway. Could you please move it?",
  "channel": "whatsapp"
}
```

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| reasons | string[] | ✅ | Min 1, max 3 items from allowed list |
| note | string | ❌ | Max 500 chars, sanitized server-side |
| channel | string | ❌ | `"whatsapp"` or `"sms"` — defaults to owner preference |

**Allowed reason values:**  
`"Lights left on"` | `"Blocking car"` | `"Window open"` | `"Parking issue"` | `"Delivery access"` | `"Emergency"`

**Success response — 201 Created**
```json
{
  "alertId":   "alert_1712481600000_abc123",
  "sentAt":    "2026-04-07T10:00:00.000Z",
  "channel":   "whatsapp",
  "message":   "Alert sent successfully."
}
```

**Error responses**

| Status | Error |
|--------|-------|
| 400 | "At least one reason is required." |
| 400 | "Invalid reason value." |
| 400 | "Note exceeds maximum length." |
| 404 | "QR code not found." |
| 410 | "This vehicle is no longer active." |
| 429 | "Too many alerts sent to this vehicle. Please try again later." |
| 500 | "Failed to send alert. Please try again." |

**Backend notes**
- **Rate limit:** maximum 3 alerts per vehicle per hour from any source — return 429 if exceeded
- **Emergency bypass:** if `reasons` includes `"Emergency"`, bypass rate limiting
- Call Twilio API to send WhatsApp/SMS to the owner's phone number
- AI message rewrite: pass the raw note + reasons through OpenAI (single call returning rewritten message + severity score + reply suggestions) before sending
- Store the full alert record in the database including sender IP, timestamp, reasons, note, channel, and Twilio message SID
- Increment `vehicle.stats.alerts` counter
- Return `alertId` — the frontend polls this to check for driver reply

---

### 15. GET /alert/:token/status
Polls for a driver reply to a previously sent alert. The frontend calls this every 3–5 seconds after sending.

**URL params**

| Param | Type | Description |
|-------|------|-------------|
| token | string | The `signupToken` from the QR sticker |

**Query params**

| Param | Type | Description |
|-------|------|-------------|
| alertId | string | The `alertId` returned from endpoint 14 |

**Request body** — none

**Success response — 200 OK (no reply yet)**
```json
{
  "replied":   false,
  "replyText": null,
  "repliedAt": null
}
```

**Success response — 200 OK (driver replied)**
```json
{
  "replied":   true,
  "replyText": "On my way now, sorry about that!",
  "repliedAt": "2026-04-07T10:02:34.000Z"
}
```

**Error responses**

| Status | Error |
|--------|-------|
| 404 | "Alert not found." |

**Backend notes**
- The driver replies via WhatsApp/SMS — Twilio sends a webhook to your backend when a reply arrives
- Your backend stores the reply text against the `alertId` in the database
- This endpoint simply reads that stored reply — it does not call Twilio
- If `replied` is `true`, the frontend stops polling and shows the reply in the chat view
- Increment `vehicle.stats.replies` counter when a reply is stored

---

## Group 4 — Contact

---

### 16. POST /contact
Submits a contact form message. Verifies the Turnstile bot-protection token and sends an email.

**Request body**
```json
{
  "name":           "Jane Smith",
  "email":          "jane@example.com",
  "subject":        "Question about pricing",
  "message":        "Hi, I wanted to ask about the pricing for multiple vehicles.",
  "turnstileToken": "0.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
}
```

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| name | string | ✅ | 2–100 chars |
| email | string | ✅ | Valid email format |
| subject | string | ✅ | 2–200 chars |
| message | string | ✅ | 10–2000 chars |
| turnstileToken | string | ✅ | Cloudflare Turnstile response token |

**Success response — 200 OK**
```json
{ "success": true }
```

**Error responses**

| Status | Error |
|--------|-------|
| 400 | "Missing required fields." |
| 403 | "Security check failed. Please try again." |
| 500 | "Failed to send message. Please try again." |

**Backend notes**
- Verify Turnstile token server-side at `https://challenges.cloudflare.com/turnstile/v0/siteverify` before doing anything else
- This endpoint already exists as a Next.js API route (`/api/contact/route.ts`) using Zoho SMTP
- When backend is connected, the same logic moves to the backend — the frontend `contact.service.ts` will call `/contact` on the backend instead

---

## Appendix A — Shared Type Reference

### Vehicle Plan Status
| Value | Meaning |
|-------|---------|
| `active` | Plan is live, vehicle receives alerts |
| `pending` | Registered but not yet activated (awaiting payment) |
| `paused` | Plan temporarily suspended |
| `expired` | Plan has ended, no longer receiving alerts |

### Sticker Status
| Value | Meaning |
|-------|---------|
| `not_ordered` | No sticker ordered yet |
| `ordered` | Order placed, not yet dispatched |
| `in_transit` | Dispatched, on its way |
| `delivered` | Delivered to address |
| `replaced` | Replacement sticker ordered |

### Order Status
| Value | Meaning |
|-------|---------|
| `processing` | Order received, being prepared |
| `printed` | Sticker printed |
| `shipped` | Dispatched with courier |
| `delivered` | Delivered |
| `cancelled` | Order cancelled |

### Alert Preference
| Value | Meaning |
|-------|---------|
| `whatsapp` | Alerts delivered via WhatsApp |
| `sms` | Alerts delivered via SMS |
| `""` | Not yet set by user |

---

## Appendix B — Rate Limits

| Endpoint | Limit | Window | Notes |
|----------|-------|--------|-------|
| POST /auth/signin | 5 attempts | Per email per 15 min | Return 429 with lockout time |
| POST /auth/signup | 10 requests | Per IP per hour | Anti-spam |
| POST /alert/:token/send | 3 alerts | Per vehicle per hour | Emergency bypasses this |
| POST /contact | 5 requests | Per IP per hour | Turnstile also protects this |
| All other endpoints | 100 requests | Per account per minute | General throttle |

---

## Appendix C — Database Tables (Recommended)

```
accounts
  id            UUID (primary key)
  account_id    TEXT UNIQUE (e.g. ND-ABCD1234)
  signup_token  TEXT UNIQUE (e.g. ndsu_...)
  full_name     TEXT
  email         TEXT UNIQUE
  password_hash TEXT
  created_at    TIMESTAMP

vehicles
  id            UUID (primary key)
  vehicle_id    TEXT UNIQUE (e.g. veh_...)
  account_id    TEXT (foreign key → accounts.account_id)
  plate         TEXT
  location      TEXT
  nickname      TEXT NULLABLE
  is_primary    BOOLEAN
  qr_public_ref TEXT (= accounts.account_id)
  created_at    TIMESTAMP

vehicle_plans
  id            UUID
  vehicle_id    TEXT (foreign key → vehicles.vehicle_id)
  status        TEXT (active | pending | paused | expired)
  price         TEXT
  start_date    TIMESTAMP
  end_date      TIMESTAMP NULLABLE
  stripe_sub_id TEXT NULLABLE

vehicle_stats
  vehicle_id    TEXT (foreign key)
  scans         INTEGER DEFAULT 0
  alerts        INTEGER DEFAULT 0
  replies       INTEGER DEFAULT 0
  last_scan_at  TIMESTAMP NULLABLE
  last_alert_at TIMESTAMP NULLABLE

profiles
  account_id          TEXT (foreign key)
  dob                 TEXT
  phone               TEXT
  address             TEXT
  city                TEXT
  postcode            TEXT
  country             TEXT DEFAULT 'GB'
  alert_preference    TEXT DEFAULT ''
  quiet_hours_enabled BOOLEAN DEFAULT FALSE
  quiet_hours_start   TEXT DEFAULT '22:00'
  quiet_hours_end     TEXT DEFAULT '07:00'

orders
  id            UUID
  order_id      TEXT UNIQUE
  account_id    TEXT (foreign key)
  vehicle_id    TEXT (foreign key)
  plate         TEXT
  status        TEXT
  amount        TEXT
  courier       TEXT NULLABLE
  tracking_code TEXT NULLABLE
  invoice_url   TEXT NULLABLE
  created_at    TIMESTAMP

alerts
  id            UUID
  alert_id      TEXT UNIQUE
  token         TEXT (the signup_token that was scanned)
  vehicle_id    TEXT (foreign key)
  reasons       TEXT[] (array)
  note          TEXT NULLABLE
  rewritten_msg TEXT NULLABLE
  channel       TEXT
  sender_ip     TEXT
  twilio_sid    TEXT NULLABLE
  replied       BOOLEAN DEFAULT FALSE
  reply_text    TEXT NULLABLE
  replied_at    TIMESTAMP NULLABLE
  created_at    TIMESTAMP

sessions
  id            UUID
  account_id    TEXT (foreign key)
  session_token TEXT UNIQUE
  created_at    TIMESTAMP
  expires_at    TIMESTAMP
```

---

## Appendix D — ⚠️ Known Frontend Inconsistency

During Phase 2 refactoring, the slim `PageContent.tsx` orchestrator was written using `PUT` for profile and alerts endpoints. The original dashboard code and this contract both specify `PATCH`.

**Action required before connecting backend:**  
In `src/app/dashboard/PageContent.tsx`, find these two lines and change `PUT` to `PATCH`:

```typescript
// handleSaveProfile — change PUT to PATCH
{ method: "PUT", body: JSON.stringify(profileForm) }

// handleSaveAlertSettings — change PUT to PATCH
{ method: "PUT", body: JSON.stringify({ ... }) }
```

---

*This document is the single source of truth for the API. Update it before changing any endpoint, never after.*

---

## Appendix E — New Endpoints Added Post-Phase 3

These two endpoints were added after the initial API contracts were written, following product decisions about per-vehicle alert settings and QR sticker activation.

---

### 17. PATCH /api/dashboard/vehicles/:id/alerts
🔒 Updates alert settings for a specific vehicle. Each vehicle has its own phone number, channel, and quiet hours.

**URL params**

| Param | Type | Description |
|-------|------|-------------|
| id | string | The vehicle ID (e.g. veh_1234567890) |

**Request body**
```json
{
  "alertPhone":        "+44 7700 900000",
  "alertChannel":      "whatsapp",
  "quietHoursEnabled": true,
  "quietHoursStart":   "22:00",
  "quietHoursEnd":     "07:00"
}
```

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| alertPhone | string | ✅ | E.164 format recommended |
| alertChannel | string | ✅ | `"whatsapp"` or `"sms"` |
| quietHoursEnabled | boolean | ✅ | true or false |
| quietHoursStart | string | ✅ | HH:MM 24-hour format |
| quietHoursEnd | string | ✅ | HH:MM 24-hour format |

**Success response — 200 OK**
```json
{
  "vehicle": {
    "id":                "veh_1234567890",
    "alertPhone":        "+44 7700 900000",
    "alertChannel":      "whatsapp",
    "quietHoursEnabled": true,
    "quietHoursStart":   "22:00",
    "quietHoursEnd":     "07:00"
  },
  "message": "Alert settings saved."
}
```

**Error responses**

| Status | Error |
|--------|-------|
| 400 | "Invalid alert channel. Must be 'whatsapp' or 'sms'." |
| 400 | "Invalid phone number format." |
| 403 | "This vehicle does not belong to your account." |
| 404 | "Vehicle not found." |
| 401 | "Not authenticated." |

**Backend notes**
- Validate the vehicle belongs to the authenticated account before updating
- Validate phone number is a real number before saving — use Twilio Lookup API
- This phone number is what Twilio will send WhatsApp/SMS alerts to for this vehicle

---

### 18. PATCH /api/dashboard/vehicles/:id/activate
🔒 Activates a vehicle by verifying the QR activation code entered by the driver. Works like bank card activation — the code is pre-assigned and printed on the physical sticker.

**URL params**

| Param | Type | Description |
|-------|------|-------------|
| id | string | The vehicle ID |

**Request body**
```json
{
  "qrCode": "NDSU-XXXX-XXXX-XXXX"
}
```

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| qrCode | string | ✅ | Must match the token assigned to this vehicle in qr_codes table |

**Success response — 200 OK**
```json
{
  "vehicle": {
    "id":          "veh_1234567890",
    "isActivated": true,
    "qrPublicRef": "ND-ABCD1234",
    "plan": {
      "status": "active"
    }
  },
  "message": "Vehicle activated successfully."
}
```

**Error responses**

| Status | Error |
|--------|-------|
| 400 | "Activation code is required." |
| 400 | "Invalid activation code. Please check and try again." |
| 403 | "This QR code is not assigned to your account." |
| 409 | "This vehicle is already activated." |
| 401 | "Not authenticated." |

**Backend notes**
- Look up the `qrCode` in the `qr_codes` table
- Verify `qr_codes.account_id` matches the authenticated user's account
- Verify `qr_codes.vehicle_id` matches the `:id` param
- Set `qr_codes.is_activated = true` and `qr_codes.activated_at = NOW()`
- Set `vehicles.plan_status = 'active'` and `vehicles.activated_at = NOW()`
- This is the moment the vehicle goes live and can start receiving alerts
