import fs from 'fs';
import path from 'path';
import type { Express } from 'express';

const DATA = path.resolve(process.cwd(), '.data');
const FILE = path.join(DATA, 'stats.json');
type Day = { requests: number; commands: number; listens: number; peak: number };
let days: Record<string, Day> = {};
try { days = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { /* ilk çalıştırma */ }
let open = 0;
let dirty = false;

const dayKey = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });
const today = () => { dirty = true; return (days[dayKey()] ||= { requests: 0, commands: 0, listens: 0, peak: 0 }); };

function save() {
  if (!dirty) return;
  dirty = false;
  days = Object.fromEntries(Object.entries(days).sort().slice(-90));
  fs.mkdirSync(DATA, { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(days));
}

/** .data içindeki dosyaların günlük kopyası; son 7 gün saklanır. */
function backup() {
  try {
    save();
    const root = path.join(DATA, 'backups');
    const target = path.join(root, dayKey());
    fs.mkdirSync(target, { recursive: true, mode: 0o700 });
    for (const f of fs.readdirSync(DATA, { withFileTypes: true })) {
      if (f.isFile()) fs.copyFileSync(path.join(DATA, f.name), path.join(target, f.name));
    }
    for (const old of fs.readdirSync(root).sort().slice(0, -7)) fs.rmSync(path.join(root, old), { recursive: true, force: true });
  } catch (error) {
    console.error('Yedekleme başarısız:', error);
  }
}

export function registerInsights(app: Express, isFull: () => boolean) {
  setInterval(save, 30_000).unref();
  setInterval(backup, 6 * 60 * 60 * 1000).unref();
  backup();
  setTimeout(backup, 60_000).unref();

  app.use('/api', (req, res, next) => {
    const p = req.path.toLowerCase().replace(/\/$/, '');
    if (req.method === 'GET' && (p === '/public/stream' || p === '/broadcast/listen')) {
      const d = today();
      d.listens++;
      d.peak = Math.max(d.peak, ++open);
      res.on('close', () => { open--; });
    } else if (req.method === 'POST' && (p === '/public/request' || p === '/lobby/command')) {
      res.on('finish', () => {
        if (res.statusCode < 400) today()[p === '/public/request' ? 'requests' : 'commands']++;
      });
    }
    next();
  });

  app.get('/api/stats', (_req, res) => {
    if (!isFull()) { res.status(403).json({ error: 'İstatistik paneli tam pakete özeldir.' }); return; }
    res.json({ active: open, days: Object.entries(days).sort().slice(-14).map(([date, d]) => ({ date, ...d })) });
  });
}
