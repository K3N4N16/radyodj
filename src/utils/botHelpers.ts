import { AnonsKey, AnonsTemplates, BotSettings, ListenerMessage, TrackItem } from '../types/radio';

export function formatAnons(
  template: string,
  vars: Partial<
    Record<
      | 'sanatci'
      | 'sarki'
      | 'kullanici'
      | 'sira'
      | 'burc'
      | 'yorum'
      | 'sayi'
      | 'renk'
      | 'oneri'
      | 'baslik'
      | 'tavsiye'
      | 'gonderen'
      | 'alici'
      | 'mesaj'
      | 'kimden'
      | 'kime'
      | 'liste'
      | 'tarz',
      string | number
    >
  >
): string {
  let result = template;
  for (const [key, val] of Object.entries(vars)) {
    if (val !== undefined) {
      result = result.replaceAll(`{${key}}`, String(val));
    }
  }
  return result.trim();
}

const BUILTIN_REQUEST_PREFIXES = [
  '!istek',
  '!şarkı',
  '!sarki',
  '!dinle',
  '!çal',
  '!cal',
  '!play',
  '/çal',
  '/cal',
  '.çal',
  '.cal',
  'şarkı',
  'sarki',
  'istek',
  'dinle',
  'çal',
  'cal',
  'play',
];

import { isLikelySystemLine } from './moderation';

export function cleanLobbyNickname(rawUser: string, fallback = 'Misafir'): string {
  const cleaned = rawUser
    .replace(/^[\s<\[`'"*•]+|[\s>\]`'"*•]+$/g, '')
    .replace(/[`<>]/g, '')
    .trim();
  if (!cleaned || isLikelySystemLine(cleaned, '')) {
    return fallback;
  }
  return cleaned;
}

export function normalizeTurkishLower(value: string): string {
  return String(value || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/\u0307/g, '')
    .trim();
}

export function resolveEffectiveBotName(
  configuredBotName?: string,
  activeSiteNick?: string
): string {
  const configured = (configuredBotName ?? '').replace(/[`<>]/g, '').trim();
  if (configured) return configured;
  const active = (activeSiteNick ?? '').replace(/[`<>]/g, '').trim();
  if (active) return active;
  return '';
}

export function matchBotMention(
  rawMessage: string,
  botName?: string,
  stationName = 'İmaj FM',
  activeSiteNick?: string
): { matched: boolean; stripped: string } {
  const text = String(rawMessage || '')
    .replace(/@`([A-Za-zÇĞIİÖŞÜçğıiöşü0-9_.\- ]{2,28})`?/g, '@$1')
    .trim();
  const lower = text.toLocaleLowerCase('tr-TR').replace(/\u0307/g, '');
  const cleanBot = resolveEffectiveBotName(botName, activeSiteNick);
  const botFirstToken = cleanBot.split(/\s+/)[0] || '';
  const cleanStation = stationName.trim();
  const candidates = Array.from(
    new Set(
      [
        cleanBot ? `@${cleanBot}` : '',
        cleanBot ? `@${cleanBot.replace(/\s+/g, '')}` : '',
        botFirstToken.length >= 4 ? `@${botFirstToken}` : '',
        cleanBot,
        '@imajfm',
        '@imaj',
        cleanStation ? `@${cleanStation}` : '',
        cleanStation ? `@${cleanStation.replace(/\s+/g, '')}` : '',
        '@bot',
        '@dj',
        '@radyo',
      ]
        .map((c) => normalizeTurkishLower(c))
        .filter((c) => c.length >= 3)
    )
  ).sort((a, b) => b.length - a.length);

  for (const cand of candidates) {
    const idx = lower.indexOf(cand);
    if (idx !== -1) {
      const beforeOk = idx === 0 || /[\s,:;()[\]"]/.test(lower[idx - 1]);
      const afterIdx = idx + cand.length;
      const afterOk = afterIdx === lower.length || /[\s,:;!?.)\]]/.test(lower[afterIdx]);
      if (beforeOk && afterOk) {
        const stripped = (text.slice(0, idx) + ' ' + text.slice(afterIdx))
          .replace(/\s+/g, ' ')
          .replace(/^[,:\-!\s]+/, '')
          .trim();
        return {
          matched: true,
          stripped: stripped || 'Selam, sohbete katıl ve dinleyicilere enerji ver!',
        };
      }
    }
  }
  return { matched: false, stripped: text };
}

export type LobbyCommandType =
  | 'play'
  | 'dedicate'
  | 'message'
  | 'queue'
  | 'now_playing'
  | 'help'
  | 'dice'
  | 'luck'
  | 'applause'
  | 'profile'
  | 'memory'
  | 'leaderboard'
  | 'duel'
  | 'joke'
  | 'shoutout'
  | 'quiz_start'
  | 'quiz_answer'
  | 'poll_vote'
  | 'horoscope'
  | 'fortune'
  | 'word_chain'
  | 'word_builder'
  | 'word_game_stop'
  | 'would_you_rather'
  | 'truth_dare'
  | 'topic_create'
  | 'personality_mode'
  | 'poem'
  | 'treat'
  | 'love_meter'
  | 'daily_quote'
  | 'roast'
  | 'management'
  | 'ai_mention'
  | 'none';

export interface ParsedLobbyBotCommand {
  matched: boolean;
  botMentioned: boolean;
  commandType: LobbyCommandType;
  arg: string;
  rawStripped: string;
}

export function parseLobbyBotCommand(
  rawMessage: string,
  customPrefixes: string[] = [],
  botName?: string,
  stationName?: string,
  activeSiteNick?: string
): ParsedLobbyBotCommand {
  const trimmed = String(rawMessage || '').trim();
  if (!trimmed) {
    return {
      matched: false,
      botMentioned: false,
      commandType: 'none',
      arg: '',
      rawStripped: '',
    };
  }

  const mention = matchBotMention(trimmed, botName, stationName, activeSiteNick);
  const work = (mention.matched ? mention.stripped : trimmed)
    .replace(/^[,:\-–]+/, '')
    .trim();
  const lower = normalizeTurkishLower(work);

  if (!work) {
    return {
      matched: mention.matched,
      botMentioned: mention.matched,
      commandType: mention.matched ? 'ai_mention' : 'none',
      arg: '',
      rawStripped: '',
    };
  }

  // 1. Song request: "@bot çal Müslüm", "!çal Tarkan", "@bot aç Sezen Aksu"
  const playPrefixes = Array.from(
    new Set([
      ...BUILTIN_REQUEST_PREFIXES,
      ...customPrefixes.map((p) => normalizeTurkishLower(p)),
      ...(mention.matched ? ['aç', 'ac', 'söyle', 'soyle', 'şarkı aç', 'sarki ac'] : []),
    ])
  ).sort((a, b) => b.length - a.length);

  for (const prefix of playPrefixes) {
    if (lower === prefix) {
      return {
        matched: true,
        botMentioned: mention.matched,
        commandType: 'play',
        arg: '',
        rawStripped: work,
      };
    }
    if (lower.startsWith(prefix)) {
      const nextChar = lower.charAt(prefix.length);
      if (nextChar === ' ' || nextChar === ':' || nextChar === '-' || nextChar === '\t') {
        const songArg = work
          .slice(prefix.length)
          .replace(/^[\s:\-]+/, '')
          .trim();
        return {
          matched: true,
          botMentioned: mention.matched,
          commandType: 'play',
          arg: songArg,
          rawStripped: work,
        };
      }
    }
  }

  // 2. Management bang commands or @bot-prefixed management actions
  if (/^!(dur|devam|atla|gec|geç|sonraki|temizle|liste|akışiptal|akisiptal|akışıptal|urliptal)$/i.test(lower)) {
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'management',
      arg: work,
      rawStripped: work,
    };
  }
  if (mention.matched && /^(atla|geç|gec|sonraki|dur|devam|akışiptal|akisiptal|urliptal)$/i.test(lower)) {
    return {
      matched: true,
      botMentioned: true,
      commandType: 'management',
      arg: `!${lower}`,
      rawStripped: work,
    };
  }
  if (/^!tarz\s+/i.test(lower)) {
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'management',
      arg: work,
      rawStripped: work,
    };
  }
  if (/^!mod(\s+.*)?$/i.test(lower) || (mention.matched && /^mod(\s+.*)?$/i.test(lower))) {
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'personality_mode',
      arg: work.replace(/^!?mod\s*/i, '').trim(),
      rawStripped: work,
    };
  }

  // 3. Dedicate / message
  if (/^!(?:armağan|armagan|hediye)(?:\s+.*)?$/i.test(lower) || /^(?:armağan|armagan|hediye)\s+/i.test(lower)) {
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'dedicate',
      arg: work.replace(/^!?(?:armağan|armagan|hediye)\s*/i, '').trim(),
      rawStripped: work,
    };
  }
  if (/^!?mesaj\s+/i.test(lower)) {
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'message',
      arg: work.replace(/^!?mesaj\s+/i, '').trim(),
      rawStripped: work,
    };
  }

  // 4. Queue / Now playing / Help / Interactive commands (both !cmd and "@bot cmd")
  const allowBare = mention.matched;
  if (/^!?(sıra|sira)$/i.test(lower) || (allowBare && /(sırayı|sıra ne|sırada ne|kuyruk)/i.test(lower))) {
    return { matched: true, botMentioned: mention.matched, commandType: 'queue', arg: '', rawStripped: work };
  }
  if (/^!?(çalan|calan|ne)$/i.test(lower) || /^!(şarkı|sarki)$/i.test(lower) || (allowBare && /(ne çalıyor|ne caliyor|hangi şarkı|hangi sarki|çalan ne)/i.test(lower))) {
    return { matched: true, botMentioned: mention.matched, commandType: 'now_playing', arg: '', rawStripped: work };
  }
  if (/^!?(yardım|yardim|komutlar|help)$/i.test(lower)) {
    return { matched: true, botMentioned: mention.matched, commandType: 'help', arg: '', rawStripped: work };
  }
  if (/^!zar$/i.test(lower) || /^zar\s*at$/i.test(lower) || (allowBare && /^zar$/i.test(lower))) {
    return { matched: true, botMentioned: mention.matched, commandType: 'dice', arg: '', rawStripped: work };
  }
  if (/^!?(şans|sans|şansım|sansim)$/i.test(lower) && (work.startsWith('!') || allowBare || lower === 'şansım')) {
    return { matched: true, botMentioned: mention.matched, commandType: 'luck', arg: '', rawStripped: work };
  }
  if (/^!?(alkış|alkis)$/i.test(lower)) {
    return { matched: true, botMentioned: mention.matched, commandType: 'applause', arg: '', rawStripped: work };
  }
  if (/^!(puan|profil|ben)$/i.test(lower) || (allowBare && /^(puanım|puanim|puan|profil)$/i.test(lower))) {
    return { matched: true, botMentioned: mention.matched, commandType: 'profile', arg: '', rawStripped: work };
  }
  if (
    /^!(haf[ıi]za|hat[ıi]rla)$/i.test(lower) ||
    (allowBare && /^(beni\s+tan[ıi]yor\s*musun|beni\s+hat[ıi]rl[ıi]yor\s*musun|haf[ıi]zan|hakk[ıi]mda\s+ne\s+biliyorsun)\??$/i.test(lower))
  ) {
    return { matched: true, botMentioned: mention.matched, commandType: 'memory', arg: '', rawStripped: work };
  }
  if (/^!(top|liderler)$/i.test(lower) || (allowBare && /^(top|liderler|sıralama)$/i.test(lower))) {
    return { matched: true, botMentioned: mention.matched, commandType: 'leaderboard', arg: '', rawStripped: work };
  }
  if (/^!?düello(\s+.*)?$/i.test(lower) || /^!?duello(\s+.*)?$/i.test(lower)) {
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'duel',
      arg: work.replace(/^!?d[üu]ello\s*/i, '').trim(),
      rawStripped: work,
    };
  }
  if (/^!?(espri|fıkra|fikra|şaka|saka)(\s+.*)?$/i.test(lower) && (work.startsWith('!') || allowBare)) {
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'joke',
      arg: work.replace(/^!?(?:espri|f[ıi]kra|[şs]aka)\s*/i, '').trim(),
      rawStripped: work,
    };
  }
  if (/^!selam(\s+.*)?$/i.test(lower) || (allowBare && /^selam\s+(ver|gönder|söyle)\b/i.test(lower))) {
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'shoutout',
      arg: work.replace(/^!?selam(?:\s+(?:ver|gönder|söyle))?\s*/i, '').trim(),
      rawStripped: work,
    };
  }
  if (/^!(yarışma|yarisma)$/i.test(lower) || (allowBare && /^(yarışma|yarisma|soru sor|bilgi yarışması)$/i.test(lower))) {
    return { matched: true, botMentioned: mention.matched, commandType: 'quiz_start', arg: '', rawStripped: work };
  }
  if (/^!?cevap\s+([a-d]|.+)$/i.test(lower)) {
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'quiz_answer',
      arg: work.replace(/^!?cevap\s+/i, '').trim(),
      rawStripped: work,
    };
  }
  if (/^!oy\s+.+$/i.test(lower)) {
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'poll_vote',
      arg: work.replace(/^!oy\s+/i, '').trim(),
      rawStripped: work,
    };
  }
  if (/^!?(?:g[üu]nl[üu]k\s*bur[çc]|bur[çc])(\s+.*)?$/i.test(lower)) {
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'horoscope',
      arg: work.replace(/^!?(?:g[üu]nl[üu]k\s*bur[çc]|bur[çc])(?:\s+yorumu)?\s*/i, '').trim(),
      rawStripped: work,
    };
  }
  if (/^!?(fal|kahve\s*fal[ıi]|kahvefali|kahvefalı|fala\s*bak|fal\s*bak)$/i.test(lower)) {
    return { matched: true, botMentioned: mention.matched, commandType: 'fortune', arg: 'kahve', rawStripped: work };
  }
  if (/^!?tarot(\s+.*)?$/i.test(lower)) {
    return { matched: true, botMentioned: mention.matched, commandType: 'fortune', arg: 'tarot', rawStripped: work };
  }
  if (/^!?bilmece$/i.test(lower)) {
    return { matched: true, botMentioned: mention.matched, commandType: 'fortune', arg: 'bilmece', rawStripped: work };
  }
  if (
    /^!?(kelimedur|kelimekapat|kelimebitir|kelime[üu]ret\s*(?:dur|durdur|kapat|bitir)|harf[üu]ret\s*(?:dur|durdur|kapat|bitir)|oyundur|oyunkapat|oyunubitir|kelime\s+(?:dur|durdur|kapat|bitir|oyunu\s*(?:dur|durdur|kapat|bitir))|oyun\s+(?:dur|durdur|kapat|bitir))$/i.test(
      lower
    ) &&
    (work.startsWith('!') || allowBare)
  ) {
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'word_game_stop',
      arg: lower.includes('üret') || lower.includes('uret') ? 'word_builder' : '',
      rawStripped: work,
    };
  }
  if (
    /^!?(kelime[üu]ret|harf[üu]ret|kelime\s+(?:[üu]ret|[üu]retme))(\s+.*)?$/i.test(
      lower
    ) &&
    (work.startsWith('!') || allowBare)
  ) {
    const rawWordBuilderArg = work
      .replace(/^!?(?:kelime[üu]ret|harf[üu]ret|kelime\s+(?:[üu]ret|[üu]retme))\s*/i, '')
      .trim();
    const normArg = normalizeTurkishLower(rawWordBuilderArg);
    if (/^(kapat|dur|durdur|bitir|pasif)$/.test(normArg)) {
      return {
        matched: true,
        botMentioned: mention.matched,
        commandType: 'word_game_stop',
        arg: 'word_builder',
        rawStripped: work,
      };
    }
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'word_builder',
      arg: rawWordBuilderArg,
      rawStripped: work,
    };
  }
  if (
    /^!?(kelime|kelimebaşlat|kelimebaslat|kelimeoyunu|kelime\s+(?:oyunu|başlat|baslat|aç|ac|devam))(\s+.*)?$/i.test(
      lower
    ) &&
    (work.startsWith('!') || allowBare)
  ) {
    const rawWordArg = work
      .replace(/^!?(?:kelimeba[şs]lat|kelimeoyunu|kelime(?:\s+(?:oyunu|ba[şs]lat|a[çc]|devam))?)\s*/i, '')
      .trim();
    const normArg = normalizeTurkishLower(rawWordArg);
    if (/^(kapat|dur|durdur|bitir|pasif)$/.test(normArg)) {
      return {
        matched: true,
        botMentioned: mention.matched,
        commandType: 'word_game_stop',
        arg: '',
        rawStripped: work,
      };
    }
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'word_chain',
      arg: /^(a[çc]|devam|ba[şs]lat|aktif)$/.test(normArg) ? '' : rawWordArg,
      rawStripped: work,
    };
  }
  if (/^!?tercih(\s+.*)?$/i.test(lower) && (work.startsWith('!') || allowBare)) {
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'would_you_rather',
      arg: work.replace(/^!?tercih\s*/i, '').trim(),
      rawStripped: work,
    };
  }
  if (/^!?(doğruluk|dogruluk|cesaret|soru)$/i.test(lower) && (work.startsWith('!') || allowBare)) {
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'truth_dare',
      arg: lower.replace(/^!/, ''),
      rawStripped: work,
    };
  }
  if (/^!?(konuaç|konuac|konu\s*aç|konu\s*ac|sohbet\s*aç|sohbet\s*ac)$/i.test(lower)) {
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'topic_create',
      arg: '',
      rawStripped: work,
    };
  }
  if (/^!?(şiir|siir|mani|dörtlük|dortluk)(\s+.*)?$/i.test(lower) && (work.startsWith('!') || allowBare)) {
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'poem',
      arg: work.replace(/^!?(?:şiir|siir|mani|dörtlük|dortluk)\s*/i, '').trim(),
      rawStripped: work,
    };
  }
  if (
    /^!?(çay|cay|kahve|ıhlamur|ihlamur|limonata|süt|sut|ikram)(\s+.*)?$/i.test(lower) &&
    !/^!?kahve\s*fal[ıi]/i.test(lower) &&
    (work.startsWith('!') || allowBare)
  ) {
    const m = lower.match(/^!?(çay|cay|kahve|ıhlamur|ihlamur|limonata|süt|sut|ikram)\b/i);
    const drinkRaw = (m?.[1] || 'cay').toLowerCase();
    const drinkKind =
      drinkRaw === 'kahve'
        ? 'kahve'
        : drinkRaw === 'ıhlamur' || drinkRaw === 'ihlamur'
        ? 'ihlamur'
        : drinkRaw === 'limonata'
        ? 'limonata'
        : drinkRaw === 'süt' || drinkRaw === 'sut'
        ? 'sut'
        : 'cay';
    const restArg = work
      .replace(/^!?(?:çay|cay|kahve|ıhlamur|ihlamur|limonata|süt|sut|ikram)\s*/i, '')
      .trim();
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'treat',
      arg: `${drinkKind}::${restArg}`,
      rawStripped: work,
    };
  }
  if (/^!?(aşkölçer|askolcer|uyum|aşk|ask)(\s+.*)?$/i.test(lower) && (work.startsWith('!') || allowBare)) {
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'love_meter',
      arg: work.replace(/^!?(?:aşkölçer|askolcer|uyum|aşk|ask)\s*/i, '').trim(),
      rawStripped: work,
    };
  }
  if (
    /^!?(gününsözü|gununsozu|özlüsöz|ozlusoz|tavsiye|efkar)(\s+.*)?$/i.test(lower) &&
    (work.startsWith('!') || allowBare)
  ) {
    const kind = lower.startsWith('!efkar') || lower.startsWith('efkar')
      ? 'efkar'
      : lower.startsWith('!tavsiye') || lower.startsWith('tavsiye')
      ? 'advice'
      : 'quote';
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'daily_quote',
      arg: kind,
      rawStripped: work,
    };
  }
  if (/^!?(kapak|lafat)(\s+.*)?$/i.test(lower) && (work.startsWith('!') || allowBare)) {
    return {
      matched: true,
      botMentioned: mention.matched,
      commandType: 'roast',
      arg: work.replace(/^!?(?:kapak|lafat)\s*/i, '').trim(),
      rawStripped: work,
    };
  }

  if (mention.matched) {
    return {
      matched: true,
      botMentioned: true,
      commandType: 'ai_mention',
      arg: mention.stripped,
      rawStripped: work,
    };
  }

  return {
    matched: false,
    botMentioned: false,
    commandType: 'none',
    arg: '',
    rawStripped: work,
  };
}

export function extractRequestQuery(message: string, prefixes: string[]): string | null {
  const parsed = parseLobbyBotCommand(message, prefixes);
  if (parsed.commandType === 'play' && parsed.arg) return parsed.arg;

  const trimmed = message.trim();
  const lower = normalizeTurkishLower(trimmed);
  const merged = Array.from(
    new Set(
      [...prefixes, ...BUILTIN_REQUEST_PREFIXES]
        .map((p) => normalizeTurkishLower(p))
        .filter(Boolean)
    )
  ).sort((a, b) => b.length - a.length);

  for (const cleanPrefix of merged) {
    if (lower.startsWith(cleanPrefix)) {
      const nextChar = lower.charAt(cleanPrefix.length);
      if (nextChar === ' ' || nextChar === ':' || nextChar === '-' || nextChar === '\t') {
        const rest = trimmed
          .slice(cleanPrefix.length)
          .replace(/^[\s:\-]+/, '')
          .trim();
        return rest || null;
      }
    }
  }
  return null;
}

export function parseChatInput(
  rawInput: string,
  defaultUser: string
): { user: string; message: string } {
  let trimmed = rawInput.trim();
  // Strip leading timestamp if present (e.g. "[01:03:25] ..." or "01:03 ...")
  trimmed = trimmed
    .replace(/^\[?\d{1,2}:\d{2}(?::\d{2})?\]?\s*[-–|]?\s*/, '')
    .trim();

  // Handle "<Nick> message", "Nick > message", "[Nick] message"
  const angleBracketMatch = trimmed.match(/^<([^>\n]{1,40})>\s*(.+)$/);
  if (angleBracketMatch) {
    return {
      user: cleanLobbyNickname(angleBracketMatch[1], defaultUser || 'Misafir'),
      message: angleBracketMatch[2].trim(),
    };
  }

  const arrowMatch = trimmed.match(/^([^\n>]{1,45}?)\s*>\s*(.+)$/);
  if (arrowMatch) {
    return {
      user: cleanLobbyNickname(arrowMatch[1], defaultUser || 'Misafir'),
      message: arrowMatch[2].trim(),
    };
  }

  const colonMatch = trimmed.match(/^([^\n:]{2,32}):\s*(.+)$/);
  if (
    colonMatch &&
    !BUILTIN_REQUEST_PREFIXES.includes(colonMatch[1].trim().toLowerCase()) &&
    !['armağan', 'armagan', 'hediye', 'mesaj', 'burç', 'burc', 'fal'].includes(
      colonMatch[1].trim().toLowerCase()
    ) &&
    !isLikelySystemLine(colonMatch[1], colonMatch[2])
  ) {
    return {
      user: cleanLobbyNickname(colonMatch[1], defaultUser || 'Misafir'),
      message: colonMatch[2].trim(),
    };
  }

  return {
    user: cleanLobbyNickname(defaultUser || 'Misafir', 'Misafir'),
    message: trimmed,
  };
}

export function parseDedicationCommand(
  body: string
): { recipient: string; songQuery: string; message: string } | null {
  const cleanBody = body.trim();
  if (!cleanBody) return null;

  // 1. Standard pipe format: "Ayşe | Sezen Aksu - Gülümse | Mutlu yıllar"
  if (cleanBody.includes('|')) {
    const parts = cleanBody.split('|').map((p) => p.trim());
    if (parts.length >= 2 && parts[0] && parts[1]) {
      return {
        recipient: parts[0],
        songQuery: parts[1],
        message: parts[2] || 'Sana özel keyifli dinlemeler!',
      };
    }
  }

  // 2. Comma format: "Ayşe, Tarkan - Kuzu Kuzu, İyi dinlemeler"
  if (cleanBody.includes(',')) {
    const parts = cleanBody.split(',').map((p) => p.trim());
    if (parts.length >= 2 && parts[0] && parts[1]) {
      return {
        recipient: parts[0],
        songQuery: parts[1],
        message: parts[2] || 'Sana özel keyifli dinlemeler!',
      };
    }
  }

  // 3. Colon format: "Ayşe: Sezen Aksu - Gülümse"
  if (cleanBody.includes(':')) {
    const idx = cleanBody.indexOf(':');
    const recipient = cleanBody.slice(0, idx).trim();
    const songQuery = cleanBody.slice(idx + 1).trim();
    if (recipient && songQuery) {
      return {
        recipient,
        songQuery,
        message: 'Sana özel keyifli dinlemeler!',
      };
    }
  }

  // 4. Natural Turkish: "Ayşe için Gülümse" / "Ayşe'ye Tarkan Gülümse"
  const naturalMatch = cleanBody.match(
    /^([^\s]{2,25}?)(?:['’](?:y[ae]|a|e)|\s+(?:için|icin))\s+(.+)$/i
  );
  if (naturalMatch && naturalMatch[1] && naturalMatch[2]) {
    return {
      recipient: naturalMatch[1].trim(),
      songQuery: naturalMatch[2].trim(),
      message: 'Sana özel keyifli dinlemeler!',
    };
  }

  // 5. Dash format: "Ayşe - Tarkan Kuzu Kuzu"
  const dashMatch = cleanBody.match(/^([^\s-]{2,24})\s*[-–]\s*(.+)$/);
  if (dashMatch && dashMatch[1] && dashMatch[2]) {
    return {
      recipient: dashMatch[1].trim(),
      songQuery: dashMatch[2].trim(),
      message: 'Sana özel keyifli dinlemeler!',
    };
  }

  return null;
}

export function extractInlineDedicationFromRequest(
  rawArg: string,
  sender: string
): { songQuery: string; dedication?: { gonderen: string; alici: string; mesaj: string } } {
  const cleaned = String(rawArg || '').trim();
  const match = cleaned.match(
    /^(.*?)\s+@([A-Za-zÇĞIİÖŞÜçğıiöşü0-9_.\-]{2,28})(?:'?[ae]|a|e|\s+i[çc]in|\s+ad[ıi]na|\s+arma[ğg]an)?(?:\s+not[:\s]+(.+))?$/i
  );
  if (!match) {
    return { songQuery: cleaned };
  }
  const songQuery = (match[1] || '').trim();
  const alici = (match[2] || '').trim();
  const mesaj = (match[3] || `${alici} için özel şarkı armağanı!`).trim();
  if (!songQuery || !alici || ['lobi', 'misafir'].includes(alici.toLowerCase())) {
    return { songQuery: cleaned };
  }
  return {
    songQuery,
    dedication: {
      gonderen: sender,
      alici,
      mesaj,
    },
  };
}

export function parseMessageCommand(
  body: string
): { to: string; message: string } | null {
  const trimmed = body.trim();
  if (!trimmed) return null;
  if (trimmed.includes('|')) {
    const [toPart, ...rest] = trimmed.split('|');
    const msg = rest.join('|').trim();
    if (!msg) return null;
    return {
      to: toPart.trim() || 'Tüm Dinleyiciler',
      message: msg,
    };
  }
  return {
    to: 'Tüm Dinleyiciler',
    message: trimmed,
  };
}

export function nowTimeStr(): string {
  const d = new Date();
  return d.toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function generateAyarlarJson(settings: BotSettings): string {
  return JSON.stringify(
    {
      radyo_adi: settings.radyoAdi,
      komut_önekleri: settings.komutOnekleri,
      otomatik_devam: settings.otomatikDevam,
      varsayilan_kullanici: settings.varsayilanKullanici,
    },
    null,
    2
  );
}

export function generateAnonslarPy(anons: AnonsTemplates, settings: BotSettings): string {
  const keys: AnonsKey[] = [
    'sarki_basliyor',
    'ilk_sarki',
    'otomatik_playlist',
    'yerel_sarki',
    'sira_bildirimi',
    'hosgeldiniz',
    'sarki_bulunamadi',
    'sarki_atlandi',
    'kuyruk_bos',
    'burc_yorumu',
    'fal_yorumu',
    'sarki_armagan',
    'dinleyici_mesaji',
  ];

  const entries = keys
    .map((key) => {
      const val = anons[key].replaceAll('"""', '\\"\\"\\"');
      if (val.includes('\n')) {
        return `    "${key}": """\n${val}\n    """`;
      }
      return `    "${key}": ${JSON.stringify(val)}`;
    })
    .join(',\n\n');

  return `# -*- coding: utf-8 -*-
"""
🎤 Anons Metinleri ve Sesli Anons Ayarları — ${settings.radyoAdi}
"""

ANONS = {
${entries}
}

# Sesli anons ayarları
SES_ANONS_DURUMU = ${settings.sesAnonsDurumu ? 'True' : 'False'}  # True: sesli anons açık, False: sadece metin
ANONS_SURESI = ${settings.anonsSuresi}  # Saniye — anonsun ne kadar önce çalınacağı
`;
}

export function generateBotPy(settings: BotSettings): string {
  return `# -*- coding: utf-8 -*-
"""
🎧 ${settings.radyoAdi} — ARMAĞAN + MESAJ + BURÇ + ANONS SÜRÜMÜ
"""

import json
import random
import re
import time
import threading
from collections import deque
from datetime import datetime
from gtts import gTTS
import playsound
import os

import yt_dlp
import vlc

from anonslar import ANONS, SES_ANONS_DURUMU, ANONS_SURESI

with open("ayarlar.json", "r", encoding="utf-8") as f:
    AYARLAR = json.load(f)

KOMUT_ONCEKLERI = AYARLAR["komut_önekleri"]
OTOMATIK_DEVAM = AYARLAR["otomatik_devam"]
BURCLAR = ["Koç", "Boğa", "İkizler", "Yengeç", "Aslan", "Başak", "Terazi", "Akrep", "Yay", "Oğlak", "Kova", "Balık"]

class Renkler:
    YESIL = "\\033[92m"
    MAVI = "\\033[94m"
    SARI = "\\033[93m"
    KIRMIZI = "\\033[91m"
    BEYAZ = "\\033[97m"
    MOR = "\\033[95m"
    KAPAT = "\\033[0m"

class RadyoBot:
    def __init__(self):
        self.kuyruk = deque()
        self.su_anki = None
        self.oynatici = None
        self.calisiyor = True
        self.durduruldu = False
        self.kilit = threading.Lock()
        self.anons_dosya = "anons.mp3"

        print(f"{Renkler.YESIL}✅ ${settings.radyoAdi} Başlatıldı!{Renkler.KAPAT}")
        self.metnin_anons(ANONS["hosgeldiniz"])

    def konsola_yaz(self, mesaj, tur="BİLGİ"):
        zaman = datetime.now().strftime("%H:%M:%S")
        print(f"[{zaman}] [{tur}] {mesaj}")

    def saniye_donustur(self, saniye):
        dk = int(saniye // 60)
        sn = int(saniye % 60)
        return f"{dk:02d}:{sn:02d}"

    def metnin_anons(self, metin):
        cizgi = "=" * 60
        print(f"\\n{Renkler.MOR}{cizgi}\\n📢 ANONS:\\n{metin.strip()}\\n{cizgi}{Renkler.KAPAT}\\n")

    def sesli_anons_olustur_ve_oynat(self, metin):
        if not SES_ANONS_DURUMU:
            return
        try:
            tts = gTTS(text=metin, lang='tr', slow=False)
            tts.save(self.anons_dosya)
            playsound.playsound(self.anons_dosya)
        except Exception as e:
            self.konsola_yaz(f"Anons hatası: {str(e)}", "HATA")
        finally:
            if os.path.exists(self.anons_dosya):
                try:
                    os.remove(self.anons_dosya)
                except:
                    pass

    def anons_yap(self, tur, **veri):
        metin = ANONS[tur].format(**veri)
        self.metnin_anons(metin)
        if SES_ANONS_DURUMU and tur in ["sarki_basliyor", "ilk_sarki", "sarki_armagan", "dinleyici_mesaji", "burc_yorumu", "fal_yorumu"]:
            threading.Thread(target=self.sesli_anons_olustur_ve_oynat, args=(metin,), daemon=True).start()
            time.sleep(ANONS_SURESI)

    def sarkiyi_ara(self, sorgu):
        secenekler = {
            "format": "bestaudio/best",
            "noplaylist": True,
            "quiet": True,
            "no_warnings": True,
            "default_search": "ytsearch1",
        }
        try:
            with yt_dlp.YoutubeDL(secenekler) as ydl:
                bilgi = ydl.extract_info(f"ytsearch1:{sorgu}", download=False)
                if not bilgi or "entries" not in bilgi or not bilgi["entries"]:
                    return None
                video = bilgi["entries"][0]
                return {
                    "id": len(self.kuyruk) + 1,
                    "sorgu": sorgu,
                    "baslik": video.get("title", sorgu),
                    "sanatci": sorgu.split("-")[0].strip() if "-" in sorgu else "Bilinmeyen",
                    "sarki_adi": sorgu.split("-")[1].strip() if "-" in sorgu else sorgu,
                    "url": video.get("url"),
                    "süre": self.saniye_donustur(video.get("duration", 0)),
                    "saniye": video.get("duration", 0)
                }
        except Exception as e:
            self.konsola_yaz(f"Arama hatası: {str(e)}", "HATA")
            return None

    def istegi_ekle(self, kullanici, sarki_sorgu, armagan=None):
        sarki_bilgi = self.sarkiyi_ara(sarki_sorgu)
        if not sarki_bilgi:
            self.anons_yap("sarki_bulunamadi")
            return False
        with self.kilit:
            sarki_bilgi["kullanici"] = kullanici
            sarki_bilgi["armagan"] = armagan
            self.kuyruk.append(sarki_bilgi)
            sira = len(self.kuyruk)
        self.anons_yap("sira_bildirimi", sarki=sarki_bilgi["baslik"], sira=sira)
        return True

    def sarkiyi_cal(self, sarki):
        ilk_mi = self.su_anki is None and len(self.kuyruk) == 0
        self.su_anki = sarki
        if sarki.get("armagan"):
            a = sarki["armagan"]
            self.anons_yap("sarki_armagan", gonderen=a["gonderen"], alici=a["alici"], sanatci=sarki["sanatci"], sarki=sarki["sarki_adi"], mesaj=a["mesaj"])
        elif ilk_mi:
            self.anons_yap("ilk_sarki", sarki=sarki["baslik"], kullanici=sarki["kullanici"])
        else:
            self.anons_yap("sarki_basliyor", sanatci=sarki["sanatci"], sarki=sarki["sarki_adi"], kullanici=sarki["kullanici"])
        try:
            instance = vlc.Instance()
            self.oynatici = instance.media_player_new()
            medya = instance.media_new_location(sarki["url"])
            self.oynatici.set_media(medya)
            self.oynatici.play()
            while self.calisiyor and self.oynatici.is_playing() and not self.durduruldu:
                time.sleep(1)
        finally:
            if self.oynatici:
                self.oynatici.stop()
            self.su_anki = None

    def siradakini_cal(self):
        while self.calisiyor and not self.durduruldu:
            sonraki = None
            with self.kilit:
                if self.kuyruk:
                    sonraki = self.kuyruk.popleft()
            if sonraki:
                self.sarkiyi_cal(sonraki)
            else:
                time.sleep(3)

    def istegi_ayikla(self, mesaj):
        mesaj = mesaj.strip()
        for onek in KOMUT_ONCEKLERI:
            if mesaj.lower().startswith(f"{onek} "):
                return mesaj[len(onek):].strip()
        return None

    def baslat(self):
        threading.Thread(target=self.siradakini_cal, daemon=True).start()
        while self.calisiyor:
            try:
                girdi = input("Mesaj: ").strip()
                if not girdi:
                    continue
                eslesme = re.match(r"^(\\w+)\\s*>\\s*(.+)$", girdi)
                kadi, mesaj = (eslesme.group(1), eslesme.group(2)) if eslesme else ("${settings.varsayilanKullanici}", girdi)
                if mesaj.lower().startswith("armağan "):
                    parca = [p.strip() for p in mesaj[8:].split("|")]
                    if len(parca) >= 2:
                        armagan = {"gonderen": kadi, "alici": parca[0], "mesaj": parca[2] if len(parca) > 2 else "Keyifli dinlemeler!"}
                        threading.Thread(target=self.istegi_ekle, args=(kadi, parca[1], armagan), daemon=True).start()
                    continue
                if mesaj.lower().startswith("mesaj "):
                    parca = [p.strip() for p in mesaj[6:].split("|")]
                    kime = parca[0] if len(parca) > 1 else "Tüm Dinleyiciler"
                    icerik = parca[1] if len(parca) > 1 else parca[0]
                    self.anons_yap("dinleyici_mesaji", kimden=kadi, kime=kime, mesaj=icerik)
                    continue
                sarki = self.istegi_ayikla(mesaj)
                if sarki:
                    threading.Thread(target=self.istegi_ekle, args=(kadi, sarki), daemon=True).start()
            except (KeyboardInterrupt, EOFError):
                self.calisiyor = False
                break

if __name__ == "__main__":
    bot = RadyoBot()
    bot.baslat()
`;
}

export const REQUIREMENTS_TXT = `yt-dlp==2024.10.22
python-vlc==3.0.2112
gTTS==2.5.1
playsound==1.3.0
requests==2.32.3
python-socketio[client]==5.11.4
`;

export function generateEmbedIframeHtml(serverUrl: string): string {
  const cleanUrl = serverUrl.replace(/\/$/, '');
  return `<!-- Okeysin Radyo: Sadece Canlı Anons, İstek ve Lobi Log Çerçevesi -->
<iframe
  src="${cleanUrl}/?view=frame"
  title="Okeysin Radyo İstek ve Anons Çerçevesi"
  style="width: 100%; max-width: 520px; height: 560px; border: 1px solid #1e293b; border-radius: 12px; background: #0b0f17;"
  loading="lazy"
></iframe>`;
}

export function generateEmbedWidgetHtml(serverUrl: string): string {
  const cleanUrl = serverUrl.replace(/\/$/, '');
  return `<!-- Okeysin Radyo: Sağ Alt Açılır Pencere (Şarkı, Armağan, Fal, Burç, Yarışma) -->
<script src="${cleanUrl}/embed/okeysin-widget.js" defer></script>

<!-- İsteğe bağlı özel butonla yeni sekmede açmak isterseniz: -->
<a
  href="${cleanUrl}/?view=popup"
  target="_blank"
  rel="noopener noreferrer"
  style="display: inline-block; padding: 8px 14px; background: #f59e0b; color: #0b0f17; border-radius: 8px; font-weight: 600; text-decoration: none;"
>
  Radyo Sohbet &amp; Fal Penceresini Aç
</a>`;
}

export function generateLobbyBridgeJs(settings: BotSettings, serverUrl: string): string {
  const baseUrl = serverUrl.replace(/\/$/, '');
  const endpoint = `${baseUrl}/api/lobby/command`;
  const heartbeatUrl = `${baseUrl}/api/lobby/heartbeat`;
  const repliesStreamUrl = `${baseUrl}/api/public/stream`;
  const repliesPollUrl = `${baseUrl}/api/public/replies?limit=25`;
  const stationLabel = settings.radyoAdi || 'İmaj FM';
  const configuredBotLabel = (settings.lobbyBotName ?? '').trim();
  const initialDelayMs = Math.max(1000, Math.min(30000, (settings.lobbyReplyDelaySec ?? 3) * 1000));
  const mergedCommands = Array.from(
    new Set([
      ...settings.komutOnekleri,
      '!çal',
      '!cal',
      'çal',
      'cal',
      '!istek',
      'istek',
      '!şarkı',
      '!sarki',
      '!dinle',
      'dinle',
      '!sıra',
      '!sira',
      '!çalan',
      '!calan',
      '!atla',
      '!geç',
      '!gec',
      '!dur',
      '!devam',
      '!liste',
      '!tarz',
      '!konu',
      '!yardım',
      '!yardim',
      '!komutlar',
      '!zar',
      'zar at',
      '!şans',
      '!sans',
      'şansım',
      '!alkış',
      '!alkis',
      'alkış',
      '!puan',
      '!profil',
      '!ben',
      '!top',
      '!liderler',
      '!düello',
      '!duello',
      '!espri',
      '!fıkra',
      '!fikra',
      '!şaka',
      '!saka',
      '!selam',
      'armağan',
      'armagan',
      '!armağan',
      '!armagan',
      'hediye',
      '!hediye',
      'mesaj',
      '!mesaj',
      'burç',
      'burc',
      '!burç',
      '!burc',
      'fal',
      '!fal',
      'tarot',
      '!tarot',
      'bilmece',
      '!bilmece',
      '!cevap',
      '!oy',
      '!kelime',
      '!kelimeüret',
      '!kelimeuret',
      '!kelimedur',
      '!tercih',
      '!doğruluk',
      '!dogruluk',
      '!cesaret',
      '!soru',
      '!konuaç',
      '!konuac',
      '!mod',
      '!hafıza',
      '!hafiza',
      '!şiir',
      '!siir',
      '!mani',
      '!dörtlük',
      '!çay',
      '!cay',
      '!kahve',
      '!ikram',
      '!ıhlamur',
      '!ihlamur',
      '!limonata',
      '!süt',
      '!sut',
      '!aşkölçer',
      '!askolcer',
      '!uyum',
      '!gününsözü',
      '!gununsozu',
      '!özlüsöz',
      '!tavsiye',
      '!efkar',
      '!kapak',
      '!lafat',
    ])
  );
  return `// ==UserScript==
// @name         Okeysin Lobi <-> Radyo DJ Bot İki Yönlü AI Köprüsü
// @namespace    https://okeysin.com/
// @version      3.4
// @description  Okeysin lobi sohbetini stüdyoya aktarır, kopmalarda otomatik bağlanır ve Sunucu Direkt WebSocket (Mtr697) için 1 tıkla Bot Nick + UserHash çıkarır.
// @match        *://*.okeysin.com/*
// @match        *://okeysin.com/*
// @run-at       document-idle
// @connect      *
// @grant        GM_xmlhttpRequest
// @grant        GM_setClipboard
// @grant        unsafeWindow
// ==/UserScript==

(function () {
  'use strict';

  const BRIDGE_VERSION = '3.4';
  const RADIO_WEBHOOK = ${JSON.stringify(endpoint)};
  const HEARTBEAT_URL = ${JSON.stringify(heartbeatUrl)};
  const REPLIES_STREAM_URL = ${JSON.stringify(repliesStreamUrl)};
  const REPLIES_POLL_URL = ${JSON.stringify(repliesPollUrl)};
  const LOBBY_TOKEN = ${JSON.stringify(settings.lobbyToken)};
  const STATION_NAME = ${JSON.stringify(stationLabel)};
  const CONFIGURED_BOT_NAME = ${JSON.stringify(configuredBotLabel)};

  const CHAT_CONTAINER_SELECTOR =
    '#chat-messages, .chat-messages, .sohbet-mesajlar, #messages, .chat-box, .chat-content, .lobby-chat, [class*="chat" i] [class*="list" i], [class*="sohbet" i] [class*="mesaj" i]';
  const CHAT_INPUT_SELECTOR =
    '#chat-input, .chat-input, input[name*="chat" i], input[name*="msg" i], input[name*="mesaj" i], input[enterkeyhint="send"], input[placeholder*="yaz" i], input[placeholder*="sohbet" i], input[placeholder*="mesaj" i], textarea[placeholder*="yaz" i], textarea[placeholder*="mesaj" i], textarea[placeholder*="sohbet" i], [contenteditable="true"]';
  const COMMAND_PREFIXES = ${JSON.stringify(mergedCommands)};

  const AUTO_POST_KEY = 'okey_radio_auto_post_chat';
  const AUTO_SUBMIT_KEY = 'okey_radio_auto_submit_chat';
  const LOCKED_INPUT_KEY = 'okey_radio_locked_input_selector';
  const LOCKED_INPUT_META_KEY = 'okey_radio_locked_input_meta';
  const POSTED_IDS_KEY = 'okey_radio_posted_reply_ids';
  const CLAIMED_IDS_KEY = 'okey_radio_claimed_reply_ids';
  const POSTED_TEXT_KEY = 'okey_radio_posted_text_fps';
  const PILL_POS_KEY = 'okey_radio_pill_pos';
  const PILL_COLLAPSED_KEY = 'okey_radio_pill_collapsed';

  let autoPostEnabled = localStorage.getItem(AUTO_POST_KEY) !== 'false';
  let autoSubmitEnabled = localStorage.getItem(AUTO_SUBMIT_KEY) !== 'false';
  let lockedInputEl = null;
  let remoteFrameHasBox = false;
  let pickerActive = false;
  let repliesBaselineReady = false;
  let streamConnected = false;
  let gmPollOk = false;
  let tokenMismatch = false;
  let reconnectingNow = false;
  let activeEventSource = null;
  let sseReconnectTimer = null;
  let sseRetryDelayMs = 1500;
  let lastSseTrafficAt = 0;
  let lastHeartbeatOkAt = 0;
  let heartbeatRetryTimer = null;
  let pillManuallyClosed = false;
  let deliveredCount = 0;
  let sentChatCount = 0;
  let lastReplyText = '';
  let lastDeliveryOk = true;
  let lastDeliveryError = '';
  let replyDelayMs = ${initialDelayMs};

  function getPageGlobals() {
    try {
      const w = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
      return {
        mydata: w && w.mydata ? w.mydata : null,
        AyarIP: w && w.AyarIP ? String(w.AyarIP) : '',
      };
    } catch {
      return { mydata: null, AyarIP: '' };
    }
  }

  function extractLocalWsAuth() {
    const g = getPageGlobals();
    const qs = new URLSearchParams(window.location.search || '');
    const nick = String((g.mydata && g.mydata.kull) || qs.get('Nick') || '').trim();
    const hash = String((g.mydata && g.mydata.hash) || qs.get('Hash') || '').trim();
    const port = String((g.mydata && g.mydata.odaport) || qs.get('Port') || '19052').trim();
    const finger = String((g.mydata && g.mydata.finger) || '0').trim() || '0';
    const host = (g.AyarIP || 'okeysin.mtroyun.com').replace(/^wss?:\\/\\//i, '').replace(/\\/.*$/, '');
    if (!nick || !hash) return null;
    return {
      botnick: nick,
      userhash: hash,
      url: 'wss://' + host + ':' + (port || '19052'),
      finger,
    };
  }

  function copyTextSafely(text) {
    try {
      if (typeof GM_setClipboard === 'function') {
        GM_setClipboard(text, 'text');
        return true;
      }
    } catch {
      // fallback
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
        return true;
      }
    } catch {
      // ignore
    }
    return false;
  }

  function detectSiteActiveNick() {
    const g = getPageGlobals();
    if (g.mydata && typeof g.mydata.kull === 'string' && g.mydata.kull.trim()) {
      return g.mydata.kull.trim();
    }
    const selectors = [
      '#AnaNickDiv',
      '#AnaNickMDiv',
      '[id*="AnaNick" i]',
      '[class*="ana-nick" i]',
      '[data-active-nick]',
      '[data-my-nick]',
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (!el) continue;
      const raw = (el.getAttribute('data-active-nick') || el.getAttribute('data-my-nick') || el.textContent || '').trim();
      const cleaned = raw.replace(/[\\u200B-\\u200D\\uFEFF]/g, '').replace(/^[:\\s•@]+|[:\\s•]+$/g, '').trim();
      if (cleaned && cleaned.length >= 2 && cleaned.length <= 32 && !/^giri[şs]/i.test(cleaned)) {
        return cleaned;
      }
    }
    return '';
  }

  function getEffectiveBotName() {
    return CONFIGURED_BOT_NAME || detectSiteActiveNick() || '';
  }

  function normalizeTr(s) {
    return String(s || '').toLocaleLowerCase('tr-TR').replace(/\\u0307/g, '').trim();
  }

  function addFifoSet(setObj, val, maxLen) {
    setObj.add(val);
    if (setObj.size > maxLen) {
      const oldest = setObj.values().next().value;
      if (oldest !== undefined) setObj.delete(oldest);
    }
  }

  const processed = new Set();
  const seenReplyIds = new Set();
  const seenModIds = new Set();
  const recentBotOutbox = [];
  const mutedUsers = new Map();
  const recentDomNodes = [];
  const outgoingChatQueue = [];
  let isPostingQueueBusy = false;

  const SYSTEM_NICK_REGEX =
    /^(masa(\\s+puanlar[ıi]|\\s+no|\\s+\\d+)?|puan(lar[ıi]?)?|katsay[ıi](s[ıi])?|okeys[iı]n(\\.com)?|h[ıi]z|yava[şs]|normal|seri|s[üu]re|durum|seviye|r[üu]tbe|kurallar|y[öo]netim|ayarlar|ses|m[üu]zik|sistem|bilgi|uyar[ıi]|duyuru|oda|salon|saat|tarih|skor|kazanan|okey|oyun|tur|el|genel|admin|mod|sunucu|bot|turnuva|eşleşme|eslesme)$/i;

  function cleanNick(raw) {
    const cleaned = String(raw || '')
      .replace(/^[\\s<\\[\`'"*•@]+|[\\s>\\]\`'"*•:»]+$/g, '')
      .replace(/[\`<>]/g, '')
      .trim();
    return cleaned || 'Lobi';
  }

  function hasRealNickLetters(name) {
    const letters = String(name || '').match(/[A-Za-zÇĞİÖŞÜçğıöşü]/g) || [];
    return letters.length >= 2;
  }

  function isSystemChatLine(user, msg) {
    const u = String(user || '').trim();
    const m = String(msg || '').trim();
    if (!u || !m) return true;
    if (u === 'LobiSkor') return false;
    const uLower = u.toLocaleLowerCase('tr-TR').replace(/\\u0307/g, '');
    const full = (u + ' ' + m).toLocaleLowerCase('tr-TR').replace(/\\u0307/g, '');
    if (/^\\d{1,2}:\\d{2}(:\\d{2})?$/.test(u)) return true;
    if (/^[\\d\\s.#)\\-:/*]+$/.test(u) || /^\\d+[.)\\-:]*$/.test(u)) return true;
    if (!hasRealNickLetters(u)) return true;
    if (SYSTEM_NICK_REGEX.test(uLower)) return true;
    if (/^(masa|oda|puan|katsay[ıi]|kazanan|s[ıi]ra|h[ıi]z|okeys[iı]n|turnuva|skor)\\b/i.test(uLower) && u.includes(' ')) return true;
    if (u.split(/\\s+/).length >= 4) return true;
    if (/puanlar[ıi]\\s+katsay[ıi]s[ıi]/i.test(full)) return true;
    return false;
  }

  function isBotMentionLine(text) {
    const lower = normalizeTr(text);
    if (!lower) return false;
    const botLower = normalizeTr(getEffectiveBotName());
    const botFirst = botLower.split(/\\s+/)[0] || '';
    const botCompact = botLower.replace(/\\s+/g, '');
    const stationLower = normalizeTr(STATION_NAME);
    const stationCompact = stationLower.replace(/\\s+/g, '');
    const tags = [
      botLower ? '@' + botLower : '',
      botCompact ? '@' + botCompact : '',
      botFirst.length >= 4 ? '@' + botFirst : '',
      '@imajfm',
      '@imaj',
      stationLower ? '@' + stationLower : '',
      stationCompact ? '@' + stationCompact : '',
      '@bot',
      '@dj',
      '@radyo',
    ].filter(Boolean);
    return tags.some((tag) => lower.includes(tag));
  }

  function getSharedList(key) {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  }

  function markSharedPosted(id) {
    if (!id) return;
    try {
      const list = getSharedList(POSTED_IDS_KEY).filter((x) => x !== id);
      list.push(id);
      if (list.length > 150) list.splice(0, list.length - 150);
      localStorage.setItem(POSTED_IDS_KEY, JSON.stringify(list));
    } catch {
      // ignore storage quota errors
    }
  }

  function wasSharedPosted(id) {
    return Boolean(id && getSharedList(POSTED_IDS_KEY).includes(id));
  }

  function claimSharedReplyId(id) {
    if (!id) return true;
    try {
      const list = getSharedList(CLAIMED_IDS_KEY);
      if (list.includes(id)) return false;
      list.push(id);
      if (list.length > 150) list.splice(0, list.length - 150);
      localStorage.setItem(CLAIMED_IDS_KEY, JSON.stringify(list));
      return true;
    } catch {
      return true;
    }
  }

  function buildBridgeTextFp(text) {
    return normalizeTr(text)
      .replace(/^\\[[^\\]]{2,34}\\]\\s*/g, '')
      .replace(/\\s+/g, ' ')
      .trim()
      .slice(0, 120);
  }

  function wasSharedTextRecentlyPosted(text) {
    const fp = buildBridgeTextFp(text);
    if (!fp) return false;
    try {
      const now = Date.now();
      const raw = JSON.parse(localStorage.getItem(POSTED_TEXT_KEY) || '[]');
      if (!Array.isArray(raw)) return false;
      return raw.some((item) => item && item.fp === fp && now - Number(item.ts || 0) < 12000);
    } catch {
      return false;
    }
  }

  function markSharedTextPosted(text) {
    const fp = buildBridgeTextFp(text);
    if (!fp) return;
    try {
      const now = Date.now();
      const raw = JSON.parse(localStorage.getItem(POSTED_TEXT_KEY) || '[]');
      const fresh = (Array.isArray(raw) ? raw : []).filter(
        (item) => item && item.fp !== fp && now - Number(item.ts || 0) < 20000
      );
      fresh.push({ fp, ts: now });
      if (fresh.length > 40) fresh.splice(0, fresh.length - 40);
      localStorage.setItem(POSTED_TEXT_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
  }

  function rememberBotText(text) {
    const norm = String(text || '').toLowerCase().replace(/\\s+/g, ' ').trim();
    if (!norm) return;
    recentBotOutbox.push({ norm, ts: Date.now() });
    if (recentBotOutbox.length > 40) recentBotOutbox.shift();
  }

  function isOwnBotEcho(rawLine) {
    const norm = String(rawLine || '').toLowerCase().replace(/\\s+/g, ' ').trim();
    if (!norm) return true;
    const stationLower = STATION_NAME.toLowerCase();
    const botLower = getEffectiveBotName().toLowerCase();
    if (
      norm.startsWith('[radyo bot') ||
      norm.startsWith('╔═') ||
      norm.startsWith('╚═') ||
      norm.startsWith('【') ||
      (botLower && norm.includes('[' + botLower + ']')) ||
      (stationLower && norm.includes('[' + stationLower + ']')) ||
      norm.includes('[hoş geldiniz]') ||
      norm.includes('[yayında]') ||
      norm.includes('[sırada') ||
      norm.includes('[yayın akışı]') ||
      norm.includes('iyi dinlemeler diler') ||
      norm.includes('keyifli oyunlar diler') ||
      norm.includes('isteğiniz sıraya alındı') ||
      norm.includes('şimdi yayında, keyifli dinlemeler') ||
      norm.includes('sıraya alındı:') ||
      norm.includes('istek sıraya alındı') ||
      norm.includes('şimdi yayında') ||
      norm.includes('yayına alınıyor:') ||
      norm.includes('sıranız geldi!') ||
      norm.includes('canlı yarışma') ||
      norm.includes('kelime türetmece') ||
      norm.includes('ikili tercih') ||
      norm.includes('masa muhabbeti') ||
      norm.includes('sürpriz lobi etkinliği') ||
      norm.includes('turnuva & masa eşleşmesi') ||
      norm.includes('oyun & turnuva skoru') ||
      norm.includes('radyo köprüsü') ||
      norm.includes('bağlantı testi')
    ) {
      return true;
    }
    const now = Date.now();
    return recentBotOutbox.some((item) => {
      if (now - item.ts >= 45000) return false;
      const bodyOnly = item.norm.replace(/^\\[[^\\]]{2,34}\\]\\s*/, '');
      return (
        (item.norm.length >= 10 && norm.includes(item.norm.slice(0, 32))) ||
        (bodyOnly.length >= 10 && norm.includes(bodyOnly.slice(0, 32)))
      );
    });
  }

  function isMutedLocally(user) {
    const key = cleanNick(user).toLowerCase();
    const exp = mutedUsers.get(key);
    if (exp === undefined) return false;
    if (exp !== null && Date.now() > exp) {
      mutedUsers.delete(key);
      return false;
    }
    return true;
  }

  function isBotCommand(text) {
    const lower = String(text || '').trim().toLowerCase();
    if (!lower) return false;
    return COMMAND_PREFIXES.some((p) => {
      const cp = p.toLowerCase();
      if (lower === cp) return true;
      return (
        lower.startsWith(cp + ' ') ||
        lower.startsWith(cp + ':') ||
        lower.startsWith(cp + '-')
      );
    });
  }

  function gmRequest(opts) {
    if (typeof GM_xmlhttpRequest === 'function') {
      GM_xmlhttpRequest(opts);
      return;
    }
    fetch(opts.url, {
      method: opts.method || 'GET',
      headers: opts.headers || {},
      body: opts.data,
    })
      .then(async (r) => {
        const text = await r.text();
        opts.onload && opts.onload({ status: r.status, responseText: text });
      })
      .catch((err) => opts.onerror && opts.onerror(err));
  }

  function scheduleHeartbeatRetry(delayMs) {
    if (heartbeatRetryTimer) return;
    heartbeatRetryTimer = setTimeout(() => {
      heartbeatRetryTimer = null;
      sendHeartbeat();
    }, delayMs || 3500);
  }

  function sendHeartbeat() {
    const foundInput = findChatInput();
    const hasInputHere = Boolean(foundInput) || (window === window.top && remoteFrameHasBox);
    if (window !== window.top && !foundInput && !document.querySelector(CHAT_CONTAINER_SELECTOR)) {
      return;
    }
    const activeNick = detectSiteActiveNick();
    gmRequest({
      method: 'POST',
      url: HEARTBEAT_URL,
      timeout: 8000,
      headers: {
        'Content-Type': 'application/json',
        'x-lobby-token': LOBBY_TOKEN,
      },
      data: JSON.stringify({
        version: BRIDGE_VERSION,
        token: LOBBY_TOKEN,
        activeNick,
        hasInput: hasInputHere,
        autoPostEnabled,
        autoSubmitEnabled,
        inIframe: window !== window.top,
        deliveredCount,
        lastDeliveryOk,
        lastDeliveryError,
        pageUrl: location.href,
      }),
      onload: (res) => {
        if (res.status === 401) {
          tokenMismatch = true;
          updatePillUi();
          scheduleHeartbeatRetry(8000);
          return;
        }
        if (res.status >= 200 && res.status < 300) {
          tokenMismatch = false;
          lastHeartbeatOkAt = Date.now();
          try {
            const data = JSON.parse(res.responseText);
            if (typeof data.replyDelaySec === 'number' && Number.isFinite(data.replyDelaySec)) {
              replyDelayMs = Math.max(1000, Math.min(30000, data.replyDelaySec * 1000));
            }
          } catch {
            // ignore
          }
          updatePillUi();
        } else {
          scheduleHeartbeatRetry(4000);
        }
      },
      onerror: () => {
        scheduleHeartbeatRetry(3000);
        updatePillUi();
      },
      ontimeout: () => {
        scheduleHeartbeatRetry(3000);
      },
    });
  }

  function sendToRadio(user, message, eventType) {
    const cleanUser = cleanNick(user);
    if (isMutedLocally(cleanUser)) return;
    if (isSystemChatLine(cleanUser, message)) return;
    sentChatCount += 1;

    const payload = JSON.stringify({
      user: cleanUser,
      message: message,
      token: LOBBY_TOKEN,
      source: 'Okeysin Lobi',
      eventType: eventType === 'chat' ? 'chat' : 'command',
    });

    gmRequest({
      method: 'POST',
      url: RADIO_WEBHOOK,
      headers: {
        'Content-Type': 'application/json',
        'x-lobby-token': LOBBY_TOKEN,
      },
      data: payload,
      onload: (res) => {
        if (res.status >= 400) {
          console.warn('[Radyo Köprüsü] Sunucu yanıtı:', res.status, res.responseText);
        } else if (eventType === 'command') {
          console.log('[Radyo Köprüsü] Komut iletildi:', cleanUser, '->', message);
        }
      },
      onerror: (err) => console.warn('[Radyo Köprüsü] İletim hatası:', err),
    });
  }

  function computeCssPath(el) {
    if (!(el instanceof Element)) return '';
    if (el.id) return '#' + CSS.escape(el.id);
    const parts = [];
    let cur = el;
    while (cur && cur.nodeType === 1 && parts.length < 6) {
      let sel = cur.tagName.toLowerCase();
      if (cur.id) {
        parts.unshift('#' + CSS.escape(cur.id));
        break;
      }
      const cls = Array.from(cur.classList || [])
        .filter((c) => c && !c.startsWith('okey-') && !/^(focus|active|hover|ng-|css-)/i.test(c))
        .slice(0, 2);
      if (cls.length) sel += '.' + cls.map((c) => CSS.escape(c)).join('.');
      const parent = cur.parentElement;
      if (parent) {
        const siblings = Array.from(parent.children).filter((s) => s.tagName === cur.tagName);
        if (siblings.length > 1) {
          sel += ':nth-of-type(' + (siblings.indexOf(cur) + 1) + ')';
        }
      }
      parts.unshift(sel);
      cur = cur.parentElement;
    }
    return parts.join(' > ');
  }

  function saveLockedInputMeta(el) {
    try {
      const meta = {
        tag: el.tagName,
        id: el.id || '',
        name: el.getAttribute('name') || '',
        placeholder: el.getAttribute('placeholder') || '',
        ariaLabel: el.getAttribute('aria-label') || '',
      };
      localStorage.setItem(LOCKED_INPUT_META_KEY, JSON.stringify(meta));
    } catch {
      // ignore storage quota errors
    }
  }

  function findInputByMeta() {
    try {
      const raw = localStorage.getItem(LOCKED_INPUT_META_KEY);
      if (!raw) return null;
      const meta = JSON.parse(raw);
      if (!meta || !meta.tag) return null;
      const candidates = Array.from(
        document.querySelectorAll(meta.tag.toLowerCase() + ', [contenteditable="true"]')
      ).filter((el) => isValidChatInput(el, true));
      if (meta.id) {
        const byId = candidates.find((el) => el.id === meta.id);
        if (byId) return byId;
      }
      if (meta.name) {
        const byName = candidates.find((el) => (el.getAttribute('name') || '') === meta.name);
        if (byName) return byName;
      }
      if (meta.placeholder) {
        const byPh = candidates.find(
          (el) => (el.getAttribute('placeholder') || '') === meta.placeholder
        );
        if (byPh) return byPh;
      }
      if (meta.ariaLabel) {
        const byAria = candidates.find(
          (el) => (el.getAttribute('aria-label') || '') === meta.ariaLabel
        );
        if (byAria) return byAria;
      }
    } catch {
      // ignore malformed meta
    }
    return null;
  }

  function isValidChatInput(el, isLocked) {
    if (!(el instanceof HTMLElement)) return false;
    if (el.closest('#okey-radio-bridge-pill')) return false;
    if (el.disabled || el.readOnly) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') {
      return false;
    }
    if (!isLocked && style.opacity === '0') {
      return false;
    }
    const tag = el.tagName;
    if (tag === 'INPUT') {
      const t = (el.getAttribute('type') || 'text').toLowerCase();
      if (['hidden', 'checkbox', 'radio', 'file', 'submit', 'button', 'password', 'number', 'search', 'range'].includes(t)) {
        return false;
      }
    }
    if (!isLocked) {
      const hint = (
        (el.getAttribute('placeholder') || '') +
        ' ' +
        (el.getAttribute('name') || '') +
        ' ' +
        (el.id || '') +
        ' ' +
        (el.className || '')
      ).toLowerCase();
      if (/\\b(ara|search|filtre|filter|kullanici|username|sifre|password|email|masa|oda)\\b/.test(hint)) {
        return false;
      }
    }
    const rect = el.getBoundingClientRect();
    return isLocked ? rect.width >= 20 && rect.height >= 10 : rect.width >= 50 && rect.height >= 14;
  }

  function findChatInput() {
    if (lockedInputEl && document.contains(lockedInputEl) && isValidChatInput(lockedInputEl, true)) {
      return lockedInputEl;
    }
    const savedSelector = localStorage.getItem(LOCKED_INPUT_KEY);
    if (savedSelector) {
      try {
        const found = document.querySelector(savedSelector);
        if (found && isValidChatInput(found, true)) {
          lockedInputEl = found;
          return found;
        }
      } catch {
        // invalid saved selector
      }
    }

    const byMeta = findInputByMeta();
    if (byMeta) {
      lockedInputEl = byMeta;
      return byMeta;
    }

    const specific = Array.from(document.querySelectorAll(CHAT_INPUT_SELECTOR)).filter((el) =>
      isValidChatInput(el, false)
    );
    if (specific.length > 0) {
      return specific[specific.length - 1];
    }

    const allInputs = Array.from(
      document.querySelectorAll('input[type="text"], input:not([type]), textarea, [contenteditable="true"]')
    ).filter((el) => isValidChatInput(el, false));

    const insideChat = allInputs.filter(
      (el) =>
        el.closest(CHAT_CONTAINER_SELECTOR) ||
        el.closest('[class*="chat" i], [class*="sohbet" i], [id*="chat" i], [id*="sohbet" i]')
    );
    if (insideChat.length > 0) return insideChat[insideChat.length - 1];

    const bottomInputs = allInputs.filter((el) => el.getBoundingClientRect().bottom > window.innerHeight * 0.4);
    if (bottomInputs.length > 0) return bottomInputs[bottomInputs.length - 1];

    return allInputs[allInputs.length - 1] || null;
  }

  function setNativeInputValue(el, value) {
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const desc = Object.getOwnPropertyDescriptor(proto, 'value');
    if (desc && typeof desc.set === 'function') {
      desc.set.call(el, value);
    } else {
      el.value = value;
    }
    try {
      el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: value }));
    } catch {
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function dispatchLegacyEnter(el, eventType) {
    let ev;
    try {
      ev = new KeyboardEvent(eventType, {
        key: 'Enter',
        code: 'Enter',
        keyCode: 13,
        which: 13,
        bubbles: true,
        cancelable: true,
      });
      Object.defineProperty(ev, 'keyCode', { get: () => 13 });
      Object.defineProperty(ev, 'which', { get: () => 13 });
    } catch {
      ev = new Event(eventType, { bubbles: true, cancelable: true });
    }
    el.dispatchEvent(ev);
  }

  function triggerChatSubmit(input) {
    if (input.dataset && input.dataset.okeySubmitting === '1') return;
    if (input.dataset) {
      input.dataset.okeySubmitting = '1';
      setTimeout(() => {
        try { delete input.dataset.okeySubmitting; } catch { input.dataset.okeySubmitting = ''; }
      }, 900);
    }

    const form = input.closest('form');
    let formSubmitted = false;
    const onFormSubmit = () => { formSubmitted = true; };
    if (form) form.addEventListener('submit', onFormSubmit, { capture: true, once: true });

    dispatchLegacyEnter(input, 'keydown');
    dispatchLegacyEnter(input, 'keypress');
    dispatchLegacyEnter(input, 'keyup');

    setTimeout(() => {
      if (form) form.removeEventListener('submit', onFormSubmit, { capture: true });
      if (formSubmitted) return;

      const stillHasText = input.isContentEditable
        ? Boolean((input.textContent || '').trim())
        : Boolean((input.value || '').trim());
      if (!stillHasText) return;

      const containers = [
        form,
        input.parentElement,
        input.parentElement?.parentElement,
        input.parentElement?.parentElement?.parentElement,
      ].filter(Boolean);

      let clickedBtn = false;
      for (const container of containers) {
        const btns = Array.from(
          container.querySelectorAll(
            'button, input[type="submit"], [role="button"], a, span[onclick], [class*="send" i], [class*="gonder" i], [title*="Gönder" i], [title*="Send" i], [class*="paper-plane" i]'
          )
        ).filter((b) => b !== input && !b.closest('#okey-radio-bridge-pill'));

        const btn = btns.find((b) => {
          const r = b.getBoundingClientRect();
          const st = window.getComputedStyle(b);
          return r.width >= 12 && r.height >= 12 && st.display !== 'none' && st.visibility !== 'hidden';
        });
        if (btn && typeof btn.click === 'function') {
          btn.click();
          clickedBtn = true;
          break;
        }
      }

      if (!clickedBtn && form) {
        try {
          if (typeof form.requestSubmit === 'function') form.requestSubmit();
          else form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        } catch {
          // ignore
        }
      }
    }, 280);
  }

  function writeTextImmediateToBox(text, forceAuto) {
    if (!text) return false;
    if (!forceAuto && !autoPostEnabled) return false;

    const input = findChatInput();
    if (!input) return false;

    const isSingleLineInput =
      input.tagName === 'INPUT' && !input.isContentEditable;
    const preparedText = isSingleLineInput
      ? String(text)
          .split(/\\r?\\n/)
          .map((l) => l.trim())
          .filter(Boolean)
          .join(' │ ')
      : String(text);

    rememberBotText(preparedText);
    rememberBotText(text);
    markSharedTextPosted(preparedText);
    input.focus();

    if (input.isContentEditable) {
      try {
        document.execCommand('selectAll', false);
        document.execCommand('insertText', false, preparedText);
      } catch {
        input.textContent = preparedText;
      }
      if ((input.textContent || '').trim() !== preparedText.trim()) {
        input.textContent = preparedText;
      }
      try {
        input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: preparedText }));
      } catch {
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    } else {
      setNativeInputValue(input, preparedText);
    }

    const oldOutline = input.style.outline;
    input.style.outline = '2px solid #F59E0B';
    setTimeout(() => { input.style.outline = oldOutline; }, 900);

    if (forceAuto || autoSubmitEnabled) {
      setTimeout(() => triggerChatSubmit(input), 60);
    }
    lastDeliveryOk = true;
    lastDeliveryError = '';
    console.log('[Radyo Köprüsü v3.4] Lobi kutusuna yazıldı:', preparedText);
    return true;
  }

  function forwardToFrames(text, forceAuto, replyId) {
    if (window !== window.top) return false;
    const frames = Array.from(document.querySelectorAll('iframe'));
    if (frames.length === 0) return false;
    frames.forEach((frame) => {
      try {
        frame.contentWindow?.postMessage(
          { type: 'OKEY_RADIO_POST_TEXT', text, forceAuto: Boolean(forceAuto), replyId, forwardedByTop: true },
          '*'
        );
      } catch {
        // ignore cross-origin frame post failure
      }
    });
    return true;
  }

  function processOutgoingChatQueue() {
    if (isPostingQueueBusy || outgoingChatQueue.length === 0) return;
    isPostingQueueBusy = true;
    const item = outgoingChatQueue.shift();
    try {
      if (item.replyId && wasSharedPosted(item.replyId)) {
        return;
      }
      const ok = writeTextImmediateToBox(item.text, item.forceAuto);
      if (ok) {
        deliveredCount += 1;
        if (item.replyId) markSharedPosted(item.replyId);
        if (window !== window.top) {
          try {
            window.top?.postMessage({ type: 'OKEY_RADIO_DELIVERED', replyId: item.replyId }, '*');
          } catch {
            // ignore
          }
        }
        updatePillUi();
      } else {
        const forwarded = window === window.top ? forwardToFrames(item.text, item.forceAuto, item.replyId) : false;
        if (!forwarded) {
          lastDeliveryOk = false;
          lastDeliveryError = !item.forceAuto && !autoPostEnabled
            ? 'Oto-Yaz kapalı olduğu için kutuya yazılmadı'
            : 'Okeysin sohbet kutusu bulunamadı (Kutu Seç yapın)';
          console.warn('[Radyo Köprüsü v3.4] Yazma başarısız:', lastDeliveryError);
          sendHeartbeat();
          updatePillUi();
        }
      }
    } finally {
      setTimeout(() => {
        isPostingQueueBusy = false;
        processOutgoingChatQueue();
      }, Math.max(1000, replyDelayMs));
    }
  }

  function postReplyToLobbyChatBox(text, forceAuto, replyId) {
    if (!text) return false;
    if (!forceAuto && !autoPostEnabled) {
      lastDeliveryOk = false;
      lastDeliveryError = 'Oto-Yaz: Kapalı';
      sendHeartbeat();
      return false;
    }
    if (replyId && (wasSharedPosted(replyId) || outgoingChatQueue.some((q) => q.replyId === replyId))) {
      return true;
    }
    if (!forceAuto && wasSharedTextRecentlyPosted(text)) {
      return true;
    }

    const input = findChatInput();
    if (!input) {
      if (window === window.top && forwardToFrames(text, forceAuto, replyId)) {
        return true;
      }
      lastDeliveryOk = false;
      lastDeliveryError = 'Sohbet kutusu bulunamadı (Kutu Seç yapın)';
      sendHeartbeat();
      updatePillUi();
      return false;
    }

    outgoingChatQueue.push({ text, forceAuto: Boolean(forceAuto), replyId });
    processOutgoingChatQueue();
    return true;
  }

  function updatePillUi() {
    const statusEl = document.getElementById('okey-bridge-status-text');
    const boxStatusEl = document.getElementById('okey-bridge-box-text');
    const previewEl = document.getElementById('okey-bridge-last-reply');
    const foundInput = findChatInput();
    const hasLockedSaved = Boolean(
      lockedInputEl ||
        localStorage.getItem(LOCKED_INPUT_KEY) ||
        localStorage.getItem(LOCKED_INPUT_META_KEY) ||
        remoteFrameHasBox
    );

    if (statusEl) {
      const connLabel = tokenMismatch
        ? 'Token Uyuşmuyor!'
        : streamConnected
        ? 'Canlı'
        : reconnectingNow
        ? 'Yeniden Bağlanıyor...'
        : gmPollOk
        ? 'GM Canlı'
        : 'Bağlanıyor...';
      statusEl.textContent =
        'v' +
        BRIDGE_VERSION +
        ' · ' +
        connLabel +
        (deliveredCount > 0 ? ' · ' + deliveredCount + '↑' : '') +
        (sentChatCount > 0 ? ' ' + sentChatCount + '↓' : '');
      statusEl.style.color = tokenMismatch
        ? '#FCA5A5'
        : streamConnected
        ? '#6EE7B7'
        : gmPollOk
        ? '#FCD34D'
        : '#F59E0B';
    }
    if (boxStatusEl) {
      if (pickerActive) {
        boxStatusEl.textContent = 'Şimdi Okeysin sohbet kutusuna tıklayın (İptal: ESC)...';
        boxStatusEl.style.color = '#F59E0B';
      } else if (foundInput || (window === window.top && remoteFrameHasBox)) {
        boxStatusEl.textContent = hasLockedSaved
          ? 'Sohbet Kutusu Kilitli ✓' + (remoteFrameHasBox && !foundInput ? ' (Çerçeve)' : '')
          : 'Sohbet Kutusu Hazır ✓';
        boxStatusEl.style.color = '#6EE7B7';
      } else {
        boxStatusEl.textContent = 'Kutu Bulunamadı — "Kutu Seç" ile kutuya tıklayın';
        boxStatusEl.style.color = '#FCA5A5';
      }
    }
    if (previewEl) {
      if (lastReplyText) {
        previewEl.style.display = 'flex';
        const span = document.getElementById('okey-bridge-last-reply-text');
        if (span) span.textContent = lastReplyText;
      } else {
        previewEl.style.display = 'none';
      }
    }
  }

  function appendVisualCard(label, message) {
    const container = document.querySelector(CHAT_CONTAINER_SELECTOR);
    if (!container) return;
    const line = document.createElement('div');
    line.style.cssText = 'padding:5px 9px;margin:4px 0;border-radius:6px;background:#131A26;color:#F8FAFC;font-size:12px;border:1px solid #334155;';
    const badge = document.createElement('strong');
    badge.style.color = '#F59E0B';
    badge.textContent = '[' + STATION_NAME + ' · ' + label + '] ';
    const span = document.createElement('span');
    span.textContent = message;
    line.appendChild(badge);
    line.appendChild(span);
    container.appendChild(line);
    container.scrollTop = container.scrollHeight;
  }

  function handleIncomingLobbyReply(reply, skipIfBaseline) {
    if (!reply || !reply.id || seenReplyIds.has(reply.id)) return;
    addFifoSet(seenReplyIds, reply.id, 220);
    if (reply.deliveredByServerWs) return;
    if (skipIfBaseline || wasSharedPosted(reply.id) || wasSharedTextRecentlyPosted(reply.text)) return;
    if (!claimSharedReplyId(reply.id)) return;

    lastReplyText = reply.text;
    const queued = postReplyToLobbyChatBox(reply.text, false, reply.id);
    if (!queued && window === window.top && !remoteFrameHasBox) {
      appendVisualCard('Yanıt', reply.text);
    }
    updatePillUi();
  }

  function handleModerationEvent(mod, skipDomDelete) {
    if (!mod || !mod.id || seenModIds.has(mod.id)) return;
    addFifoSet(seenModIds, mod.id, 220);

    const userKey = cleanNick(mod.user).toLowerCase();
    if (mod.action === 'mute_user') {
      mutedUsers.set(userKey, typeof mod.expiresAt === 'number' ? mod.expiresAt : null);
    } else if (mod.action === 'unmute_user') {
      mutedUsers.delete(userKey);
      return;
    }

    if (skipDomDelete) return;

    const snippet = String(mod.messageSnippet || '').toLowerCase().trim();
    for (let i = recentDomNodes.length - 1; i >= 0; i--) {
      const item = recentDomNodes[i];
      if (!item || !item.node || !item.node.isConnected) continue;
      const matchesUser = userKey && item.userLower === userKey;
      const matchesSnippet = snippet && item.normText.includes(snippet);
      if (matchesSnippet || (mod.action === 'mute_user' && matchesUser)) {
        item.node.style.display = 'none';
      }
    }
  }

  function pollRepliesViaGm() {
    gmRequest({
      method: 'GET',
      url: REPLIES_POLL_URL,
      timeout: 7000,
      onload: (res) => {
        if (res.status < 200 || res.status >= 300) {
          gmPollOk = false;
          updatePillUi();
          return;
        }
        gmPollOk = true;
        reconnectingNow = false;
        try {
          const data = JSON.parse(res.responseText);
          if (typeof data.replyDelaySec === 'number' && Number.isFinite(data.replyDelaySec)) {
            replyDelayMs = Math.max(1000, Math.min(30000, data.replyDelaySec * 1000));
          }
          const list = Array.isArray(data.lobbyReplies) ? data.lobbyReplies : [];
          const mods = Array.isArray(data.moderationEvents) ? data.moderationEvents : [];

          if (!repliesBaselineReady) {
            list.forEach((r) => { if (r && r.id) seenReplyIds.add(r.id); });
            mods.forEach((m) => handleModerationEvent(m, true));
            repliesBaselineReady = true;
            updatePillUi();
            return;
          }

          mods.forEach((m) => handleModerationEvent(m, false));
          list.forEach((r) => handleIncomingLobbyReply(r, false));
          updatePillUi();
        } catch {
          // ignore json error
        }
      },
      onerror: () => {
        gmPollOk = false;
        updatePillUi();
      },
    });
  }

  function closeActiveStream() {
    if (activeEventSource) {
      try {
        activeEventSource.close();
      } catch {
        // ignore close error
      }
      activeEventSource = null;
    }
  }

  function scheduleStreamReconnect(customDelayMs) {
    if (sseReconnectTimer) return;
    const waitMs = typeof customDelayMs === 'number' ? customDelayMs : sseRetryDelayMs;
    reconnectingNow = true;
    updatePillUi();
    sseReconnectTimer = setTimeout(() => {
      sseReconnectTimer = null;
      openRepliesEventSource();
    }, waitMs);
    sseRetryDelayMs = Math.min(12000, Math.round(sseRetryDelayMs * 1.6));
  }

  function openRepliesEventSource() {
    closeActiveStream();
    try {
      const es = new EventSource(REPLIES_STREAM_URL);
      activeEventSource = es;
      es.onopen = () => {
        if (activeEventSource !== es) return;
        streamConnected = true;
        reconnectingNow = false;
        sseRetryDelayMs = 1500;
        lastSseTrafficAt = Date.now();
        updatePillUi();
      };
      es.onmessage = (event) => {
        if (activeEventSource !== es) return;
        lastSseTrafficAt = Date.now();
        streamConnected = true;
        reconnectingNow = false;
        try {
          const data = JSON.parse(event.data);
          if (data && data.type === 'ping') {
            return;
          }
          if (data && data.type === 'lobby_reply' && data.reply) {
            handleIncomingLobbyReply(data.reply, false);
            return;
          }
          if (data && data.type === 'lobby_moderation' && data.moderation) {
            handleModerationEvent(data.moderation, false);
            return;
          }
        } catch {
          // ignore malformed sse
        }
      };
      es.onerror = () => {
        if (activeEventSource !== es) return;
        streamConnected = false;
        closeActiveStream();
        scheduleStreamReconnect();
      };
    } catch (e) {
      streamConnected = false;
      console.warn('[Radyo Köprüsü v3.4] SSE engelli olabilir, GM polling aktif:', e);
      scheduleStreamReconnect(6000);
    }
  }

  function forceReconnectAll() {
    reconnectingNow = true;
    sseRetryDelayMs = 1500;
    if (sseReconnectTimer) {
      clearTimeout(sseReconnectTimer);
      sseReconnectTimer = null;
    }
    updatePillUi();
    pollRepliesViaGm();
    sendHeartbeat();
    openRepliesEventSource();
  }

  function connectRepliesStream() {
    pollRepliesViaGm();
    setInterval(pollRepliesViaGm, 1500);
    openRepliesEventSource();

    // Watchdog: if EventSource freezes or closes silently, heal it automatically
    setInterval(() => {
      const now = Date.now();
      const staleSse =
        !activeEventSource ||
        activeEventSource.readyState === 2 ||
        (streamConnected && lastSseTrafficAt > 0 && now - lastSseTrafficAt > 42000);
      if (staleSse && !sseReconnectTimer) {
        streamConnected = false;
        scheduleStreamReconnect(800);
      }
      if (lastHeartbeatOkAt > 0 && now - lastHeartbeatOkAt > 45000) {
        sendHeartbeat();
      }
    }, 10000);
  }

  function isTournamentScoreLine(rawLine) {
    return /\\b(turnuva|eşleşme|eslesme|kazanan|şampiyon|okeyle\\s*bitti|elendi|kaybetti)\\b|\\b\\S{2,20}\\s+vs\\.?\\s+\\S{2,20}\\b/i.test(rawLine);
  }

  function extractUserAndLine(rawLine) {
    let clean = rawLine.replace(/^\\[?\\d{1,2}:\\d{2}(?::\\d{2})?\\]?\\s*[-–|]?\\s*/, '').trim();
    if (!clean || isOwnBotEcho(clean)) return null;

    if (isTournamentScoreLine(clean)) {
      return { user: 'LobiSkor', msg: clean, eventType: 'chat' };
    }

    // 1. Always try extracting the real sender nick BEFORE falling back to bare commands!
    let m = clean.match(/^<([^>\\n]{1,36})>\\s*[:>]?\\s*(.+)$/);
    if (m) {
      const u = cleanNick(m[1]);
      const msg = m[2].trim();
      if (isSystemChatLine(u, msg)) return null;
      return { user: u, msg, eventType: isBotCommand(msg) ? 'command' : 'chat' };
    }

    m = clean.match(/^\\[([^\\]\\n]{2,32})\\]\\s*[:>]?\\s*(.+)$/);
    if (m && !/^\\d{1,2}:\\d{2}/.test(m[1])) {
      const u = cleanNick(m[1]);
      const msg = m[2].trim();
      if (isSystemChatLine(u, msg)) return null;
      return { user: u, msg, eventType: isBotCommand(msg) ? 'command' : 'chat' };
    }

    m = clean.match(/^([^:>»\\n]{2,34})\\s*[:>»]\\s*(.+)$/);
    if (m) {
      const u = cleanNick(m[1]);
      const msg = m[2].trim();
      if (isSystemChatLine(u, msg)) return null;
      return { user: u, msg, eventType: isBotCommand(msg) ? 'command' : 'chat' };
    }

    m = clean.match(/^(\\S{2,28})\\s+(.+)$/);
    if (m && (isBotCommand(m[2]) || isBotMentionLine(m[2]))) {
      const u = cleanNick(m[1]);
      if (!isSystemChatLine(u, m[2]) && !isBotCommand(u)) {
        return { user: u, msg: m[2].trim(), eventType: isBotCommand(m[2]) ? 'command' : 'chat' };
      }
    }

    // 2. Only if no nick prefix exists, treat as direct command or bot mention
    if (isBotCommand(clean)) {
      return { user: 'Lobi', msg: clean, eventType: 'command' };
    }

    if (isBotMentionLine(clean)) {
      const isMentionCmd = /(çal|cal|istek|sıra|sira|çalan|calan|zar|şans|sans|alkış|alkis|düello|duello|espri|yarışma|yarisma|cevap|burç|burc|fal|yardım|yardim|puan|top|hafıza|hafiza)/i.test(clean);
      return { user: 'Lobi', msg: clean, eventType: isMentionCmd ? 'command' : 'chat' };
    }

    return null;
  }

  function dispatchParsedMessage(node, parsed) {
    if (!parsed || !parsed.msg || parsed.msg.length < 1) return;
    const dedupKey = parsed.user.toLowerCase() + '::' + parsed.msg;
    if (processed.has(dedupKey) || isOwnBotEcho(parsed.msg)) return;
    addFifoSet(processed, dedupKey, 450);

    const userLower = parsed.user.toLowerCase();
    recentDomNodes.push({
      node,
      userLower,
      normText: parsed.msg.toLowerCase(),
    });
    if (recentDomNodes.length > 160) recentDomNodes.shift();

    if (isMutedLocally(parsed.user)) {
      node.style.display = 'none';
      return;
    }
    sendToRadio(parsed.user, parsed.msg, parsed.eventType);
  }

  function extractDomNodeUserHint(node) {
    const attrNick =
      node.getAttribute('data-nick') ||
      node.getAttribute('data-user') ||
      node.getAttribute('data-username') ||
      node.getAttribute('data-sender');
    if (attrNick) {
      const c = cleanNick(attrNick);
      if (hasRealNickLetters(c)) return c;
    }
    const nickChild = node.querySelector(
      '[class*="nick" i], [class*="user" i], [class*="author" i], [class*="sender" i], [class*="name" i], strong, b'
    );
    if (nickChild) {
      const c = cleanNick((nickChild.textContent || '').replace(/[:>»]+$/, ''));
      if (c.length >= 2 && c.length <= 28 && hasRealNickLetters(c) && !isBotCommand(c)) {
        return c;
      }
    }
    return '';
  }

  function parseNode(node) {
    if (!(node instanceof HTMLElement)) return;
    const tag = node.tagName;
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'OPTION'].includes(tag)) {
      return;
    }
    if (node.closest('#okey-radio-bridge-pill')) return;
    if (node.closest('header, nav, footer, [class*="table-info" i], [class*="scoreboard" i], [class*="rank" i], [class*="leader" i], [class*="player-list" i]')) {
      return;
    }
    const rawText = (node.innerText || '').trim();
    if (!rawText || rawText.length > 420 || isOwnBotEcho(rawText)) return;

    const rawLines = rawText.split(/\\r?\\n/).map((l) => l.trim()).filter(Boolean);
    // Drop pure leading/trailing time tokens so [14:50, nick, msg] parses cleanly as [nick, msg]
    const lines = rawLines.filter((l) => !/^\\[?\\d{1,2}:\\d{2}(?::\\d{2})?\\]?$/.test(l));

    // Handle 2-line chat DOM rows (<span class="nick">K3N4N</span><span class="msg">Selam</span>)
    if (lines.length === 2 && !lines[0].includes(':') && lines[0].length >= 2 && lines[0].length <= 28) {
      const candidateUser = cleanNick(lines[0].replace(/^\\[?\\d{1,2}:\\d{2}(?::\\d{2})?\\]?\\s*/, ''));
      const candidateMsg = lines[1].trim();
      if (candidateUser && candidateMsg && !isSystemChatLine(candidateUser, candidateMsg) && !isBotCommand(candidateUser)) {
        dispatchParsedMessage(node, {
          user: candidateUser,
          msg: candidateMsg,
          eventType: isBotCommand(candidateMsg) ? 'command' : 'chat',
        });
        return;
      }
    }

    // Handle 2-3 inline child elements when single line didn't contain ":"
    if (lines.length === 1 && !extractUserAndLine(lines[0]) && node.children.length >= 2 && node.children.length <= 4) {
      const parts = Array.from(node.children)
        .map((c) => (c.textContent || '').trim())
        .filter((t) => t && !/^\\[?\\d{1,2}:\\d{2}(?::\\d{2})?\\]?$/.test(t));
      if (parts.length === 2 && parts[0].length >= 2 && parts[0].length <= 28) {
        const candidateUser = cleanNick(parts[0]);
        const candidateMsg = parts[1];
        if (!isSystemChatLine(candidateUser, candidateMsg) && !isBotCommand(candidateUser)) {
          dispatchParsedMessage(node, {
            user: candidateUser,
            msg: candidateMsg,
            eventType: isBotCommand(candidateMsg) ? 'command' : 'chat',
          });
          return;
        }
      }
    }

    const domUserHint = extractDomNodeUserHint(node);
    for (const raw of lines) {
      if (isOwnBotEcho(raw)) continue;
      const parsed = extractUserAndLine(raw);
      if (parsed) {
        if (parsed.user === 'Lobi' && domUserHint) {
          parsed.user = domUserHint;
        }
        dispatchParsedMessage(node, parsed);
      }
    }
  }

  let activePickCleanup = null;

  function stopBoxPicker() {
    pickerActive = false;
    document.body.style.cursor = '';
    if (activePickCleanup) {
      activePickCleanup();
      activePickCleanup = null;
    }
    updatePillUi();
  }

  function startLocalBoxPicker() {
    stopBoxPicker();
    pickerActive = true;
    document.body.style.cursor = 'crosshair';
    updatePillUi();

    const onKey = (kev) => {
      if (kev.key === 'Escape') {
        stopBoxPicker();
      }
    };

    const onPick = (ev) => {
      const target = ev.target;
      if (!(target instanceof HTMLElement)) return;
      if (target.closest('#okey-radio-bridge-pill')) return;

      const editable =
        target.closest('input, textarea, [contenteditable="true"]') ||
        target.querySelector('input, textarea, [contenteditable="true"]') ||
        target;
      if (
        editable instanceof HTMLInputElement ||
        editable instanceof HTMLTextAreaElement ||
        editable.isContentEditable
      ) {
        ev.preventDefault();
        ev.stopPropagation();
        lockedInputEl = editable;
        const path = computeCssPath(editable);
        if (path) localStorage.setItem(LOCKED_INPUT_KEY, path);
        saveLockedInputMeta(editable);
        editable.style.outline = '2px solid #10B981';
        setTimeout(() => { editable.style.outline = ''; }, 1400);
        stopBoxPicker();
        try {
          if (window !== window.top) {
            window.top?.postMessage({ type: 'OKEY_RADIO_BOX_LOCKED' }, '*');
          }
        } catch {
          // ignore
        }
        sendHeartbeat();
      }
    };

    document.addEventListener('click', onPick, true);
    document.addEventListener('keydown', onKey, true);
    activePickCleanup = () => {
      document.removeEventListener('click', onPick, true);
      document.removeEventListener('keydown', onKey, true);
    };
  }

  function activateBoxPicker() {
    startLocalBoxPicker();
    if (window === window.top) {
      Array.from(document.querySelectorAll('iframe')).forEach((frame) => {
        try {
          frame.contentWindow?.postMessage({ type: 'OKEY_RADIO_START_PICKER' }, '*');
        } catch {
          // ignore
        }
      });
    }
  }

  window.addEventListener('message', (ev) => {
    const data = ev.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'OKEY_RADIO_START_PICKER') {
      startLocalBoxPicker();
      Array.from(document.querySelectorAll('iframe')).forEach((frame) => {
        try {
          frame.contentWindow?.postMessage({ type: 'OKEY_RADIO_START_PICKER' }, '*');
        } catch {
          // ignore
        }
      });
    } else if (data.type === 'OKEY_RADIO_STOP_PICKER') {
      stopBoxPicker();
    } else if (data.type === 'OKEY_RADIO_BOX_LOCKED' && window === window.top) {
      remoteFrameHasBox = true;
      lastDeliveryOk = true;
      lastDeliveryError = '';
      stopBoxPicker();
      sendHeartbeat();
    } else if (data.type === 'OKEY_RADIO_DELIVERED' && window === window.top) {
      deliveredCount += 1;
      lastDeliveryOk = true;
      lastDeliveryError = '';
      if (data.replyId) markSharedPosted(String(data.replyId));
      updatePillUi();
      sendHeartbeat();
    } else if (data.type === 'OKEY_RADIO_RESET_LOCK') {
      lockedInputEl = null;
      remoteFrameHasBox = false;
      localStorage.removeItem(LOCKED_INPUT_KEY);
      localStorage.removeItem(LOCKED_INPUT_META_KEY);
      updatePillUi();
    } else if (data.type === 'OKEY_RADIO_GET_WS_AUTH') {
      const foundAuth = extractLocalWsAuth();
      if (foundAuth) {
        try {
          if (ev.source && typeof ev.source.postMessage === 'function') {
            ev.source.postMessage({ type: 'OKEY_RADIO_WS_AUTH_RESULT', payload: foundAuth }, '*');
          }
          if (window !== window.top) {
            window.top?.postMessage({ type: 'OKEY_RADIO_WS_AUTH_RESULT', payload: foundAuth }, '*');
          }
        } catch {
          // ignore
        }
      } else {
        Array.from(document.querySelectorAll('iframe, frame')).forEach((frame) => {
          try {
            frame.contentWindow?.postMessage({ type: 'OKEY_RADIO_GET_WS_AUTH' }, '*');
          } catch {
            // ignore
          }
        });
      }
    } else if (data.type === 'OKEY_RADIO_WS_AUTH_RESULT' && data.payload) {
      showWsAuthResult(data.payload);
    } else if (data.type === 'OKEY_RADIO_POST_TEXT' && data.text) {
      if (data.replyId && wasSharedPosted(String(data.replyId))) return;
      if (findChatInput()) {
        postReplyToLobbyChatBox(
          String(data.text),
          Boolean(data.forceAuto),
          data.replyId ? String(data.replyId) : undefined
        );
      } else {
        Array.from(document.querySelectorAll('iframe, frame')).forEach((frame) => {
          try {
            frame.contentWindow?.postMessage(data, '*');
          } catch {
            // ignore nested frame failure
          }
        });
      }
    }
  });

  function showWsAuthResult(payload) {
    if (!payload || !payload.botnick || !payload.userhash) return;
    const jsonText = JSON.stringify(payload);
    copyTextSafely(jsonText);
    const bar = document.getElementById('okey-bridge-ws-auth-bar');
    const inp = document.getElementById('okey-bridge-ws-auth-input');
    const hint = document.getElementById('okey-bridge-ws-auth-hint');
    if (bar && inp) {
      bar.style.display = 'flex';
      inp.value = jsonText;
      inp.select();
    }
    if (hint) {
      hint.textContent = 'Nick: ' + payload.botnick + ' · Kopyalandı ✓ (OyunCast JSON İçe Aktar alanına yapıştırın)';
    }
  }

  function requestWsAuthFromFrames() {
    const localAuth = extractLocalWsAuth();
    if (localAuth) {
      showWsAuthResult(localAuth);
      return;
    }
    const hint = document.getElementById('okey-bridge-ws-auth-hint');
    const bar = document.getElementById('okey-bridge-ws-auth-bar');
    if (bar) bar.style.display = 'flex';
    if (hint) hint.textContent = 'Oyun çerçevesinden Nick & UserHash aranıyor...';

    Array.from(document.querySelectorAll('iframe, frame')).forEach((frame) => {
      try {
        frame.contentWindow?.postMessage({ type: 'OKEY_RADIO_GET_WS_AUTH' }, '*');
      } catch {
        // ignore
      }
    });

    setTimeout(() => {
      const inp = document.getElementById('okey-bridge-ws-auth-input');
      if (inp && !inp.value && hint) {
        hint.textContent = 'Bulunamadı — Okey odasına giriş yaptıktan sonra tekrar tıklayın.';
      }
    }, 1500);
  }

  function mountMiniControlPill() {
    if (!document.body || document.getElementById('okey-radio-bridge-pill')) return;
    if (window !== window.top && !findChatInput() && !document.querySelector(CHAT_CONTAINER_SELECTOR)) {
      return;
    }

    const pill = document.createElement('div');
    pill.id = 'okey-radio-bridge-pill';
    pill.style.cssText =
      'position:fixed;bottom:14px;right:14px;z-index:999999;display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-radius:10px;background:#0B0F17;border:1px solid #334155;color:#F8FAFC;font-family:sans-serif;font-size:11px;box-shadow:0 10px 28px rgba(0,0,0,0.55);max-width:360px;';

    // Restore dragged position if saved
    try {
      const savedPos = JSON.parse(localStorage.getItem(PILL_POS_KEY) || 'null');
      if (savedPos && typeof savedPos.left === 'number' && typeof savedPos.top === 'number') {
        const maxLeft = Math.max(8, window.innerWidth - 220);
        const maxTop = Math.max(8, window.innerHeight - 60);
        pill.style.right = 'auto';
        pill.style.bottom = 'auto';
        pill.style.left = Math.max(8, Math.min(maxLeft, savedPos.left)) + 'px';
        pill.style.top = Math.max(8, Math.min(maxTop, savedPos.top)) + 'px';
      }
    } catch {
      // ignore invalid saved pos
    }

    let isCollapsed = localStorage.getItem(PILL_COLLAPSED_KEY) === '1';

    const topRow = document.createElement('div');
    topRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:move;user-select:none;touch-action:none;';
    topRow.title = 'Kutuyu sürükleyerek sayfa üzerinde istediğiniz yere taşıyabilirsiniz';

    const titleWrap = document.createElement('div');
    titleWrap.style.cssText = 'display:flex;align-items:center;gap:6px;min-width:0;';
    const dragGrip = document.createElement('span');
    dragGrip.style.cssText = 'color:#64748B;font-weight:700;letter-spacing:-1px;cursor:move;';
    dragGrip.textContent = '⋮⋮';
    const title = document.createElement('span');
    title.style.cssText = 'color:#F59E0B;font-weight:700;';
    title.textContent = STATION_NAME;
    const statusText = document.createElement('span');
    statusText.id = 'okey-bridge-status-text';
    statusText.textContent = 'Bağlanıyor...';
    titleWrap.appendChild(dragGrip);
    titleWrap.appendChild(title);
    titleWrap.appendChild(statusText);

    const headerActions = document.createElement('div');
    headerActions.style.cssText = 'display:flex;align-items:center;gap:4px;flex-shrink:0;';

    const collapseBtn = document.createElement('button');
    collapseBtn.type = 'button';
    collapseBtn.style.cssText = 'border:1px solid #475569;background:#1E293B;color:#E2E8F0;font-size:10px;border-radius:4px;cursor:pointer;padding:1px 6px;';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '×';
    closeBtn.title = 'Geçici olarak kapat';
    closeBtn.style.cssText = 'border:none;background:transparent;color:#94A3B8;font-size:14px;cursor:pointer;padding:0 2px;';
    closeBtn.onclick = () => {
      pillManuallyClosed = true;
      pill.remove();
    };

    headerActions.appendChild(collapseBtn);
    headerActions.appendChild(closeBtn);

    topRow.appendChild(titleWrap);
    topRow.appendChild(headerActions);

    const bodyWrap = document.createElement('div');
    bodyWrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;';

    const syncCollapseUi = () => {
      bodyWrap.style.display = isCollapsed ? 'none' : 'flex';
      collapseBtn.textContent = isCollapsed ? 'Aç' : 'Gizle';
      pill.style.padding = isCollapsed ? '6px 10px' : '8px 10px';
    };
    syncCollapseUi();

    collapseBtn.onclick = () => {
      isCollapsed = !isCollapsed;
      localStorage.setItem(PILL_COLLAPSED_KEY, isCollapsed ? '1' : '0');
      syncCollapseUi();
    };

    // Drag & drop support (mouse + touch) on header
    let dragStart = null;
    const onPointerMove = (clientX, clientY) => {
      if (!dragStart) return;
      const dx = clientX - dragStart.x;
      const dy = clientY - dragStart.y;
      const maxLeft = Math.max(6, window.innerWidth - Math.max(140, pill.offsetWidth) - 6);
      const maxTop = Math.max(6, window.innerHeight - Math.max(36, pill.offsetHeight) - 6);
      const nextLeft = Math.max(6, Math.min(maxLeft, dragStart.left + dx));
      const nextTop = Math.max(6, Math.min(maxTop, dragStart.top + dy));
      pill.style.right = 'auto';
      pill.style.bottom = 'auto';
      pill.style.left = nextLeft + 'px';
      pill.style.top = nextTop + 'px';
    };
    const stopDrag = () => {
      if (!dragStart) return;
      dragStart = null;
      const r = pill.getBoundingClientRect();
      try {
        localStorage.setItem(PILL_POS_KEY, JSON.stringify({ left: Math.round(r.left), top: Math.round(r.top) }));
      } catch {
        // ignore
      }
    };
    topRow.addEventListener('mousedown', (ev) => {
      if (ev.target instanceof Element && ev.target.closest('button')) return;
      ev.preventDefault();
      const r = pill.getBoundingClientRect();
      dragStart = { x: ev.clientX, y: ev.clientY, left: r.left, top: r.top };
    });
    window.addEventListener('mousemove', (ev) => {
      if (dragStart) onPointerMove(ev.clientX, ev.clientY);
    });
    window.addEventListener('mouseup', stopDrag);
    topRow.addEventListener('touchstart', (ev) => {
      if (ev.target instanceof Element && ev.target.closest('button')) return;
      if (!ev.touches || !ev.touches[0]) return;
      const r = pill.getBoundingClientRect();
      dragStart = { x: ev.touches[0].clientX, y: ev.touches[0].clientY, left: r.left, top: r.top };
    }, { passive: true });
    window.addEventListener('touchmove', (ev) => {
      if (dragStart && ev.touches && ev.touches[0]) {
        onPointerMove(ev.touches[0].clientX, ev.touches[0].clientY);
      }
    }, { passive: true });
    window.addEventListener('touchend', stopDrag);

    const infoRow = document.createElement('div');
    infoRow.id = 'okey-bridge-box-text';
    infoRow.style.cssText = 'font-size:10px;color:#94A3B8;';

    const btnRow = document.createElement('div');
    btnRow.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:4px;';

    const autoPostBtn = document.createElement('button');
    autoPostBtn.type = 'button';
    const syncAutoPost = () => {
      autoPostBtn.textContent = autoPostEnabled ? 'Oto-Yaz: Açık' : 'Oto-Yaz: Kapalı';
      autoPostBtn.style.cssText =
        'border:1px solid ' + (autoPostEnabled ? '#10B981' : '#475569') +
        ';background:' + (autoPostEnabled ? 'rgba(16,185,129,0.18)' : '#1E293B') +
        ';color:' + (autoPostEnabled ? '#6EE7B7' : '#CBD5E1') +
        ';border-radius:5px;padding:3px 7px;font-size:10px;cursor:pointer;';
    };
    syncAutoPost();
    autoPostBtn.onclick = () => {
      autoPostEnabled = !autoPostEnabled;
      localStorage.setItem(AUTO_POST_KEY, String(autoPostEnabled));
      syncAutoPost();
      sendHeartbeat();
    };

    const autoSubmitBtn = document.createElement('button');
    autoSubmitBtn.type = 'button';
    const syncAutoSubmit = () => {
      autoSubmitBtn.textContent = autoSubmitEnabled ? 'Oto-Gönder: Açık' : 'Oto-Gönder: Kapalı';
      autoSubmitBtn.style.cssText =
        'border:1px solid ' + (autoSubmitEnabled ? '#F59E0B' : '#475569') +
        ';background:' + (autoSubmitEnabled ? 'rgba(245,158,11,0.16)' : '#1E293B') +
        ';color:' + (autoSubmitEnabled ? '#FCD34D' : '#CBD5E1') +
        ';border-radius:5px;padding:3px 7px;font-size:10px;cursor:pointer;';
    };
    syncAutoSubmit();
    autoSubmitBtn.onclick = () => {
      autoSubmitEnabled = !autoSubmitEnabled;
      localStorage.setItem(AUTO_SUBMIT_KEY, String(autoSubmitEnabled));
      syncAutoSubmit();
      sendHeartbeat();
    };

    const pickBtn = document.createElement('button');
    pickBtn.type = 'button';
    pickBtn.textContent = 'Kutu Seç';
    pickBtn.style.cssText = 'border:1px solid #38BDF8;background:rgba(56,189,248,0.14);color:#7DD3FC;border-radius:5px;padding:3px 7px;font-size:10px;cursor:pointer;';
    pickBtn.onclick = activateBoxPicker;

    const resetPickBtn = document.createElement('button');
    resetPickBtn.type = 'button';
    resetPickBtn.textContent = 'Sıfırla';
    resetPickBtn.style.cssText = 'border:1px solid #475569;background:#1E293B;color:#CBD5E1;border-radius:5px;padding:3px 6px;font-size:10px;cursor:pointer;';
    resetPickBtn.onclick = () => {
      lockedInputEl = null;
      remoteFrameHasBox = false;
      localStorage.removeItem(LOCKED_INPUT_KEY);
      localStorage.removeItem(LOCKED_INPUT_META_KEY);
      Array.from(document.querySelectorAll('iframe')).forEach((frame) => {
        try {
          frame.contentWindow?.postMessage({ type: 'OKEY_RADIO_RESET_LOCK' }, '*');
        } catch {
          // ignore
        }
      });
      updatePillUi();
      sendHeartbeat();
    };

    const testBtn = document.createElement('button');
    testBtn.type = 'button';
    testBtn.textContent = 'Test Yaz';
    testBtn.style.cssText = 'border:1px solid #475569;background:#1E293B;color:#E2E8F0;border-radius:5px;padding:3px 7px;font-size:10px;cursor:pointer;';
    testBtn.onclick = () => {
      const botTag = getEffectiveBotName();
      const testLine = botTag ? '[' + botTag + '] Bağlantı testi başarılı, iyi dinlemeler!' : 'Bağlantı testi başarılı, iyi dinlemeler!';
      const ok = postReplyToLobbyChatBox(testLine, true);
      if (!ok) activateBoxPicker();
      updatePillUi();
    };

    const reconnectBtn = document.createElement('button');
    reconnectBtn.type = 'button';
    reconnectBtn.textContent = 'Yenile';
    reconnectBtn.title = 'Bağlantıyı ve kalp atışını hemen yenile';
    reconnectBtn.style.cssText = 'border:1px solid #334155;background:#1E293B;color:#93C5FD;border-radius:5px;padding:3px 6px;font-size:10px;cursor:pointer;';
    reconnectBtn.onclick = forceReconnectAll;

    const wsAuthBtn = document.createElement('button');
    wsAuthBtn.type = 'button';
    wsAuthBtn.textContent = 'WS Hash Al';
    wsAuthBtn.title = 'Sunucu Direkt WebSocket Motoru için Nick ve UserHash JSON bilgisini çıkarır';
    wsAuthBtn.style.cssText = 'border:1px solid #8B5CF6;background:rgba(139,92,246,0.18);color:#DDD6FE;border-radius:5px;padding:3px 7px;font-size:10px;cursor:pointer;';
    wsAuthBtn.onclick = requestWsAuthFromFrames;

    btnRow.appendChild(autoPostBtn);
    btnRow.appendChild(autoSubmitBtn);
    btnRow.appendChild(pickBtn);
    btnRow.appendChild(resetPickBtn);
    btnRow.appendChild(testBtn);
    btnRow.appendChild(reconnectBtn);
    btnRow.appendChild(wsAuthBtn);

    const wsAuthBar = document.createElement('div');
    wsAuthBar.id = 'okey-bridge-ws-auth-bar';
    wsAuthBar.style.cssText =
      'display:none;flex-direction:column;gap:4px;padding:5px 6px;border-radius:6px;background:#131A26;border:1px solid #4C1D95;font-size:10px;';
    const wsAuthHint = document.createElement('div');
    wsAuthHint.id = 'okey-bridge-ws-auth-hint';
    wsAuthHint.style.cssText = 'color:#DDD6FE;font-weight:600;';
    const wsAuthRow = document.createElement('div');
    wsAuthRow.style.cssText = 'display:flex;align-items:center;gap:4px;';
    const wsAuthInput = document.createElement('input');
    wsAuthInput.id = 'okey-bridge-ws-auth-input';
    wsAuthInput.type = 'text';
    wsAuthInput.readOnly = true;
    wsAuthInput.style.cssText = 'flex:1;min-width:0;border:1px solid #334155;background:#0B0F17;color:#E2E8F0;border-radius:4px;padding:3px 6px;font-family:monospace;font-size:10px;';
    wsAuthInput.onclick = () => {
      wsAuthInput.select();
      if (wsAuthInput.value) copyTextSafely(wsAuthInput.value);
    };
    const wsAuthCopyBtn = document.createElement('button');
    wsAuthCopyBtn.type = 'button';
    wsAuthCopyBtn.textContent = 'Kopyala';
    wsAuthCopyBtn.style.cssText = 'border:1px solid #8B5CF6;background:#7C3AED;color:#FFF;border-radius:4px;padding:2px 6px;font-size:10px;cursor:pointer;white-space:nowrap;';
    wsAuthCopyBtn.onclick = () => {
      if (wsAuthInput.value) {
        copyTextSafely(wsAuthInput.value);
        wsAuthCopyBtn.textContent = 'Kopyalandı ✓';
        setTimeout(() => { wsAuthCopyBtn.textContent = 'Kopyala'; }, 1500);
      }
    };
    wsAuthRow.appendChild(wsAuthInput);
    wsAuthRow.appendChild(wsAuthCopyBtn);
    wsAuthBar.appendChild(wsAuthHint);
    wsAuthBar.appendChild(wsAuthRow);

    const lastReplyBar = document.createElement('div');
    lastReplyBar.id = 'okey-bridge-last-reply';
    lastReplyBar.style.cssText =
      'display:none;align-items:center;justify-content:space-between;gap:6px;padding:4px 6px;border-radius:6px;background:#131A26;border:1px solid #1E293B;font-size:10px;';
    const lastText = document.createElement('span');
    lastText.id = 'okey-bridge-last-reply-text';
    lastText.style.cssText = 'flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#E2E8F0;';
    const pushBtn = document.createElement('button');
    pushBtn.type = 'button';
    pushBtn.textContent = 'Kutuya Bas';
    pushBtn.style.cssText = 'border:1px solid #F59E0B;background:#F59E0B;color:#0B0F17;font-weight:700;border-radius:4px;padding:2px 6px;font-size:10px;cursor:pointer;white-space:nowrap;';
    pushBtn.onclick = () => {
      if (lastReplyText) postReplyToLobbyChatBox(lastReplyText, true);
    };
    lastReplyBar.appendChild(lastText);
    lastReplyBar.appendChild(pushBtn);

    bodyWrap.appendChild(infoRow);
    bodyWrap.appendChild(btnRow);
    bodyWrap.appendChild(wsAuthBar);
    bodyWrap.appendChild(lastReplyBar);

    pill.appendChild(topRow);
    pill.appendChild(bodyWrap);
    document.body.appendChild(pill);
    updatePillUi();
  }

  function attachObserver() {
    if (!document.body) {
      setTimeout(attachObserver, 600);
      return;
    }
    console.log('[Radyo Köprüsü v3.4] Kesintisiz oto-bağlanan tam gövde gözlemcisi aktif.');
    mountMiniControlPill();
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach(parseNode);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    connectRepliesStream();
    sendHeartbeat();
    setInterval(sendHeartbeat, 12000);
    setInterval(() => {
      if (!pillManuallyClosed && !document.getElementById('okey-radio-bridge-pill')) {
        mountMiniControlPill();
      }
      updatePillUi();
    }, 4000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        forceReconnectAll();
      }
    });
    window.addEventListener('focus', () => {
      sendHeartbeat();
      pollRepliesViaGm();
    });
    window.addEventListener('online', () => {
      forceReconnectAll();
    });
  }

  attachObserver();
})();
`;
}

export function generateLobbyBridgePy(settings: BotSettings, serverUrl: string): string {
  const baseUrl = serverUrl.replace(/\/$/, '');
  const endpoint = `${baseUrl}/api/lobby/command`;
  const repliesUrl = `${baseUrl}/api/public/replies`;
  return `# -*- coding: utf-8 -*-
"""
🔌 Okey Lobi <-> Radyo DJ Bot İki Yönlü Sunucu Köprüsü
1) Okey sunucunuzun Socket.IO sohbet komutlarını Stüdyo API'sine (/api/lobby/command) gönderir.
2) Stüdyodan çıkan yazılı log/anons yanıtlarını (/api/public/replies) okuyup lobi sohbetine geri yazar.
"""

import threading
import time
import requests
import socketio

RADIO_API_URL = ${JSON.stringify(endpoint)}
RADIO_REPLIES_URL = ${JSON.stringify(repliesUrl)}
LOBBY_TOKEN = ${JSON.stringify(settings.lobbyToken)}
OKEY_SOCKET_URL = "https://okeysin.com"  # Kendi okey lobi socket adresinizi yazın

KOMUT_BASLANGICLARI = (
    ${settings.komutOnekleri.map((p) => JSON.stringify(`${p} `)).join(', ')},
    "armağan ", "armagan ", "mesaj ", "burç yorumu", "fal bak", "!"
)

sio = socketio.Client(reconnection=True)
gorulen_yanitlar = set()

def radyoya_ilet(kullanici: str, mesaj: str):
    temiz = mesaj.strip()
    if not temiz.lower().startswith(KOMUT_BASLANGICLARI):
        return
    try:
        resp = requests.post(
            RADIO_API_URL,
            json={
                "user": kullanici,
                "message": temiz,
                "token": LOBBY_TOKEN,
                "source": "Python Lobi Köprüsü",
            },
            headers={"x-lobby-token": LOBBY_TOKEN},
            timeout=5,
        )
        print(f"[Köprü] {kullanici} -> {temiz} ({resp.status_code})")
    except Exception as e:
        print(f"[Köprü Hata] {e}")

def yanitlari_lobiye_yaz():
    """Radyo botunun yazılı log çıktılarını lobi sohbetine geri basar."""
    while True:
        try:
            resp = requests.get(f"{RADIO_REPLIES_URL}?limit=8", timeout=5)
            if resp.ok:
                data = resp.json()
                for item in data.get("replies", []):
                    rid = item.get("id")
                    if not rid or rid in gorulen_yanitlar:
                        continue
                    gorulen_yanitlar.add(rid)
                    if len(gorulen_yanitlar) > 300:
                        gorulen_yanitlar.clear()
                    if item.get("level") in ("ANONS", "BAŞARILI", "UYARI"):
                        yanit = f"[Radyo Bot] {item.get('message', '')}"
                        print(yanit)
                        if sio.connected:
                            sio.emit("chat_message", {"username": "RadyoBot", "message": yanit})
        except Exception as e:
            print(f"[Yanıt Takip Hatası] {e}")
        time.sleep(3)

@sio.event
def connect():
    print("✅ Okey lobi soketine bağlanıldı.")

@sio.on("chat_message")  # Okey sunucunuzdaki sohbet event adını yazın (ör. lobby_chat)
def on_chat_message(data):
    if isinstance(data, dict):
        kullanici = str(data.get("username") or data.get("user") or "Misafir")
        mesaj = str(data.get("message") or data.get("text") or "")
        radyoya_ilet(kullanici, mesaj)

if __name__ == "__main__":
    print("🔌 İki yönlü lobi köprüsü başlatılıyor...")
    threading.Thread(target=yanitlari_lobiye_yaz, daemon=True).start()
    sio.connect(OKEY_SOCKET_URL)
    sio.wait()
`;
}

export function generateSetupGuideMd(settings: BotSettings, serverUrl: string): string {
  const cleanUrl = serverUrl.replace(/\/$/, '');
  return `# ${settings.radyoAdi} — Kurulum, Siteye Ekleme & Okey Lobi Rehberi

## 1. Admin ve Dinleyici Görünüm Ayrımı
- **Admin Stüdyosu (Tam Kontrol):** \`${cleanUrl}/\` (Yalnızca yönetici/DJ kullanır; tüm ses, TTS, ayar ve kuyruk kontrolleri buradadır.)
- **Site İçi Anons & İstek Çerçevesi:** \`${cleanUrl}/?view=frame\` (Sadece canlı anonsu, çalan şarkıyı, hızlı istek/armağan kutusunu ve yazılı lobi log çıktısını gösterir.)
- **Dinleyici Açılır Penceresi (Sohbet, Fal, Burç, Yarışma):** \`${cleanUrl}/?view=popup\` (Kullanıcıların şarkı, armağan, mesaj, burç, kahve falı ve yarışma komutlarını kullanabildiği açılır arayüzdür.)

---

## 2. Okey Sitenize Ekleme (En Popüler Yöntem)
1. **Sayfa İçi Çerçeve (\`<iframe>\`):** Sitenizin sağ/sol sütununa \`${cleanUrl}/?view=frame\` çerçevesini gömün; oyuncular anonsları ve istek formunu sayfa içinde görür.
2. **Sağ Alt Açılır Widget (\`<script>\`):** Sitenizin footer alanına aşağıdaki tek satırı ekleyin:
   \`\`\`html
   <script src="${cleanUrl}/embed/okeysin-widget.js" defer></script>
   \`\`\`
   Bu script sayfanın sağ altına **"Radyo · İstek & Fal"** butonu koyar; tıklayan oyuncu açılır pencerede sohbet, burç, fal ve yarışma özelliklerini kullanır.

---

## 3. Kendi Bilgisayarınızı Sunucu Yapma (30 Slota Kadar Çoklu API Havuzu)
1. Bilgisayarınıza **Node.js 20+** yükleyin.
2. Proje klasöründe \`.env\` dosyası oluşturun ve elinizdeki 30 adede kadar Gemini API anahtarını ekleyin:
   \`\`\`env
   GEMINI_API_KEY_1="AIza..."
   GEMINI_API_KEY_2="AIza..."
   # ... GEMINI_API_KEY_30 değerine kadar ekleyebilirsiniz (veya GEMINI_API_KEYS="k1,k2,...")
   LOBBY_API_TOKEN="${settings.lobbyToken}"
   \`\`\`
3. Terminalde çalıştırın:
   \`\`\`bash
   npm install
   npm run build
   npm run start
   \`\`\`

---

## 4. Okey Lobi Sohbetiyle İki Yönlü Yazılı Log Etkileşimi
- **Komut Gönderme:** \`POST ${cleanUrl}/api/lobby/command\` (\`x-lobby-token: ${settings.lobbyToken}\`)
- **Yazılı Bot Yanıtlarını Okuma:** \`GET ${cleanUrl}/api/public/replies\` veya \`EventSource("${cleanUrl}/api/public/stream")\`
- **Hazır Köprüler:** Tarayıcı için \`okeysin_kopru.user.js\`, sunucu Socket.IO için \`lobi_kopru.py\` hem lobi komutlarını alır hem de botun yazılı log çıktısını lobi sohbetine geri yazar.

---

## 5. Ses Yayını (Icecast / Shoutcast)
1. Bilgisayara ücretsiz **VB-Audio Virtual Cable** ve **BUTT** kurun.
2. Admin Stüdyo tarayıcısının ses çıkışını **CABLE Input**'a, BUTT girişini **CABLE Output**'a verip Icecast/Shoutcast sunucunuza yayınlayın.
`;
}

export function generateSessionReportTxt(params: {
  stationName: string;
  currentTrack: TrackItem | null;
  queue: TrackItem[];
  history: TrackItem[];
  listenerMessages: ListenerMessage[];
  scoreboard: Record<string, number>;
}): string {
  const { stationName, currentTrack, queue, history, listenerMessages, scoreboard } = params;
  const nowStr = new Date().toLocaleString('tr-TR');
  const lines: string[] = [
    `============================================================`,
    `${stationName} — YAYIN OTURUM RAPORU`,
    `Oluşturulma Tarihi: ${nowStr}`,
    `============================================================`,
    ``,
    `1. ŞU AN ÇALAN`,
    currentTrack
      ? `- ${currentTrack.baslik} (${currentTrack.sure}) · İsteyen: ${currentTrack.kullanici}${
          currentTrack.armagan
            ? ` · Armağan: ${currentTrack.armagan.gonderen} -> ${currentTrack.armagan.alici} ("${currentTrack.armagan.mesaj}")`
            : ''
        }`
      : `- Şu an aktif çalan parça yok.`,
    ``,
    `2. ÇALINAN PARÇALAR GEÇMİŞİ (${history.length} parça)`,
    ...(history.length === 0
      ? ['- Henüz tamamlanan parça bulunmuyor.']
      : history.map(
          (item, i) =>
            `${i + 1}. [${item.addedAt}] ${item.baslik} (${item.sure}) · İsteyen: ${item.kullanici} · Beğeni: ${item.likes || 0}${
              item.armagan ? ` · Armağan: ${item.armagan.gonderen} -> ${item.armagan.alici}` : ''
            }`
        )),
    ``,
    `3. BEKLEYEN SIRA (${queue.length} parça)`,
    ...(queue.length === 0
      ? ['- Bekleyen istek bulunmuyor.']
      : queue.map(
          (item, i) =>
            `${i + 1}. ${item.baslik} (${item.sure}) · İsteyen: ${item.kullanici}${
              item.armagan ? ` · Armağan: ${item.armagan.gonderen} -> ${item.armagan.alici}` : ''
            }`
        )),
    ``,
    `4. DİNLEYİCİ MESAJLARI (${listenerMessages.length} mesaj)`,
    ...(listenerMessages.length === 0
      ? ['- Kaydedilen dinleyici mesajı yok.']
      : listenerMessages.map(
          (m, i) =>
            `${i + 1}. [${m.timestamp}] ${m.from} -> ${m.to}: "${m.message}" (Beğeni: ${m.likes})`
        )),
    ``,
    `5. YARIŞMA PUAN TABLOSU`,
    ...(Object.keys(scoreboard).length === 0
      ? ['- Henüz puan kaydı yok.']
      : Object.entries(scoreboard)
          .sort((a, b) => b[1] - a[1])
          .map(([name, pts], i) => `${i + 1}. ${name}: ${pts} puan`)),
    ``,
  ];
  return lines.join('\n');
}

