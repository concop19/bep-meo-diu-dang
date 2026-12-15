# Bếp Mèo Dịu Dàng — Serverless Backend (Cloudflare Workers + D1)

Production serverless API for **Bếp Mèo Dịu Dàng** (Sprint 5):
- **Auth**: Guest (`POST /api/auth/guest`) & Email/Password login, register, and seamless guest-to-email upgrade (`POST /api/auth/login`) with Web Crypto HMAC-SHA256 signed tokens & PBKDF2-SHA256 password hashing.
- **Cloud Save**: `GET /api/save` & `PUT /api/save` with strict `< 64KB` streaming size limit, SHA-256 checksum, optimistic revision checks, and anti-cheat currency/delta sanity bounds.
- **Server-Authoritative Golden Hour Vouchers**: `POST /api/vouchers/claim` validates **UTC+7 (Asia/Ho_Chi_Minh)** time on the server (`07:00–09:00`, `11:30–13:30`, `18:00–21:00`) and enforces 1 claim per slot per VN day via D1 `UNIQUE` constraints (immune to device clock tampering).
- **Payments (VietQR + PayPal)**:
  - VietQR (`PayOS` & `SePay`): `POST /api/payments/vietqr/create` & `POST /api/payments/vietqr/webhook` (HMAC-SHA256 / Apikey verification + atomic idempotent Bell crediting in D1).
  - PayPal Orders v2: `POST /api/payments/paypal/create` & `POST /api/payments/paypal/capture` (server-side capture verification + atomic idempotent Bell crediting in D1).
- **Analytics**: `POST /api/analytics/event` (single or batch up to 25 events, persisted via `ctx.waitUntil()`).
- **Health**: `GET /api/health` (D1 probe + authoritative UTC+7 clock & active/next Golden Hour slot).

---

## 1. Prerequisites & Install

```bash
cd backend
npm install
npx wrangler login
```

---

## 2. Create Cloudflare D1 Database

```bash
npx wrangler d1 create bep-meo-db
```

Copy the returned `database_id` into [`wrangler.jsonc`](./wrangler.jsonc):

```jsonc
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "bep-meo-db",
    "database_id": "<PASTE_YOUR_D1_DATABASE_ID>"
  }
]
```

After updating `wrangler.jsonc`, keep generated binding types in sync:

```bash
npm run types
npm run typecheck
```

---

## 3. Apply D1 Schema Migrations

Local D1 (for `wrangler dev`):

```bash
npm run db:migrate:local
```

Remote Production D1:

```bash
npm run db:migrate:remote
```

Verify tables in D1:

```bash
npx wrangler d1 execute bep-meo-db --remote --command "SELECT name FROM sqlite_master WHERE type='table';"
```

---

## 4. Configure Secrets (Never Commit to Git!)

All credentials must be stored as Wrangler secrets (never in `wrangler.jsonc` `vars`).

### 4.1 Session Signing Secret (Required)

Generate a strong 32-byte random secret:

```bash
# macOS / Linux / Git Bash
openssl rand -hex 32

# PowerShell
-join ((1..32) | ForEach-Object { '{0:x2}' -f (Get-Random -Maximum 256) })
```

Save it to Cloudflare Workers:

```bash
npx wrangler secret put SESSION_SECRET
```

### 4.2 VietQR — PayOS Secrets (Vietnam)

Get credentials from [my.payos.vn](https://my.payos.vn):

```bash
npx wrangler secret put PAYOS_CLIENT_ID
npx wrangler secret put PAYOS_API_KEY
npx wrangler secret put PAYOS_CHECKSUM_KEY
```

### 4.3 VietQR — SePay Secrets (Alternative / Backup Vietnam Gateway)

Get credentials from [my.sepay.vn](https://my.sepay.vn):

```bash
npx wrangler secret put SEPAY_API_KEY
npx wrangler secret put SEPAY_WEBHOOK_SECRET
```

### 4.4 PayPal Orders v2 Secrets (International USD)

Get credentials from [developer.paypal.com](https://developer.paypal.com) (start with Sandbox; switch `"PAYPAL_ENV": "live"` in `wrangler.jsonc` before production launch):

```bash
npx wrangler secret put PAYPAL_CLIENT_ID
npx wrangler secret put PAYPAL_CLIENT_SECRET
```

### 4.5 Local Development Secrets

For `npm run dev`, create `backend/.dev.vars` (git-ignored):

```dotenv
SESSION_SECRET=dev_only_replace_with_32_byte_random_hex_secret
PAYOS_CLIENT_ID=...
PAYOS_API_KEY=...
PAYOS_CHECKSUM_KEY=...
SEPAY_API_KEY=...
SEPAY_WEBHOOK_SECRET=...
PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...
```

---

## 5. Update Non-Secret Vars in `wrangler.jsonc`

Before deploying, update `vars` in [`wrangler.jsonc`](./wrangler.jsonc):
- `ALLOWED_ORIGINS`: comma-separated list of your Cloudflare Pages domain(s) (e.g., `https://bep-meo.pages.dev,https://bepmeo.vn`).
- `VIETQR_PROVIDER`: `"payos"` or `"sepay"`.
- `VIETQR_BANK_ID`, `VIETQR_ACCOUNT_NO`, `VIETQR_ACCOUNT_NAME`: your bank details for VietQR QuickLink fallback.
- `PAYPAL_ENV`: `"sandbox"` for testing, `"live"` for production.

---

## 6. Local Dev & Smoke Tests

```bash
npm run dev
```

Health check (UTC+7 server time & Golden Hour status):

```bash
curl -s http://127.0.0.1:8787/api/health
```

Create a guest session:

```bash
curl -s -X POST http://127.0.0.1:8787/api/auth/guest \
  -H "Content-Type: application/json" \
  -d '{"displayName":"Bếp Mèo Test","deviceId":"dev_test_device_001"}'
```

---

## 7. Deploy to Production

```bash
npm run typecheck
npm run deploy
```

After deployment, Cloudflare prints your Worker URL (e.g. `https://bep-meo-api.<subdomain>.workers.dev`):

1. **PayOS Dashboard**: Set Webhook URL to `https://bep-meo-api.<subdomain>.workers.dev/api/payments/vietqr/webhook` (PayOS test ping with `orderCode: 123` is automatically verified and accepted).
2. **SePay Dashboard**: Set Webhook URL to `https://bep-meo-api.<subdomain>.workers.dev/api/payments/vietqr/webhook` with `Authorization: Apikey <SEPAY_API_KEY>` (and optional `X-SePay-Signature`).
3. **Cloudflare Pages (Frontend PWA)**: Deploy the `HotemberL/` directory as the Pages build output. It includes:
   - `index.html` (9:16 mobile cozy game)
   - `market3d.html` (URL-safe 3D River Crossing mini-game)
   - `manifest.json` (standalone PWA metadata)
   - `sw.js` (offline Service Worker)

---

## 8. API Endpoint Summary

| Method | Path | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/health` | Public | Server health, D1 check, UTC+7 clock, active/next Golden Hour |
| `POST` | `/api/auth/guest` | Public | Create/resume guest session (HMAC-SHA256 JWT) |
| `POST` | `/api/auth/login` | Public / Guest | Email login/register or in-place upgrade from Guest token |
| `GET` | `/api/save` | Bearer | Fetch latest Cloud Save + server-authoritative `serverBellBalance` |
| `PUT` | `/api/save` | Bearer | Upload Cloud Save (`< 64KB`, anti-cheat & delta sanity validation) |
| `POST` | `/api/vouchers/claim` | Bearer | Server UTC+7 Golden Hour voucher claim (1/slot/VN day) |
| `POST` | `/api/payments/vietqr/create` | Bearer | Create PayOS / SePay VietQR Bell pack order |
| `POST` | `/api/payments/vietqr/webhook` | HMAC / Apikey | Verified webhook; atomically & idempotently credits Bells |
| `POST` | `/api/payments/paypal/create` | Bearer | Create PayPal Orders v2 USD checkout order |
| `POST` | `/api/payments/paypal/capture` | Bearer | Capture PayPal order & idempotently credit Bells |
| `POST` | `/api/analytics/event` | Optional | Track FTUE & retention funnel events (single or batch <= 25) |
