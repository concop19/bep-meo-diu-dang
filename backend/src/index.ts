/**
 * Bếp Mèo Dịu Dàng — Sprint 5 Production Serverless Backend
 * Runtime: Cloudflare Workers + D1 (SQLite) + Web Crypto API (zero external runtime deps)
 */

// =============================================================================
// Constants & Domain Catalogs (Immutable — no mutable module-level request state)
// =============================================================================

const MAX_SAVE_BYTES = 65_535; // Strictly < 64KB (65,536 bytes)
const MAX_JSON_BYTES = 32_768;
const MAX_WEBHOOK_BYTES = 65_536;
const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days
const VN_OFFSET_MS = 7 * 60 * 60 * 1000; // UTC+7 (Asia/Ho_Chi_Minh)
const PBKDF2_ITERATIONS = 100_000;

interface GoldenSlot {
  readonly id: 'morning' | 'lunch' | 'dinner';
  readonly code: string;
  readonly nameVi: string;
  readonly nameEn: string;
  readonly window: string;
  readonly startMin: number;
  readonly endMin: number;
  readonly target: 'market' | 'shop' | 'draw';
  readonly pct: number;
  readonly descVi: string;
  readonly descEn: string;
}

const GOLDEN_SLOTS: readonly GoldenSlot[] = [
  {
    id: 'morning',
    code: 'MORNING',
    nameVi: 'Chợ Sáng',
    nameEn: 'Morning Market',
    window: '07:00–09:00',
    startMin: 7 * 60,
    endMin: 9 * 60,
    target: 'market',
    pct: 0.2,
    descVi: 'Giảm 20% Chợ Mua Sỉ',
    descEn: '20% off Wholesale Market',
  },
  {
    id: 'lunch',
    code: 'LUNCH',
    nameVi: 'Cơm Trưa',
    nameEn: 'Lunch Deal',
    window: '11:30–13:30',
    startMin: 11 * 60 + 30,
    endMin: 13 * 60 + 30,
    target: 'shop',
    pct: 0.15,
    descVi: 'Giảm 15% Cửa Hàng Bếp',
    descEn: '15% off Kitchen Shop',
  },
  {
    id: 'dinner',
    code: 'DINNER',
    nameVi: 'Bữa Tối',
    nameEn: 'Dinner Spin',
    window: '18:00–21:00',
    startMin: 18 * 60,
    endMin: 21 * 60,
    target: 'draw',
    pct: 0.2,
    descVi: 'Giảm 20% Quay Bí Kíp bằng Cá',
    descEn: '20% off Fish Gacha Spins',
  },
] as const;

interface BellPack {
  readonly id: string;
  readonly nameVi: string;
  readonly nameEn: string;
  readonly bells: number;
  readonly tickets: number;
  readonly priceVnd: number;
  readonly priceUsdCents: number;
}

const BELL_PACKS: Readonly<Record<string, BellPack>> = {
  starter: {
    id: 'starter',
    nameVi: 'Gói Bếp Ấm Khởi Đầu (15 Chuông + 2 Vé)',
    nameEn: 'Cozy Starter Pack (15 Bells + 2 Tickets)',
    bells: 15,
    tickets: 2,
    priceVnd: 29_000,
    priceUsdCents: 199,
  },
  bell_50: {
    id: 'bell_50',
    nameVi: 'Túi 50 Chuông Vàng (50 Chuông + 1 Vé)',
    nameEn: 'Pouch of 50 Bells (50 Bells + 1 Ticket)',
    bells: 50,
    tickets: 1,
    priceVnd: 79_000,
    priceUsdCents: 499,
  },
  bell_120: {
    id: 'bell_120',
    nameVi: 'Rương 120 Chuông (120 Chuông + 3 Vé)',
    nameEn: 'Chest of 120 Bells (120 Bells + 3 Tickets)',
    bells: 120,
    tickets: 3,
    priceVnd: 169_000,
    priceUsdCents: 999,
  },
  bell_300: {
    id: 'bell_300',
    nameVi: 'Kho Báu Hoàng Gia (300 Chuông + 8 Vé)',
    nameEn: 'Royal Bell Vault (300 Bells + 8 Tickets)',
    bells: 300,
    tickets: 8,
    priceVnd: 389_000,
    priceUsdCents: 1999,
  },
};

const PACK_ID_ALIASES: Readonly<Record<string, string>> = {
  bell_starter: 'starter',
  bell_cozy: 'bell_50',
  bell_chef: 'bell_120',
  bell_royal: 'bell_300',
};

function resolveBellPack(rawPackId: string): BellPack | null {
  const key = PACK_ID_ALIASES[rawPackId] ?? rawPackId;
  return BELL_PACKS[key] ?? null;
}

const ANTICHEAT_LIMITS = {
  maxFish: 5_000_000,
  maxBell: 50_000,
  maxTicket: 5_000,
  maxSpice: 100_000,
  maxCatXp: 5_000_000,
  maxFishDeltaPerSync: 50_000,
  maxFreeBellDeltaPerSync: 100,
  maxFridgeItemGrams: 50_000,
} as const;

// =============================================================================
// Shared Types
// =============================================================================

interface SessionClaims {
  sub: string;
  typ: 'guest' | 'email';
  iat: number;
  exp: number;
}

interface UserRow {
  id: string;
  auth_type: 'guest' | 'email' | 'google';
  email: string | null;
  password_hash: string | null;
  display_name: string;
  device_id: string | null;
  bell_balance: number;
  created_at: string;
  updated_at: string;
  last_login_at: string;
}

interface SaveRow {
  user_id: string;
  version: number;
  revision: number;
  payload_json: string;
  payload_bytes: number;
  checksum_sha256: string;
  fish_snapshot: number;
  bell_snapshot: number;
  updated_at: string;
}

interface PaymentRow {
  id: string;
  order_code: string;
  user_id: string;
  provider: 'payos' | 'sepay' | 'paypal';
  provider_tx_id: string | null;
  pack_id: string;
  bells_amount: number;
  currency: 'VND' | 'USD';
  amount_minor: number;
  status: 'pending' | 'paid' | 'failed' | 'expired' | 'refunded';
  credited_at: string | null;
  raw_payload: string | null;
  created_at: string;
  updated_at: string;
}

class HttpError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: Record<string, unknown>;

  constructor(status: number, code: string, message: string, details?: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// =============================================================================
// CORS & JSON Response Helpers
// =============================================================================

function buildCorsHeaders(request: Request, env: Env): Record<string, string> {
  const origin = request.headers.get('Origin') ?? '';
  const allowedList = (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  let allowOrigin = '*';
  if (allowedList.length > 0 && !allowedList.includes('*')) {
    if (origin && allowedList.includes(origin)) {
      allowOrigin = origin;
    } else {
      allowOrigin = allowedList[0];
    }
  } else if (origin) {
    allowOrigin = origin;
  }

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
    'Access-Control-Allow-Headers':
      'Content-Type, Authorization, X-Client-Version, X-SePay-Signature, X-PayOS-Signature',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function jsonResponse(
  payload: unknown,
  status: number,
  corsHeaders: Record<string, string>,
  extraHeaders?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...corsHeaders,
      ...(extraHeaders ?? {}),
    },
  });
}

function errorResponse(
  code: string,
  message: string,
  status: number,
  corsHeaders: Record<string, string>,
  details?: Record<string, unknown>,
): Response {
  return jsonResponse(
    {
      ok: false,
      error: {
        code,
        message,
        ...(details ? { details } : {}),
      },
    },
    status,
    corsHeaders,
  );
}

// =============================================================================
// Bounded Stream Body Reading (Prevents unbounded memory buffering)
// =============================================================================

async function readBoundedText(request: Request, maxBytes: number): Promise<{ text: string; bytes: number }> {
  const contentLengthHeader = request.headers.get('Content-Length');
  if (contentLengthHeader !== null) {
    const parsedLen = Number(contentLengthHeader);
    if (Number.isFinite(parsedLen) && parsedLen > maxBytes) {
      throw new HttpError(413, 'PAYLOAD_TOO_LARGE', `Request body exceeds ${maxBytes} bytes limit.`);
    }
  }

  if (!request.body) {
    return { text: '', bytes: 0 };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        throw new HttpError(413, 'PAYLOAD_TOO_LARGE', `Request body exceeds ${maxBytes} bytes limit.`);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return {
    text: new TextDecoder().decode(combined),
    bytes: totalBytes,
  };
}

async function readJsonBody<T>(request: Request, maxBytes = MAX_JSON_BYTES): Promise<{ data: T; raw: string; bytes: number }> {
  const { text, bytes } = await readBoundedText(request, maxBytes);
  if (!text.trim()) {
    throw new HttpError(400, 'EMPTY_BODY', 'Request body must be valid JSON.');
  }
  try {
    const data = JSON.parse(text) as T;
    return { data, raw: text, bytes };
  } catch {
    throw new HttpError(400, 'INVALID_JSON', 'Malformed JSON request body.');
  }
}

// =============================================================================
// Web Crypto Helpers (HMAC-SHA256, Constant-Time Compare, PBKDF2, Random IDs)
// =============================================================================

function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(input: string): Uint8Array {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (input.length % 4)) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return bytesToHex(new Uint8Array(digest));
}

async function hmacSha256Bytes(secret: string, message: string): Promise<Uint8Array> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return new Uint8Array(sig);
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  return bytesToHex(await hmacSha256Bytes(secret, message));
}

async function hmacSha256Base64Url(secret: string, message: string): Promise<string> {
  return bytesToBase64Url(await hmacSha256Bytes(secret, message));
}

/**
 * Constant-time string comparison using SHA-256 fixed-length digests + timingSafeEqual.
 * Never short-circuits on length mismatch.
 */
async function timingSafeEqualStrings(provided: string, expected: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [providedHash, expectedHash] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(provided)),
    crypto.subtle.digest('SHA-256', encoder.encode(expected)),
  ]);
  return crypto.subtle.timingSafeEqual(providedHash, expectedHash);
}

function requireSessionSecret(env: Env): string {
  const secret = env.SESSION_SECRET?.trim();
  if (!secret || secret.length < 16) {
    throw new HttpError(
      500,
      'SERVER_MISCONFIGURED',
      'SESSION_SECRET is not configured. Set it via `wrangler secret put SESSION_SECRET`.',
    );
  }
  return secret;
}

async function signSessionToken(
  userId: string,
  authType: 'guest' | 'email',
  secret: string,
): Promise<{ token: string; expiresAt: string }> {
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + SESSION_TTL_SECONDS;
  const headerB64 = bytesToBase64Url(new TextEncoder().encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const payload: SessionClaims = {
    sub: userId,
    typ: authType,
    iat: nowSec,
    exp: expSec,
  };
  const payloadB64 = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const signingInput = `${headerB64}.${payloadB64}`;
  const sigB64 = await hmacSha256Base64Url(secret, signingInput);
  return {
    token: `${signingInput}.${sigB64}`,
    expiresAt: new Date(expSec * 1000).toISOString(),
  };
}

async function verifySessionToken(token: string, secret: string): Promise<SessionClaims | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, sigB64] = parts;
  if (!headerB64 || !payloadB64 || !sigB64) return null;

  const expectedSig = await hmacSha256Base64Url(secret, `${headerB64}.${payloadB64}`);
  const validSig = await timingSafeEqualStrings(sigB64, expectedSig);
  if (!validSig) return null;

  try {
    const claims = JSON.parse(new TextDecoder().decode(base64UrlToBytes(payloadB64))) as Partial<SessionClaims>;
    if (
      typeof claims.sub !== 'string' ||
      !claims.sub ||
      (claims.typ !== 'guest' && claims.typ !== 'email') ||
      typeof claims.exp !== 'number' ||
      typeof claims.iat !== 'number'
    ) {
      return null;
    }
    const nowSec = Math.floor(Date.now() / 1000);
    if (claims.exp <= nowSec) return null;
    return claims as SessionClaims;
  } catch {
    return null;
  }
}

function extractBearerToken(request: Request): string | null {
  const auth = request.headers.get('Authorization');
  if (!auth) return null;
  const match = /^Bearer\s+(.+)$/i.exec(auth.trim());
  return match ? match[1].trim() : null;
}

async function requireAuth(request: Request, env: Env): Promise<SessionClaims> {
  const token = extractBearerToken(request);
  if (!token) {
    throw new HttpError(401, 'UNAUTHORIZED', 'Missing Bearer authorization token.');
  }
  const secret = requireSessionSecret(env);
  const claims = await verifySessionToken(token, secret);
  if (!claims) {
    throw new HttpError(401, 'INVALID_TOKEN', 'Session token is invalid or expired.');
  }
  return claims;
}

async function optionalAuth(request: Request, env: Env): Promise<SessionClaims | null> {
  const token = extractBearerToken(request);
  if (!token || !env.SESSION_SECRET) return null;
  return verifySessionToken(token, env.SESSION_SECRET);
}

async function hashPassword(password: string): Promise<string> {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    keyMaterial,
    256,
  );
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${bytesToHex(salt)}$${bytesToHex(new Uint8Array(derived))}`;
}

async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') return false;
  const iterations = Number(parts[1]);
  const saltHex = parts[2];
  const expectedHex = parts[3];
  if (!Number.isInteger(iterations) || iterations < 10_000 || saltHex.length % 2 !== 0) return false;

  const salt = new Uint8Array(saltHex.length / 2);
  for (let i = 0; i < salt.length; i++) {
    salt[i] = parseInt(saltHex.slice(i * 2, i * 2 + 2), 16);
  }

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    keyMaterial,
    256,
  );
  const actualHex = bytesToHex(new Uint8Array(derived));
  return timingSafeEqualStrings(actualHex, expectedHex);
}

/**
 * Generates a cryptographically unpredictable 12-digit positive integer order code
 * compatible with PayOS (safe integer <= 9007199254740991) and VietQR memos.
 */
function generateOrderCode(): number {
  const rand = new Uint32Array(1);
  crypto.getRandomValues(rand);
  const timePart = Math.floor(Date.now() / 1000) % 100_000_000; // 8 digits
  const randPart = rand[0] % 10_000; // 4 digits
  return timePart * 10_000 + randPart;
}

// =============================================================================
// Authoritative Server Time (UTC+7 — Asia/Ho_Chi_Minh)
// =============================================================================

interface VnClock {
  utcIso: string;
  vnIso: string;
  vnDate: string; // YYYY-MM-DD
  vnTime: string; // HH:MM:SS
  minutesOfDay: number;
  activeSlot: GoldenSlot | null;
  nextSlot: { id: string; window: string; nameVi: string; nameEn: string };
}

function getVnClock(nowMs = Date.now()): VnClock {
  const utcDate = new Date(nowMs);
  const vnShifted = new Date(nowMs + VN_OFFSET_MS);

  const yyyy = vnShifted.getUTCFullYear();
  const mm = String(vnShifted.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(vnShifted.getUTCDate()).padStart(2, '0');
  const hh = String(vnShifted.getUTCHours()).padStart(2, '0');
  const mi = String(vnShifted.getUTCMinutes()).padStart(2, '0');
  const ss = String(vnShifted.getUTCSeconds()).padStart(2, '0');

  const minutesOfDay = vnShifted.getUTCHours() * 60 + vnShifted.getUTCMinutes();
  const activeSlot =
    GOLDEN_SLOTS.find((slot) => minutesOfDay >= slot.startMin && minutesOfDay <= slot.endMin) ?? null;

  const upcoming = GOLDEN_SLOTS.find((slot) => slot.startMin > minutesOfDay) ?? GOLDEN_SLOTS[0];

  return {
    utcIso: utcDate.toISOString(),
    vnIso: `${yyyy}-${mm}-${dd}T${hh}:${mi}:${ss}+07:00`,
    vnDate: `${yyyy}-${mm}-${dd}`,
    vnTime: `${hh}:${mi}:${ss}`,
    minutesOfDay,
    activeSlot,
    nextSlot: {
      id: upcoming.id,
      window: upcoming.window,
      nameVi: upcoming.nameVi,
      nameEn: upcoming.nameEn,
    },
  };
}

// =============================================================================
// Route Handlers
// =============================================================================

async function handleHealth(env: Env, corsHeaders: Record<string, string>): Promise<Response> {
  const clock = getVnClock();
  let dbOk = false;
  try {
    const row = await env.DB.prepare('SELECT 1 AS ok').first<{ ok: number }>();
    dbOk = row?.ok === 1;
  } catch (err) {
    console.error(JSON.stringify({ message: 'health db probe failed', error: err instanceof Error ? err.message : String(err) }));
  }

  return jsonResponse(
    {
      ok: dbOk,
      status: dbOk ? 'ok' : 'degraded',
      service: 'bep-meo-api',
      environment: env.ENVIRONMENT ?? 'production',
      serverTimeUtc: clock.utcIso,
      serverTimeVn: clock.vnIso,
      vnDate: clock.vnDate,
      vnTime: clock.vnTime,
      timezone: 'UTC+7',
      activeGoldenSlot: clock.activeSlot
        ? {
            id: clock.activeSlot.id,
            code: clock.activeSlot.code,
            window: clock.activeSlot.window,
            target: clock.activeSlot.target,
            pct: clock.activeSlot.pct,
          }
        : null,
      nextGoldenSlot: clock.nextSlot,
    },
    dbOk ? 200 : 503,
    corsHeaders,
  );
}

// --- Auth: POST /api/auth/guest ---

interface GuestAuthRequest {
  displayName?: string;
  deviceId?: string;
}

async function handleAuthGuest(
  request: Request,
  env: Env,
  corsHeaders: Record<string, string>,
): Promise<Response> {
  const secret = requireSessionSecret(env);
  let body: GuestAuthRequest = {};
  const { text } = await readBoundedText(request, MAX_JSON_BYTES);
  if (text.trim()) {
    try {
      body = JSON.parse(text) as GuestAuthRequest;
    } catch {
      throw new HttpError(400, 'INVALID_JSON', 'Malformed JSON body.');
    }
  }

  const displayName =
    typeof body.displayName === 'string' && body.displayName.trim()
      ? body.displayName.trim().slice(0, 40)
      : 'Chủ quán';
  const deviceId =
    typeof body.deviceId === 'string' && /^[a-zA-Z0-9_-]{8,128}$/.test(body.deviceId.trim())
      ? body.deviceId.trim()
      : null;

  const nowIso = new Date().toISOString();
  let user: UserRow | null = null;

  if (deviceId) {
    user = await env.DB.prepare(
      "SELECT * FROM users WHERE device_id = ? AND auth_type = 'guest' ORDER BY created_at ASC LIMIT 1",
    )
      .bind(deviceId)
      .first<UserRow>();

    if (user) {
      await env.DB.prepare('UPDATE users SET last_login_at = ?, updated_at = ? WHERE id = ?')
        .bind(nowIso, nowIso, user.id)
        .run();
    }
  }

  let isNewUser = false;
  if (!user) {
    isNewUser = true;
    const userId = crypto.randomUUID();
    await env.DB.prepare(
      `INSERT INTO users (id, auth_type, display_name, device_id, bell_balance, created_at, updated_at, last_login_at)
       VALUES (?, 'guest', ?, ?, 0, ?, ?, ?)`,
    )
      .bind(userId, displayName, deviceId, nowIso, nowIso, nowIso)
      .run();

    user = {
      id: userId,
      auth_type: 'guest',
      email: null,
      password_hash: null,
      display_name: displayName,
      device_id: deviceId,
      bell_balance: 0,
      created_at: nowIso,
      updated_at: nowIso,
      last_login_at: nowIso,
    };
  }

  const { token, expiresAt } = await signSessionToken(user.id, 'guest', secret);
  return jsonResponse(
    {
      ok: true,
      token,
      expiresAt,
      isNewUser,
      user: {
        id: user.id,
        authType: user.auth_type,
        displayName: user.display_name,
        bellBalance: user.bell_balance,
      },
    },
    isNewUser ? 201 : 200,
    corsHeaders,
  );
}

// --- Auth: POST /api/auth/login (Email/Password login, register, or guest account upgrade) ---

interface LoginRequest {
  email?: string;
  password?: string;
  displayName?: string;
  mode?: 'login' | 'register';
}

async function handleAuthLogin(
  request: Request,
  env: Env,
  corsHeaders: Record<string, string>,
): Promise<Response> {
  const secret = requireSessionSecret(env);
  const { data } = await readJsonBody<LoginRequest>(request, MAX_JSON_BYTES);

  const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
  const password = typeof data.password === 'string' ? data.password : '';
  const displayName =
    typeof data.displayName === 'string' && data.displayName.trim()
      ? data.displayName.trim().slice(0, 40)
      : 'Chủ quán';

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
    throw new HttpError(400, 'INVALID_EMAIL', 'Please provide a valid email address.');
  }
  if (password.length < 8 || password.length > 128) {
    throw new HttpError(400, 'INVALID_PASSWORD', 'Password must be between 8 and 128 characters.');
  }

  const nowIso = new Date().toISOString();
  const existing = await env.DB.prepare('SELECT * FROM users WHERE email = ? LIMIT 1')
    .bind(email)
    .first<UserRow>();

  if (existing) {
    if (data.mode === 'register') {
      throw new HttpError(409, 'EMAIL_EXISTS', 'An account with this email already exists.');
    }
    if (!existing.password_hash || !(await verifyPassword(password, existing.password_hash))) {
      throw new HttpError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }

    await env.DB.prepare('UPDATE users SET last_login_at = ?, updated_at = ? WHERE id = ?')
      .bind(nowIso, nowIso, existing.id)
      .run();

    const { token, expiresAt } = await signSessionToken(existing.id, 'email', secret);
    return jsonResponse(
      {
        ok: true,
        token,
        expiresAt,
        isNewUser: false,
        user: {
          id: existing.id,
          authType: existing.auth_type,
          email: existing.email,
          displayName: existing.display_name,
          bellBalance: existing.bell_balance,
        },
      },
      200,
      corsHeaders,
    );
  }

  if (data.mode === 'login') {
    throw new HttpError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  const passwordHash = await hashPassword(password);

  // If caller already holds a valid guest session token, upgrade that guest account in-place
  // so their Cloud Save, vouchers, and purchased Bells stay intact!
  const guestClaims = await optionalAuth(request, env);
  if (guestClaims && guestClaims.typ === 'guest') {
    const guestUser = await env.DB.prepare("SELECT * FROM users WHERE id = ? AND auth_type = 'guest' LIMIT 1")
      .bind(guestClaims.sub)
      .first<UserRow>();

    if (guestUser) {
      const nextName = data.displayName?.trim() ? displayName : guestUser.display_name;
      await env.DB.prepare(
        `UPDATE users
         SET auth_type = 'email', email = ?, password_hash = ?, display_name = ?, updated_at = ?, last_login_at = ?
         WHERE id = ?`,
      )
        .bind(email, passwordHash, nextName, nowIso, nowIso, guestUser.id)
        .run();

      const { token, expiresAt } = await signSessionToken(guestUser.id, 'email', secret);
      return jsonResponse(
        {
          ok: true,
          token,
          expiresAt,
          isNewUser: true,
          upgradedFromGuest: true,
          user: {
            id: guestUser.id,
            authType: 'email',
            email,
            displayName: nextName,
            bellBalance: guestUser.bell_balance,
          },
        },
        201,
        corsHeaders,
      );
    }
  }

  const userId = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO users (id, auth_type, email, password_hash, display_name, bell_balance, created_at, updated_at, last_login_at)
     VALUES (?, 'email', ?, ?, ?, 0, ?, ?, ?)`,
  )
    .bind(userId, email, passwordHash, displayName, nowIso, nowIso, nowIso)
    .run();

  const { token, expiresAt } = await signSessionToken(userId, 'email', secret);
  return jsonResponse(
    {
      ok: true,
      token,
      expiresAt,
      isNewUser: true,
      user: {
        id: userId,
        authType: 'email',
        email,
        displayName,
        bellBalance: 0,
      },
    },
    201,
    corsHeaders,
  );
}

// --- Cloud Save: GET /api/save & PUT /api/save ---

interface GameSavePayload {
  version: number;
  player: { id?: string; name?: string; created?: number };
  currencies: {
    fish: number;
    bell: number;
    ticket?: number;
    spice?: number;
  };
  cat?: { xp?: number; skills?: number[] };
  fridgeGrams?: Record<string, number>;
  recipes: Record<string, unknown>;
  [key: string]: unknown;
}

interface PutSaveRequest {
  save?: GameSavePayload;
  expectedRevision?: number;
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function assertNonNegativeFinite(value: unknown, field: string, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > max) {
    throw new HttpError(422, 'ANTICHEAT_VALIDATION_FAILED', `Field '${field}' failed sanity bounds [0, ${max}].`, {
      field,
      value,
      max,
    });
  }
  return Math.floor(value);
}

async function handleGetSave(
  request: Request,
  env: Env,
  corsHeaders: Record<string, string>,
): Promise<Response> {
  const session = await requireAuth(request, env);
  const clock = getVnClock();

  const [saveRow, userRow] = await Promise.all([
    env.DB.prepare('SELECT * FROM saves WHERE user_id = ? LIMIT 1').bind(session.sub).first<SaveRow>(),
    env.DB.prepare('SELECT id, bell_balance, display_name FROM users WHERE id = ? LIMIT 1')
      .bind(session.sub)
      .first<Pick<UserRow, 'id' | 'bell_balance' | 'display_name'>>(),
  ]);

  if (!userRow) {
    throw new HttpError(404, 'USER_NOT_FOUND', 'Account no longer exists.');
  }

  return jsonResponse(
    {
      ok: true,
      exists: Boolean(saveRow),
      save: saveRow ? (JSON.parse(saveRow.payload_json) as unknown) : null,
      revision: saveRow?.revision ?? 0,
      checksum: saveRow?.checksum_sha256 ?? null,
      updatedAt: saveRow?.updated_at ?? null,
      serverBellBalance: userRow.bell_balance,
      serverTimeVn: clock.vnIso,
    },
    200,
    corsHeaders,
  );
}

async function handlePutSave(
  request: Request,
  env: Env,
  corsHeaders: Record<string, string>,
): Promise<Response> {
  const session = await requireAuth(request, env);
  // Enforce strict < 64KB limit on raw body stream before parsing
  const { data } = await readJsonBody<PutSaveRequest | GameSavePayload>(request, MAX_SAVE_BYTES);

  const isWrapped = isPlainObject(data) && 'save' in data && isPlainObject(data.save);
  const saveObj: unknown = isWrapped ? (data as PutSaveRequest).save : data;
  const expectedRevision = isWrapped ? (data as PutSaveRequest).expectedRevision : undefined;

  if (!isPlainObject(saveObj)) {
    throw new HttpError(400, 'INVALID_SAVE', 'Save payload must be a JSON object.');
  }

  // Structural validation aligned with HotemberL/model.js
  if (saveObj.version !== 1 || !isPlainObject(saveObj.player) || !isPlainObject(saveObj.currencies) || !isPlainObject(saveObj.recipes)) {
    throw new HttpError(400, 'INVALID_SAVE_SCHEMA', 'Save must contain version=1, player, currencies, and recipes.');
  }

  const serialized = JSON.stringify(saveObj);
  const payloadBytes = new TextEncoder().encode(serialized).byteLength;
  if (payloadBytes <= 0 || payloadBytes >= 65_536) {
    throw new HttpError(413, 'SAVE_TOO_LARGE', 'Cloud save payload must be strictly under 64KB (65,536 bytes).', {
      payloadBytes,
      limitBytes: MAX_SAVE_BYTES,
    });
  }

  // Basic anti-cheat sanity bounds
  const currencies = saveObj.currencies;
  const fish = assertNonNegativeFinite(currencies.fish, 'currencies.fish', ANTICHEAT_LIMITS.maxFish);
  const bell = assertNonNegativeFinite(currencies.bell, 'currencies.bell', ANTICHEAT_LIMITS.maxBell);
  if (currencies.ticket !== undefined) {
    assertNonNegativeFinite(currencies.ticket, 'currencies.ticket', ANTICHEAT_LIMITS.maxTicket);
  }
  if (currencies.spice !== undefined) {
    assertNonNegativeFinite(currencies.spice, 'currencies.spice', ANTICHEAT_LIMITS.maxSpice);
  }

  if (isPlainObject(saveObj.cat) && saveObj.cat.xp !== undefined) {
    assertNonNegativeFinite(saveObj.cat.xp, 'cat.xp', ANTICHEAT_LIMITS.maxCatXp);
  }

  if (isPlainObject(saveObj.fridgeGrams)) {
    for (const [slug, grams] of Object.entries(saveObj.fridgeGrams)) {
      assertNonNegativeFinite(grams, `fridgeGrams.${slug}`, ANTICHEAT_LIMITS.maxFridgeItemGrams);
    }
  }

  const [prevSave, userRow] = await Promise.all([
    env.DB.prepare('SELECT revision, fish_snapshot, bell_snapshot FROM saves WHERE user_id = ? LIMIT 1')
      .bind(session.sub)
      .first<Pick<SaveRow, 'revision' | 'fish_snapshot' | 'bell_snapshot'>>(),
    env.DB.prepare('SELECT id, bell_balance FROM users WHERE id = ? LIMIT 1')
      .bind(session.sub)
      .first<Pick<UserRow, 'id' | 'bell_balance'>>(),
  ]);

  if (!userRow) {
    throw new HttpError(404, 'USER_NOT_FOUND', 'Account no longer exists.');
  }

  // Optimistic concurrency check (optional)
  if (typeof expectedRevision === 'number' && prevSave && prevSave.revision !== expectedRevision) {
    throw new HttpError(409, 'SAVE_CONFLICT', 'Cloud save has a newer revision.', {
      currentRevision: prevSave.revision,
      expectedRevision,
    });
  }

  // Anti-cheat delta verification against previous cloud snapshot + server-credited Bells
  if (prevSave) {
    const fishDelta = fish - prevSave.fish_snapshot;
    if (fishDelta > ANTICHEAT_LIMITS.maxFishDeltaPerSync) {
      console.error(
        JSON.stringify({
          message: 'anticheat fish spike rejected',
          userId: session.sub,
          prevFish: prevSave.fish_snapshot,
          nextFish: fish,
        }),
      );
      throw new HttpError(422, 'ANTICHEAT_CURRENCY_SPIKE', 'Suspicious Fish currency jump detected.', {
        field: 'currencies.fish',
      });
    }

    const maxAllowedBell = prevSave.bell_snapshot + userRow.bell_balance + ANTICHEAT_LIMITS.maxFreeBellDeltaPerSync;
    if (bell > maxAllowedBell) {
      console.error(
        JSON.stringify({
          message: 'anticheat bell spike rejected',
          userId: session.sub,
          prevBell: prevSave.bell_snapshot,
          serverPaidBell: userRow.bell_balance,
          nextBell: bell,
        }),
      );
      throw new HttpError(422, 'ANTICHEAT_CURRENCY_SPIKE', 'Suspicious Bell currency jump detected.', {
        field: 'currencies.bell',
      });
    }
  }

  const nextRevision = (prevSave?.revision ?? 0) + 1;
  const checksum = await sha256Hex(serialized);
  const nowIso = new Date().toISOString();

  await env.DB.prepare(
    `INSERT INTO saves (user_id, version, revision, payload_json, payload_bytes, checksum_sha256, fish_snapshot, bell_snapshot, updated_at)
     VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       version = excluded.version,
       revision = excluded.revision,
       payload_json = excluded.payload_json,
       payload_bytes = excluded.payload_bytes,
       checksum_sha256 = excluded.checksum_sha256,
       fish_snapshot = excluded.fish_snapshot,
       bell_snapshot = excluded.bell_snapshot,
       updated_at = excluded.updated_at`,
  )
    .bind(session.sub, nextRevision, serialized, payloadBytes, checksum, fish, bell, nowIso)
    .run();

  return jsonResponse(
    {
      ok: true,
      revision: nextRevision,
      payloadBytes,
      checksum,
      updatedAt: nowIso,
      serverBellBalance: userRow.bell_balance,
    },
    200,
    corsHeaders,
  );
}

// --- Golden Hour Vouchers: POST /api/vouchers/claim (Authoritative Server UTC+7) ---

interface ClaimVoucherRequest {
  slotId?: 'morning' | 'lunch' | 'dinner' | 'anytime';
}

async function handleClaimVoucher(
  request: Request,
  env: Env,
  corsHeaders: Record<string, string>,
): Promise<Response> {
  const session = await requireAuth(request, env);
  const clock = getVnClock();

  let requestedSlotId: ClaimVoucherRequest['slotId'];
  const { text } = await readBoundedText(request, MAX_JSON_BYTES);
  if (text.trim()) {
    try {
      const parsed = JSON.parse(text) as ClaimVoucherRequest;
      requestedSlotId = parsed.slotId;
    } catch {
      throw new HttpError(400, 'INVALID_JSON', 'Malformed JSON body.');
    }
  }

  let slotId: 'morning' | 'lunch' | 'dinner' | 'anytime';
  let voucherCode: string;
  let target: 'market' | 'shop' | 'draw';
  let pct: number;
  let labelVi: string;
  let labelEn: string;

  if (requestedSlotId === 'anytime') {
    slotId = 'anytime';
    voucherCode = 'DAILY10';
    target = 'market';
    pct = 0.1;
    labelVi = 'Mã Chợ Ngày · Giảm 10% Chợ Mua Sỉ';
    labelEn = 'Daily Pass · 10% off Market';
  } else {
    // Strict server UTC+7 Golden Hour check (prevents client device clock tampering!)
    if (!clock.activeSlot) {
      throw new HttpError(
        403,
        'OUTSIDE_GOLDEN_HOUR',
        'Currently outside Golden Hour windows (07:00–09:00, 11:30–13:30, 18:00–21:00 UTC+7).',
        {
          serverTimeVn: clock.vnIso,
          vnTime: clock.vnTime,
          nextGoldenSlot: clock.nextSlot,
        },
      );
    }
    if (requestedSlotId && requestedSlotId !== clock.activeSlot.id) {
      throw new HttpError(
        403,
        'WRONG_GOLDEN_SLOT',
        `Slot '${requestedSlotId}' is not active right now. Active UTC+7 slot is '${clock.activeSlot.id}' (${clock.activeSlot.window}).`,
        {
          serverTimeVn: clock.vnIso,
          activeSlot: clock.activeSlot.id,
          activeWindow: clock.activeSlot.window,
        },
      );
    }

    slotId = clock.activeSlot.id;
    voucherCode = clock.activeSlot.code;
    target = clock.activeSlot.target;
    pct = clock.activeSlot.pct;
    labelVi = `${clock.activeSlot.nameVi} · ${clock.activeSlot.descVi}`;
    labelEn = `${clock.activeSlot.nameEn} · ${clock.activeSlot.descEn}`;
  }

  const claimId = `v_${crypto.randomUUID()}`;
  const nowMs = Date.now();
  const claimedAt = new Date(nowMs).toISOString();
  const expiresAt = new Date(nowMs + 48 * 60 * 60 * 1000).toISOString();

  try {
    await env.DB.prepare(
      `INSERT INTO voucher_claims (id, user_id, claim_date_vn, slot_id, voucher_code, target, discount_pct, claimed_at, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(claimId, session.sub, clock.vnDate, slotId, voucherCode, target, pct, claimedAt, expiresAt)
      .run();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('UNIQUE') || msg.includes('constraint')) {
      throw new HttpError(
        409,
        'VOUCHER_ALREADY_CLAIMED',
        `You have already claimed the '${slotId}' voucher for ${clock.vnDate} (UTC+7).`,
        {
          claimDateVn: clock.vnDate,
          slotId,
          serverTimeVn: clock.vnIso,
        },
      );
    }
    throw err;
  }

  return jsonResponse(
    {
      ok: true,
      voucher: {
        id: claimId,
        slotId,
        code: voucherCode,
        target,
        pct,
        labelVi,
        labelEn,
        claimDateVn: clock.vnDate,
        claimedAt,
        expiresAt,
      },
      serverTimeVn: clock.vnIso,
    },
    201,
    corsHeaders,
  );
}

// --- Shared Idempotent Bell Credit Helper (Atomic SQLite transition) ---

async function creditPaymentIdempotently(
  env: Env,
  payment: PaymentRow,
  providerTxId: string,
  rawPayload: string,
): Promise<{ credited: boolean; alreadyPaid: boolean; bellBalance: number }> {
  const nowIso = new Date().toISOString();

  // Atomically claim the pending -> paid transition. Only ONE concurrent caller gets changes === 1.
  const transition = await env.DB.prepare(
    `UPDATE payments
     SET status = 'paid',
         provider_tx_id = COALESCE(provider_tx_id, ?),
         credited_at = ?,
         raw_payload = ?,
         updated_at = ?
     WHERE id = ? AND status = 'pending' AND credited_at IS NULL`,
  )
    .bind(providerTxId, nowIso, rawPayload.slice(0, 8192), nowIso, payment.id)
    .run();

  const wonTransition = (transition.meta.changes ?? 0) === 1;

  if (wonTransition) {
    await env.DB.prepare('UPDATE users SET bell_balance = bell_balance + ?, updated_at = ? WHERE id = ?')
      .bind(payment.bells_amount, nowIso, payment.user_id)
      .run();

    console.log(
      JSON.stringify({
        message: 'payment credited bells',
        paymentId: payment.id,
        orderCode: payment.order_code,
        provider: payment.provider,
        userId: payment.user_id,
        bells: payment.bells_amount,
        providerTxId,
      }),
    );
  }

  const userRow = await env.DB.prepare('SELECT bell_balance FROM users WHERE id = ? LIMIT 1')
    .bind(payment.user_id)
    .first<{ bell_balance: number }>();

  return {
    credited: wonTransition,
    alreadyPaid: !wonTransition,
    bellBalance: userRow?.bell_balance ?? 0,
  };
}

// --- Payments (VietQR — PayOS & SePay): Create + Webhook ---

interface CreateVietQrRequest {
  packId?: string;
  provider?: 'payos' | 'sepay';
  returnUrl?: string;
  cancelUrl?: string;
}

function buildCanonicalPayosQuery(fields: Record<string, unknown>): string {
  return Object.keys(fields)
    .sort()
    .map((key) => {
      const val = fields[key];
      let serialized: string;
      if (val === null || val === undefined || val === 'null' || val === 'undefined') {
        serialized = '';
      } else if (typeof val === 'object') {
        serialized = JSON.stringify(val);
      } else {
        serialized = String(val);
      }
      return `${key}=${serialized}`;
    })
    .join('&');
}

async function handleVietQrCreate(
  request: Request,
  env: Env,
  corsHeaders: Record<string, string>,
): Promise<Response> {
  const session = await requireAuth(request, env);
  const { data } = await readJsonBody<CreateVietQrRequest>(request, MAX_JSON_BYTES);

  const packId = typeof data.packId === 'string' ? data.packId.trim() : '';
  const pack = resolveBellPack(packId);
  if (!pack) {
    throw new HttpError(400, 'INVALID_PACK', 'Unknown Bell pack ID.', {
      availablePacks: Object.keys(BELL_PACKS),
    });
  }

  const defaultProvider = String(env.VIETQR_PROVIDER).toLowerCase() === 'sepay' ? 'sepay' : 'payos';
  const provider: 'payos' | 'sepay' =
    data.provider === 'sepay' || data.provider === 'payos' ? data.provider : defaultProvider;

  const orderId = crypto.randomUUID();
  const orderCodeNum = generateOrderCode();
  const orderCode = String(orderCodeNum);
  const transferContent = `BM${orderCode}`;
  const nowIso = new Date().toISOString();

  await env.DB.prepare(
    `INSERT INTO payments (id, order_code, user_id, provider, pack_id, bells_amount, currency, amount_minor, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 'VND', ?, 'pending', ?, ?)`,
  )
    .bind(orderId, orderCode, session.sub, provider, pack.id, pack.bells, pack.priceVnd, nowIso, nowIso)
    .run();

  let checkoutUrl: string | null = null;
  let qrData: string | null = null;

  // If PayOS credentials are configured, create a live PayOS v2 payment link
  if (provider === 'payos' && env.PAYOS_CLIENT_ID && env.PAYOS_API_KEY && env.PAYOS_CHECKSUM_KEY) {
    const returnUrl = data.returnUrl ?? 'https://bep-meo.pages.dev/?payment=success';
    const cancelUrl = data.cancelUrl ?? 'https://bep-meo.pages.dev/?payment=cancel';
    const description = transferContent.slice(0, 25);

    const signaturePayload = buildCanonicalPayosQuery({
      amount: pack.priceVnd,
      cancelUrl,
      description,
      orderCode: orderCodeNum,
      returnUrl,
    });
    const signature = await hmacSha256Hex(env.PAYOS_CHECKSUM_KEY, signaturePayload);

    const payosRes = await fetch('https://api-merchant.payos.vn/v2/payment-requests', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-client-id': env.PAYOS_CLIENT_ID,
        'x-api-key': env.PAYOS_API_KEY,
      },
      body: JSON.stringify({
        orderCode: orderCodeNum,
        amount: pack.priceVnd,
        description,
        returnUrl,
        cancelUrl,
        signature,
      }),
    });

    const payosBody = (await payosRes.json()) as {
      code?: string;
      desc?: string;
      data?: { checkoutUrl?: string; qrCode?: string; paymentLinkId?: string };
    };

    if (!payosRes.ok || payosBody.code !== '00' || !payosBody.data) {
      console.error(JSON.stringify({ message: 'payos create failed', status: payosRes.status, payosBody }));
      throw new HttpError(502, 'PAYOS_CREATE_FAILED', payosBody.desc ?? 'Failed to initialize PayOS payment link.');
    }

    checkoutUrl = payosBody.data.checkoutUrl ?? null;
    qrData = payosBody.data.qrCode ?? null;
  }

  const bankId = env.VIETQR_BANK_ID || 'MB';
  const accountNo = env.VIETQR_ACCOUNT_NO || '0000000000';
  const accountName = env.VIETQR_ACCOUNT_NAME || 'BEP MEO DIU DANG';
  const qrImageUrl = `https://img.vietqr.io/image/${encodeURIComponent(bankId)}-${encodeURIComponent(accountNo)}-compact2.png?amount=${pack.priceVnd}&addInfo=${encodeURIComponent(transferContent)}&accountName=${encodeURIComponent(accountName)}`;

  return jsonResponse(
    {
      ok: true,
      orderId,
      orderCode,
      provider,
      pack,
      amountVnd: pack.priceVnd,
      transferContent,
      qrImageUrl,
      qrData,
      checkoutUrl,
      status: 'pending',
    },
    201,
    corsHeaders,
  );
}

interface PayOsWebhookBody {
  code?: string;
  desc?: string;
  success?: boolean;
  data?: {
    orderCode?: number | string;
    amount?: number;
    reference?: string;
    description?: string;
    [key: string]: unknown;
  };
  signature?: string;
}

interface SePayWebhookBody {
  id?: number | string;
  gateway?: string;
  transferType?: string;
  transferAmount?: number;
  code?: string | null;
  content?: string;
  description?: string;
  referenceCode?: string;
}

async function handleVietQrWebhook(
  request: Request,
  env: Env,
  corsHeaders: Record<string, string>,
): Promise<Response> {
  const { text: raw } = await readBoundedText(request, MAX_WEBHOOK_BYTES);
  if (!raw.trim()) {
    throw new HttpError(400, 'EMPTY_WEBHOOK', 'Empty webhook payload.');
  }

  let parsed: Record<string, unknown>;
  try {
    const jsonVal: unknown = JSON.parse(raw);
    if (!isPlainObject(jsonVal)) {
      throw new HttpError(400, 'INVALID_JSON', 'Webhook JSON root must be an object.');
    }
    parsed = jsonVal;
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(400, 'INVALID_JSON', 'Invalid webhook JSON.');
  }

  // Branch A: PayOS Webhook ({ data: {...}, signature: "..." })
  if (isPlainObject(parsed.data) && typeof parsed.signature === 'string') {
    const payos: PayOsWebhookBody = {
      code: typeof parsed.code === 'string' ? parsed.code : undefined,
      desc: typeof parsed.desc === 'string' ? parsed.desc : undefined,
      success: typeof parsed.success === 'boolean' ? parsed.success : undefined,
      data: parsed.data,
      signature: parsed.signature,
    };
    const checksumKey = env.PAYOS_CHECKSUM_KEY?.trim();
    if (!checksumKey) {
      throw new HttpError(500, 'PAYOS_NOT_CONFIGURED', 'PAYOS_CHECKSUM_KEY secret is not configured.');
    }

    const canonical = buildCanonicalPayosQuery(parsed.data);
    const expectedSig = await hmacSha256Hex(checksumKey, canonical);
    const sigOk = await timingSafeEqualStrings(parsed.signature.toLowerCase(), expectedSig.toLowerCase());
    if (!sigOk) {
      console.error(JSON.stringify({ message: 'payos invalid webhook signature' }));
      throw new HttpError(401, 'INVALID_SIGNATURE', 'PayOS HMAC-SHA256 signature verification failed.');
    }

    // PayOS sends a test ping (orderCode 123) when registering webhook URL
    const orderCode = String(payos.data?.orderCode ?? '');
    if (orderCode === '123') {
      return jsonResponse({ ok: true, verified: true, testPing: true }, 200, corsHeaders);
    }

    if (payos.code !== '00' || payos.success === false) {
      return jsonResponse({ ok: true, ignored: true, reason: 'non-success status' }, 200, corsHeaders);
    }

    const payment = await env.DB.prepare("SELECT * FROM payments WHERE order_code = ? AND provider = 'payos' LIMIT 1")
      .bind(orderCode)
      .first<PaymentRow>();

    if (!payment) {
      console.error(JSON.stringify({ message: 'payos webhook unknown orderCode', orderCode }));
      return jsonResponse({ ok: false, error: { code: 'ORDER_NOT_FOUND', message: 'Order not found.' } }, 404, corsHeaders);
    }

    const paidAmount = Number(payos.data?.amount ?? 0);
    if (!Number.isFinite(paidAmount) || paidAmount < payment.amount_minor) {
      throw new HttpError(400, 'AMOUNT_MISMATCH', 'Paid amount is less than expected order amount.');
    }

    const providerTxId = String(payos.data?.reference ?? `payos_${orderCode}`);
    const result = await creditPaymentIdempotently(env, payment, providerTxId, raw);

    return jsonResponse(
      {
        ok: true,
        provider: 'payos',
        orderCode,
        credited: result.credited,
        idempotent: result.alreadyPaid,
        bellsCredited: result.credited ? payment.bells_amount : 0,
        bellBalance: result.bellBalance,
      },
      200,
      corsHeaders,
    );
  }

  // Branch B: SePay Webhook (Authorization: Apikey <SEPAY_API_KEY> and/or X-SePay-Signature HMAC-SHA256)
  const sepay: SePayWebhookBody = {
    id: typeof parsed.id === 'number' || typeof parsed.id === 'string' ? parsed.id : undefined,
    gateway: typeof parsed.gateway === 'string' ? parsed.gateway : undefined,
    transferType: typeof parsed.transferType === 'string' ? parsed.transferType : undefined,
    transferAmount: typeof parsed.transferAmount === 'number' ? parsed.transferAmount : undefined,
    code: typeof parsed.code === 'string' ? parsed.code : null,
    content: typeof parsed.content === 'string' ? parsed.content : undefined,
    description: typeof parsed.description === 'string' ? parsed.description : undefined,
    referenceCode: typeof parsed.referenceCode === 'string' ? parsed.referenceCode : undefined,
  };
  const authHeader = request.headers.get('Authorization') ?? '';
  const sigHeader = request.headers.get('X-SePay-Signature') ?? '';

  let sepayAuthorized = false;
  if (env.SEPAY_WEBHOOK_SECRET && sigHeader) {
    const expectedHmac = await hmacSha256Hex(env.SEPAY_WEBHOOK_SECRET, raw);
    sepayAuthorized = await timingSafeEqualStrings(sigHeader.trim().toLowerCase(), expectedHmac.toLowerCase());
  }
  if (!sepayAuthorized && env.SEPAY_API_KEY && authHeader) {
    const match = /^Apikey\s+(.+)$/i.exec(authHeader.trim());
    if (match) {
      sepayAuthorized = await timingSafeEqualStrings(match[1].trim(), env.SEPAY_API_KEY.trim());
    }
  }

  if (!sepayAuthorized) {
    console.error(JSON.stringify({ message: 'sepay webhook unauthorized' }));
    throw new HttpError(401, 'INVALID_SIGNATURE', 'SePay webhook authentication failed.');
  }

  if (sepay.transferType && sepay.transferType.toLowerCase() !== 'in') {
    return jsonResponse({ ok: true, ignored: true, reason: 'outgoing transfer' }, 200, corsHeaders);
  }

  const searchText = `${sepay.code ?? ''} ${sepay.content ?? ''} ${sepay.description ?? ''}`;
  const orderMatch = /\bBM(\d{8,16})\b/i.exec(searchText);
  if (!orderMatch) {
    return jsonResponse({ ok: true, ignored: true, reason: 'no matching BM order code' }, 200, corsHeaders);
  }

  const orderCode = orderMatch[1];
  const payment = await env.DB.prepare('SELECT * FROM payments WHERE order_code = ? LIMIT 1')
    .bind(orderCode)
    .first<PaymentRow>();

  if (!payment) {
    console.error(JSON.stringify({ message: 'sepay webhook unknown orderCode', orderCode }));
    return jsonResponse({ ok: false, error: { code: 'ORDER_NOT_FOUND', message: 'Order not found.' } }, 404, corsHeaders);
  }

  const paidAmount = Number(sepay.transferAmount ?? 0);
  if (!Number.isFinite(paidAmount) || paidAmount < payment.amount_minor) {
    throw new HttpError(400, 'AMOUNT_MISMATCH', 'Transfer amount is less than expected order amount.');
  }

  const providerTxId = `sepay_${String(sepay.id ?? sepay.referenceCode ?? orderCode)}`;
  const result = await creditPaymentIdempotently(env, payment, providerTxId, raw);

  return jsonResponse(
    {
      ok: true,
      provider: 'sepay',
      orderCode,
      credited: result.credited,
      idempotent: result.alreadyPaid,
      bellsCredited: result.credited ? payment.bells_amount : 0,
      bellBalance: result.bellBalance,
    },
    200,
    corsHeaders,
  );
}

// --- Payments (PayPal Orders v2): Create & Capture ---

function getPayPalApiBase(env: Env): string {
  return String(env.PAYPAL_ENV).toLowerCase() === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com';
}

async function getPayPalAccessToken(env: Env): Promise<string> {
  const clientId = env.PAYPAL_CLIENT_ID?.trim();
  const clientSecret = env.PAYPAL_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    throw new HttpError(
      500,
      'PAYPAL_NOT_CONFIGURED',
      'PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET secrets are required.',
    );
  }

  const basic = btoa(`${clientId}:${clientSecret}`);
  const res = await fetch(`${getPayPalApiBase(env)}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error(JSON.stringify({ message: 'paypal oauth failed', status: res.status, body: errText.slice(0, 500) }));
    throw new HttpError(502, 'PAYPAL_AUTH_FAILED', 'Failed to authenticate with PayPal API.');
  }

  const tokenData = (await res.json()) as { access_token?: string };
  if (!tokenData.access_token) {
    throw new HttpError(502, 'PAYPAL_AUTH_FAILED', 'PayPal OAuth response missing access_token.');
  }
  return tokenData.access_token;
}

interface CreatePayPalRequest {
  packId?: string;
  returnUrl?: string;
  cancelUrl?: string;
}

async function handlePayPalCreate(
  request: Request,
  env: Env,
  corsHeaders: Record<string, string>,
): Promise<Response> {
  const session = await requireAuth(request, env);
  const { data } = await readJsonBody<CreatePayPalRequest>(request, MAX_JSON_BYTES);

  const packId = typeof data.packId === 'string' ? data.packId.trim() : '';
  const pack = resolveBellPack(packId);
  if (!pack) {
    throw new HttpError(400, 'INVALID_PACK', 'Unknown Bell pack ID.', {
      availablePacks: Object.keys(BELL_PACKS),
    });
  }

  const accessToken = await getPayPalAccessToken(env);
  const internalOrderId = crypto.randomUUID();
  const amountUsd = (pack.priceUsdCents / 100).toFixed(2);

  const ppRes = await fetch(`${getPayPalApiBase(env)}/v2/checkout/orders`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'PayPal-Request-Id': internalOrderId,
    },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [
        {
          reference_id: pack.id,
          custom_id: internalOrderId,
          description: pack.nameEn,
          amount: {
            currency_code: 'USD',
            value: amountUsd,
          },
        },
      ],
      application_context: {
        brand_name: 'Bep Meo Diu Dang',
        user_action: 'PAY_NOW',
        return_url: data.returnUrl ?? 'https://bep-meo.pages.dev/?payment=paypal_success',
        cancel_url: data.cancelUrl ?? 'https://bep-meo.pages.dev/?payment=paypal_cancel',
      },
    }),
  });

  const ppOrder = (await ppRes.json()) as {
    id?: string;
    status?: string;
    links?: Array<{ rel?: string; href?: string }>;
    message?: string;
  };

  if (!ppRes.ok || !ppOrder.id) {
    console.error(JSON.stringify({ message: 'paypal create order failed', status: ppRes.status, ppOrder }));
    throw new HttpError(502, 'PAYPAL_CREATE_FAILED', ppOrder.message ?? 'Failed to create PayPal order.');
  }

  const nowIso = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO payments (id, order_code, user_id, provider, pack_id, bells_amount, currency, amount_minor, status, created_at, updated_at)
     VALUES (?, ?, ?, 'paypal', ?, ?, 'USD', ?, 'pending', ?, ?)`,
  )
    .bind(internalOrderId, ppOrder.id, session.sub, pack.id, pack.bells, pack.priceUsdCents, nowIso, nowIso)
    .run();

  const approveUrl = ppOrder.links?.find((l) => l.rel === 'approve' || l.rel === 'payer-action')?.href ?? null;

  return jsonResponse(
    {
      ok: true,
      orderId: internalOrderId,
      paypalOrderId: ppOrder.id,
      approveUrl,
      checkoutUrl: approveUrl,
      pack,
      amountUsd,
      status: 'pending',
    },
    201,
    corsHeaders,
  );
}

interface CapturePayPalRequest {
  paypalOrderId?: string;
}

async function handlePayPalCapture(
  request: Request,
  env: Env,
  corsHeaders: Record<string, string>,
): Promise<Response> {
  const session = await requireAuth(request, env);
  const { data } = await readJsonBody<CapturePayPalRequest>(request, MAX_JSON_BYTES);

  const paypalOrderId = typeof data.paypalOrderId === 'string' ? data.paypalOrderId.trim() : '';
  if (!paypalOrderId || !/^[A-Z0-9-]{8,64}$/i.test(paypalOrderId)) {
    throw new HttpError(400, 'INVALID_ORDER_ID', 'Valid paypalOrderId is required.');
  }

  const payment = await env.DB.prepare(
    "SELECT * FROM payments WHERE order_code = ? AND provider = 'paypal' AND user_id = ? LIMIT 1",
  )
    .bind(paypalOrderId, session.sub)
    .first<PaymentRow>();

  if (!payment) {
    throw new HttpError(404, 'ORDER_NOT_FOUND', 'PayPal order not found for this user.');
  }

  // Fast-path idempotent response if already captured & credited
  if (payment.status === 'paid' && payment.credited_at) {
    const userRow = await env.DB.prepare('SELECT bell_balance FROM users WHERE id = ? LIMIT 1')
      .bind(session.sub)
      .first<{ bell_balance: number }>();

    return jsonResponse(
      {
        ok: true,
        idempotent: true,
        orderId: payment.id,
        paypalOrderId,
        captureId: payment.provider_tx_id,
        bellsCredited: 0,
        bellBalance: userRow?.bell_balance ?? 0,
      },
      200,
      corsHeaders,
    );
  }

  const accessToken = await getPayPalAccessToken(env);
  const capRes = await fetch(`${getPayPalApiBase(env)}/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}/capture`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'PayPal-Request-Id': `cap_${payment.id}`,
    },
  });

  const rawCaptureText = await capRes.text();
  let capJson: {
    status?: string;
    message?: string;
    purchase_units?: Array<{
      payments?: {
        captures?: Array<{
          id?: string;
          status?: string;
          amount?: { currency_code?: string; value?: string };
        }>;
      };
    }>;
  };
  try {
    capJson = JSON.parse(rawCaptureText) as typeof capJson;
  } catch {
    throw new HttpError(502, 'PAYPAL_INVALID_RESPONSE', 'PayPal returned non-JSON capture response.');
  }

  if (!capRes.ok || capJson.status !== 'COMPLETED') {
    console.error(JSON.stringify({ message: 'paypal capture not completed', status: capRes.status, paypalOrderId, capJson }));
    throw new HttpError(402, 'PAYPAL_CAPTURE_FAILED', capJson.message ?? 'PayPal payment was not completed.');
  }

  const capture = capJson.purchase_units?.[0]?.payments?.captures?.[0];
  const capturedCents = Math.round(Number(capture?.amount?.value ?? '0') * 100);
  if (
    !capture ||
    capture.status !== 'COMPLETED' ||
    capture.amount?.currency_code !== 'USD' ||
    !Number.isFinite(capturedCents) ||
    capturedCents < payment.amount_minor
  ) {
    throw new HttpError(400, 'PAYPAL_AMOUNT_MISMATCH', 'Captured PayPal amount or currency did not match order.');
  }

  const captureId = capture.id ?? `pp_${paypalOrderId}`;
  const result = await creditPaymentIdempotently(env, payment, captureId, rawCaptureText);

  return jsonResponse(
    {
      ok: true,
      orderId: payment.id,
      paypalOrderId,
      captureId,
      credited: result.credited,
      idempotent: result.alreadyPaid,
      bellsCredited: result.credited ? payment.bells_amount : 0,
      bellBalance: result.bellBalance,
    },
    200,
    corsHeaders,
  );
}

// --- Analytics Funnel: POST /api/analytics/event ---

interface AnalyticsEventInput {
  event?: string;
  props?: Record<string, unknown>;
  payload?: Record<string, unknown>;
  sessionId?: string;
  appVersion?: string;
  platform?: string;
  lang?: string;
  clientTs?: string;
  at?: number;
}

interface AnalyticsRequestBody extends AnalyticsEventInput {
  events?: AnalyticsEventInput[];
}

async function handleAnalyticsEvent(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  corsHeaders: Record<string, string>,
): Promise<Response> {
  const { data } = await readJsonBody<AnalyticsRequestBody>(request, MAX_JSON_BYTES);
  const session = await optionalAuth(request, env);

  const list: AnalyticsEventInput[] = Array.isArray(data.events) ? data.events : [data];
  if (list.length === 0 || list.length > 25) {
    throw new HttpError(400, 'INVALID_EVENT_BATCH', 'Provide between 1 and 25 analytics events.');
  }

  const nowIso = new Date().toISOString();
  const statements: D1PreparedStatement[] = [];

  for (const item of list) {
    const eventName = typeof item.event === 'string' ? item.event.trim().toLowerCase() : '';
    if (!eventName || !/^[a-z0-9_.:-]{1,64}$/.test(eventName)) {
      throw new HttpError(400, 'INVALID_EVENT_NAME', `Invalid analytics event name: '${eventName}'.`);
    }

    const rawProps = isPlainObject(item.props) ? item.props : isPlainObject(item.payload) ? item.payload : null;
    const propsJson = rawProps ? JSON.stringify(rawProps).slice(0, 2048) : '{}';
    const sessionId = typeof item.sessionId === 'string' ? item.sessionId.slice(0, 64) : null;
    const appVersion = typeof item.appVersion === 'string' ? item.appVersion.slice(0, 32) : null;
    const platform = typeof item.platform === 'string' ? item.platform.slice(0, 32) : null;
    const lang = typeof item.lang === 'string' ? item.lang.slice(0, 12) : null;
    const clientTs =
      typeof item.clientTs === 'string'
        ? item.clientTs.slice(0, 40)
        : typeof item.at === 'number' && Number.isFinite(item.at)
          ? new Date(item.at).toISOString()
          : null;

    statements.push(
      env.DB.prepare(
        `INSERT INTO analytics_events (id, user_id, session_id, event_name, event_props, app_version, platform, lang, client_ts, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).bind(
        crypto.randomUUID(),
        session?.sub ?? null,
        sessionId,
        eventName,
        propsJson,
        appVersion,
        platform,
        lang,
        clientTs,
        nowIso,
      ),
    );
  }

  // Non-blocking background persistence via ctx.waitUntil (keeps client responses ultra-fast)
  ctx.waitUntil(
    env.DB.batch(statements).catch((err) => {
      console.error(
        JSON.stringify({
          message: 'analytics batch insert failed',
          count: statements.length,
          error: err instanceof Error ? err.message : String(err),
        }),
      );
    }),
  );

  return jsonResponse({ ok: true, accepted: statements.length }, 202, corsHeaders);
}

// =============================================================================
// Worker Fetch Entrypoint
// =============================================================================

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const corsHeaders = buildCorsHeaders(request, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const method = request.method.toUpperCase();

    try {
      if (method === 'GET' && path === '/api/health') {
        return await handleHealth(env, corsHeaders);
      }
      if (method === 'POST' && path === '/api/auth/guest') {
        return await handleAuthGuest(request, env, corsHeaders);
      }
      if (method === 'POST' && path === '/api/auth/login') {
        return await handleAuthLogin(request, env, corsHeaders);
      }
      if (method === 'GET' && path === '/api/save') {
        return await handleGetSave(request, env, corsHeaders);
      }
      if (method === 'PUT' && path === '/api/save') {
        return await handlePutSave(request, env, corsHeaders);
      }
      if (method === 'POST' && path === '/api/vouchers/claim') {
        return await handleClaimVoucher(request, env, corsHeaders);
      }
      if (path.startsWith('/api/payments/') && String(env.PAYMENTS_ENABLED).toLowerCase() !== 'true') {
        return errorResponse(
          'PAYMENTS_FROZEN',
          'Payment endpoints are temporarily frozen while verifying game flows.',
          503,
          corsHeaders,
        );
      }
      if (method === 'POST' && path === '/api/payments/vietqr/create') {
        return await handleVietQrCreate(request, env, corsHeaders);
      }
      if (method === 'POST' && path === '/api/payments/vietqr/webhook') {
        return await handleVietQrWebhook(request, env, corsHeaders);
      }
      if (method === 'POST' && path === '/api/payments/paypal/create') {
        return await handlePayPalCreate(request, env, corsHeaders);
      }
      if (method === 'POST' && path === '/api/payments/paypal/capture') {
        return await handlePayPalCapture(request, env, corsHeaders);
      }
      if (method === 'POST' && path === '/api/analytics/event') {
        return await handleAnalyticsEvent(request, env, ctx, corsHeaders);
      }

      return errorResponse('NOT_FOUND', `Route ${method} ${path} not found.`, 404, corsHeaders);
    } catch (err) {
      if (err instanceof HttpError) {
        return errorResponse(err.code, err.message, err.status, corsHeaders, err.details);
      }

      console.error(
        JSON.stringify({
          message: 'unhandled worker error',
          method,
          path,
          error: err instanceof Error ? err.message : String(err),
        }),
      );
      return errorResponse('INTERNAL_ERROR', 'An unexpected server error occurred.', 500, corsHeaders);
    }
  },
} satisfies ExportedHandler<Env>;
