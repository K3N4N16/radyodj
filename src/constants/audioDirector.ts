import type { GemPreset } from '../types/radio';

export const AUDIO_DIRECTOR_ALLOWED_TAGS = [
  'pauses',
  'takes a deep breath',
  'thoughtfully',
  'gently',
  'warmly',
  'serious',
  'sighs',
  'whispers',
  'very slow',
  'dramatic',
  'quietly',
  'forceful',
  'chuckles',
] as const;

export type AudioDirectorTag = (typeof AUDIO_DIRECTOR_ALLOWED_TAGS)[number];

export function buildAudioGenerationSystemBlock(preset?: Partial<GemPreset> | null): string {
  const programName = preset?.programName?.trim() || 'Faslı Muhabbet';
  const speakerLabel = preset?.speakerLabel?.trim() || 'Kaan';
  const tags =
    preset?.allowedAudioTags && preset.allowedAudioTags.length > 0
      ? preset.allowedAudioTags
      : [...AUDIO_DIRECTOR_ALLOWED_TAGS];
  const tagList = tags.map((t) => `[${t}]`).join(' ');

  return `AUDIO GENERATION SYSTEM RULES
DO NOT read aloud the technical bracket tags like [sighs], [thoughtfully], [pauses] etc.
Treat bracketed tags as real-time audio directors for the text that immediately follows — vary vocal resonance, throat depth, whisper softness, and rising warmth naturally from sentence to sentence to mirror human emotion.

THE SCENE & ATMOSPHERE
Venue: Gece yarısı, loş, sakin ve mistik bir radyo stüdyosu atmosferi.
Energy: Deep, emotional, poetic, wise, and cinematic story-telling mode. Doğal nefesler, duyguya göre yükselen ve buğulanan canlı insan anlatımı.

SPEAKER PROFILE & SETTINGS
Program Name: ${programName}
Persona: Tek başına yayın yapan, dinleyiciyle samimi ama bir o kadar da olgun ve profesyonel bir bağ kuran tek yayıncı. Anlatım; sadece aktarmak değil, konuyu derinleştirip dinleyenle birlikte düşünmelerini sağlamak üzere kurgulanacak. Cümleler akıcı, tane tane ve etkili kurulacak; içerik doyurucu olacak ama asla uzatılmayacak.

🔴 SES AYARI:

[SES: ${speakerLabel}]: Tok, derin, göğüs ve gırtlak rezonanslı, buğulu ve duyguya göre tınısını incelten/kalınlaştıran doğal insan anlatıcı tonu.
Interaction Rule: Asla kendiliğinden dinleyici mesajı, yorumu okunmayacak; sadece açıkça talimat verildiğinde anlatımın doğal bir parçası olarak sunulacaktır. Bölüm, süre, başlık gibi teknik ibareler asla kullanılmayacak. Geçişler sadece konuşma içinde doğal ve profesyonel bir dille kurulacaktır.
Allowed Tags: ${tagList}
Never use comma right after the tag. Write the text directly after closing the bracket.
Konular birbiriyle bağlantılı şekilde zincirleme ilerleyecektir; konuların işleniş derinliği ve üslup eskisi gibi tamamen aynı kalacaktır.

OUTPUT RULE

Her talimat başına yukarıdaki sistem bloğu eksiksiz tekrarlanacak, sadece istenen bölümün anlatım metni yazılacak.

Her bölümün ses süresi yaklaşık 2–2,5 dakika olacak; içerik yeterince detaylı ama bu süreyi kesinlikle aşmayacak şekilde ayarlanacaktır.

Anlatım; kuru bir okuma değil, dinleyiciyle karşılıklı konuşuyormuş gibi sıcak ama bir o kadar da saygın ve profesyonel bir hava içinde olacaktır.`;
}

export function sanitizeAudioDirectorScript(
  rawScript: string,
  allowedTags: readonly string[] = AUDIO_DIRECTOR_ALLOWED_TAGS
): {
  script: string;
  commaViolationsFixed: number;
  strippedDisallowedTags: number;
} {
  let text = String(rawScript || '').trim();
  if (!text) {
    return { script: '', commaViolationsFixed: 0, strippedDisallowedTags: 0 };
  }

  const allowedSet = new Set(allowedTags.map((t) => t.toLowerCase()));
  let commaViolationsFixed = 0;
  let strippedDisallowedTags = 0;

  // Strip disallowed bracket tags while keeping allowed audio director tags
  text = text.replace(/\[([^\]]{1,48})\]/g, (_full, inner: string) => {
    const norm = inner.trim().toLowerCase().replace(/\s+/g, ' ');
    if (allowedSet.has(norm)) {
      return `[${norm}]`;
    }
    strippedDisallowedTags += 1;
    return '';
  });

  // Never allow a comma immediately after closing bracket: "[tag], text" -> "[tag] text"
  text = text.replace(/(\[[a-z\s]+\])\s*[,;:]+\s*/gi, (_m, tag: string) => {
    commaViolationsFixed += 1;
    return `${tag} `;
  });

  // Ensure single space directly after closing bracket when followed by text
  text = text.replace(/(\[[a-z\s]+\])([^\s\n])/gi, '$1 $2');
  text = text.replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();

  return { script: text, commaViolationsFixed, strippedDisallowedTags };
}

export function analyzeAudioDirectorScript(
  script: string,
  allowedTags: readonly string[] = AUDIO_DIRECTOR_ALLOWED_TAGS
): {
  wordCount: number;
  estimatedSeconds: number;
  tagCount: number;
  commaAfterTagCount: number;
  disallowedTags: string[];
} {
  const allowedSet = new Set(allowedTags.map((t) => t.toLowerCase()));
  const tagMatches = Array.from(script.matchAll(/\[([^\]]{1,48})\]/g));
  const disallowedTags: string[] = [];
  for (const m of tagMatches) {
    const norm = (m[1] || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!allowedSet.has(norm)) {
      disallowedTags.push(m[0]);
    }
  }
  const commaAfterTagCount = (script.match(/\[[^\]]{1,48}\]\s*,/g) || []).length;

  const spokenOnly = script.replace(/\[[^\]]{1,48}\]/g, ' ').replace(/\s+/g, ' ').trim();
  const wordCount = spokenOnly ? spokenOnly.split(/\s+/).length : 0;

  // Slow-paced deep storytelling (~115 words/min) + ~2s per pause/breath tag
  const pauseTags = tagMatches.filter((m) =>
    /^(pauses|takes a deep breath|sighs|very slow)$/i.test((m[1] || '').trim())
  ).length;
  const estimatedSeconds = Math.round((wordCount / 115) * 60 + pauseTags * 1.8);

  return {
    wordCount,
    estimatedSeconds,
    tagCount: tagMatches.length,
    commaAfterTagCount,
    disallowedTags,
  };
}

export function stripAudioDirectorTagsForSpeech(
  rawText: string
): {
  cleanText: string;
  extractedStyleHint: string;
} {
  const foundHints: string[] = [];
  const text = String(rawText || '')
    .replace(/\[([^\]]{1,48})\]/g, (_full, inner: string) => {
      const tag = inner.trim().toLowerCase().replace(/\s+/g, ' ');
      if (tag === 'pauses' || tag === 'takes a deep breath' || tag === 'sighs' || tag === 'very slow') {
        foundHints.push(tag);
        return '... ';
      }
      if (
        AUDIO_DIRECTOR_ALLOWED_TAGS.includes(tag as AudioDirectorTag) ||
        /^(ses|speaker|pause|breath|slow|warmly|gently|thoughtfully|serious|whispers|dramatic|quietly|forceful|chuckles)/i.test(
          tag
        )
      ) {
        foundHints.push(tag);
        return ' ';
      }
      return ' ';
    })
    .replace(/\s{2,}/g, ' ')
    .trim();

  const uniqueHints = Array.from(new Set(foundHints));
  const extractedStyleHint =
    uniqueHints.length > 0
      ? `Yönetmen duygu ve nefes nüansları: ${uniqueHints.join(', ')}. Cümle duygusuna göre ses tınısını doğal alçaltıp yükselt, köşeli parantez etiketlerini asla okuma.`
      : '';

  return { cleanText: text, extractedStyleHint };
}

const DISRESPECTFUL_TERM_REPLACEMENTS: Array<[RegExp, string]> = [
  [/(?<![\p{L}\p{N}_])(?:çakal|cakal)(?:lar|ları|lara|a|ı|i|ım|im)?(?![\p{L}\p{N}_])/giu, 'kurnaz dostum'],
  [/(?<![\p{L}\p{N}_])(?:it|iti|itin|itine|itler|itleri|itlik)(?![\p{L}\p{N}_])/giu, 'dostum'],
  [/(?<![\p{L}\p{N}_])(?:köpek|kopek|köpekler|köpeği)(?![\p{L}\p{N}_])/giu, 'dost'],
  [/(?<![\p{L}\p{N}_])(?:aptal|salak|gerizekalı|gerizekali|dangalak|lavuk|enayi|keriz|zibidi|öküz|okuz|eşek|esek|hıyar|hiyar|serseri|mal\s+mısın)(?:lar|ları|lık|lik|ca|ce)?(?![\p{L}\p{N}_])/giu, ''],
  [/(?<![\p{L}\p{N}_])mal(?![\p{L}\p{N}_])/giu, ''],
  [/(?<![\p{L}\p{N}_])(?:ulan|lan)(?![\p{L}\p{N}_])/giu, ''],
];

export function sanitizeRespectfulTurkish(raw: string): string {
  let out = String(raw || '');
  if (!out.trim()) return '';
  for (const [pattern, replacement] of DISRESPECTFUL_TERM_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  return out
    .replace(/\s+([,.;!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
