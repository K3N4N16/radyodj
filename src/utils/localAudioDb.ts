const DB_NAME = 'okeysin_local_audio_db';
const DB_VERSION = 1;
const STORE_NAME = 'local_tracks';

interface StoredLocalAudioRecord {
  uid: string;
  fileName: string;
  mimeType: string;
  blob: Blob;
  savedAt: number;
}

function openLocalAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB desteklenmiyor.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'uid' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Yerel ses veritabanı açılamadı.'));
  });
}

export async function saveLocalTrackBlob(
  uid: string,
  fileName: string,
  blob: Blob
): Promise<void> {
  try {
    // Skip files over 40 MB to avoid browser IndexedDB quota exhaustion
    if (!blob || blob.size === 0 || blob.size > 40 * 1024 * 1024) return;
    const db = await openLocalAudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const rec: StoredLocalAudioRecord = {
        uid,
        fileName,
        mimeType: blob.type || 'audio/mpeg',
        blob,
        savedAt: Date.now(),
      };
      store.put(rec);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // ignore storage quota limits gracefully
  }
}

export async function loadAllLocalTrackObjectUrls(): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  try {
    const db = await openLocalAudioDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = (req.result || []) as StoredLocalAudioRecord[];
        for (const row of rows) {
          if (row?.uid && row?.blob) {
            try {
              result.set(row.uid, URL.createObjectURL(row.blob));
            } catch {
              // ignore individual blob errors
            }
          }
        }
        db.close();
        resolve();
      };
      req.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // ignore IndexedDB errors
  }
  return result;
}

export async function deleteLocalTrackBlob(uid: string): Promise<void> {
  try {
    const db = await openLocalAudioDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(uid);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // ignore
  }
}
