import { LobbyPersonalityMode } from '../types/radio';
import { cleanLobbyNickname, matchBotMention, normalizeTurkishLower } from './botHelpers';

export type PatronDirectiveAction =
  | 'go_live_broadcast'
  | 'mode_yayin'
  | 'mode_sohbet'
  | 'mode_yayin_sohbet'
  | 'pause_chat'
  | 'resume_chat'
  | 'set_personality'
  | 'set_reply_speed'
  | 'open_lobby_topic'
  | 'skip_song'
  | 'stop_broadcast'
  | 'start_quiz'
  | 'status_report'
  | 'podcast_on'
  | 'podcast_off'
  | 'mute_program'
  | 'unmute_program'
  | 'bed_on'
  | 'bed_off'
  | 'word_game_on'
  | 'word_game_off'
  | 'none';

export interface ParsedPatronDirective {
  action: PatronDirectiveAction;
  personality?: LobbyPersonalityMode;
  replySpeed?: 'hizli' | 'normal' | 'yavas';
  replyDelaySec?: number;
  topicText?: string;
}

export function normalizePatronHandle(rawName?: string): string {
  const cleaned = cleanLobbyNickname(rawName || '', '')
    .replace(/^@+/, '')
    .replace(/[`<>]/g, '')
    .trim();
  return normalizeTurkishLower(cleaned);
}

export function isPatronUser(sender: string, patronUsername = 'K3N4N'): boolean {
  const cleanSender = normalizePatronHandle(sender);
  if (!cleanSender || cleanSender === 'lobi' || cleanSender === 'misafir') {
    return false;
  }
  const configured = normalizePatronHandle(patronUsername || 'K3N4N') || 'k3n4n';
  return cleanSender === configured;
}

const PERSONALITY_KEYWORDS: Array<{ keys: string[]; mode: LobbyPersonalityMode }> = [
  { keys: ['otomatik', 'akıllı karma', 'akilli karma'], mode: 'otomatik' },
  { keys: ['muzip'], mode: 'muzip' },
  { keys: ['şımarık', 'simarik'], mode: 'simarik' },
  { keys: ['esprili', 'komik', 'mizah'], mode: 'esprili' },
  { keys: ['patavatsız', 'patavatsiz', 'dobra'], mode: 'patavatsiz' },
  { keys: ['coşkulu', 'coskulu'], mode: 'coskulu' },
  { keys: ['enerjik'], mode: 'enerjik' },
  { keys: ['bilge', 'filozof'], mode: 'bilge' },
  { keys: ['tripli', 'trip'], mode: 'tripli' },
  { keys: ['nazlı', 'nazli'], mode: 'nazli' },
  { keys: ['flörtöz', 'flortoz', 'cilveli'], mode: 'flortoz' },
  { keys: ['samimi dost', 'samimi'], mode: 'samimi_dost' },
  { keys: ['laf ebesi', 'laf_ebesi', 'cambaz'], mode: 'laf_ebesi' },
  { keys: ['aşk acısı', 'ask acisi', 'yaralı kalp', 'yarali kalp', 'ask_acisi'], mode: 'ask_acisi' },
  { keys: ['aşık', 'asik', 'romantik', 'sevda'], mode: 'asik' },
  { keys: ['efkarlı', 'efkarli', 'efkar', 'hüzünlü', 'huzunlu'], mode: 'efkarli' },
  { keys: ['arabesk', 'damar', 'müslüm', 'muslum'], mode: 'arabesk' },
  { keys: ['şiirsel', 'siirsel', 'şairane', 'sairane', 'şair', 'sair'], mode: 'siirsel' },
  { keys: ['mahalle abisi', 'mahalle', 'mert', 'delikanlı', 'delikanli', 'abi'], mode: 'mahalle_abisi' },
  { keys: ['gece kuşu', 'gece kusu', 'uykusuz'], mode: 'gece_kusu' },
  { keys: ['gizemli', 'karizmatik'], mode: 'gizemli' },
  { keys: ['dedikoducu', 'magazin', 'magazinci', 'kulis'], mode: 'dedikoducu' },
];

const TR_BOUND_START = '(?:^|[\\s,:;!?\\"\'()\\[\\]-])';
const TR_BOUND_END = '(?=$|[\\s,:;!?\\"\'()\\[\\].-])';

function hasPhrase(text: string, bodyPattern: string): boolean {
  return new RegExp(`${TR_BOUND_START}(?:${bodyPattern})${TR_BOUND_END}`, 'i').test(text);
}

export function parsePatronDirective(
  rawMessage: string,
  botName = 'İmaj FM Bot',
  stationName = 'İmaj FM',
  options?: { isDirectPrivateMessage?: boolean }
): ParsedPatronDirective {
  const trimmed = String(rawMessage || '').trim();
  if (!trimmed) return { action: 'none' };

  const mention = matchBotMention(trimmed, botName, stationName);
  const hasAuthority = mention.matched || Boolean(options?.isDirectPrivateMessage);
  const work = (mention.matched ? mention.stripped : trimmed)
    .replace(/^[,:\-–]+/, '')
    .trim();
  const lower = normalizeTurkishLower(work);
  if (!lower) return { action: 'none' };

  // 1. Open a lobby topic or ask the whole lobby a question on Patron's behalf
  const explicitTopicPrefix = work.match(
    /^(?:konu\s*a[çc]|lobide\s*sor|herkese\s*sor|soru\s*sor|anket\s*a[çc]|sohbet\s*a[çc])\s*[:\-–]?\s*(.*)$/i
  );
  if (explicitTopicPrefix) {
    return {
      action: 'open_lobby_topic',
      topicText: (explicitTopicPrefix[1] || '').trim(),
    };
  }

  // 2. Pause / resume auto lobby chat
  if (
    hasPhrase(
      lower,
      'sohbet(?:e\\s*ara\\s*ver|[ie]?\\s*(?:durdur|kapat|kes))|oto\\s*sohbet[ie]?\\s*(?:durdur|kapat)|biraz\\s*sus|sessiz\\s*ol|dinlen\\s*biraz'
    )
  ) {
    return { action: 'pause_chat' };
  }
  if (
    hasPhrase(
      lower,
      'sohbet[ie]?\\s*(?:ba[şs]lat|devam(?:\\s*et)?|a[çc])|oto\\s*sohbet[ie]?\\s*(?:a[çc]|ba[şs]lat|devam)|konu[şs]maya\\s*ba[şs]la|uyan\\s*bot'
    )
  ) {
    return { action: 'resume_chat' };
  }

  // 3. Operating modes & live radio takeover (check combined mode before single modes)
  if (
    hasPhrase(
      lower,
      'yay[ıi]n\\s*(?:ve|\\+|ile)?\\s*sohbet(?:\\s*moduna\\s*ge[çc])?|tam\\s*mod(?:a\\s*ge[çc])?|ikisi\\s*birlikte'
    )
  ) {
    return { action: 'mode_yayin_sohbet' };
  }
  if (
    hasPhrase(
      lower,
      'canl[ıi]\\s*yay[ıi]n\\s*yap|canl[ıi]\\s*yay[ıi]na\\s*ge[çc]|yay[ıi]na\\s*ge[çc]|yay[ıi]n[ıi]\\s*ba[şs]lat|radyo\\s*dj\\s*moduna\\s*ge[çc]|radyoyu\\s*a[çc]'
    )
  ) {
    return { action: 'go_live_broadcast' };
  }
  if (
    hasPhrase(
      lower,
      'sadece\\s*yay[ıi]n|yay[ıi]n\\s*moduna\\s*ge[çc]|yazmay[ıi]\\s*kes|sessiz\\s*yay[ıi]n'
    )
  ) {
    return { action: 'mode_yayin' };
  }
  if (
    hasPhrase(
      lower,
      'sadece\\s*sohbet|sohbet\\s*moduna\\s*ge[çc]|m[üu]zi[ğg]i\\s*kapat|yay[ıi]n[ıi]\\s*kapat'
    )
  ) {
    return { action: 'mode_sohbet' };
  }

  const secMatch = lower.match(
    /(?:^|\s)(\d{1,2})\s*(?:sn|saniye(?:\s*(?:bekle|arayla|de\s*bir|da\s*bir|sonra))?)(?=$|\s|[,.!?])/i
  );
  if (
    hasAuthority &&
    secMatch &&
    /(?:cevap|yaz|bekle|h[ıi]z|s[üu]re|etiket)/i.test(lower)
  ) {
    const sec = Math.max(1, Math.min(30, Number(secMatch[1]) || 3));
    const derivedSpeed: 'hizli' | 'normal' | 'yavas' =
      sec <= 1 ? 'hizli' : sec >= 4 ? 'yavas' : 'normal';
    return { action: 'set_reply_speed', replySpeed: derivedSpeed, replyDelaySec: sec };
  }

  // Remaining directives require either mentioning the bot or direct DM from Patron
  if (
    hasAuthority &&
    hasPhrase(
      lower,
      'h[ıi]zl[ıi]\\s*(?:yaz|cevap)|yava[şs]\\s*(?:yaz|cevap)|normal\\s*h[ıi]z|acele\\s*etme|yava[şs]la|h[ıi]zlan'
    )
  ) {
    if (hasPhrase(lower, 'h[ıi]zl[ıi](?:\\s*(?:yaz|cevap))?|h[ıi]zlan')) {
      return { action: 'set_reply_speed', replySpeed: 'hizli', replyDelaySec: 1 };
    }
    if (hasPhrase(lower, 'yava[şs](?:\\s*(?:yaz|cevap))?|acele\\s*etme|yava[şs]la')) {
      return { action: 'set_reply_speed', replySpeed: 'yavas', replyDelaySec: 5 };
    }
    return { action: 'set_reply_speed', replySpeed: 'normal', replyDelaySec: 3 };
  }

  if (
    hasAuthority &&
    hasPhrase(lower, 'moduna\\s*ge[çc]|modu\\s*a[çc]|mod\\s*de[ğg]i[şs]|ol|tak[ıi]l')
  ) {
    const matchedPersona = PERSONALITY_KEYWORDS.find((p) =>
      p.keys.some((k) => lower.includes(k))
    );
    if (matchedPersona) {
      return { action: 'set_personality', personality: matchedPersona.mode };
    }
  }

  if (
    hasAuthority &&
    hasPhrase(lower, '(?:podcast|popcast)(?:\\s*(?:yay[ıi]n[ıi]|modu|anons))?\\s*(?:a[çc]|ba[şs]lat|aktif)')
  ) {
    return { action: 'podcast_on' };
  }
  if (
    hasAuthority &&
    hasPhrase(lower, '(?:podcast|popcast)(?:\\s*(?:yay[ıi]n[ıi]|modu|anons))?\\s*(?:kapat|durdur|pasif)')
  ) {
    return { action: 'podcast_off' };
  }

  if (
    hasAuthority &&
    hasPhrase(lower, '(?:program\\s*sesi(?:ni)?|hoparl[öo]r[üu]|ses\\s*[çc][ıi]k[ıi][şs][ıi]n[ıi]|sesi)\\s*(?:sustur|kapat|kes)')
  ) {
    return { action: 'mute_program' };
  }
  if (
    hasAuthority &&
    hasPhrase(lower, '(?:program\\s*sesi(?:ni)?|hoparl[öo]r[üu]|ses\\s*[çc][ıi]k[ıi][şs][ıi]n[ıi]|sesi)\\s*(?:a[çc]|susturmay[ıi]\\s*kald[ıi]r)')
  ) {
    return { action: 'unmute_program' };
  }

  if (
    hasAuthority &&
    hasPhrase(lower, 'fon\\s*m[üu]zi[ğg]i(?:ni)?\\s*(?:a[çc]|ba[şs]lat|aktif)')
  ) {
    return { action: 'bed_on' };
  }
  if (
    hasAuthority &&
    hasPhrase(lower, 'fon\\s*m[üu]zi[ğg]i(?:ni)?\\s*(?:kapat|durdur|sustur)')
  ) {
    return { action: 'bed_off' };
  }

  if (hasAuthority && hasPhrase(lower, '[şs]ark[ıi]y[ıi]\\s*ge[çc]|s[ıi]radakine\\s*ge[çc]|atla')) {
    return { action: 'skip_song' };
  }

  if (hasAuthority && hasPhrase(lower, 'yay[ıi]n[ıi]\\s*durdur|m[üu]zi[ğg]i\\s*durdur')) {
    return { action: 'stop_broadcast' };
  }

  if (hasAuthority && hasPhrase(lower, 'yar[ıi][şs]ma\\s*ba[şs]lat|yar[ıi][şs]ma\\s*a[çc]')) {
    return { action: 'start_quiz' };
  }

  if (
    hasPhrase(
      lower,
      'kelime(?:\\s*[üu]retme(?:yi)?|\\s*oyunu(?:nu)?)?\\s*(?:kapat|durdur|bitir|pasif)'
    )
  ) {
    return { action: 'word_game_off' };
  }
  if (
    hasPhrase(
      lower,
      'kelime(?:\\s*[üu]retme(?:yi)?|\\s*oyunu(?:nu)?)?\\s*(?:a[çc]|ba[şs]lat|devam|aktif)'
    )
  ) {
    return { action: 'word_game_on' };
  }

  if (hasAuthority && hasPhrase(lower, 'durum\\s*ne|rapor\\s*ver|sistem\\s*durumu')) {
    return { action: 'status_report' };
  }

  // If Patron tags the bot (or DMs directly) with an open question aimed at the lobby
  if (
    hasAuthority &&
    hasPhrase(lower, 'millete|lobiye|herkese|odadakilere|arkada[şs]lara') &&
    (lower.includes('sor') || lower.includes('de') || lower.includes('yaz'))
  ) {
    return {
      action: 'open_lobby_topic',
      topicText: work,
    };
  }

  return { action: 'none' };
}
