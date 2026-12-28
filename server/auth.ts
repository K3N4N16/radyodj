import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { checkUserPassword, isUserSessionValid } from './modules';
import type { NextFunction, Request, Response } from 'express';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const AUTH_FILE = path.join(DATA_DIR, 'studio-auth.json');
const SECRET_FILE = path.join(DATA_DIR, 'studio-secret.key');
const SESSION_COOKIE_NAME = 'okeysin_studio_session';

interface StoredAuthRecord {
  username: string;
  salt: string;
  hash: string;
  createdAt: string;
  updatedAt: string;
}

interface SessionPayload {
  sub: string;
  iat: number;
  exp: number;
  jti: string;
  epoch: number;
}

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const SSE_TICKET_TTL_MS = 60 * 1000;

let cachedSigningSecret: string | null = null;
let tokenEpoch = 1;
const revokedTokenIds = new Set<string>();
const loginRateLimit = new Map<string, { count: number; resetAt: number }>();

function getSessionSecret(): string {
  const envSecret = process.env.STUDIO_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) return envSecret;

  if (cachedSigningSecret) return cachedSigningSecret;
  try {
    if (fs.existsSync(SECRET_FILE)) {
      const existing = fs.readFileSync(SECRET_FILE, 'utf8').trim();
      if (existing.length >= 32) {
        cachedSigningSecret = existing;
        return existing;
      }
    }
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const generated = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(SECRET_FILE, generated, { encoding: 'utf8', mode: 0o600 });
    cachedSigningSecret = generated;
    return generated;
  } catch {
    cachedSigningSecret = crypto.randomBytes(32).toString('hex');
    return cachedSigningSecret;
  }
}

function getEnvCredentials(): { username: string; password: string } | null {
  const password = process.env.STUDIO_ADMIN_PASSWORD?.trim();
  if (!password) return null;
  const username = process.env.STUDIO_ADMIN_USERNAME?.trim() || 'admin';
  return { username, password };
}

function readStoredAuth(): StoredAuthRecord | null {
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const raw = fs.readFileSync(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAuthRecord>;
    if (
      typeof parsed.username === 'string' &&
      parsed.username.trim() &&
      typeof parsed.salt === 'string' &&
      typeof parsed.hash === 'string' &&
      parsed.salt.length >= 16 &&
      parsed.hash.length >= 64
    ) {
      return {
        username: parsed.username.trim(),
        salt: parsed.salt,
        hash: parsed.hash,
        createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : new Date().toISOString(),
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredAuth(record: StoredAuthRecord): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), { encoding: 'utf8', mode: 0o600 });
}

function hashPasswordScrypt(password: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function safeEqualText(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function verifyPasswordScrypt(password: string, salt: string, expectedHex: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function signTokenPayload(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifySignedToken(token: string, expectedMaxTtlMs?: number): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(body)
    .digest('base64url');

  const bufSig = Buffer.from(sig, 'utf8');
  const bufExpected = Buffer.from(expectedSig, 'utf8');
  if (bufSig.length !== bufExpected.length || !crypto.timingSafeEqual(bufSig, bufExpected)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed || typeof parsed.sub !== 'string' || typeof parsed.exp !== 'number') {
      return null;
    }
    if (parsed.epoch !== tokenEpoch) return null;
    if (revokedTokenIds.has(parsed.jti)) return null;
    const now = Date.now();
    if (now > parsed.exp) return null;
    if (expectedMaxTtlMs && parsed.exp - parsed.iat > expectedMaxTtlMs + 5000) return null;
    const admin = getAuthStatusSnapshot().configuredUsernameHint || '';
    if (parsed.sub.toLowerCase() !== admin.toLowerCase() && !isUserSessionValid(parsed.sub, parsed.iat)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function isHttpsRequest(req: Request): boolean {
  return Boolean(req.secure || req.get('x-forwarded-proto') === 'https');
}

function setSessionCookie(req: Request, res: Response, token: string): void {
  const secure = isHttpsRequest(req);
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    path: '/',
    maxAge: SESSION_TTL_MS,
    secure,
    sameSite: secure ? 'none' : 'lax',
  });
}

function clearSessionCookie(req: Request, res: Response): void {
  const secure = isHttpsRequest(req);
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    path: '/',
    secure,
    sameSite: secure ? 'none' : 'lax',
  });
}

function parseCookieValue(req: Request, cookieName: string): string {
  const raw = typeof req.headers.cookie === 'string' ? req.headers.cookie : '';
  if (!raw) return '';
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    if (key === cookieName) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return '';
}

export function issueAdminSession(username: string): {
  token: string;
  username: string;
  expiresAt: string;
} {
  const now = Date.now();
  const payload: SessionPayload = {
    sub: username,
    iat: now,
    exp: now + SESSION_TTL_MS,
    jti: crypto.randomBytes(12).toString('hex'),
    epoch: tokenEpoch,
  };
  return {
    token: signTokenPayload(payload),
    username,
    expiresAt: new Date(payload.exp).toISOString(),
  };
}

export function issueShortSseTicket(username: string): string {
  const now = Date.now();
  const payload: SessionPayload = {
    sub: username,
    iat: now,
    exp: now + SSE_TICKET_TTL_MS,
    jti: `sse-${crypto.randomBytes(10).toString('hex')}`,
    epoch: tokenEpoch,
  };
  return signTokenPayload(payload);
}

export function verifyShortSseTicket(ticket: string): SessionPayload | null {
  return verifySignedToken(ticket, SSE_TICKET_TTL_MS);
}

export function getAuthStatusSnapshot(): {
  authMode: 'env' | 'local_setup';
  setupRequired: boolean;
  configuredUsernameHint?: string;
} {
  const envCreds = getEnvCredentials();
  if (envCreds) {
    return {
      authMode: 'env',
      setupRequired: false,
      configuredUsernameHint: envCreds.username,
    };
  }
  const stored = readStoredAuth();
  return {
    authMode: 'local_setup',
    setupRequired: !stored,
    configuredUsernameHint: stored?.username,
  };
}

function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const key = ip || 'unknown';
  const now = Date.now();
  const entry = loginRateLimit.get(key);
  if (!entry || now > entry.resetAt) {
    loginRateLimit.set(key, { count: 1, resetAt: now + 5 * 60 * 1000 });
    if (loginRateLimit.size > 1000) loginRateLimit.clear();
    return { allowed: true };
  }
  entry.count += 1;
  if (entry.count > 20) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { allowed: true };
}

export function extractAuthTokenFromRequest(req: Request): string {
  const authHeader = typeof req.headers.authorization === 'string' ? req.headers.authorization : '';
  if (authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  return parseCookieValue(req, SESSION_COOKIE_NAME);
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractAuthTokenFromRequest(req);
  const payload = verifySignedToken(token);
  if (!payload) {
    res.setHeader('X-Studio-Auth-Error', '1');
    res.status(401).json({ error: 'Yönetici oturumu gerekli veya süresi doldu. Lütfen giriş yapın.' });
    return;
  }
  (req as Request & { studioAdmin?: string }).studioAdmin = payload.sub;
  next();
}

export function registerAuthRoutes(app: import('express').Express): void {
  app.get('/api/auth/status', (req, res) => {
    const status = getAuthStatusSnapshot();
    const token = extractAuthTokenFromRequest(req);
    const session = token ? verifySignedToken(token) : null;
    res.json({
      ...status,
      authenticated: Boolean(session),
      username: session?.sub || null,
    });
  });

  app.post('/api/auth/setup', (req, res) => {
    const envCreds = getEnvCredentials();
    if (envCreds) {
      res.status(409).json({
        error: 'Yönetici kimlik bilgileri sunucu ortam değişkenleri ile tanımlı. Giriş ekranını kullanın.',
      });
      return;
    }

    const existing = readStoredAuth();
    if (existing) {
      res.status(409).json({
        error: 'Yönetici hesabı zaten oluşturulmuş. Lütfen kullanıcı adı ve parolanızla giriş yapın.',
      });
      return;
    }

    const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (username.length < 2 || username.length > 32) {
      res.status(400).json({ error: 'Kullanıcı adı 2 ile 32 karakter arasında olmalıdır.' });
      return;
    }
    if (password.length < 4 || password.length > 128) {
      res.status(400).json({ error: 'Parola en az 4 karakter olmalıdır.' });
      return;
    }

    const { salt, hash } = hashPasswordScrypt(password);
    const nowIso = new Date().toISOString();
    writeStoredAuth({
      username,
      salt,
      hash,
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    const session = issueAdminSession(username);
    setSessionCookie(req, res, session.token);
    res.json({
      ok: true,
      authMode: 'local_setup',
      ...session,
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const rate = checkLoginRateLimit(req.ip || '');
    if (!rate.allowed) {
      res.status(429).json({
        error: `Çok fazla başarısız deneme. Lütfen ${rate.retryAfterSec} saniye bekleyin.`,
      });
      return;
    }

    const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!username || !password) {
      res.status(400).json({ error: 'Kullanıcı adı ve parola gereklidir.' });
      return;
    }

    const envCreds = getEnvCredentials();
    // Yönetici adı kullanıcı listesinden asla doğrulanmaz.
    const adminName = getAuthStatusSnapshot().configuredUsernameHint || '';
    if (username.toLowerCase() !== adminName.toLowerCase()) {
      const member = checkUserPassword(username, password);
      if (member) {
        const session = issueAdminSession(member);
        setSessionCookie(req, res, session.token);
        res.json({ ok: true, authMode: envCreds ? 'env' : 'local_setup', ...session });
        return;
      }
    }
    if (envCreds) {
      const userOk = safeEqualText(username.toLowerCase(), envCreds.username.toLowerCase());
      const passOk = safeEqualText(password, envCreds.password);
      if (!userOk || !passOk) {
        res.status(401).json({ error: 'Kullanıcı adı veya parola hatalı.' });
        return;
      }
      const session = issueAdminSession(envCreds.username);
      setSessionCookie(req, res, session.token);
      res.json({ ok: true, authMode: 'env', ...session });
      return;
    }

    const stored = readStoredAuth();
    if (!stored) {
      res.status(428).json({
        error: 'Henüz yönetici hesabı kurulmamış. Lütfen ilk kurulum ekranından hesap oluşturun.',
        setupRequired: true,
      });
      return;
    }

    const userOk = safeEqualText(username.toLowerCase(), stored.username.toLowerCase());
    const passOk = verifyPasswordScrypt(password, stored.salt, stored.hash);
    if (!userOk || !passOk) {
      res.status(401).json({ error: 'Kullanıcı adı veya parola hatalı.' });
      return;
    }

    const session = issueAdminSession(stored.username);
    setSessionCookie(req, res, session.token);
    res.json({ ok: true, authMode: 'local_setup', ...session });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = extractAuthTokenFromRequest(req);
    const payload = token ? verifySignedToken(token) : null;
    if (payload?.jti) {
      revokedTokenIds.add(payload.jti);
      if (revokedTokenIds.size > 2000) revokedTokenIds.clear();
    }
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  app.post('/api/auth/stream-ticket', requireAdminAuth, (req, res) => {
    const admin = (req as Request & { studioAdmin?: string }).studioAdmin || 'admin';
    res.json({ ticket: issueShortSseTicket(admin) });
  });

  app.post('/api/auth/change-password', requireAdminAuth, (req, res) => {
    const envCreds = getEnvCredentials();
    if (envCreds) {
      res.status(400).json({
        error:
          'Kimlik bilgileri ortam değişkenlerinden (STUDIO_ADMIN_PASSWORD) yönetiliyor; değiştirmek için sunucu ayarlarını güncelleyin.',
      });
      return;
    }

    const stored = readStoredAuth();
    if (!stored) {
      res.status(400).json({ error: 'Kayıtlı yönetici hesabı bulunamadı.' });
      return;
    }

    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newUsername =
      typeof req.body?.newUsername === 'string' && req.body.newUsername.trim()
        ? req.body.newUsername.trim()
        : stored.username;
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!verifyPasswordScrypt(currentPassword, stored.salt, stored.hash)) {
      res.status(401).json({ error: 'Mevcut parolanız hatalı.' });
      return;
    }
    if (newUsername.length < 2 || newUsername.length > 32) {
      res.status(400).json({ error: 'Yeni kullanıcı adı 2 ile 32 karakter arasında olmalıdır.' });
      return;
    }
    if (newPassword.length < 4 || newPassword.length > 128) {
      res.status(400).json({ error: 'Yeni parola en az 4 karakter olmalıdır.' });
      return;
    }

    const { salt, hash } = hashPasswordScrypt(newPassword);
    writeStoredAuth({
      username: newUsername,
      salt,
      hash,
      createdAt: stored.createdAt,
      updatedAt: new Date().toISOString(),
    });

    tokenEpoch += 1;
    revokedTokenIds.clear();
    const session = issueAdminSession(newUsername);
    setSessionCookie(req, res, session.token);
    res.json({
      ok: true,
      ...session,
    });
  });
}
