import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { apiKeyPool } from './apiKeyPool';
import { groqClient } from './groqClient';
import { synthesizeEdgeNeuralDialogueParallel } from './edgeTts';

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`TIMEOUT:${label}`)), ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export const ALLOWED_PODCAST_TAGS = [
  'excitedly',
  'cheerfully',
  'giggles',
  'soft laugh',
  'warmly',
  'gently',
  'proudly',
  'curious',
  'sarcastically',
  'serious',
  'whispers',
  'pauses',
  'heavy_tone',
  'sigh',
  'breath',
  'laughter',
] as const;

export type AllowedPodcastTag = (typeof ALLOWED_PODCAST_TAGS)[number];

export type PodcastBroadcastMode = 'duo' | 'solo';
export type PodcastSegmentType =
  | 'opening_topic'
  | 'topic_chat'
  | 'listener_blend'
  | 'debate_flirt'
  | 'night_confession'
  | 'okey_lobby';
export type PodcastLengthPreset = 'short' | 'standard' | 'long';
export type GeminiVoiceName = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';

export type PodcastSfxCue = 'none' | 'laugh' | 'applause' | 'jingle';

export interface PodcastDialogueLine {
  speaker: string;
  tag: string;
  text: string;
  sfxCue?: PodcastSfxCue;
}

export interface PodcastValidationResult {
  valid: boolean;
  lineCount: number;
  wordCount: number;
  estimatedSeconds: number;
  invalidTags: string[];
  commaAfterBracketCount: number;
  monologueWarnings: number;
  issues: string[];
}

export interface StudioBlendContext {
  nextTrack?: {
    title: string;
    artist: string;
    songName: string;
    requester: string;
    isRequest?: boolean;
    dedication?: {
      gonderen: string;
      alici: string;
      mesaj: string;
    };
  } | null;
  upcomingTracks?: Array<{
    title: string;
    artist: string;
    songName: string;
    requester: string;
  }>;
  currentTrack?: {
    title: string;
    artist: string;
    songName: string;
    requester: string;
  } | null;
  listenerMessages?: Array<{
    from: string;
    to: string;
    message: string;
  }>;
  recentLobbyChat?: Array<{
    user: string;
    text: string;
  }>;
  customNotes?: string;
}

export interface GeneratePodcastRequest {
  mode: PodcastBroadcastMode;
  stationLabel?: string;
  host1Name?: string;
  host1Persona?: string;
  host2Name?: string;
  host2Persona?: string;
  soloSpeakerTarget?: 'host1' | 'host2';
  segmentType?: PodcastSegmentType;
  lengthPreset?: PodcastLengthPreset;
  topic?: string;
  studioContext?: StudioBlendContext;
  fastMode?: boolean;
}

export type PodcastTtsModel =
  | 'gemini-3.8-flash-lite-tts'
  | 'gemini-2.5-flash-preview-tts'
  | 'gemini-3.8-flash-tts';

export interface SynthesizePodcastTtsRequest {
  scriptText: string;
  mode: PodcastBroadcastMode;
  host1Name?: string;
  host1Voice?: GeminiVoiceName;
  host1Persona?: string;
  host2Name?: string;
  host2Voice?: GeminiVoiceName;
  host2Persona?: string;
  soloSpeakerTarget?: 'host1' | 'host2';
  ttsModel?: PodcastTtsModel;
  voiceEngine?: 'gemini' | 'edge_neural' | 'browser';
}

const podcastTextCooldownUntil = new Map<string, number>();
const podcastTtsCooldownUntil = new Map<string, number>();

const TAG_SYNONYMS: Record<string, AllowedPodcastTag> = {
  laugh: 'laughter',
  laughs: 'laughter',
  laughing: 'laughter',
  giggle: 'giggles',
  soft_laugh: 'soft laugh',
  'soft-laugh': 'soft laugh',
  chuckle: 'soft laugh',
  excited: 'excitedly',
  cheerful: 'cheerfully',
  happy: 'cheerfully',
  warm: 'warmly',
  gentle: 'gently',
  softly: 'gently',
  proud: 'proudly',
  curiously: 'curious',
  interested: 'curious',
  sarcastic: 'sarcastically',
  ironic: 'sarcastically',
  seriously: 'serious',
  whisper: 'whispers',
  whispering: 'whispers',
  pause: 'pauses',
  heavy: 'heavy_tone',
  'heavy tone': 'heavy_tone',
  sighs: 'sigh',
  sighing: 'sigh',
  breaths: 'breath',
  breathing: 'breath',
};

const TAG_STYLE_HINTS: Record<string, string> = {
  excitedly: 'heyecanlı, canlı ve tempolu',
  cheerfully: 'neşeli, güler yüzlü ve parlak',
  giggles: 'kıkırdayan, neşeli ve keyifli',
  'soft laugh': 'hafif tebessümlü ve sıcak',
  warmly: 'içten, sıcak ve samimi',
  gently: 'yumuşak, nazik ve dinlendirici',
  proudly: 'gururlu ve kendinden emin',
  curious: 'meraklı ve ilgili vurgulu',
  sarcastically: 'muzip, ince iğneleyici ve esprili',
  serious: 'ciddi, oturaklı ve net',
  whispers: 'fısıltıya yakın sıcak ve mahrem',
  pauses: 'doğal duraksamalı ve vurgulu',
  heavy_tone: 'derin, tok ve anlam yüklü',
  sigh: 'hafif iç geçiren duygulu',
  breath: 'doğal nefes alan canlı anlatım',
  laughter: 'içten kahkahalı ve eğlenceli',
};

const VALID_VOICES = new Set<GeminiVoiceName>(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']);

function normalizeHostDisplayName(raw: string | undefined, fallback: string): string {
  const cleaned = (raw || '').replace(/[:\r\n]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 28);
  return cleaned || fallback;
}

export function toSpeakerPrefix(displayName: string): string {
  return (
    displayName
      .toLocaleLowerCase('tr-TR')
      .replace(/\s+/g, '_')
      .replace(/[^a-zçğıöşü0-9_-]/gi, '')
      .slice(0, 24) || 'sunucu'
  );
}

function normalizeTag(rawTag: string): { tag: AllowedPodcastTag; wasValid: boolean } {
  const lower = rawTag.trim().toLowerCase();
  if ((ALLOWED_PODCAST_TAGS as readonly string[]).includes(lower)) {
    return { tag: lower as AllowedPodcastTag, wasValid: true };
  }
  if (TAG_SYNONYMS[lower]) {
    return { tag: TAG_SYNONYMS[lower], wasValid: false };
  }
  return { tag: 'warmly', wasValid: false };
}

function stripEmojisAndNoise(text: string): string {
  return text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Strips any literal speaker names ("Dilay:", "mert:") and bracketed stage directions
 * ("[warmly]", "[excitedly]") from spoken text so Gemini TTS NEVER pronounces them aloud!
 * Converts genuine vocal tags ([laughter], [giggles], [breath], [sigh]) to Gemini inline
 * non-speech tokens (<laugh>, <breath>, <gasp>) and maps everything else into metadata hints.
 */
export function buildSpokenTextAndStyle(
  line: PodcastDialogueLine,
  basePersonaStyle: string,
  extraKnownPrefixes: string[] = []
): { spokenText: string; combinedStyle: string } {
  const extractedHints: string[] = [];
  const primaryHint = TAG_STYLE_HINTS[line.tag];
  if (primaryHint) extractedHints.push(primaryHint);

  let text = String(line.text || '').trim();
  // Strip any stray "Speaker:" prefix accidentally left inside the line body
  const prefixPattern = new RegExp(
    `^(?:${[line.speaker, ...extraKnownPrefixes]
      .filter(Boolean)
      .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('|')}|[A-Za-zÇĞIİÖŞÜçğıiöşü0-9_]{2,20})\\s*:\\s*`,
    'i'
  );
  text = text.replace(prefixPattern, '').trim();

  // Replace inline [tag] expressions safely: convert laugh/breath/sigh to <token>, strip all others into style hints
  text = text.replace(/\[([^\]]{1,48})\]/g, (_m, inner: string) => {
    const norm = normalizeTag(inner).tag;
    const hint = TAG_STYLE_HINTS[norm];
    if (hint && !extractedHints.includes(hint)) {
      extractedHints.push(hint);
    }
    if (norm === 'laughter' || norm === 'giggles' || norm === 'soft laugh') {
      return '<laugh> ';
    }
    if (norm === 'breath') {
      return '<breath> ';
    }
    if (norm === 'sigh') {
      return '<gasp> ';
    }
    if (norm === 'pauses') {
      return '... ';
    }
    return ' ';
  });

  // Clean orphaned brackets/parentheses or leading commas and normalize whitespace
  text = text
    .replace(/[\[\]]+/g, '')
    .replace(/^[,.\s]+/, '')
    .replace(/\s+([,.!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();

  const styleParts = [
    basePersonaStyle,
    extractedHints.length > 0 ? `Duygu vurgusu: ${extractedHints.join(', ')}` : '',
    'Metni doğrudan akıcı Türkçe ile seslendir; hiçbir köşeli parantez veya sunucu ön ekini asla okuma.',
  ].filter(Boolean);

  return {
    spokenText: text,
    combinedStyle: styleParts.join('. '),
  };
}

function inferLineSfxCue(text: string, tag: string): PodcastSfxCue {
  const lower = text.toLocaleLowerCase('tr-TR');
  if (tag === 'laughter' || tag === 'giggles' || /(haha|ahah|kahkaha|güldürdün|espri patlattın)/i.test(lower)) {
    return 'laugh';
  }
  if (/(alkış|tebrik|helal olsun|şampiyon|armağan olsun)/i.test(lower)) {
    return 'applause';
  }
  return 'none';
}

export function sanitizeAndValidatePodcastScript(params: {
  rawScript: string;
  mode: PodcastBroadcastMode;
  host1Name?: string;
  host2Name?: string;
  soloSpeakerTarget?: 'host1' | 'host2';
}): {
  scriptText: string;
  lines: PodcastDialogueLine[];
  validation: PodcastValidationResult;
} {
  const host1Display = normalizeHostDisplayName(params.host1Name, 'Dilay');
  const host2Display = normalizeHostDisplayName(params.host2Name, 'Mert');
  const host1Prefix = toSpeakerPrefix(host1Display);
  let host2Prefix = toSpeakerPrefix(host2Display);
  if (host2Prefix === host1Prefix) {
    host2Prefix = `${host2Prefix}_2`;
  }
  const soloPrefix = params.soloSpeakerTarget === 'host2' ? host2Prefix : host1Prefix;

  const cleanedRaw = params.rawScript
    .replace(/```[a-z]*\n?/gi, '')
    .replace(/```/g, '')
    .trim();

  const rawLines = cleanedRaw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const invalidTagsFound: string[] = [];
  let commaAfterBracketCount = 0;
  let monologueWarnings = 0;
  const parsedLines: PodcastDialogueLine[] = [];

  for (const rawLine of rawLines) {
    let speaker = soloPrefix;
    let body = rawLine;

    const speakerMatch = rawLine.match(/^([^:\n]{1,32}):\s*(.+)$/);
    if (speakerMatch) {
      const candidate = toSpeakerPrefix(speakerMatch[1]);
      body = speakerMatch[2].trim();
      if (params.mode === 'duo') {
        if (candidate === host2Prefix || candidate.startsWith(host2Prefix.slice(0, 3))) {
          speaker = host2Prefix;
        } else if (candidate === host1Prefix || candidate.startsWith(host1Prefix.slice(0, 3))) {
          speaker = host1Prefix;
        } else {
          speaker = parsedLines.length % 2 === 0 ? host1Prefix : host2Prefix;
        }
      } else {
        speaker = soloPrefix;
      }
    } else if (params.mode === 'duo') {
      speaker = parsedLines.length % 2 === 0 ? host1Prefix : host2Prefix;
    }

    if (/\]\s*,/.test(body)) {
      commaAfterBracketCount += (body.match(/\]\s*,/g) || []).length;
      body = body.replace(/\]\s*,\s*/g, '] ');
    }

    let primaryTag: AllowedPodcastTag = body.endsWith('?') ? 'curious' : 'warmly';
    const leadingTagMatch = body.match(/^\[([^\]]+)\]\s*(.+)$/);
    if (leadingTagMatch) {
      const norm = normalizeTag(leadingTagMatch[1]);
      if (!norm.wasValid) {
        invalidTagsFound.push(`[${leadingTagMatch[1]}]`);
      }
      primaryTag = norm.tag;
      body = leadingTagMatch[2].trim();
    }

    body = body.replace(/\[([^\]]+)\]/g, (_m, inner: string) => {
      const norm = normalizeTag(inner);
      if (!norm.wasValid) {
        invalidTagsFound.push(`[${inner}]`);
      }
      return `[${norm.tag}]`;
    });

    // Enforce lobby-write CTA instead of asking for voice messages
    body = body.replace(/sesli\s*mesaj\s*(gönderin|atın|bırakın|yollayın)/gi, 'lobiden yazın');

    const cleanBody = stripEmojisAndNoise(body);
    if (!cleanBody) continue;

    const sentenceCount = cleanBody.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
    if (sentenceCount > 4) {
      monologueWarnings += 1;
    }

    parsedLines.push({
      speaker,
      tag: primaryTag,
      text: cleanBody,
      sfxCue: inferLineSfxCue(cleanBody, primaryTag),
    });
  }

  const formattedLines = parsedLines.map((l) => `${l.speaker}: [${l.tag}] ${l.text}`);
  const scriptText = formattedLines.join('\n');
  const wordCount = parsedLines.reduce(
    (sum, l) => sum + l.text.split(/\s+/).filter(Boolean).length,
    0
  );
  const estimatedSeconds = Math.round(wordCount / 2.35);

  const issues: string[] = [];
  if (parsedLines.length === 0) {
    issues.push('Geçerli diyalog satırı bulunamadı.');
  }
  if (params.mode === 'duo' && parsedLines.length < 18) {
    issues.push(`Satır sayısı (${parsedLines.length}) tam podcast hedefinin (18-30) altında.`);
  }
  if (invalidTagsFound.length > 0) {
    issues.push(`Havuz dışı etiketler otomatik düzeltildi: ${invalidTagsFound.join(', ')}`);
  }
  if (commaAfterBracketCount > 0) {
    issues.push(`Etiket sonrası ${commaAfterBracketCount} virgül otomatik temizlendi.`);
  }
  if (monologueWarnings > 0) {
    issues.push(`${monologueWarnings} satır uzun monolog içeriyor (3+ cümle).`);
  }

  return {
    scriptText,
    lines: parsedLines,
    validation: {
      valid: parsedLines.length > 0 && invalidTagsFound.length === 0 && commaAfterBracketCount === 0,
      lineCount: parsedLines.length,
      wordCount,
      estimatedSeconds,
      invalidTags: invalidTagsFound,
      commaAfterBracketCount,
      monologueWarnings,
      issues,
    },
  };
}

function getSegmentGuidance(segmentType: PodcastSegmentType): string {
  switch (segmentType) {
    case 'opening_topic':
      return 'Program açılışı yap (istasyon adını anarak "hoş geldiniz" ile başla), kadın-erkek tatlı takılması ardından ana konuyu derinlemesine aç ve lobiden fikirlerini yazmalarını iste.';
    case 'listener_blend':
      return 'Doğrudan canlı yayın akışına gir; ana konu sohbetini yaparken lobiden gelen mesajları, sohbet fikirlerini, sıradaki şarkıyı ve varsa bir sonraki şarkıları akışa ustaca harmanla.';
    case 'topic_chat':
      return 'Hoş geldiniz giriş kalıbı KULLANMA. Doğrudan konunun ortasından, merak uyandıran bir soruyla başla ve partnerine pasla.';
    case 'debate_flirt':
      return 'Kadın-erkek bakış açısı üzerinden esprili atışma yap: Kadın sunucu kadınları savunup zekice üstünlük kursun, erkek sunucu hemcinslerini ("biz erkekler") tatlı esprilerle savunup sonunda zarif bir iltifatla yumuşasın.';
    case 'night_confession':
      return 'Gece yayını samimiyetiyle duygusal, içten ve sıcak bir muhabbet kur; dinleyicilere lobiden kendi hikayelerini yazmaları için davet bırak.';
    case 'okey_lobby':
      return 'Okey lobisindeki oyunculara, sohbet edenlere ve çay/kahve molalarına özel enerjik, neşeli atışmalı bir yayın kur.';
  }
}

export async function generatePodcastScript(req: GeneratePodcastRequest): Promise<{
  mode: PodcastBroadcastMode;
  scriptText: string;
  lines: PodcastDialogueLine[];
  validation: PodcastValidationResult;
  usedTopic: string;
  blendedTrackTitle?: string;
  blendedMessagesCount: number;
  sfxCue: PodcastSfxCue;
  generatedAt: string;
}> {
  const mode: PodcastBroadcastMode = req.mode === 'solo' ? 'solo' : 'duo';
  const stationLabel = (req.stationLabel || 'İmaj FM').trim().slice(0, 60) || 'İmaj FM';
  const host1Display = normalizeHostDisplayName(req.host1Name, 'Dilay');
  const host2Display = normalizeHostDisplayName(req.host2Name, 'Mert');
  const host1Prefix = toSpeakerPrefix(host1Display);
  let host2Prefix = toSpeakerPrefix(host2Display);
  if (host2Prefix === host1Prefix) {
    host2Prefix = `${host2Prefix}_2`;
  }
  const soloTarget = req.soloSpeakerTarget === 'host2' ? 'host2' : 'host1';
  const soloDisplay = soloTarget === 'host2' ? host2Display : host1Display;
  const soloPrefix = soloTarget === 'host2' ? host2Prefix : host1Prefix;

  const host1Persona =
    (req.host1Persona || '').trim() ||
    'Kıpır kıpır, heyecanlı, neşeli, enerjisi yüksek, hızlı konuşan, kadınların hakkını tatlı tatlı savunan ve anında esprili atışan kadın sunucu.';
  const host2Persona =
    (req.host2Persona || '').trim() ||
    'Tok sesli, kararlı, doğal ve samimi Doğu Anadolu şivesi sıcaklığı taşıyan, erkeklerin tarafını esprili şekilde tutan sıcak iltifatlı erkek sunucu.';

  const segmentType: PodcastSegmentType = req.segmentType || 'listener_blend';
  const lengthPreset: PodcastLengthPreset = req.lengthPreset || 'standard';

  const lineTarget =
    mode === 'duo'
      ? lengthPreset === 'short'
        ? '10-14 satır (akıcı şarkı arası ikili sunum)'
        : lengthPreset === 'long'
        ? '26-32 satır (yaklaşık 2.5 dakika)'
        : '18-26 satır (yaklaşık 2 dakika, 300-420 kelime)'
      : lengthPreset === 'short'
      ? '6-10 satır (kısa solo anons)'
      : lengthPreset === 'long'
      ? '18-24 satır (uzun tekli podcast)'
      : '12-16 satır (standart tekli podcast yayını)';

  const defaultTopicByType: Record<PodcastSegmentType, string> = {
    opening_topic: 'Modern insanın kalabalıklar içindeki yalnızlığı',
    listener_blend: 'Lobiden gelen düşünceler, kadın-erkek tatlı atışması ve sıradaki şarkılar',
    topic_chat: 'Dostluk, güven ve hayatın içinden küçük sürprizler',
    debate_flirt: 'İlişkilerde küçük kıskançlıklar, kadın bakışı ve erkek savunması',
    night_confession: 'Gece yarısı akla düşen unutulmaz anılar',
    okey_lobby: 'Okey lobisinde dönen sohbetler ve gece enerjisi',
  };

  const topic = (req.topic || '').trim() || defaultTopicByType[segmentType];
  const ctx = req.studioContext;
  const nextTrack = ctx?.nextTrack || null;
  const currentTrack = ctx?.currentTrack || null;
  const upcomingTracks = Array.isArray(ctx?.upcomingTracks) ? ctx!.upcomingTracks!.slice(0, 3) : [];
  const messages = Array.isArray(ctx?.listenerMessages) ? ctx!.listenerMessages!.slice(0, 6) : [];
  const recentLobby = Array.isArray(ctx?.recentLobbyChat) ? ctx!.recentLobbyChat!.slice(-8) : [];

  const blendLines: string[] = [];
  if (currentTrack?.title) {
    blendLines.push(`- Şu an çalan/az önce biten parça: ${currentTrack.title} (İsteyen: ${currentTrack.requester || 'Stüdyo'})`);
  }
  if (nextTrack?.title) {
    blendLines.push(
      `- SIRADAKİ HEMEN ÇALACAK PARÇA (REJİ ONAYLI): "${nextTrack.artist} - ${nextTrack.songName}"`
    );
    if (nextTrack.dedication) {
      blendLines.push(
        `  * BU PARÇA BİR ARMAĞANDIR! Gönderen: ${nextTrack.dedication.gonderen}, Alan: ${nextTrack.dedication.alici}, Özel Mesaj: "${nextTrack.dedication.mesaj}"`
      );
    } else if (nextTrack.isRequest && nextTrack.requester) {
      blendLines.push(`  * BU PARÇA DİNLEYİCİ İSTEĞİDİR! İsteyen misafir: ${nextTrack.requester}`);
    } else {
      blendLines.push(`  * Yayın akışı sırasından: ${nextTrack.requester || 'Otomatik Yayın'}`);
    }
  } else {
    blendLines.push(
      '- Rejiden belirlenmiş spesifik sıradaki şarkı YOK. Bu yüzden KESİNLİKLE şarkı/sanatçı ismi UYDURMA; en son satırda yalnızca genel armağan kalıbı kullan.'
    );
  }

  if (upcomingTracks.length > 0) {
    blendLines.push('- ARDINDAN GELECEK SONRAKİ ŞARKILAR (Kısaca merak uyandırarak duyurabilirsiniz):');
    upcomingTracks.forEach((ut, idx) => {
      blendLines.push(`  ${idx + 1}) ${ut.artist} - ${ut.songName} (İsteyen: ${ut.requester || 'Yayın Akışı'})`);
    });
  }

  if (messages.length > 0) {
    blendLines.push('- REJİDEN GELEN DİNLEYİCİ MESAJLARI (Yayında isimleriyle harmanla):');
    messages.forEach((m, i) => {
      blendLines.push(`  ${i + 1}) ${m.from} -> ${m.to}: "${m.message}"`);
    });
  }
  if (recentLobby.length > 0) {
    blendLines.push('- CANLI LOBİ SOHBETİ & KONUYA DAİR DÜŞÜNCELER (İsimleriyle ve fikirleriyle yayına kat):');
    recentLobby.forEach((c) => {
      blendLines.push(`  * ${c.user}: "${c.text}"`);
    });
  }
  if (ctx?.customNotes?.trim()) {
    blendLines.push(`- Ek Genel Talimat / Reji Notu: ${ctx.customNotes.trim()}`);
  }

  const tagListText = ALLOWED_PODCAST_TAGS.map((t) => `[${t}]`).join(', ');

  const systemInstruction =
    mode === 'duo'
      ? [
          `Sen "${stationLabel}" radyosunda canlı yayın yapan iki profesyonel programcı (${host1Display} ve ${host2Display}) için organik, canlı podcast diyaloğu yazan baş yapımcısın.`,
          `Sunucu 1 — Bayan Sunucu (${host1Display}, prefix: "${host1Prefix}"): ${host1Persona}`,
          `Sunucu 2 — Erkek Sunucu (${host2Display}, prefix: "${host2Prefix}"): ${host2Persona}`,
          'ZORUNLU KURALLAR:',
          `1. SADECE şu 16 etiketten birini tag alanına yaz: ${tagListText}. text alanının içine ASLA kendi adını ("${host1Display}:") veya köşeli parantez ([...]) KOYMA!`,
          '2. Her satır 1-2 cümlelik akıcı, birbirine pas veren ("paslama"), kahkahalı ve canlı radyo diyaloğu olsun. Uzun monolog ASLA yok.',
          `3. CİNSİYET DAYANIŞMASI VE TATLI ATIŞMA: ${host1Display} her zaman kadınları ve kadın bakış açısını savunsun, ${host2Display} ise hemcinslerini ("biz beyler") esprili biçimde savunsun. Birbirlerine ASLA kırmadan tatlı latifeler yapsınlar, yer yer gülsünler ve mutlaka zarif iltifatlarla ("güzelim", "efendim") bağlasınlar; birbirlerine ASLA "abi/abla/kardeşim/bacım" demezler.`,
          `4. ZİNCİRLEME KONU & SAYGI: Konuları birbiriyle bağlantılı zincirleme ilerlet. Dinleyicilere asla "çakal, it, aptal, salak, mal, lan, ulan" gibi kaba sıfatlar kullanma.`,
          '5. LOBİDEN YAZIN ÇAĞRISI: Dinleyicilerle etkileşim kurarken veya soru sorarken ASLA "sesli mesaj gönderin" deme! Her zaman "lobiden yazın", "sohbetten fikrinizi yazın" veya "lobide bekliyoruz" ifadelerini kullan.',
          '6. LOBİ SOHBETİ + REJİ HARMANLAMA: Verilen canlı lobi sohbetlerini, dinleyici düşüncelerini, sıradaki gerçek şarkıyı ve varsa ondan sonraki şarkıları konuşmanın içine doğal biçimde ör. Son satırda sıradaki gerçek şarkıyı sunup müziğe bağla; şarkı verilmemişse ASLA isim uydurma.',
        ].join('\n')
      : [
          `Sen "${stationLabel}" radyosunda tek başına podcast ve canlı radyo yayını sunan profesyonel yayıncı "${soloDisplay}" (prefix: "${soloPrefix}") için yayın metni yazan baş yapımcısın.`,
          `Yayıncı Kişiliği (${soloDisplay}): ${soloTarget === 'host2' ? host2Persona : host1Persona}`,
          'KURALLAR:',
          `1. SADECE şu 16 etiketten birini tag alanına yaz: ${tagListText}. text alanının içine ASLA kendi adını veya köşeli parantez KOYMA!`,
          '2. Dinleyici etkileşimi kurarken asla "sesli mesaj gönderin" deme; "lobiden yazın" veya "sohbetten düşüncelerinizi paylaşın" de.',
          '3. Lobi sohbetlerini, dinleyici düşüncelerini, sıradaki gerçek şarkıyı ve varsa ondan sonraki şarkıları akıcı bir üslupla harmanla; asla kırıcı/argo sıfat kullanma.',
          '4. Son satırda sıradaki gerçek şarkıyı sunarak müziğe bağla (verilmemişse şarkı adı uydurma).',
        ].join('\n');

  const userPrompt = [
    `İstasyon: ${stationLabel}`,
    `Yayın Modu: ${mode === 'duo' ? `İkili Podcast (${host1Display} & ${host2Display})` : `Tekli Yayıncı (${soloDisplay})`}`,
    `Segment Türü: ${getSegmentGuidance(segmentType)}`,
    `Ana Konu / Tema: "${topic}"`,
    `Hedef Uzunluk: ${lineTarget}`,
    '',
    'CANLI STÜDYO, LOBİ & REJİ VERİLERİ:',
    ...blendLines,
    '',
    'JSON formatında, usedTopic, sfxCue ("none" | "laugh" | "applause" | "jingle") ve lines dizisi döndür. Her lines öğesinde speaker (küçük harf prefix), tag (16 etiketten biri) ve text (ön ek ve parantezsiz saf konuşma cümlesi) olsun.',
  ].join('\n');

  const speakerEnum = mode === 'duo' ? [host1Prefix, host2Prefix] : [soloPrefix];

  type RawPodcastScriptJson = {
    usedTopic?: string;
    sfxCue?: PodcastSfxCue;
    lines?: Array<{ speaker?: string; tag?: string; text?: string }>;
  };

  let parsed: RawPodcastScriptJson | null = null;
  const geminiScriptRunner = async (): Promise<RawPodcastScriptJson> =>
    apiKeyPool.execute('v1beta', async (ai: GoogleGenAI) => {
      const orderedModels = [
        'gemini-3.5-flash-lite',
        'gemini-2.5-flash',
        'gemini-4-hydrogen',
        'gemini-3.1-flash-lite',
      ] as const;
      const nowPod = Date.now();
      const readyPod = orderedModels.filter(
        (m) => (podcastTextCooldownUntil.get(m) || 0) <= nowPod
      );
      const models = readyPod.length > 0 ? readyPod : orderedModels;
      let lastError: unknown;

      for (const model of models) {
        try {
          const config: Record<string, unknown> = {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                usedTopic: { type: Type.STRING },
                sfxCue: {
                  type: Type.STRING,
                  enum: ['none', 'laugh', 'applause', 'jingle'],
                },
                lines: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      speaker: {
                        type: Type.STRING,
                        enum: speakerEnum,
                      },
                      tag: {
                        type: Type.STRING,
                        enum: [...ALLOWED_PODCAST_TAGS],
                      },
                      text: { type: Type.STRING },
                    },
                    required: ['speaker', 'tag', 'text'],
                  },
                },
              },
              required: ['usedTopic', 'sfxCue', 'lines'],
            },
          };
          if (!model.startsWith('gemini-2.5-')) {
            config.thinkingConfig = {
              thinkingLevel:
                model === 'gemini-4-hydrogen' ? ThinkingLevel.LOW : ThinkingLevel.MINIMAL,
            };
          }

          const response = await withTimeout(
            ai.models.generateContent({
              model,
              contents: userPrompt,
              config,
            }),
            8500,
            model
          );
          return JSON.parse((response.text ?? '{}').trim()) as RawPodcastScriptJson;
        } catch (err) {
          lastError = err;
          const msg = err instanceof Error ? err.message : String(err);
          if (msg.includes('404') || msg.includes('NOT_FOUND')) {
            podcastTextCooldownUntil.set(model, Date.now() + 60 * 60_000);
            continue;
          }
          if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('503')) {
            podcastTextCooldownUntil.set(model, Date.now() + 10 * 60_000);
            continue;
          }
          if (msg.includes('TIMEOUT')) {
            podcastTextCooldownUntil.set(model, Date.now() + 2 * 60_000);
            continue;
          }
          throw err;
        }
      }
      throw lastError;
    });

  // Always generate high-quality podcast dialogue with Gemini first; Groq acts as backup only
  try {
    parsed = await geminiScriptRunner();
  } catch (gemErr) {
    if (!groqClient.hasReadyKey()) {
      throw gemErr;
    }
    parsed = await groqClient.generateJsonCompletion<RawPodcastScriptJson>({
      systemPrompt: `${systemInstruction}\nJSON şeması: {"usedTopic":"...","sfxCue":"none","lines":[{"speaker":"${speakerEnum[0]}","tag":"warmly","text":"..."}]}. speaker yalnızca ${speakerEnum.join(' veya ')} olabilir.`,
      userPrompt,
      timeoutMs: 9000,
      maxTokens: 1200,
    });
  }

  const rawJoined = (parsed.lines || [])
    .filter((l) => l.text && l.text.trim())
    .map((l) => `${l.speaker || soloPrefix}: [${l.tag || 'warmly'}] ${l.text!.trim()}`)
    .join('\n');

  const sanitized = sanitizeAndValidatePodcastScript({
    rawScript: rawJoined,
    mode,
    host1Name: host1Display,
    host2Name: host2Display,
    soloSpeakerTarget: soloTarget,
  });

  const resolvedSfx: PodcastSfxCue =
    parsed.sfxCue === 'laugh' || parsed.sfxCue === 'applause' || parsed.sfxCue === 'jingle'
      ? parsed.sfxCue
      : sanitized.lines.find((l) => l.sfxCue && l.sfxCue !== 'none')?.sfxCue || 'none';

  return {
    mode,
    scriptText: sanitized.scriptText,
    lines: sanitized.lines,
    validation: sanitized.validation,
    usedTopic: parsed.usedTopic?.trim() || topic,
    blendedTrackTitle: nextTrack?.title,
    blendedMessagesCount: messages.length + recentLobby.length,
    sfxCue: resolvedSfx,
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Parses a canonical RIFF/WAVE header, extracts raw PCM samples, and concatenates multiple
 * WAV buffers into a single valid WAV file with updated RIFF and data chunk sizes.
 */
function mergeWavBuffers(wavBuffers: Buffer[]): Buffer {
  if (wavBuffers.length === 0) return Buffer.alloc(0);
  if (wavBuffers.length === 1) return wavBuffers[0];

  let sampleRate = 24000;
  let numChannels = 1;
  let bitsPerSample = 16;
  const pcmSegments: Buffer[] = [];

  for (let i = 0; i < wavBuffers.length; i++) {
    const buf = wavBuffers[i];
    if (buf.length < 44 || buf.toString('ascii', 0, 4) !== 'RIFF') {
      pcmSegments.push(buf);
      continue;
    }
    if (i === 0) {
      const fmtIdx = buf.indexOf('fmt ');
      if (fmtIdx !== -1 && fmtIdx + 24 <= buf.length) {
        numChannels = buf.readUInt16LE(fmtIdx + 10);
        sampleRate = buf.readUInt32LE(fmtIdx + 12);
        bitsPerSample = buf.readUInt16LE(fmtIdx + 22);
      }
    }
    const dataIdx = buf.indexOf('data');
    if (dataIdx !== -1 && dataIdx + 8 <= buf.length) {
      const dataSize = buf.readUInt32LE(dataIdx + 4);
      const start = dataIdx + 8;
      const end = Math.min(buf.length, start + dataSize);
      pcmSegments.push(buf.subarray(start, end));
    } else {
      pcmSegments.push(buf.subarray(44));
    }
  }

  const pcmAll = Buffer.concat(pcmSegments);
  const header = Buffer.alloc(44);
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmAll.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmAll.length, 40);

  return Buffer.concat([header, pcmAll]);
}

function chunkPodcastLines(
  lines: PodcastDialogueLine[],
  maxLinesPerBatch = 8,
  maxCharsPerBatch = 850
): PodcastDialogueLine[][] {
  const batches: PodcastDialogueLine[][] = [];
  let current: PodcastDialogueLine[] = [];
  let charCount = 0;

  for (const line of lines) {
    const lineLen = line.text.length + 30;
    if (
      current.length > 0 &&
      (current.length >= maxLinesPerBatch || charCount + lineLen > maxCharsPerBatch)
    ) {
      batches.push(current);
      current = [];
      charCount = 0;
    }
    current.push(line);
    charCount += lineLen;
  }

  if (current.length > 0) {
    batches.push(current);
  }
  return batches;
}

function extractInteractionAudioBase64(interaction: {
  output_audio?: { data?: string };
  outputs?: Array<Record<string, unknown>>;
  steps?: Array<{ outputs?: Array<Record<string, unknown>> }>;
}): string | undefined {
  if (typeof interaction?.output_audio?.data === 'string' && interaction.output_audio.data.length > 0) {
    return interaction.output_audio.data;
  }
  if (Array.isArray(interaction?.outputs)) {
    for (const out of interaction.outputs) {
      if (out && out.type === 'audio' && typeof out.data === 'string' && out.data.length > 0) {
        return out.data;
      }
    }
  }
  if (Array.isArray(interaction?.steps)) {
    for (const step of interaction.steps) {
      if (!Array.isArray(step?.outputs)) continue;
      for (const out of step.outputs) {
        if (out && out.type === 'audio' && typeof out.data === 'string' && out.data.length > 0) {
          return out.data;
        }
      }
    }
  }
  return undefined;
}

function ensureWavBufferFromInlineData(
  base64Data: string,
  mimeType?: string
): Buffer {
  const buf = Buffer.from(base64Data, 'base64');
  if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF') {
    return buf;
  }
  const rateMatch = (mimeType || '').match(/rate=(\d+)/i);
  const sampleRate = rateMatch ? Math.max(8000, Math.min(48000, Number(rateMatch[1]))) : 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + buf.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(buf.length, 40);
  return Buffer.concat([header, buf]);
}

function buildOrderedPodcastTtsModels(
  requested: PodcastTtsModel | undefined,
  defaultFirst: PodcastTtsModel
): PodcastTtsModel[] {
  const primary: PodcastTtsModel =
    requested === 'gemini-3.8-flash-tts' ||
    requested === 'gemini-3.8-flash-lite-tts' ||
    requested === 'gemini-2.5-flash-preview-tts'
      ? requested
      : defaultFirst;
  const all: PodcastTtsModel[] = [
    'gemini-3.8-flash-lite-tts',
    'gemini-2.5-flash-preview-tts',
    'gemini-3.8-flash-tts',
  ];
  const ordered = [primary, ...all.filter((m) => m !== primary)];
  const now = Date.now();
  const ready = ordered.filter((m) => (podcastTtsCooldownUntil.get(m) || 0) <= now);
  return ready.length > 0 ? ready : ordered;
}

export async function synthesizePodcastAudio(req: SynthesizePodcastTtsRequest): Promise<{
  audioBase64: string;
  mimeType: string;
  batchCount: number;
  lineCount: number;
  engineUsed?: string;
  modelUsed?: string;
}> {
  const mode: PodcastBroadcastMode = req.mode === 'solo' ? 'solo' : 'duo';
  const host1Display = normalizeHostDisplayName(req.host1Name, 'Dilay');
  const host2Display = normalizeHostDisplayName(req.host2Name, 'Mert');
  const host1Prefix = toSpeakerPrefix(host1Display);
  let host2Prefix = toSpeakerPrefix(host2Display);
  let host2UniqueDisplay = host2Display;
  if (host2Prefix === host1Prefix) {
    host2Prefix = `${host2Prefix}_2`;
  }
  if (host2UniqueDisplay.toLowerCase() === host1Display.toLowerCase()) {
    host2UniqueDisplay = `${host2Display} 2`;
  }

  const host1Voice: GeminiVoiceName = VALID_VOICES.has(req.host1Voice as GeminiVoiceName)
    ? (req.host1Voice as GeminiVoiceName)
    : 'Zephyr';
  const host2Voice: GeminiVoiceName = VALID_VOICES.has(req.host2Voice as GeminiVoiceName)
    ? (req.host2Voice as GeminiVoiceName)
    : 'Charon';

  const host1Style =
    (req.host1Persona || '').trim() ||
    'Enerjik, kıpır kıpır, neşeli ve doğal Türkçe kadın radyo sunucusu';
  const host2Style =
    (req.host2Persona || '').trim() ||
    'Tok sesli, sıcak, Doğu Anadolu şivesi dokunuşlu samimi Türkçe erkek radyo sunucusu';

  const soloTarget = req.soloSpeakerTarget === 'host2' ? 'host2' : 'host1';
  const sanitized = sanitizeAndValidatePodcastScript({
    rawScript: req.scriptText,
    mode,
    host1Name: host1Display,
    host2Name: host2Display,
    soloSpeakerTarget: soloTarget,
  });

  if (sanitized.lines.length === 0) {
    throw new Error('Seslendirilecek geçerli yayın metni bulunamadı.');
  }

  const knownPrefixes = [host1Prefix, host2Prefix, host1Display, host2Display];

  const runParallelEdgePodcast = async (engineTag: 'edge_neural' | 'edge_neural_fallback') => {
    const edgeItems = sanitized.lines
      .map((line) => {
        const { spokenText } = buildSpokenTextAndStyle(
          line,
          line.speaker === host2Prefix ? host2Style : host1Style,
          knownPrefixes
        );
        if (!spokenText) return null;
        const isHost2Line =
          mode === 'duo' ? line.speaker === host2Prefix : soloTarget === 'host2';
        return {
          cleanText: spokenText,
          voiceId: (isHost2Line ? 'tr-TR-AhmetNeural' : 'tr-TR-EmelNeural') as
            | 'tr-TR-AhmetNeural'
            | 'tr-TR-EmelNeural',
          ratePct: isHost2Line ? 4 : 6,
          pitchHz: isHost2Line ? -1 : 1,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const mergedMp3 = await synthesizeEdgeNeuralDialogueParallel(edgeItems, 4);
    return {
      audioBase64: mergedMp3.toString('base64'),
      mimeType: 'audio/mpeg',
      batchCount: 1,
      lineCount: sanitized.lines.length,
      engineUsed: engineTag,
      modelUsed:
        mode === 'duo'
          ? 'tr-TR-EmelNeural + tr-TR-AhmetNeural'
          : soloTarget === 'host2'
          ? 'tr-TR-AhmetNeural'
          : 'tr-TR-EmelNeural',
    };
  };

  if (req.voiceEngine === 'edge_neural') {
    return runParallelEdgePodcast('edge_neural');
  }

  const batches = chunkPodcastLines(sanitized.lines, 8, 850);
  const wavBuffers: Buffer[] = [];
  let modelUsedOverall: string =
    req.ttsModel || (mode === 'duo' ? 'gemini-3.8-flash-tts' : 'gemini-3.8-flash-lite-tts');

  try {
    for (const batch of batches) {
      const batchResult = await withTimeout(
        apiKeyPool.execute('v1beta', async (ai) => {
        if (mode === 'duo') {
          const preparedLines = batch.map((line) => {
            const isHost2 = line.speaker === host2Prefix;
            const speakerLabel = isHost2 ? host2UniqueDisplay : host1Display;
            const basePersona = isHost2 ? host2Style : host1Style;
            const { spokenText, combinedStyle } = buildSpokenTextAndStyle(
              line,
              basePersona,
              knownPrefixes
            );
            return {
              speakerLabel,
              voiceName: isHost2 ? host2Voice : host1Voice,
              spokenText,
              combinedStyle,
            };
          });

          const duoModels = buildOrderedPodcastTtsModels(req.ttsModel, 'gemini-3.8-flash-tts');
          const speechConfig = {
            multiSpeakerVoiceConfig: {
              speakerVoiceConfigs: [
                {
                  speaker: host1Display,
                  voiceConfig: { prebuiltVoiceConfig: { voiceName: host1Voice } },
                },
                {
                  speaker: host2UniqueDisplay,
                  voiceConfig: { prebuiltVoiceConfig: { voiceName: host2Voice } },
                },
              ],
            },
          };

          let lastDuoErr: unknown;
          for (const modelCandidate of duoModels) {
            const modelTimeoutMs = modelCandidate.startsWith('gemini-2.5-') ? 28_000 : 15_000;
            // 1. Primary path for 3.8 models: Interactions API
            if (!modelCandidate.startsWith('gemini-2.5-')) {
              try {
                const interaction = await withTimeout(
                  ai.interactions.create({
                    model: modelCandidate,
                    input: preparedLines.map((p) => ({
                      type: 'text' as const,
                      text: p.spokenText,
                      annotations: [
                        {
                          type: 'speech_metadata' as const,
                          speaker: p.speakerLabel,
                          style: p.combinedStyle,
                        },
                      ],
                    })),
                    response_format: {
                      type: 'audio' as const,
                      mime_type: 'audio/wav' as const,
                    },
                    generation_config: {
                      speech_config: {
                        speakers: [
                          { speaker: host1Display, voice: host1Voice, language: 'tr-TR' },
                          { speaker: host2UniqueDisplay, voice: host2Voice, language: 'tr-TR' },
                        ],
                      },
                    },
                    store: false,
                  }),
                  modelTimeoutMs,
                  modelCandidate
                );
                const audioData = extractInteractionAudioBase64(
                  interaction as unknown as {
                    output_audio?: { data?: string };
                    outputs?: Array<Record<string, unknown>>;
                    steps?: Array<{ outputs?: Array<Record<string, unknown>> }>;
                  }
                );
                if (audioData) {
                  return {
                    wavBuffer: ensureWavBufferFromInlineData(audioData, 'audio/wav'),
                    modelUsed: modelCandidate,
                  };
                }
              } catch (interErr) {
                lastDuoErr = interErr;
                const imsg = interErr instanceof Error ? interErr.message : String(interErr);
                if (
                  imsg.includes('API_KEY_INVALID') ||
                  imsg.includes('PERMISSION_DENIED') ||
                  imsg.includes('403')
                ) {
                  throw interErr;
                }
                if (imsg.includes('429') || imsg.includes('RESOURCE_EXHAUSTED') || imsg.toLowerCase().includes('quota')) {
                  podcastTtsCooldownUntil.set(modelCandidate, Date.now() + 20 * 60_000);
                  continue;
                }
                if (imsg.includes('404') || imsg.includes('NOT_FOUND')) {
                  podcastTtsCooldownUntil.set(modelCandidate, Date.now() + 60 * 60_000);
                  continue;
                }
                if (imsg.includes('TIMEOUT') || imsg.includes('503')) {
                  podcastTtsCooldownUntil.set(modelCandidate, Date.now() + 5 * 60_000);
                  continue;
                }
              }
            }

            // 2. Fallback A: generateContent with multiSpeakerVoiceConfig
            try {
              const contents = modelCandidate.startsWith('gemini-2.5-')
                ? [
                    {
                      role: 'user',
                      parts: [
                        {
                          text: preparedLines
                            .map((p) => `${p.speakerLabel}: ${p.spokenText}`)
                            .join('\n'),
                        },
                      ],
                    },
                  ]
                : [
                    {
                      role: 'user',
                      parts: preparedLines.map((p) => ({
                        text: p.spokenText,
                        speechMetadata: {
                          speaker: p.speakerLabel,
                          style: p.combinedStyle,
                        },
                      })),
                    },
                  ];

              const resp = await withTimeout(
                ai.models.generateContent({
                  model: modelCandidate,
                  contents,
                  config: {
                    responseModalities: ['AUDIO'],
                    speechConfig,
                  },
                }),
                modelTimeoutMs,
                modelCandidate
              );
              const part = resp.candidates?.[0]?.content?.parts?.[0]?.inlineData;
              if (part?.data) {
                return {
                  wavBuffer: ensureWavBufferFromInlineData(part.data, part.mimeType),
                  modelUsed: modelCandidate,
                };
              }
            } catch (genErr) {
              lastDuoErr = genErr;
              const msg = genErr instanceof Error ? genErr.message : String(genErr);
              if (
                msg.includes('API_KEY_INVALID') ||
                msg.includes('PERMISSION_DENIED') ||
                msg.includes('403')
              ) {
                throw genErr;
              }
              if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.toLowerCase().includes('quota')) {
                podcastTtsCooldownUntil.set(modelCandidate, Date.now() + 20 * 60_000);
                continue;
              }
              if (msg.includes('404') || msg.includes('NOT_FOUND')) {
                podcastTtsCooldownUntil.set(modelCandidate, Date.now() + 60 * 60_000);
                continue;
              }
              if (msg.includes('503') || msg.includes('TIMEOUT')) {
                podcastTtsCooldownUntil.set(modelCandidate, Date.now() + 5 * 60_000);
                continue;
              }

              // 3. Fallback B: Per-line single-speaker synthesis merged cleanly
              try {
                const perLineWavs: Buffer[] = [];
                for (const p of preparedLines) {
                  if (!p.spokenText) continue;
                  const singleResp = await withTimeout(
                    ai.models.generateContent({
                      model: modelCandidate,
                      contents: [{ role: 'user', parts: [{ text: p.spokenText }] }],
                      config: {
                        responseModalities: ['AUDIO'],
                        speechConfig: {
                          voiceConfig: { prebuiltVoiceConfig: { voiceName: p.voiceName } },
                        },
                      },
                    }),
                    modelTimeoutMs,
                    modelCandidate
                  );
                  const chunkPart = singleResp.candidates?.[0]?.content?.parts?.[0]?.inlineData;
                  if (chunkPart?.data) {
                    perLineWavs.push(
                      ensureWavBufferFromInlineData(chunkPart.data, chunkPart.mimeType)
                    );
                  }
                }
                if (perLineWavs.length > 0) {
                  return {
                    wavBuffer: mergeWavBuffers(perLineWavs),
                    modelUsed: modelCandidate,
                  };
                }
              } catch (lineErr) {
                lastDuoErr = lineErr;
              }
            }
          }
          throw lastDuoErr || new Error('İkili ses verisi üretilemedi.');
        } else {
          const soloVoice = soloTarget === 'host2' ? host2Voice : host1Voice;
          const soloStyle = soloTarget === 'host2' ? host2Style : host1Style;
          const preparedSoloLines = batch.map((l) =>
            buildSpokenTextAndStyle(l, soloStyle, knownPrefixes)
          );
          const soloModels = buildOrderedPodcastTtsModels(req.ttsModel, 'gemini-3.8-flash-lite-tts');
          let lastSoloErr: unknown;

          for (const modelCandidate of soloModels) {
            const modelTimeoutMs = modelCandidate.startsWith('gemini-2.5-') ? 28_000 : 15_000;
            if (!modelCandidate.startsWith('gemini-2.5-')) {
              try {
                const interaction = await withTimeout(
                  ai.interactions.create({
                    model: modelCandidate,
                    input: preparedSoloLines.map((p) => ({
                      type: 'text' as const,
                      text: p.spokenText,
                      annotations: [
                        {
                          type: 'speech_metadata' as const,
                          style: p.combinedStyle,
                        },
                      ],
                    })),
                    response_format: {
                      type: 'audio' as const,
                      mime_type: 'audio/wav' as const,
                    },
                    generation_config: {
                      speech_config: [{ voice: soloVoice, language: 'tr-TR' }],
                    },
                    store: false,
                  }),
                  modelTimeoutMs,
                  modelCandidate
                );
                const data = extractInteractionAudioBase64(
                  interaction as unknown as {
                    output_audio?: { data?: string };
                    outputs?: Array<Record<string, unknown>>;
                    steps?: Array<{ outputs?: Array<Record<string, unknown>> }>;
                  }
                );
                if (data) {
                  return {
                    wavBuffer: ensureWavBufferFromInlineData(data, 'audio/wav'),
                    modelUsed: modelCandidate,
                  };
                }
              } catch (interErr) {
                lastSoloErr = interErr;
                const imsg = interErr instanceof Error ? interErr.message : String(interErr);
                if (
                  imsg.includes('API_KEY_INVALID') ||
                  imsg.includes('PERMISSION_DENIED') ||
                  imsg.includes('403')
                ) {
                  throw interErr;
                }
                if (imsg.includes('429') || imsg.includes('RESOURCE_EXHAUSTED') || imsg.toLowerCase().includes('quota')) {
                  podcastTtsCooldownUntil.set(modelCandidate, Date.now() + 20 * 60_000);
                  continue;
                }
                if (imsg.includes('404') || imsg.includes('NOT_FOUND')) {
                  podcastTtsCooldownUntil.set(modelCandidate, Date.now() + 60 * 60_000);
                  continue;
                }
                if (imsg.includes('TIMEOUT') || imsg.includes('503')) {
                  podcastTtsCooldownUntil.set(modelCandidate, Date.now() + 5 * 60_000);
                  continue;
                }
              }
            }

            try {
              const parts = modelCandidate.startsWith('gemini-2.5-')
                ? [
                    {
                      text: `${soloStyle}: ${preparedSoloLines
                        .map((p) => p.spokenText)
                        .join(' ')}`,
                    },
                  ]
                : preparedSoloLines.map((p) => ({
                    text: p.spokenText,
                    speechMetadata: { style: p.combinedStyle },
                  }));

              const resp = await withTimeout(
                ai.models.generateContent({
                  model: modelCandidate,
                  contents: [{ role: 'user', parts }],
                  config: {
                    responseModalities: ['AUDIO'],
                    speechConfig: {
                      voiceConfig: { prebuiltVoiceConfig: { voiceName: soloVoice } },
                    },
                  },
                }),
                modelTimeoutMs,
                modelCandidate
              );
              const part = resp.candidates?.[0]?.content?.parts?.[0]?.inlineData;
              if (part?.data) {
                return {
                  wavBuffer: ensureWavBufferFromInlineData(part.data, part.mimeType),
                  modelUsed: modelCandidate,
                };
              }
            } catch (err) {
              lastSoloErr = err;
              const msg = err instanceof Error ? err.message : String(err);
              if (msg.includes('speechMetadata')) {
                const fallbackResp = await withTimeout(
                  ai.models.generateContent({
                    model: modelCandidate,
                    contents: [
                      {
                        role: 'user',
                        parts: [{ text: preparedSoloLines.map((p) => p.spokenText).join(' ') }],
                      },
                    ],
                    config: {
                      responseModalities: ['AUDIO'],
                      speechConfig: {
                        voiceConfig: { prebuiltVoiceConfig: { voiceName: soloVoice } },
                      },
                    },
                  }),
                  modelTimeoutMs,
                  modelCandidate
                );
                const part = fallbackResp.candidates?.[0]?.content?.parts?.[0]?.inlineData;
                if (part?.data) {
                  return {
                    wavBuffer: ensureWavBufferFromInlineData(part.data, part.mimeType),
                    modelUsed: modelCandidate,
                  };
                }
              } else if (
                msg.includes('429') ||
                msg.includes('RESOURCE_EXHAUSTED') ||
                msg.toLowerCase().includes('quota')
              ) {
                podcastTtsCooldownUntil.set(modelCandidate, Date.now() + 20 * 60_000);
                continue;
              } else if (msg.includes('404') || msg.includes('NOT_FOUND')) {
                podcastTtsCooldownUntil.set(modelCandidate, Date.now() + 60 * 60_000);
                continue;
              } else if (msg.includes('503') || msg.includes('TIMEOUT')) {
                podcastTtsCooldownUntil.set(modelCandidate, Date.now() + 5 * 60_000);
                continue;
              } else {
                throw err;
              }
            }
          }
          throw lastSoloErr || new Error('Tekli ses verisi üretilemedi.');
        }
      }, { purpose: 'tts' }),
        45_000,
        'podcast_tts_batch'
      );

      modelUsedOverall = batchResult.modelUsed;
      wavBuffers.push(batchResult.wavBuffer);
    }

    const merged = mergeWavBuffers(wavBuffers);
    if (merged.length === 0) {
      throw new Error('Podcast ses çıktısı birleştirilemedi.');
    }

    return {
      audioBase64: merged.toString('base64'),
      mimeType: 'audio/wav',
      batchCount: batches.length,
      lineCount: sanitized.lines.length,
      engineUsed: 'gemini',
      modelUsed: modelUsedOverall,
    };
  } catch (gemErr) {
    const msg = gemErr instanceof Error ? gemErr.message : String(gemErr);
    const shouldEdgeFallback =
      msg.includes('429') ||
      msg.includes('RESOURCE_EXHAUSTED') ||
      msg.includes('ALL_POOL_TTS_LIMIT_REACHED') ||
      msg.includes('ALL_POOL_KEYS_EXHAUSTED') ||
      msg.includes('NO_API_KEY_CONFIGURED') ||
      msg.includes('503') ||
      msg.includes('TIMEOUT') ||
      msg.toLowerCase().includes('quota');

    if (!shouldEdgeFallback) {
      throw gemErr;
    }

    console.info(
      `[Podcast TTS] Gemini kotası/zaman aşımı (${msg.slice(0, 60)}); paralel Ücretsiz Edge Neural (${
        mode === 'duo' ? 'Emel + Ahmet' : soloTarget === 'host2' ? 'Ahmet' : 'Emel'
      }) yedek sesine geçildi.`
    );
    return runParallelEdgePodcast('edge_neural_fallback');
  }
}
