/**
 * Valhalla Auth API — High-Security User Authentication Worker
 * Uses Cloudflare KV for storage, Web Crypto for password hashing & JWT signing
 */

const AUTH_JWT_SECRET = "AUTH_JWT_SECRET"; // Set via wrangler secret
const VALHALLA_USERS_KV = "VALHALLA_USERS_KV"; // KV binding
const RESEND_API_KEY = "RESEND_API_KEY"; // Optional, for email OTP

const ALLOWED_ORIGINS = [
  "https://valhallahq.ir",
  "https://www.valhallahq.ir",
];

const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const SESSION_TTL_DAYS = 30;
const SESSION_TTL_SECONDS = SESSION_TTL_DAYS * 86400;
const OTP_TTL_SECONDS = 10 * 60; // 10 minutes
const PBKDF2_ITERATIONS = 100_000;
const SALT_LENGTH = 16;
const HASH_ALGORITHM = "PBKDF2";
const HASH_LENGTH = 32;
const RECOVERY_CODE_BYTES = 8; // 16 hex chars = 8 bytes

function corsHeaders(origin) {
  const allowOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Max-Age": "86400",
    "Content-Type": "application/json; charset=utf-8",
  };
}

function jsonResponse(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders(headers.origin || ""), ...headers },
  });
}

async function getKV(env) {
  return env.VALHALLA_USERS_KV;
}

async function getSecret(env, name) {
  return env[name];
}

/* ---------- Crypto Utilities ---------- */
async function deriveKey(password, salt, iterations = PBKDF2_ITERATIONS) {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );
  return crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    keyMaterial,
    HASH_LENGTH * 8
  );
}

async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
  const hash = await deriveKey(password, salt);
  return { salt: Array.from(salt), hash: Array.from(new Uint8Array(hash)) };
}

async function verifyPassword(password, storedSalt, storedHash) {
  const hash = await deriveKey(password, new Uint8Array(storedSalt));
  const inputHash = new Uint8Array(hash);
  const stored = new Uint8Array(storedHash);
  if (inputHash.length !== stored.length) return false;
  let diff = 0;
  for (let i = 0; i < inputHash.length; i++) diff |= inputHash[i] ^ stored[i];
  return diff === 0;
}

async function hashRecoveryCode(code) {
  return hashPassword(code);
}

async function verifyRecoveryCode(code, storedSalt, storedHash) {
  return verifyPassword(code, storedSalt, storedHash);
}

function generateRecoveryCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(RECOVERY_CODE_BYTES));
  return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("").toUpperCase().match(/.{1,4}/g).join("-");
}

function generateOTP() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function signJWT(payload, secret) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
  const header = { alg: "HS256", typ: "JWT" };
  const encodedHeader = btoa(JSON.stringify(header)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  const encodedPayload = btoa(JSON.stringify(payload)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(`${encodedHeader}.${encodedPayload}`));
  const encodedSig = btoa(String.fromCharCode(...new Uint8Array(signature))).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  return `${encodedHeader}.${encodedPayload}.${encodedSig}`;
}

async function verifyJWT(token, secret) {
  try {
    const [headerB64, payloadB64, sigB64] = token.split(".");
    if (!headerB64 || !payloadB64 || !sigB64) return null;
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const sig = new Uint8Array(atob(sigB64.replace(/-/g, "+").replace(/_/g, "/")).split("").map(c => c.charCodeAt(0)));
    const valid = await crypto.subtle.verify("HMAC", key, sig, encoder.encode(`${headerB64}.${payloadB64}`));
    if (!valid) return null;
    const payload = JSON.parse(atob(payloadB64.replace(/-/g, "+").replace(/_/g, "/")));
    if (payload.exp && payload.exp < Date.now() / 1000) return null;
    return payload;
  } catch {
    return null;
  }
}

function setSessionCookie(headers, token, maxAge = SESSION_TTL_SECONDS) {
  const cookie = `valhalla_session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
  headers.append("Set-Cookie", cookie);
}

function clearSessionCookie(headers) {
  const cookie = "valhalla_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0";
  headers.append("Set-Cookie", cookie);
}

function getSessionToken(request) {
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(/valhalla_session=([^;]+)/);
  return match ? match[1] : null;
}

/* ---------- Rate Limiting ---------- */
async function checkRateLimit(kv, key) {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const data = await kv.get(key, { type: "json" }) || { attempts: [], blockedUntil: 0 };
  data.attempts = data.attempts.filter(t => t > windowStart);
  if (data.blockedUntil > now) return { allowed: false, remaining: 0, resetAt: data.blockedUntil };
  if (data.attempts.length >= RATE_LIMIT_MAX) {
    data.blockedUntil = now + RATE_LIMIT_WINDOW_MS;
    await kv.put(key, JSON.stringify(data));
    return { allowed: false, remaining: 0, resetAt: data.blockedUntil };
  }
  data.attempts.push(now);
  await kv.put(key, JSON.stringify(data), { expirationTtl: Math.ceil(RATE_LIMIT_WINDOW_MS / 1000) + 60 });
  return { allowed: true, remaining: RATE_LIMIT_MAX - data.attempts.length };
}

async function clearRateLimit(kv, key) {
  await kv.delete(key);
}

/* ---------- Email (Resend) ---------- */
async function sendEmail(env, to, subject, html) {
  const apiKey = await getSecret(env, "RESEND_API_KEY");
  if (!apiKey) {
    console.warn("RESEND_API_KEY not configured, skipping email");
    return { success: false, reason: "email_not_configured" };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Valhalla <noreply@valhallahq.ir>",
        to: [to],
        subject,
        html,
      }),
    });
    return { success: res.ok, data: await res.json() };
  } catch (e) {
    console.error("Email send failed:", e);
    return { success: false, reason: e.message };
  }
}

function otpEmailTemplate(otp) {
  return `
<!DOCTYPE html><html dir="rtl" lang="fa"><head><meta charset="utf-8"></head>
<body style="font-family:Vazirmatn,sans-serif;background:#0a0c10;color:#fdfefe;padding:20px;">
<div style="max-width:480px;margin:0 auto;background:#10161b;border:1px solid rgba(22,208,186,.2);border-radius:16px;overflow:hidden;">
<div style="background:linear-gradient(135deg,#16D0BA,#0d8a7d);padding:24px;text-align:center;">
<h1 style="margin:0;color:#111314;font-size:1.5rem;">Valhalla</h1>
</div>
<div style="padding:32px;">
<h2 style="margin:0 0 16px;font-size:1.2rem;">کد تأیید ورود</h2>
<p style="margin:0 0 24px;color:rgba(253,254,254,.7);">برای بازیابی رمز عبور، کد ۶ رقمی زیر را وارد کنید:</p>
<div style="background:#050910;border:1px solid rgba(22,208,186,.3);border-radius:12px;padding:20px;text-align:center;font-size:2rem;font-weight:700;letter-spacing:.3em;color:#16D0BA;font-family:monospace;">${otp}</div>
<p style="margin:24px 0 0;font-size:.8rem;color:rgba(253,254,254,.5);">این کد تا ۱۰ دقیقه معتبر است. اگر درخواست نکرده‌ید، این ایمیل را نادیده بگیرید.</p>
</div>
<div style="background:#080c11;padding:16px;text-align:center;font-size:.7rem;color:rgba(253,254,254,.4);">Valhalla Tech World · https://valhallahq.ir</div>
</div></body></html>`;
}

/* ---------- Main Handler ---------- */
export default {
  async fetch(request, env, ctx) {
    try {
      const origin = request.headers.get("Origin") || "";
      const cors = corsHeaders(origin);

      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: cors });
      }

      const url = new URL(request.url);
      const kv = await getKV(env);
      if (!kv) return jsonResponse({ error: "Service unavailable: KV binding missing" }, 503, { origin });
      const jwtSecret = await getSecret(env, "AUTH_JWT_SECRET");
      if (!jwtSecret) return jsonResponse({ error: "Service unavailable: JWT secret not configured" }, 503, { origin });
      const clientIP = request.headers.get("CF-Connecting-IP") || "unknown";

      // Health check
      if (url.pathname === "/health") {
        return jsonResponse({ ok: true, service: "valhalla-auth-api", time: new Date().toISOString() }, 200, { origin });
      }

      /* ---------- Session Check ---------- */
      if (url.pathname === "/session") {
        const token = getSessionToken(request);
        if (!token) return jsonResponse({ authenticated: false }, 200, { origin });
        const payload = await verifyJWT(token, jwtSecret);
        if (!payload) return jsonResponse({ authenticated: false }, 200, { origin });
        const user = await kv.get(`user:${payload.sub}`, { type: "json" });
        if (!user) return jsonResponse({ authenticated: false }, 200, { origin });
        const { passwordHash, passwordSalt, recoveryHash, recoverySalt, ...safeUser } = user;
        return jsonResponse({ authenticated: true, user: safeUser }, 200, { origin });
      }

      /* ---------- Register ---------- */
      if (url.pathname === "/register" && request.method === "POST") {
        const rateKey = `ratelimit:register:${clientIP}`;
        const rate = await checkRateLimit(kv, rateKey);
        if (!rate.allowed) return jsonResponse({ error: "ت دفعات تلاش بیش از حد. بعداً تلاش کنید." }, 429, { origin });

        const body = await request.json().catch(() => ({}));
        const { displayName, email, telegramId, password } = body;

        if (!displayName || displayName.length < 2 || displayName.length > 40) {
          return jsonResponse({ error: "نام نمایشی باید ۲ تا ۴۰ کاراکتر باشد" }, 400, { origin });
        }
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return jsonResponse({ error: "فرمت ایمیل نامعتبر است" }, 400, { origin });
        }
        if (!password || password.length < 10) {
          return jsonResponse({ error: "رمز عبور باید حداقل ۱۰ کاراکتر باشد" }, 400, { origin });
        }
        if (telegramId && (telegramId.length > 32 || !/^[A-Za-z0-9_]+$/.test(telegramId))) {
          return jsonResponse({ error: "شناسه تلگرام نامعتبر است" }, 400, { origin });
        }

        const existing = await kv.get(`user:email:${email.toLowerCase()}`, { type: "json" });
        if (existing) return jsonResponse({ error: "این ایمیل قبلاً ثبت شده است" }, 409, { origin });

        try {
          const userId = crypto.randomUUID();
          const { salt, hash } = await hashPassword(password);
          const recoveryCode = generateRecoveryCode();
          const { salt: recSalt, hash: recHash } = await hashRecoveryCode(recoveryCode);

          const now = new Date().toISOString();
          const user = {
            id: userId,
            displayName: displayName.trim(),
            email: email.toLowerCase(),
            telegramId: telegramId?.trim() || null,
            passwordSalt: salt,
            passwordHash: hash,
            recoverySalt: recSalt,
            recoveryHash: recHash,
            createdAt: now,
            lastLogin: now,
            emailVerified: false,
          };

          await Promise.all([
            kv.put(`user:${userId}`, JSON.stringify(user)),
            kv.put(`user:email:${email.toLowerCase()}`, JSON.stringify({ id: userId })),
          ]);

          const token = await signJWT({ sub: userId, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS }, jwtSecret);
          const headers = { origin };
          setSessionCookie(headers, token);

          await clearRateLimit(kv, rateKey);

          return jsonResponse({
            user: { id: userId, displayName: user.displayName, email: user.email, telegramId: user.telegramId, createdAt: user.createdAt, lastLogin: user.lastLogin },
            recoveryCode,
          }, 200, headers);
        } catch (e) {
          console.error("Register error:", e);
          return jsonResponse({ error: "خطای سرور در ایجاد حساب. لطفاً بعداً تلاش کنید." }, 500, { origin });
        }
    }

    /* ---------- Login ---------- */
    if (url.pathname === "/login" && request.method === "POST") {
      const rateKey = `ratelimit:login:${clientIP}`;
      const rate = await checkRateLimit(kv, rateKey);
      if (!rate.allowed) return jsonResponse({ error: "ت دفعات تلاش بیش از حد. بعداً تلاش کنید." }, 429, { origin });

      const body = await request.json().catch(() => ({}));
      const { email, password, remember } = body;

      if (!email || !password) return jsonResponse({ error: "ایمیل و رمز عبور الزامی است" }, 400, { origin });

      const emailIndex = await kv.get(`user:email:${email.toLowerCase()}`, { type: "json" });
      if (!emailIndex) return jsonResponse({ error: "ایمیل یا رمز عبور نادرست است" }, 401, { origin });

      const user = await kv.get(`user:${emailIndex.id}`, { type: "json" });
      if (!user) return jsonResponse({ error: "ایمیل یا رمز عبور نادرست است" }, 401, { origin });

      const valid = await verifyPassword(password, user.passwordSalt, user.passwordHash);
      if (!valid) return jsonResponse({ error: "ایمیل یا رمز عبور نادرست است" }, 401, { origin });

      const now = new Date().toISOString();
      user.lastLogin = now;
      await kv.put(`user:${user.id}`, JSON.stringify(user));

      const maxAge = remember ? SESSION_TTL_SECONDS * 12 : SESSION_TTL_SECONDS; // 360 days if remember
      const token = await signJWT({ sub: user.id, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + maxAge }, jwtSecret);
      const headers = { origin };
      setSessionCookie(headers, token, maxAge);

      await clearRateLimit(kv, rateKey);

      return jsonResponse({
        user: { id: user.id, displayName: user.displayName, email: user.email, telegramId: user.telegramId, createdAt: user.createdAt, lastLogin: user.lastLogin },
      }, 200, headers);
    }

    /* ---------- Logout ---------- */
    if (url.pathname === "/logout" && request.method === "POST") {
      const token = getSessionToken(request);
      if (token) {
        const payload = await verifyJWT(token, jwtSecret);
        if (payload?.sub) {
          await kv.delete(`session:${payload.sub}`);
        }
      }
      const headers = { origin };
      clearSessionCookie(headers);
      return jsonResponse({ success: true }, 200, headers);
    }

    /* ---------- Forgot Password (Request OTP or Recovery) ---------- */
    if (url.pathname === "/forgot-password" && request.method === "POST") {
      const rateKey = `ratelimit:forgot:${clientIP}`;
      const rate = await checkRateLimit(kv, rateKey);
      if (!rate.allowed) return jsonResponse({ error: "ت دفعات تلاش بیش از حد. بعداً تلاش کنید." }, 429, { origin });

      const body = await request.json().catch(() => ({}));
      const { email, method = "email" } = body;

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return jsonResponse({ error: "فرمت ایمیل نامعتبر است" }, 400, { origin });
      }

      const emailIndex = await kv.get(`user:email:${email.toLowerCase()}`, { type: "json" });
      if (!emailIndex) return jsonResponse({ error: "حسابی با این ایمیل یافت نشد" }, 404, { origin });

      const user = await kv.get(`user:${emailIndex.id}`, { type: "json" });
      if (!user) return jsonResponse({ error: "حسابی با این ایمیل یافت نشد" }, 404, { origin });

      if (method === "email") {
        const otp = generateOTP();
        const otpHash = await hashPassword(otp);
        await kv.put(`otp:${user.id}`, JSON.stringify({ hash: otpHash.hash, salt: otpHash.salt, createdAt: Date.now() }), { expirationTtl: OTP_TTL_SECONDS + 60 });

        const emailResult = await sendEmail(env, user.email, "کد تأیید بازیابی رمز عبور - Valhalla", otpEmailTemplate(otp));
        if (!emailResult.success) {
          console.error("Failed to send OTP email:", emailResult.reason || emailResult.data);
          return jsonResponse({ error: "ارسال ایمیل ناموفق بود. لطفاً بعداً تلاش کنید یا از روش کد بازیابی استفاده کنید.", details: emailResult.reason }, 500, { origin });
        }

        return jsonResponse({ success: true, message: "کد تأیید به ایمیل ارسال شد" }, 200, { origin });
      } else if (method === "recovery") {
        // Recovery code method handled in /reset-password
        return jsonResponse({ success: true, message: "کد بازیابی را در فرم ورود کد بازیابی وارد کنید" }, 200, { origin });
      }

      return jsonResponse({ error: "روش نامعتبر" }, 400, { origin });
    }

    /* ---------- Reset Password (OTP or Recovery Code) ---------- */
    if (url.pathname === "/reset-password" && request.method === "POST") {
      const rateKey = `ratelimit:reset:${clientIP}`;
      const rate = await checkRateLimit(kv, rateKey);
      if (!rate.allowed) return jsonResponse({ error: "ت دفعات تلاش بیش از حد. بعداً تلاش کنید." }, 429, { origin });

      const body = await request.json().catch(() => ({}));
      const { email, otp, recoveryCode, newPassword } = body;

      if (!newPassword || newPassword.length < 10) {
        return jsonResponse({ error: "رمز عبور جدید باید حداقل ۱۰ کاراکتر باشد" }, 400, { origin });
      }

      const emailIndex = await kv.get(`user:email:${email.toLowerCase()}`, { type: "json" });
      if (!emailIndex) return jsonResponse({ error: "حسابی با این ایمیل یافت نشد" }, 404, { origin });

      const user = await kv.get(`user:${emailIndex.id}`, { type: "json" });
      if (!user) return jsonResponse({ error: "حسابی با این ایمیل یافت نشد" }, 404, { origin });

      if (otp) {
        const otpData = await kv.get(`otp:${user.id}`, { type: "json" });
        if (!otpData) return jsonResponse({ error: "کد تأیید نامعتبر یا منقضی شده" }, 400, { origin });
        const valid = await verifyPassword(otp, otpData.salt, otpData.hash);
        if (!valid) return jsonResponse({ error: "کد تأیید نامعتبر یا منقضی شده" }, 400, { origin });
        await kv.delete(`otp:${user.id}`);
      } else if (recoveryCode) {
        const cleanCode = recoveryCode.replace(/-/g, "").toUpperCase();
        const valid = await verifyRecoveryCode(cleanCode, user.recoverySalt, user.recoveryHash);
        if (!valid) return jsonResponse({ error: "کد بازیابی نامعتبر است" }, 400, { origin });
        // Generate new recovery code after use
        const newRecoveryCode = generateRecoveryCode();
        const { salt: recSalt, hash: recHash } = await hashRecoveryCode(newRecoveryCode);
        user.recoverySalt = recSalt;
        user.recoveryHash = recHash;
        // We'll return new recovery code in response
      } else {
        return jsonResponse({ error: "کد تأیید یا کد بازیابی الزامی است" }, 400, { origin });
      }

      const { salt, hash } = await hashPassword(newPassword);
      user.passwordSalt = salt;
      user.passwordHash = hash;
      user.lastLogin = new Date().toISOString();

      // Revoke all existing sessions for this user
      await kv.delete(`session:${user.id}`);

      await kv.put(`user:${user.id}`, JSON.stringify(user));

      const token = await signJWT({ sub: user.id, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS }, jwtSecret);
      const headers = { origin };
      setSessionCookie(headers, token);

      await clearRateLimit(kv, rateKey);

      return jsonResponse({
        user: { id: user.id, displayName: user.displayName, email: user.email, telegramId: user.telegramId, createdAt: user.createdAt, lastLogin: user.lastLogin },
        recoveryCode: recoveryCode ? generateRecoveryCode() : undefined, // new code if recovery used
      }, 200, headers);
    }

    /* ---------- Change Password (Authenticated) ---------- */
    if (url.pathname === "/change-password" && request.method === "POST") {
      const token = getSessionToken(request);
      const payload = token ? await verifyJWT(token, jwtSecret) : null;
      if (!payload) return jsonResponse({ error: "غيرمجاز" }, 401, { origin });

      const body = await request.json().catch(() => ({}));
      const { currentPassword, newPassword } = body;

      if (!currentPassword || !newPassword || newPassword.length < 10) {
        return jsonResponse({ error: "اطلاعات ناقص است" }, 400, { origin });
      }

      const user = await kv.get(`user:${payload.sub}`, { type: "json" });
      if (!user) return jsonResponse({ error: "کاربر یافت نشد" }, 404, { origin });

      const valid = await verifyPassword(currentPassword, user.passwordSalt, user.passwordHash);
      if (!valid) return jsonResponse({ error: "رمز عبور فعلی نادرست است" }, 401, { origin });

      const { salt, hash } = await hashPassword(newPassword);
      user.passwordSalt = salt;
      user.passwordHash = hash;
      user.lastLogin = new Date().toISOString();

      // Revoke all other sessions
      await kv.delete(`session:${user.id}`);

      await kv.put(`user:${user.id}`, JSON.stringify(user));

      const newToken = await signJWT({ sub: user.id, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS }, jwtSecret);
      const headers = { origin };
      setSessionCookie(headers, newToken);

      return jsonResponse({ success: true }, 200, headers);
    }

    /* ---------- Profile Update ---------- */
    if (url.pathname === "/profile" && request.method === "PATCH") {
      const token = getSessionToken(request);
      const payload = token ? await verifyJWT(token, jwtSecret) : null;
      if (!payload) return jsonResponse({ error: "غيرمجاز" }, 401, { origin });

      const body = await request.json().catch(() => ({}));
      const { displayName, telegramId } = body;

      if (!displayName || displayName.length < 2 || displayName.length > 40) {
        return jsonResponse({ error: "نام نمایشی باید ۲ تا ۴۰ کاراکتر باشد" }, 400, { origin });
      }
      if (telegramId && (telegramId.length > 32 || !/^[A-Za-z0-9_]+$/.test(telegramId))) {
        return jsonResponse({ error: "شناسه تلگرام نامعتبر است" }, 400, { origin });
      }

      const user = await kv.get(`user:${payload.sub}`, { type: "json" });
      if (!user) return jsonResponse({ error: "کاربر یافت نشد" }, 404, { origin });

      user.displayName = displayName.trim();
      user.telegramId = telegramId?.trim() || null;

      await kv.put(`user:${user.id}`, JSON.stringify(user));

      return jsonResponse({ user: { displayName: user.displayName, telegramId: user.telegramId } }, 200, { origin });
    }

    /* ---------- Orders ---------- */
    if (url.pathname === "/orders" && request.method === "GET") {
      const token = getSessionToken(request);
      const payload = token ? await verifyJWT(token, jwtSecret) : null;
      if (!payload) return jsonResponse({ error: "غيرمجاز" }, 401, { origin });

      const user = await kv.get(`user:${payload.sub}`, { type: "json" });
      if (!user) return jsonResponse({ error: "کاربر یافت نشد" }, 404, { origin });

      const orders = await kv.get(`orders:${payload.sub}`, { type: "json" }) || [];
      return jsonResponse(orders, 200, { origin });
    }

    /* ---------- Bookmarks ---------- */
    if (url.pathname === "/bookmarks" && request.method === "GET") {
      const token = getSessionToken(request);
      const payload = token ? await verifyJWT(token, jwtSecret) : null;
      if (!payload) return jsonResponse({ error: "غيرمجاز" }, 401, { origin });

      const bookmarks = await kv.get(`bookmarks:${payload.sub}`, { type: "json" }) || [];
      return jsonResponse(bookmarks, 200, { origin });
    }

    if (url.pathname.startsWith("/bookmarks/") && request.method === "DELETE") {
      const token = getSessionToken(request);
      const payload = token ? await verifyJWT(token, jwtSecret) : null;
      if (!payload) return jsonResponse({ error: "غيرمجاز" }, 401, { origin });

      const bookmarkId = url.pathname.split("/").pop();
      let bookmarks = await kv.get(`bookmarks:${payload.sub}`, { type: "json" }) || [];
      bookmarks = bookmarks.filter(b => b.id !== bookmarkId);
      await kv.put(`bookmarks:${payload.sub}`, JSON.stringify(bookmarks));
      return jsonResponse({ success: true }, 200, { origin });
    }

    if (url.pathname === "/bookmarks" && request.method === "POST") {
      const token = getSessionToken(request);
      const payload = token ? await verifyJWT(token, jwtSecret) : null;
      if (!payload) return jsonResponse({ error: "غيرمجاز" }, 401, { origin });

      const body = await request.json().catch(() => ({}));
      const { type, itemId, title, image, url: itemUrl } = body;

      if (!type || !["news", "wallpapers"].includes(type) || !itemId) {
        return jsonResponse({ error: "اطلاعات ناقص است" }, 400, { origin });
      }

      let bookmarks = await kv.get(`bookmarks:${payload.sub}`, { type: "json" }) || [];
      if (bookmarks.some(b => b.itemId === itemId && b.type === type)) {
        return jsonResponse({ error: "قبلاً ذخیره شده" }, 409, { origin });
      }

      const bookmark = {
        id: crypto.randomUUID(),
        type,
        itemId,
        title: title || "بدون عنوان",
        image: image || "",
        url: itemUrl || "",
        savedAt: new Date().toISOString(),
      };
      bookmarks.unshift(bookmark);
      await kv.put(`bookmarks:${payload.sub}`, JSON.stringify(bookmarks));

      return jsonResponse(bookmark, 200, { origin });
    }

    return jsonResponse({ error: "Not Found" }, 404, { origin });
    } catch (err) {
      console.error("Auth worker unhandled error:", err);
      return jsonResponse({ error: err instanceof Error ? err.message : String(err) }, 500, { origin });
    }
  },
};