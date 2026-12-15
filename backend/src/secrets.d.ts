// Wrangler secret bindings (configured via `npx wrangler secret put <NAME>`).
// All non-secret bindings & vars are auto-generated in `worker-configuration.d.ts` via `npm run types`.
interface Env {
  PAYMENTS_ENABLED?: string;
  SESSION_SECRET?: string;
  PAYOS_CLIENT_ID?: string;
  PAYOS_API_KEY?: string;
  PAYOS_CHECKSUM_KEY?: string;
  SEPAY_API_KEY?: string;
  SEPAY_WEBHOOK_SECRET?: string;
  PAYPAL_CLIENT_ID?: string;
  PAYPAL_CLIENT_SECRET?: string;
}
