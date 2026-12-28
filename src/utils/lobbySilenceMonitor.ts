import { LobbyChatEntry, LobbyEventKind } from '../types/radio';

export const DEFAULT_SILENCE_THRESHOLD_MS = 3 * 60 * 1000; // > 3 minutes

export interface LobbySilenceAnalysis {
  isSilent: boolean;
  silentDurationMs: number;
  silentDurationLabel: string;
  thresholdMs: number;
  lastInteractionAtMs: number | null;
  scannedMessageCount: number;
  lastActiveUsers: string[];
  detectedThemes: string[];
  topicPromptHint: string;
  suggestedEvent: LobbyEventKind;
}

const IGNORED_SYSTEM_USERS = new Set([
  'lobi',
  'misafir',
  'otomatik dj',
  'sistem',
  'radyo',
  'imaj fm bot',
]);

const STOP_WORDS = new Set([
  'selam',
  'slm',
  'merhaba',
  'mrb',
  'naber',
  'nasıl',
  'nasılsın',
  'iyiyim',
  'iyi',
  'güzel',
  'harika',
  'süper',
  'evet',
  'hayır',
  'tamam',
  'olur',
  'hadi',
  'şimdi',
  'bugün',
  'akşam',
  'gece',
  'sabah',
  'burada',
  'bende',
  'sizin',
  'bizim',
  'bunu',
  'şunu',
  'gibi',
  'kadar',
  'daha',
  'bile',
  'ama',
  'fakat',
  'lakin',
  'çünkü',
  'veya',
  'yada',
  'için',
  'olan',
  'oldu',
  'var',
  'yok',
]);

const THEME_CATEGORY_HINTS: Array<{ keywords: string[]; category: string }> = [
  {
    keywords: ['okey', 'taş', 'çift', 'sahte', 'ıstaka', 'masa', 'gösterge', 'el'],
    category: 'Okey Kültürü, Masa Oyunları ve Türkçe Müzik',
  },
  {
    keywords: ['damar', 'arabesk', 'müslüm', 'ferdi', 'orhan', 'efkar', 'hasret'],
    category: 'Türkçe Arabesk ve Damar Şarkılar',
  },
  {
    keywords: ['türkü', 'bağlama', 'saz', 'ozan', 'neset', 'neşet', 'veysel', 'halk'],
    category: 'Anadolu Türküleri ve Halk Müziği',
  },
  {
    keywords: ['pop', 'tarkan', 'sezen', '90lar', 'nostalji', 'dans', 'hit'],
    category: '90lar Türkçe Pop ve Nostalji Müzik',
  },
  {
    keywords: ['çay', 'kahve', 'muhabbet', 'sohbet', 'gece', 'keyif'],
    category: 'Yeşilçam, Genel Kültür ve Türkçe Müzik',
  },
  {
    keywords: ['maç', 'futbol', 'derbi', 'gol', 'takım', 'şampiyon'],
    category: 'Türk Spor Tarihi, Futbol ve Genel Kültür',
  },
];

export function parseLobbyTimestampMs(
  entry: LobbyChatEntry,
  referenceNowMs = Date.now()
): number | null {
  if (typeof entry.createdAtMs === 'number' && Number.isFinite(entry.createdAtMs) && entry.createdAtMs > 0) {
    return entry.createdAtMs;
  }

  const raw = (entry.timestamp || '').trim();
  const m = raw.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (!m) return null;

  const hours = Number(m[1]);
  const minutes = Number(m[2]);
  const seconds = Number(m[3] || 0);
  if (hours > 23 || minutes > 59 || seconds > 59) return null;

  const d = new Date(referenceNowMs);
  d.setHours(hours, minutes, seconds, 0);
  let candidateMs = d.getTime();
  // Handle midnight rollover if timestamp looks slightly in the future
  if (candidateMs - referenceNowMs > 60_000) {
    candidateMs -= 24 * 60 * 60 * 1000;
  }
  return candidateMs;
}

export function formatSilenceDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins <= 0) return `${secs} sn`;
  return `${mins} dk ${secs} sn`;
}

export function pickTriviaCategoryFromThemes(themes: string[]): string {
  const joined = themes.join(' ').toLocaleLowerCase('tr-TR');
  for (const hint of THEME_CATEGORY_HINTS) {
    if (hint.keywords.some((kw) => joined.includes(kw))) {
      return hint.category;
    }
  }
  return 'Türkçe Müzik, Yeşilçam ve Genel Kültür';
}

export function scanLobbySilence(
  lobbyChatFeed: LobbyChatEntry[],
  options?: {
    nowMs?: number;
    thresholdMs?: number;
    fallbackLastActivityMs?: number;
    hasActiveQuiz?: boolean;
    lastEventKind?: LobbyEventKind | null;
    stationName?: string;
    currentTrackTitle?: string;
  }
): LobbySilenceAnalysis {
  const nowMs = options?.nowMs ?? Date.now();
  const thresholdMs = options?.thresholdMs ?? DEFAULT_SILENCE_THRESHOLD_MS;
  const station = options?.stationName?.trim() || 'İmaj FM';
  const track = options?.currentTrackTitle?.trim() || 'Canlı Yayın';

  const recentSlice = lobbyChatFeed.slice(0, 20);
  let latestFeedMs: number | null = null;
  const activeUsers: string[] = [];
  const seenUsers = new Set<string>();
  const themeCounts = new Map<string, number>();

  for (const entry of recentSlice) {
    const cleanUser = (entry.user || '').trim();
    const userLower = cleanUser.toLocaleLowerCase('tr-TR');
    if (cleanUser && !IGNORED_SYSTEM_USERS.has(userLower) && !seenUsers.has(userLower)) {
      seenUsers.add(userLower);
      if (activeUsers.length < 4) {
        activeUsers.push(cleanUser);
      }
    }

    const tsMs = parseLobbyTimestampMs(entry, nowMs);
    if (tsMs !== null && (latestFeedMs === null || tsMs > latestFeedMs)) {
      latestFeedMs = tsMs;
    }

    const words = (entry.text || '')
      .toLocaleLowerCase('tr-TR')
      .replace(/\u0307/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/@\S+/g, '')
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));

    for (const w of words) {
      themeCounts.set(w, (themeCounts.get(w) || 0) + 1);
    }
  }

  const fallbackMs =
    typeof options?.fallbackLastActivityMs === 'number' && options.fallbackLastActivityMs > 0
      ? options.fallbackLastActivityMs
      : null;

  let lastInteractionAtMs = latestFeedMs;
  if (fallbackMs !== null && (lastInteractionAtMs === null || fallbackMs > lastInteractionAtMs)) {
    lastInteractionAtMs = fallbackMs;
  }

  const silentDurationMs =
    lastInteractionAtMs !== null ? Math.max(0, nowMs - lastInteractionAtMs) : 0;
  const isSilent = lastInteractionAtMs !== null && silentDurationMs > thresholdMs;

  const detectedThemes = Array.from(themeCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word]) => word);

  const rotationPool: LobbyEventKind[] = options?.hasActiveQuiz
    ? ['word_chain', 'would_you_rather', 'truth_or_dare']
    : ['surprise_trivia', 'word_chain', 'would_you_rather', 'truth_or_dare'];

  let suggestedEvent: LobbyEventKind = options?.hasActiveQuiz ? 'word_chain' : 'surprise_trivia';
  if (options?.lastEventKind && options.lastEventKind === suggestedEvent) {
    const alternate = rotationPool.find((kind) => kind !== options.lastEventKind);
    if (alternate) {
      suggestedEvent = alternate;
    }
  }

  const usersText =
    activeUsers.length > 0 ? activeUsers.map((u) => `@${u}`).join(', ') : 'lobideki dostlar';
  const themesText =
    detectedThemes.length > 0 ? detectedThemes.join(', ') : 'güncel muhabbet, müzik ve hayat';

  const topicPromptHint = [
    `Lobide son mesajın üzerinden ${formatSilenceDuration(silentDurationMs)} geçti.`,
    `Son aktif kişiler: ${usersText}.`,
    `Son konuşulanlar: ${themesText}.`,
    `Bu bilgilerden ilham alarak lobideki sessizliği doğal, esprili ve samimi bir insan gibi kıracak 1-2 cümlelik taze bir sohbet sorusu veya yorumu yaz. KESİNLİKLE otomatik oyun başlatma, yarışma duyurusu veya "masada heyecan" kalıpları yazma!`,
  ].join(' ');

  return {
    isSilent,
    silentDurationMs,
    silentDurationLabel: formatSilenceDuration(silentDurationMs),
    thresholdMs,
    lastInteractionAtMs,
    scannedMessageCount: recentSlice.length,
    lastActiveUsers: activeUsers,
    detectedThemes,
    topicPromptHint,
    suggestedEvent,
  };
}
