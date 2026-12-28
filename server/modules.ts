import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { registerInsights } from './insights';
import type { Express, NextFunction, Request, Response } from 'express';

export type Feature = 'chat' | 'broadcast';
export const PLANS: Record<string, Feature[]> = {
  chat: ['chat'], broadcast: ['broadcast'], full: ['chat', 'broadcast'],
};
const DATA = path.resolve(process.cwd(), '.data');
const USERS = path.join(DATA, 'users.json');
const LICENSE = path.join(DATA, 'license.key');
const PUBKEY = path.resolve(process.cwd(), 'server/license-public.pem');

interface User { username: string; salt: string; hash: string; features: Feature[]; expiresAt: string; changedAt: number }

export function getLicense(key?: string): { plan: string; features: Feature[]; customer: string; expiresAt: string; error?: string } {
  const none = (error: string) => ({ plan: 'none', features: [], customer: '', expiresAt: '', error });
  // Açık anahtar dosyası yoksa geliştirici modu: APP_PLAN ile paket denenebilir.
  if (!fs.existsSync(PUBKEY)) {
    const plan = PLANS[process.env.APP_PLAN || ''] ? process.env.APP_PLAN! : 'full';
    return { plan, features: PLANS[plan], customer: 'Geliştirici', expiresAt: '' };
  }
  try {
    const raw = key ?? (process.env.LICENSE_KEY || fs.readFileSync(LICENSE, 'utf8'));
    const [body, sig] = raw.trim().split('.');
    if (!crypto.verify(null, Buffer.from(body), fs.readFileSync(PUBKEY), Buffer.from(sig, 'base64url'))) return none('Lisans imzası geçersiz');
    const l = JSON.parse(Buffer.from(body, 'base64url').toString());
    if (l.expiresAt && Date.now() > Date.parse(l.expiresAt)) return none('Lisans süresi dolmuş');
    return { plan: l.plan, features: PLANS[l.plan] || [], customer: l.customer, expiresAt: l.expiresAt };
  } catch {
    return none('Lisans anahtarı girilmemiş veya bozuk');
  }
}

function readUsers(): User[] {
  try { return JSON.parse(fs.readFileSync(USERS, 'utf8')); } catch { return []; }
}
function writeUsers(list: User[]) {
  fs.mkdirSync(DATA, { recursive: true });
  fs.writeFileSync(USERS, JSON.stringify(list, null, 2), { mode: 0o600 });
}
const expired = (u: User) => Boolean(u.expiresAt) && Date.now() > Date.parse(u.expiresAt + 'T23:59:59');
export const findUser = (name: string) => readUsers().find((u) => u.username.toLowerCase() === name.toLowerCase());
const scrypt = (p: string, salt: string) => crypto.scryptSync(p, salt, 64);

export function checkUserPassword(name: string, password: string): string | null {
  const u = findUser(name);
  if (!u || expired(u)) return null;
  return crypto.timingSafeEqual(scrypt(password, u.salt), Buffer.from(u.hash, 'hex')) ? u.username : null;
}
export function isUserSessionValid(name: string, issuedAt: number): boolean {
  const u = findUser(name);
  return Boolean(u && !expired(u) && issuedAt >= u.changedAt);
}

export function featuresFor(name: string, admin: string): Feature[] {
  const licensed = getLicense().features;
  if (name.toLowerCase() === admin.toLowerCase()) return licensed;
  const own = findUser(name)?.features || [];
  return licensed.filter((f) => own.includes(f));
}

const CHAT = /^\/(metaren|lobby|gem\/lobby-reply)(\/|$)/;
const BROADCAST = /^\/(broadcast|live|public|podcast|autodj)(\/|$)/;
const ADMIN_ONLY = /^\/(users|license|stats|pool\/reset|metaren\/(export|import|save|sites\/(add|clone|remove|update)))(\/|$)/;

export function registerModules(app: Express, adminName: () => string) {
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const p = req.path.toLowerCase();
    const user = (req as Request & { studioAdmin?: string }).studioAdmin;
    const isAdmin = !user || user.toLowerCase() === adminName().toLowerCase();
    const need: Feature | null = CHAT.test(p) ? 'chat' : BROADCAST.test(p) ? 'broadcast' : null;
    const allowed = user ? featuresFor(user, adminName()) : getLicense().features;
    const adminOnly = ADMIN_ONLY.test(p) || (p.startsWith('/broadcast/servers') && req.method !== 'GET');
    if ((need && !allowed.includes(need)) || (adminOnly && !isAdmin)) {
      res.status(403).json({ error: 'Bu özellik paketinizde veya yetkinizde yok.' });
      return;
    }
    next();
  });

  registerInsights(app, () => getLicense().plan === 'full');

  const me = (req: Request) => (req as Request & { studioAdmin?: string }).studioAdmin || '';

  app.get('/api/access/me', (req, res) => {
    const isAdmin = me(req).toLowerCase() === adminName().toLowerCase();
    const features = featuresFor(me(req), adminName());
    const tabs = new Set<string>();
    if (features.includes('broadcast')) 'desk live spotify program gem podcast broadcaster queue playlists announcements'.split(' ').forEach((t) => tabs.add(t));
    if (features.includes('chat')) ['bot', 'entertainment'].forEach((t) => tabs.add(t));
    if (isAdmin) ['settings', 'users'].forEach((t) => tabs.add(t));
    const license = getLicense();
    if (isAdmin && license.plan === 'full') tabs.add('stats');
    const daysLeft = license.expiresAt ? Math.ceil((Date.parse(license.expiresAt) - Date.now()) / 86_400_000) : null;
    res.json({ isAdmin, features, tabs: [...tabs], daysLeft, showCode: !fs.existsSync(PUBKEY) });
  });

  const list = () => ({ license: getLicense(), users: readUsers().map(({ username, features, expiresAt }) => ({ username, features, expiresAt })) });
  app.get('/api/users', (_req, res) => res.json(list()));

  app.post('/api/users', (req, res) => {
    const { username = '', password = '', features = [], expiresAt = '' } = req.body || {};
    const name = String(username).trim();
    const old = findUser(name);
    if (name.length < 2 || name.toLowerCase() === adminName().toLowerCase() || (!old && String(password).length < 8) || (password && String(password).length < 8)) {
      res.status(400).json({ error: 'Geçerli bir kullanıcı adı ve en az 8 karakterlik parola girin.' });
      return;
    }
    const salt = password ? crypto.randomBytes(16).toString('hex') : old!.salt;
    const user: User = {
      username: name, salt,
      hash: password ? scrypt(String(password), salt).toString('hex') : old!.hash,
      features: PLANS.full.filter((f) => features.includes(f)),
      expiresAt: String(expiresAt), changedAt: password ? Date.now() : old!.changedAt,
    };
    writeUsers([...readUsers().filter((u) => u.username.toLowerCase() !== name.toLowerCase()), user]);
    res.json(list());
  });

  app.delete('/api/users/:name', (req, res) => {
    writeUsers(readUsers().filter((u) => u.username !== req.params.name));
    res.json(list());
  });

  app.post('/api/license', (req, res) => {
    const key = String(req.body?.key || '');
    const result = getLicense(key);
    if (result.error) { res.status(400).json({ error: result.error }); return; }
    fs.mkdirSync(DATA, { recursive: true });
    fs.writeFileSync(LICENSE, key.trim(), { mode: 0o600 });
    res.json(list());
  });
}
