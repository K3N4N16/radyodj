import {
  PlaylistEntry,
  SpotifyPlayerConfig,
  TimedBroadcastConfig,
} from '../types/radio';

export const DEFAULT_SPOTIFY_CONFIG: SpotifyPlayerConfig = {
  playMode: 'sequential',
  repeatMode: 'list',
  smartArtistSpread: true,
  audioOnlyLock: true,
  announceEveryNSongs: 1,
  skipFirstAnnouncement: true,
  announceInLobby: true,
  removePlayedTracks: false,
  crossfadeEnabled: true,
  autoContinueNextPlaylist: true,
};

export const DEFAULT_TIMED_BROADCAST_CONFIG: TimedBroadcastConfig = {
  enabled: false,
  durationMinutes: 60,
  songLimit: 0,
  endsAtMs: null,
  songsRemaining: null,
  fadeOutBeforeStop: true,
  speakClosingAnnouncement: true,
  closingText:
    'Süreli yayın programımızın sonuna geldik. {radyo} ile bizimle olduğunuz için teşekkür ederiz; bir sonraki yayında tekrar görüşmek üzere hoşça kalın!',
  afterFinishAction: 'stop',
};

export function isSpotifyUrl(raw: string): boolean {
  const s = (raw || '').trim();
  return (
    /^spotify:(track|album|playlist):[a-zA-Z0-9]{10,40}$/i.test(s) ||
    /open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist)\/[a-zA-Z0-9]{10,40}/i.test(s)
  );
}

function normalizeArtistKey(raw: string): string {
  return (raw || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/&|,|feat\.?|ft\.?/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .slice(0, 2)
    .join(' ');
}

/**
 * Fisher-Yates shuffle that optionally spreads tracks by the same artist
 * so consecutive songs don't repeat the same performer.
 */
export function smartShuffleTracks<T extends { sanatci?: string; uid?: string }>(
  tracks: T[],
  avoidConsecutiveArtist = true
): T[] {
  const pool = [...tracks];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  if (!avoidConsecutiveArtist || pool.length <= 2) {
    return pool;
  }

  const out: T[] = [];
  const remaining = [...pool];
  while (remaining.length > 0) {
    const prevArtist = out.length > 0 ? normalizeArtistKey(out[out.length - 1].sanatci || '') : '';
    const counts = new Map<string, number>();
    for (const item of remaining) {
      const k = normalizeArtistKey(item.sanatci || '');
      counts.set(k, (counts.get(k) || 0) + 1);
    }
    let pickIdx = -1;
    let bestCount = -1;
    for (let i = 0; i < remaining.length; i += 1) {
      const k = normalizeArtistKey(remaining[i].sanatci || '');
      if (prevArtist && k === prevArtist) continue;
      const c = counts.get(k) || 0;
      if (c > bestCount) {
        bestCount = c;
        pickIdx = i;
      }
    }
    if (pickIdx < 0) pickIdx = 0;
    const [picked] = remaining.splice(pickIdx, 1);
    out.push(picked);
  }
  return out;
}

export function computeTotalDurationSec(tracks: PlaylistEntry[]): number {
  return tracks.reduce((sum, t) => sum + (Number(t.saniye) > 0 ? Number(t.saniye) : 0), 0);
}

export function formatTotalDurationLabel(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  if (safe === 0) return '—';
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  if (h > 0) return `${h} sa ${m} dk`;
  return `${m} dk`;
}

export function formatCountdownSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
