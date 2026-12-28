import { VoiceClipItem } from '../types/radio';

const DB_NAME = 'okeysin_dj_voice_clips_v1';
const STORE_NAME = 'clips';

interface StoredVoiceClipRecord {
  meta: VoiceClipItem;
  blob: Blob;
}

const memoryFallback = new Map<string, StoredVoiceClipRecord>();

function openClipsDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'meta.id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveVoiceClipToDb(meta: VoiceClipItem, blob: Blob): Promise<void> {
  memoryFallback.set(meta.id, { meta, blob });
  const db = await openClipsDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put({ meta, blob } as StoredVoiceClipRecord);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function listVoiceClipsFromDb(): Promise<VoiceClipItem[]> {
  const db = await openClipsDb();
  if (!db) {
    return Array.from(memoryFallback.values())
      .map((r) => r.meta)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }

  return new Promise<VoiceClipItem[]>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = Array.isArray(req.result) ? (req.result as StoredVoiceClipRecord[]) : [];
        for (const r of rows) {
          if (r?.meta?.id && r.blob) {
            memoryFallback.set(r.meta.id, r);
          }
        }
        db.close();
        resolve(
          rows
            .map((r) => r.meta)
            .filter(Boolean)
            .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
        );
      };
      req.onerror = () => {
        db.close();
        resolve(Array.from(memoryFallback.values()).map((r) => r.meta));
      };
    } catch {
      db.close();
      resolve(Array.from(memoryFallback.values()).map((r) => r.meta));
    }
  });
}

export async function getVoiceClipBlob(id: string): Promise<Blob | null> {
  const mem = memoryFallback.get(id);
  if (mem?.blob) return mem.blob;

  const db = await openClipsDb();
  if (!db) return null;

  return new Promise<Blob | null>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(id);
      req.onsuccess = () => {
        const row = req.result as StoredVoiceClipRecord | undefined;
        if (row?.blob) {
          memoryFallback.set(id, row);
        }
        db.close();
        resolve(row?.blob || null);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function deleteVoiceClipFromDb(id: string): Promise<void> {
  memoryFallback.delete(id);
  const db = await openClipsDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function probeAudioBlobDuration(blob: Blob): Promise<{
  durationSec: number;
  durationLabel: string;
}> {
  if (typeof window === 'undefined') {
    return { durationSec: 0, durationLabel: '00:00' };
  }
  const url = URL.createObjectURL(blob);
  try {
    const sec = await new Promise<number>((resolve) => {
      const audio = new Audio();
      const timer = window.setTimeout(() => resolve(0), 2500);
      audio.preload = 'metadata';
      audio.onloadedmetadata = () => {
        window.clearTimeout(timer);
        const d = Number.isFinite(audio.duration) ? Math.max(0, Math.round(audio.duration)) : 0;
        resolve(d);
      };
      audio.onerror = () => {
        window.clearTimeout(timer);
        resolve(0);
      };
      audio.src = url;
    });
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return {
      durationSec: sec,
      durationLabel: `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}
