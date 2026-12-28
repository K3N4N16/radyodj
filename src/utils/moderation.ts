import { ModerationEventEntry, MutedUserEntry } from '../types/radio';

// Built-in Turkish profanity / insult / severe toxic root patterns (carefully tuned to avoid common false positives)
const DEFAULT_BAD_WORDS = [
  'amk',
  'aq',
  'amq',
  'mk',
  'orospu',
  'orosbu',
  'oç',
  'piç',
  'pic',
  'siktir',
  'sikik',
  'sikim',
  'sikeyim',
  'göt',
  'gotveren',
  'yarrak',
  'yarak',
  'yavşak',
  'yavsak',
  'ibne',
  'puşt',
  'pust',
  'kahpe',
  'kaltak',
  'sürtük',
  'surtuk',
  'pezevenk',
  'gavat',
  'dalyarak',
  'şerefsiz',
  'serefsiz',
  'haysiyetsiz',
  'namussuz',
  'gerizekalı',
  'gerizekali',
  'aptal',
  'salak',
  'mal',
  'lavuk',
  'dingil',
  'kodumun',
  'ananı',
  'anani',
  'bacını',
  'bacini',
  'sokarım',
  'sokarim',
];

const SYSTEM_SENDER_REGEX =
  /^(masa(\s+puanlar[ıi]|\s+no|\s+\d+)?|puan(lar[ıi]?)?|katsay[ıi](s[ıi])?|okeys[iı]n(\.com)?|h[ıi]z|yava[şs]|normal|seri|s[üu]re|durum|seviye|r[üu]tbe|kurallar|y[öo]netim|ayarlar|ses|m[üu]zik|radyo|sistem|bilgi|uyar[ıi]|duyuru|oda|salon|saat|tarih|skor|kazanan|okey|oyun|tur|el|genel|admin|mod|sunucu|bot|turnuva|eşleşme|eslesme|lobiskor)$/i;

export function hasRealNicknameLetters(name: string): boolean {
  const letters = String(name || '').match(/[A-Za-zÇĞİÖŞÜçğıöşü]/g) || [];
  return letters.length >= 2;
}

export function isLikelySystemLine(sender: string, message: string): boolean {
  const cleanSender = sender.trim();
  const lowerSender = cleanSender.toLocaleLowerCase('tr-TR').replace(/\u0307/g, '');
  if (!cleanSender) return true;
  if (SYSTEM_SENDER_REGEX.test(lowerSender)) return true;
  if (/^(masa|oda|puan|katsay[ıi]|kazanan|s[ıi]ra|h[ıi]z|okeys[iı]n|turnuva|skor)\b/i.test(lowerSender) && cleanSender.includes(' ')) {
    return true;
  }
  if (cleanSender.split(/\s+/).length >= 3) return true;
  if (/^[\d\s.#)\-:/*]+$/.test(cleanSender) || /^\d+[.)\-:]*$/.test(cleanSender)) return true;
  if (!hasRealNicknameLetters(cleanSender)) return true;
  if (/puanlar[ıi]\s+katsay[ıi]s[ıi]/i.test(`${cleanSender} ${message}`)) return true;
  return false;
}

export function normalizeTurkishText(input: string): string {
  return input
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function detectProfanity(text: string, extraWords: string[] = []): string | null {
  const normalized = normalizeTurkishText(text);
  // Version with symbols removed inside spaced obfuscations like "s.i.k.t.i.r" or "a*m*k"
  const compactLetters = normalized.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const collapsedSpaces = compactLetters.replace(/\b([a-z0-9])\s+(?=[a-z0-9]\b)/g, '$1');

  const mergedWords = Array.from(
    new Set(
      [...DEFAULT_BAD_WORDS, ...extraWords]
        .map((w) => normalizeTurkishText(w).trim())
        .filter((w) => w.length >= 2)
    )
  );

  for (const word of mergedWords) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|\\s)${escaped}(?=\\s|$|[!?.,])`, 'i');
    if (regex.test(compactLetters) || regex.test(collapsedSpaces)) {
      return word;
    }
    // Root match for unmistakable multi-char Turkish slurs (>= 5 chars)
    if (word.length >= 5 && (compactLetters.includes(word) || collapsedSpaces.includes(word))) {
      return word;
    }
  }

  return null;
}

export interface SpamTrackerEntry {
  timestamps: number[];
  recentTexts: Array<{ norm: string; ts: number }>;
}

export function detectSpam(
  userKey: string,
  text: string,
  trackerMap: Map<string, SpamTrackerEntry>,
  options: { windowSec?: number; maxMessages?: number } = {}
): string | null {
  const now = Date.now();
  const windowMs = Math.max(3, options.windowSec || 8) * 1000;
  const maxMsgs = Math.max(2, options.maxMessages || 4);

  const entry = trackerMap.get(userKey) || { timestamps: [], recentTexts: [] };
  entry.timestamps = entry.timestamps.filter((t) => now - t <= windowMs);
  entry.recentTexts = entry.recentTexts.filter((item) => now - item.ts <= 35000);

  const normText = text.toLowerCase().replace(/\s+/g, ' ').trim();
  entry.timestamps.push(now);
  entry.recentTexts.push({ norm: normText, ts: now });
  trackerMap.set(userKey, entry);

  if (entry.timestamps.length >= maxMsgs) {
    return `Kısa sürede çok hızlı mesaj (${entry.timestamps.length} mesaj / ${Math.round(windowMs / 1000)}sn)`;
  }

  const sameCount = entry.recentTexts.filter((item) => item.norm === normText && normText.length >= 3).length;
  if (sameCount >= 3) {
    return `Aynı mesaj tekrarı (${sameCount}x)`;
  }

  if (/(.)\1{18,}/.test(text)) {
    return 'Aşırı tekrarlı karakter spamı';
  }

  const lettersOnly = text.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü]/g, '');
  if (lettersOnly.length >= 24) {
    const upperCount = (lettersOnly.match(/[A-ZÇĞİÖŞÜ]/g) || []).length;
    if (upperCount / lettersOnly.length > 0.88) {
      return 'Aşırı büyük harf (Caps) spamı';
    }
  }

  // Block suspicious external promo links (allow youtube/youtu.be/spotify)
  if (/https?:\/\/[^\s]+/i.test(text) && !/(youtube\.com|youtu\.be|spotify\.com)/i.test(text)) {
    return 'İzinsiz dış bağlantı (link) spamı';
  }

  return null;
}

export function isUserCurrentlyMuted(
  mutedMap: Record<string, MutedUserEntry>,
  userName: string
): MutedUserEntry | null {
  const key = userName.trim().toLowerCase();
  const entry = mutedMap[key];
  if (!entry) return null;
  if (entry.expiresAt !== null && Date.now() > entry.expiresAt) {
    return null;
  }
  return entry;
}

export function formatMuteRemaining(entry: MutedUserEntry): string {
  if (entry.expiresAt === null) return 'Kalıcı';
  const diffMs = Math.max(0, entry.expiresAt - Date.now());
  const min = Math.ceil(diffMs / 60000);
  if (min <= 1) return '< 1 dk';
  return `${min} dk`;
}

export type ModerationDecision = {
  blocked: boolean;
  reason?: 'profanity' | 'spam';
  detail?: string;
  event?: ModerationEventEntry;
};
