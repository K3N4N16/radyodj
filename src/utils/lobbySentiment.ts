import { LobbyChatEntry } from '../types/radio';

export type LobbySentimentMood = 'positive' | 'negative' | 'neutral';

export interface LobbySentimentResult {
  mood: LobbySentimentMood;
  score: number;
  positiveCount: number;
  negativeCount: number;
  neutralCount: number;
  sampleSize: number;
  toneLabel: string;
  toneDirective: string;
  detectedKeywords: string[];
}

const POSITIVE_TOKENS = [
  'harika',
  'süper',
  'super',
  'güzel',
  'guzel',
  'mükemmel',
  'mukemmel',
  'muhteşem',
  'muhtesem',
  'harikulade',
  'efsane',
  'keyif',
  'keyifli',
  'tebrik',
  'bravo',
  'alkış',
  'alkis',
  'şanslı',
  'sansli',
  'sevindim',
  'mutlu',
  'haha',
  'hahaha',
  'asdasd',
  'kralsın',
  'kralsin',
  'eyvallah',
  'teşekkür',
  'tesekkur',
  'sağ ol',
  'sagol',
  'canım',
  'hoş',
  'hos',
  'kazandım',
  'kazandim',
  'şampiyon',
  'sampiyon',
  'bayıldım',
  'bayildim',
  '😂',
  '🤣',
  '❤️',
  '🔥',
  '👏',
  '✨',
  '🎉',
  '🏆',
  '😍',
  '🥳',
  '☕',
];

const NEGATIVE_TOKENS = [
  'kötü',
  'kotu',
  'berbat',
  'sıkıldım',
  'sikildim',
  'sıkıcı',
  'sikici',
  'moralim',
  'üzgün',
  'uzgun',
  'şanssız',
  'sanssiz',
  'kaybettim',
  'yenildim',
  'elendim',
  'gıcık',
  'gicik',
  'sinir',
  'yorgun',
  'efkar',
  'hüzün',
  'huzun',
  'dert',
  'bıktım',
  'biktim',
  'sessiz',
  'kimse yok',
  'taş gelmiyor',
  'tas gelmiyor',
  'battım',
  'battim',
  'of ya',
  'off',
  'uff',
  '😔',
  '😢',
  '😭',
  '😡',
  '💔',
  '😞',
];

function normTr(text: string): string {
  return String(text || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/\u0307/g, '')
    .trim();
}

export function analyzeLobbySentiment(entries: LobbyChatEntry[]): LobbySentimentResult {
  const sample = entries.slice(0, 18);
  let positiveCount = 0;
  let negativeCount = 0;
  let neutralCount = 0;
  const keywordHits = new Set<string>();

  for (const entry of sample) {
    const lower = normTr(entry.text);
    if (!lower) continue;

    let posHit = 0;
    let negHit = 0;

    for (const tok of POSITIVE_TOKENS) {
      if (lower.includes(tok)) {
        posHit += 1;
        keywordHits.add(tok);
      }
    }
    for (const tok of NEGATIVE_TOKENS) {
      if (lower.includes(tok)) {
        negHit += 1;
        keywordHits.add(tok);
      }
    }

    if (posHit > negHit) {
      positiveCount += 1;
    } else if (negHit > posHit) {
      negativeCount += 1;
    } else {
      neutralCount += 1;
    }
  }

  const total = sample.length;
  const rawScore = total > 0 ? (positiveCount - negativeCount) / total : 0;
  const score = Math.max(-1, Math.min(1, Number(rawScore.toFixed(2))));

  let mood: LobbySentimentMood = 'neutral';
  if (positiveCount > negativeCount && (positiveCount >= 2 || score >= 0.2)) {
    mood = 'positive';
  } else if (negativeCount > positiveCount && (negativeCount >= 2 || score <= -0.15)) {
    mood = 'negative';
  }

  if (mood === 'positive') {
    return {
      mood,
      score,
      positiveCount,
      negativeCount,
      neutralCount,
      sampleSize: total,
      toneLabel: 'Coşkulu & Neşeli',
      toneDirective:
        'Lobi atmosferi ÇOK POZİTİF ve yüksek enerjili! Coşkuyu paylaş, kahkahalara eşlik et, oyuncuları ve kazananları coşkuyla kutla.',
      detectedKeywords: Array.from(keywordHits).slice(0, 6),
    };
  }

  if (mood === 'negative') {
    return {
      mood,
      score,
      positiveCount,
      negativeCount,
      neutralCount,
      sampleSize: total,
      toneLabel: 'Moral Verici & Yumuşak',
      toneDirective:
        'Lobide biraz durgunluk, şanssızlık şikayeti veya efkarlı hava var. Kesinlikle baskıcı veya aşırı gürültülü olma; sıcak, moral yükseltici, empatik ve hafif tebessüm ettiren destekleyici bir ton kullan.',
      detectedKeywords: Array.from(keywordHits).slice(0, 6),
    };
  }

  return {
    mood: 'neutral',
    score,
    positiveCount,
    negativeCount,
    neutralCount,
    sampleSize: total,
    toneLabel: 'Sıcak & Sohbetçi',
    toneDirective:
      'Lobi atmosferi sakin ve dengeli. Doğal, samimi, sohbete davet eden ve akıllı küçük şakalarla muhabbeti ısıtan bir ton kullan.',
    detectedKeywords: Array.from(keywordHits).slice(0, 6),
  };
}
