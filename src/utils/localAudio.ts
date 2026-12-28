import { PlaylistEntry, PlaylistGenre } from '../types/radio';
import { saveLocalTrackBlob } from './localAudioDb';

const AUDIO_EXT_REGEX = /\.(mp3|wav|ogg|m4a|flac|aac|opus|webm)$/i;

export function formatSecondsClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function parseLocalFileName(fileName: string): {
  baslik: string;
  sanatci: string;
  sarkiAdi: string;
} {
  const withoutExt = fileName.replace(AUDIO_EXT_REGEX, '').trim();
  // Remove leading track numbering like "01. ", "02 - ", "12_"
  const cleaned = withoutExt
    .replace(/^\d{1,3}\s*[._-]\s*/, '')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.includes(' - ')) {
    const [artistRaw, ...songParts] = cleaned.split(' - ');
    const artist = artistRaw.trim();
    const song = songParts.join(' - ').trim();
    if (artist && song) {
      return {
        baslik: `${artist} - ${song}`,
        sanatci: artist,
        sarkiAdi: song,
      };
    }
  }

  return {
    baslik: cleaned || withoutExt || 'Yerel Parça',
    sanatci: 'Yerel Arşiv',
    sarkiAdi: cleaned || withoutExt || 'Yerel Parça',
  };
}

function readAudioDuration(objectUrl: string): Promise<number> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve(0);
      return;
    }
    const audio = new Audio();
    let settled = false;
    const finish = (secs: number) => {
      if (settled) return;
      settled = true;
      audio.src = '';
      resolve(Number.isFinite(secs) && secs > 0 ? Math.round(secs) : 0);
    };

    const timer = window.setTimeout(() => finish(0), 2500);
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => {
      window.clearTimeout(timer);
      finish(audio.duration);
    };
    audio.onerror = () => {
      window.clearTimeout(timer);
      finish(0);
    };
    audio.src = objectUrl;
  });
}

export async function buildEntriesFromLocalFiles(
  fileList: FileList | File[],
  genre: PlaylistGenre = 'local'
): Promise<PlaylistEntry[]> {
  const files = Array.from(fileList).filter(
    (f) => f.type.startsWith('audio/') || AUDIO_EXT_REGEX.test(f.name)
  );

  const entries: PlaylistEntry[] = [];
  for (const file of files) {
    const uid = `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const localUrl = URL.createObjectURL(file);
    const seconds = await readAudioDuration(localUrl);
    const { baslik, sanatci, sarkiAdi } = parseLocalFileName(file.name);
    await saveLocalTrackBlob(uid, file.name, file);
    entries.push({
      uid,
      sourceType: 'local',
      videoId: '',
      sorgu: baslik,
      baslik,
      sanatci,
      sarkiAdi,
      url: localUrl,
      localUrl,
      fileName: file.name,
      thumbnail: '',
      sure: seconds > 0 ? formatSecondsClock(seconds) : '00:00',
      saniye: seconds,
      genre,
    });
  }

  return entries;
}
