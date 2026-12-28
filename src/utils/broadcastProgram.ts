import {
  BroadcastAutoScheduleConfig,
  BroadcastHealthState,
  BroadcastScheduleSlot,
  HealthIncidentEntry,
  HealthIncidentKind,
  RequestFilterConfig,
  RequestHistoryRecord,
  ScheduledAnnouncementTemplate,
  ScheduledTemplateCategory,
  WeeklyScoreArchive,
} from '../types/radio';

export const DAY_OPTIONS: Array<{ id: number; short: string; label: string }> = [
  { id: 1, short: 'Pzt', label: 'Pazartesi' },
  { id: 2, short: 'Sal', label: 'Salı' },
  { id: 3, short: 'Çar', label: 'Çarşamba' },
  { id: 4, short: 'Per', label: 'Perşembe' },
  { id: 5, short: 'Cum', label: 'Cuma' },
  { id: 6, short: 'Cmt', label: 'Cumartesi' },
  { id: 0, short: 'Paz', label: 'Pazar' },
];

export const TEMPLATE_CATEGORY_META: Record<
  ScheduledTemplateCategory,
  { label: string; colorClass: string }
> = {
  sponsor: { label: 'Sponsor', colorClass: 'border-amber-500/40 bg-amber-500/10 text-amber-300' },
  hosgeldin: { label: 'Hoş Geldin', colorClass: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' },
  turnuva: { label: 'Turnuva', colorClass: 'border-sky-500/40 bg-sky-500/10 text-sky-300' },
  ozel_gun: { label: 'Özel Gün', colorClass: 'border-pink-500/40 bg-pink-500/10 text-pink-300' },
  kapanis: { label: 'Kapanış', colorClass: 'border-violet-500/40 bg-violet-500/10 text-violet-300' },
  genel: { label: 'Genel Spot', colorClass: 'border-slate-700 bg-slate-800/80 text-slate-300' },
};

export const DEFAULT_SCHEDULE_SLOTS: BroadcastScheduleSlot[] = [
  {
    id: 'slot-morning',
    label: 'Sabah Enerjisi',
    startTime: '08:00',
    endTime: '13:00',
    days: [0, 1, 2, 3, 4, 5, 6],
    genre: 'pop',
    playlistId: 'pl-pop',
    gemId: 'gem-sabah-kahvesi',
    voiceName: 'Kore',
    edgeVoice: 'tr-TR-EmelNeural',
    djStyle: 'Güne zinde başlayan sıcak, enerjik ve güler yüzlü sabah radyosu tonuyla oku',
    openingScript:
      'Günaydın sevgili dinleyiciler! {radyo} ile Sabah Enerjisi kuşağı başlıyor. Kahveler hazırsa en sevilen Türkçe pop parçalarla güne başlıyoruz!',
    closingScript: 'Sabah Enerjisi kuşağımızın sonuna geldik, birazdan Türkü & Muhabbet ile devam ediyoruz.',
    announceTransition: true,
    enabled: true,
  },
  {
    id: 'slot-turku',
    label: 'Türkü & Muhabbet',
    startTime: '13:00',
    endTime: '18:00',
    days: [0, 1, 2, 3, 4, 5, 6],
    genre: 'turku',
    playlistId: 'pl-turku',
    gemId: 'gem-dogu-sicakligi',
    voiceName: 'Orus',
    edgeVoice: 'tr-TR-AhmetNeural',
    djStyle: 'Anadolu türkülerine yakışan içten, sıcak ve samimi bir tonla oku',
    openingScript:
      'Merhaba dostlar! {radyo} ekranlarında Türkü ve Muhabbet kuşağı başladı. Gönlümüze dokunan türkülerle okey masalarına eşlik ediyoruz.',
    closingScript: 'Türkülerimize kısa bir ara; şimdi tempo yükseliyor!',
    announceTransition: true,
    enabled: true,
  },
  {
    id: 'slot-okey-prime',
    label: 'Okey Masası Prime',
    startTime: '18:00',
    endTime: '23:00',
    days: [0, 1, 2, 3, 4, 5, 6],
    genre: 'hareketli',
    playlistId: 'pl-hareketli',
    gemId: 'gem-okey-nesesi',
    voiceName: 'Puck',
    edgeVoice: 'tr-TR-AhmetNeural',
    djStyle: 'Çok coşkulu, esprili ve okey masalarına tempo veren canlı DJ tonuyla oku',
    openingScript:
      'İyi akşamlar! {radyo} ile Okey Masası Prime kuşağı yayında! Taşlar dizilsin, çaylar tazelensin; hareketli ritimler ve isteklerinizle buradayız!',
    closingScript: 'Harika bir akşam geçirdik; şimdi geceye yakışan slow eserlere geçiyoruz.',
    announceTransition: true,
    enabled: true,
  },
  {
    id: 'slot-night-slow',
    label: 'Gece Slow & Şiir',
    startTime: '23:00',
    endTime: '08:00',
    days: [0, 1, 2, 3, 4, 5, 6],
    genre: 'slow',
    playlistId: 'pl-slow',
    gemId: 'gem-gece-sairi',
    voiceName: 'Charon',
    edgeVoice: 'tr-TR-AhmetNeural',
    djStyle: 'Tok, derin, yumuşak ve romantik gece radyosu tonuyla oku',
    openingScript:
      'İyi geceler sevgili dinleyiciler... {radyo} stüdyolarında Gece Slow ve Şiir kuşağı başlıyor. Işıkları biraz kısalım, şarkılar konuşsun.',
    closingScript: 'Gece yayınımız sona eriyor, yeni bir günde tekrar buluşmak üzere.',
    announceTransition: true,
    enabled: true,
  },
];

export const DEFAULT_AUTO_SCHEDULE_CONFIG: BroadcastAutoScheduleConfig = {
  enabled: false,
  mode: '24_7_slots',
  startTime: '09:00',
  endTime: '00:00',
  activeDays: [0, 1, 2, 3, 4, 5, 6],
  closingWarningMinutes: 10,
  autoStartBroadcast: true,
  autoStopAtEnd: true,
  announceInLobby: true,
  openingAnnouncement:
    'Hoş geldiniz sevgili dinleyiciler! {radyo} günlük canlı yayını başladı. İstek ve armağanlarınızı sohbetten yazabilirsiniz. Keyifli dinlemeler!',
  closingWarningAnnouncement:
    'Değerli dinleyiciler, {radyo} yayınımızın kapanışına {dakika} dakika kaldı. Son istek ve armağanlarınızı sohbetten bekliyoruz!',
  closingAnnouncement:
    'Sevgili dinleyiciler, bugünkü {radyo} yayınımızın sonuna geldik. Katılımınız ve güzel sohbetleriniz için teşekkür ederiz. Yarın tekrar görüşmek üzere, iyi geceler!',
  slots: DEFAULT_SCHEDULE_SLOTS,
};

export const DEFAULT_REQUEST_FILTER_CONFIG: RequestFilterConfig = {
  blacklistTerms: [],
  songRepeatCooldownMinutes: 30,
  maxRequestsPerUserPerHour: 0,
};

export const DEFAULT_ANNOUNCEMENT_TEMPLATES: ScheduledAnnouncementTemplate[] = [
  {
    id: 'tpl-welcome',
    title: 'Stüdyo Hoş Geldin & Komutlar',
    category: 'hosgeldin',
    text: '{radyo} yayınına hoş geldiniz! Şarkı istemek için "!çal Sanatçı - Şarkı", armağan için "armağan Kişi | Şarkı | Mesaj", burç ve kahve falı için "!burç" veya "!fal" yazabilirsiniz.',
    enabled: true,
    repeatEveryMinutes: 0,
    everyNSongs: 0,
    playJingle: true,
    sendToLobby: true,
    playCount: 0,
  },
  {
    id: 'tpl-tournament',
    title: 'Okey Turnuva Çağrısı',
    category: 'turnuva',
    text: 'Sevgili oyuncular, masalarda heyecan dorukta! Turnuva eşleşmeleri ve canlı skor takibi için lobide kalın; kazananlar haftalık şampiyonlar panosuna yazılıyor!',
    enabled: true,
    repeatEveryMinutes: 0,
    everyNSongs: 0,
    playJingle: true,
    sendToLobby: true,
    playCount: 0,
  },
  {
    id: 'tpl-sponsor',
    title: 'Sponsor & Tanıtım Spotu',
    category: 'sponsor',
    text: 'Bu keyifli yayın akışı {radyo} dinleyicileri için kesintisiz müzik ve sıcak sohbet eşliğinde sunulmaktadır. Bizimle kaldığınız için teşekkür ederiz!',
    enabled: false,
    repeatEveryMinutes: 45,
    everyNSongs: 0,
    playJingle: true,
    sendToLobby: false,
    playCount: 0,
  },
  {
    id: 'tpl-special-day',
    title: 'Özel Gün & Kutlama Anonsu',
    category: 'ozel_gun',
    text: 'Bugün doğum günü, yıldönümü veya özel bir sevinci olan tüm dinleyicilerimizin günü kutlu olsun! Şarkı armağanıyla sevdiklerinize sürpriz yapabilirsiniz.',
    enabled: true,
    repeatEveryMinutes: 0,
    everyNSongs: 0,
    playJingle: true,
    sendToLobby: true,
    playCount: 0,
  },
  {
    id: 'tpl-closing',
    title: 'Yayın Kapanış & Veda',
    category: 'kapanis',
    text: 'Bir {radyo} yayınının daha sonuna geldik. Masalarda keyifli oyunlar, gecenize huzur dileriz. Bir sonraki yayında tekrar görüşmek üzere hoşça kalın!',
    enabled: true,
    repeatEveryMinutes: 0,
    everyNSongs: 0,
    playJingle: true,
    sendToLobby: true,
    playCount: 0,
  },
];

export const DEFAULT_HEALTH_STATE: BroadcastHealthState = {
  silenceEvents: 0,
  anonsDelayEvents: 0,
  dropEvents: 0,
  recoveryCount: 0,
  lastIncidentAt: null,
  lastAnonsLatencyMs: 0,
  avgAnonsLatencyMs: 0,
  anonsCount: 0,
  autoRecoveryEnabled: true,
  silenceThresholdSec: 25,
  incidents: [],
};

export function parseHHMMToMinutes(timeStr: string): number {
  const match = (timeStr || '').trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return 0;
  const h = Math.min(23, Math.max(0, Number(match[1])));
  const m = Math.min(59, Math.max(0, Number(match[2])));
  return h * 60 + m;
}

export function getNowMinutes(now: Date = new Date()): number {
  return now.getHours() * 60 + now.getMinutes();
}

export function isTimeInRange(nowMin: number, startMin: number, endMin: number): boolean {
  if (startMin === endMin) return true; // 24h
  if (startMin < endMin) {
    return nowMin >= startMin && nowMin < endMin;
  }
  // Overnight wrap (e.g. 23:00 -> 08:00 or 09:00 -> 00:00)
  return nowMin >= startMin || nowMin < endMin;
}

export function isWithinDailyBroadcastWindow(
  config: BroadcastAutoScheduleConfig,
  now: Date = new Date()
): boolean {
  if (config.mode === '24_7_slots') return true;
  const day = now.getDay();
  const startMin = parseHHMMToMinutes(config.startTime);
  const endMin = parseHHMMToMinutes(config.endTime);
  const nowMin = getNowMinutes(now);

  if (config.activeDays.includes(day)) {
    return isTimeInRange(nowMin, startMin, endMin);
  }
  // Handle overnight spill from previous active day
  if (startMin > endMin && nowMin < endMin) {
    const prevDay = (day + 6) % 7;
    return config.activeDays.includes(prevDay);
  }
  return false;
}

export function minutesUntilTime(targetHHMM: string, now: Date = new Date()): number {
  const targetMin = parseHHMMToMinutes(targetHHMM);
  const nowMin = getNowMinutes(now);
  let diff = targetMin - nowMin;
  if (diff < 0) diff += 24 * 60;
  return diff;
}

export function formatMinutesAsClock(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h <= 0) return `${m} dk`;
  if (m === 0) return `${h} sa`;
  return `${h} sa ${m} dk`;
}

export function getActiveScheduleSlot(
  config: BroadcastAutoScheduleConfig,
  now: Date = new Date()
): BroadcastScheduleSlot | null {
  const day = now.getDay();
  const prevDay = (day + 6) % 7;
  const nowMin = getNowMinutes(now);

  for (const slot of config.slots) {
    if (!slot.enabled) continue;
    const startMin = parseHHMMToMinutes(slot.startTime);
    const endMin = parseHHMMToMinutes(slot.endTime);
    const validDay =
      slot.days.includes(day) ||
      (startMin > endMin && nowMin < endMin && slot.days.includes(prevDay));
    if (!validDay) continue;
    if (isTimeInRange(nowMin, startMin, endMin)) {
      return slot;
    }
  }
  return null;
}

export function getNextScheduleSlot(
  config: BroadcastAutoScheduleConfig,
  now: Date = new Date()
): { slot: BroadcastScheduleSlot; minutesLeft: number } | null {
  const enabled = config.slots.filter((s) => s.enabled);
  if (enabled.length === 0) return null;
  const active = getActiveScheduleSlot(config, now);
  let best: { slot: BroadcastScheduleSlot; minutesLeft: number } | null = null;
  for (const slot of enabled) {
    if (active && slot.id === active.id) continue;
    const left = minutesUntilTime(slot.startTime, now);
    if (left === 0) continue;
    if (!best || left < best.minutesLeft) {
      best = { slot, minutesLeft: left };
    }
  }
  return best;
}

export function formatScheduleTemplate(
  template: string,
  vars: { radyo: string; dakika?: number; kusak?: string }
): string {
  return (template || '')
    .replace(/\{radyo\}/g, vars.radyo)
    .replace(/\{dakika\}/g, String(vars.dakika ?? 0))
    .replace(/\{kusak\}/g, vars.kusak || '');
}

export function normalizeFilterText(raw: string): string {
  return (raw || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/\s+/g, ' ')
    .trim();
}

export function checkRequestBlacklist(
  query: string,
  blacklistTerms: string[]
): { blocked: boolean; matchedTerm?: string } {
  const normQuery = normalizeFilterText(query);
  if (!normQuery || !blacklistTerms.length) return { blocked: false };
  for (const term of blacklistTerms) {
    const clean = normalizeFilterText(term);
    if (clean.length >= 2 && normQuery.includes(clean)) {
      return { blocked: true, matchedTerm: term.trim() };
    }
  }
  return { blocked: false };
}

export function computeTopRequestedSongs(
  records: RequestHistoryRecord[],
  limit = 8
): Array<{ key: string; title: string; query: string; count: number; lastRequester: string }> {
  const map = new Map<
    string,
    { key: string; title: string; query: string; count: number; lastRequester: string; lastAt: number }
  >();
  for (const rec of records) {
    if (rec.status !== 'accepted') continue;
    const key = normalizeFilterText(rec.title || rec.query);
    if (!key) continue;
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
      if (rec.createdAtMs >= existing.lastAt) {
        existing.lastRequester = rec.requester;
        existing.lastAt = rec.createdAtMs;
      }
    } else {
      map.set(key, {
        key,
        title: rec.title || rec.query,
        query: rec.query,
        count: 1,
        lastRequester: rec.requester,
        lastAt: rec.createdAtMs,
      });
    }
  }
  return Array.from(map.values())
    .sort((a, b) => b.count - a.count || b.lastAt - a.lastAt)
    .slice(0, limit);
}

export function appendHealthIncident(
  prev: BroadcastHealthState,
  kind: HealthIncidentKind,
  severity: 'info' | 'warn' | 'error',
  message: string,
  timeLabel: string
): BroadcastHealthState {
  const entry: HealthIncidentEntry = {
    id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: timeLabel,
    kind,
    severity,
    message,
  };
  return {
    ...prev,
    silenceEvents: prev.silenceEvents + (kind === 'silence' ? 1 : 0),
    anonsDelayEvents: prev.anonsDelayEvents + (kind === 'anons_delay' ? 1 : 0),
    dropEvents: prev.dropEvents + (kind === 'drop' ? 1 : 0),
    recoveryCount: prev.recoveryCount + (kind === 'recovery' ? 1 : 0),
    lastIncidentAt: timeLabel,
    incidents: [entry, ...prev.incidents].slice(0, 60),
  };
}

export function buildWeeklyArchiveFromScoreboard(
  scoreboard: Record<string, number>,
  now: Date = new Date()
): WeeklyScoreArchive {
  const sorted = Object.entries(scoreboard)
    .filter(([, pts]) => Number(pts) > 0)
    .sort((a, b) => b[1] - a[1]);

  const end = new Date(now);
  const start = new Date(now);
  start.setDate(start.getDate() - 6);

  const fmt = (d: Date) =>
    `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`;

  return {
    id: `wk-${now.getTime()}`,
    weekLabel: `${fmt(start)} – ${fmt(end)}.${end.getFullYear()}`,
    archivedAt: now.toLocaleString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    topWinners: sorted.slice(0, 5).map(([name, points]) => ({ name, points })),
    totalPlayers: sorted.length,
    totalPoints: sorted.reduce((acc, [, p]) => acc + p, 0),
    announced: false,
  };
}

export function formatWeeklyChampionsAnnouncement(
  winners: Array<{ name: string; points: number }>,
  stationName: string,
  weekLabel?: string
): string {
  if (winners.length === 0) {
    return `${stationName} haftalık lobi yarışmasında henüz puan kaydedilmedi. !yarışma ve kelime üretme oyunlarıyla puan toplamaya hemen başlayın!`;
  }
  const podium = winners
    .slice(0, 3)
    .map((w, i) => `${i + 1}. ${w.name} (${w.points} puan)`)
    .join(', ');
  const prefix = weekLabel ? `${weekLabel} haftasının` : 'Bu haftanın';
  return `Tebrikler! ${stationName} ${prefix} lobi yarışma şampiyonları: ${podium}! Yeni haftada herkese bol şans!`;
}

export function normalizeStrictArtistKey(artist?: string): string {
  const raw = normalizeFilterText(artist || '')
    .replace(/\b(feat|ft|ve|x|with)\b/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (
    !raw ||
    raw === 'otomatik dj' ||
    raw === 'bilinmeyen' ||
    raw === 'imaj fm' ||
    raw === 'canli yayin' ||
    raw === 'bilinmeyen sanatci'
  ) {
    return '';
  }
  return raw;
}

export function normalizeStrictSongKey(artist?: string, song?: string): string {
  const cleanSong = normalizeFilterText(song || '')
    .replace(/\((?:official|video|audio|lyrics|hd|4k|klip|canli|live|acoustic|akustik|remix)[^)]*\)/gi, '')
    .replace(/\[(?:official|video|audio|lyrics|hd|4k|klip|canli|live)[^\]]*\]/gi, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const cleanArtist = normalizeStrictArtistKey(artist);
  if (!cleanArtist && !cleanSong) return '';
  if (!cleanArtist) return cleanSong;
  if (!cleanSong) return cleanArtist;
  // Avoid duplicating artist name when song title already starts with artist name
  if (cleanSong.startsWith(cleanArtist)) return cleanSong;
  return `${cleanArtist} ${cleanSong}`.trim();
}

export function normalizeStrictQueryKey(query?: string): string {
  return normalizeFilterText(query || '')
    .replace(/\((?:official|video|audio|lyrics|hd|4k|klip)[^)]*\)/gi, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isListenerRequestItem(
  item?: { isAutoDj?: boolean; isPlaylistTrack?: boolean } | null
): boolean {
  if (!item) return false;
  return !item.isAutoDj && !item.isPlaylistTrack;
}

export interface DuplicateCheckTrackLike {
  videoId?: string;
  sanatci?: string;
  sarkiAdi?: string;
  sorgu?: string;
  baslik?: string;
  isAutoDj?: boolean;
  isPlaylistTrack?: boolean;
}

function isSameTrackStrictly(
  candidate: { videoId?: string; artist?: string; song?: string; query?: string },
  existing: DuplicateCheckTrackLike
): boolean {
  const candVid = (candidate.videoId || '').trim();
  const exVid = (existing.videoId || '').trim();
  if (candVid && exVid && candVid === exVid) return true;

  const candSongKey = normalizeStrictSongKey(candidate.artist, candidate.song);
  const exSongKey = normalizeStrictSongKey(
    existing.sanatci,
    existing.sarkiAdi || existing.baslik
  );
  if (candSongKey && exSongKey && candSongKey === exSongKey) return true;

  const candQueryKey = normalizeStrictQueryKey(candidate.query);
  const exQueryKey = normalizeStrictQueryKey(existing.sorgu);
  if (candQueryKey && exQueryKey && candQueryKey === exQueryKey) return true;

  if (candQueryKey && exSongKey && candQueryKey === exSongKey) return true;
  if (candSongKey && exQueryKey && candSongKey === exQueryKey) return true;

  return false;
}

/**
 * Checks ONLY the active listener request flow (currently playing request + queued requests).
 * Auto-playlist / Auto-DJ tracks are intentionally excluded so listener requests are never
 * falsely rejected just because a track exists in or is playing from an auto-playlist.
 */
export function findDuplicateRequestInFlow(
  candidate: { videoId?: string; artist?: string; song?: string; query?: string },
  activeTrack: DuplicateCheckTrackLike | null,
  queue: DuplicateCheckTrackLike[]
): 'active_request' | 'queue_request' | null {
  if (isListenerRequestItem(activeTrack) && activeTrack && isSameTrackStrictly(candidate, activeTrack)) {
    return 'active_request';
  }
  for (const item of queue) {
    if (!isListenerRequestItem(item)) continue;
    if (isSameTrackStrictly(candidate, item)) {
      return 'queue_request';
    }
  }
  return null;
}

