import { ListenerProfile, LobbyChatEntry, LobbyPersonalityMode } from '../types/radio';

export type LobbyFormatKind =
  | 'quiz_question'
  | 'quiz_winner'
  | 'quiz_reveal'
  | 'request_now'
  | 'request_preempt'
  | 'request_queued'
  | 'now_playing'
  | 'queue_next_up'
  | 'queue_list'
  | 'auto_welcome'
  | 'global_announce'
  | 'topic_starter'
  | 'surprise_event'
  | 'tournament_pair'
  | 'tournament_win'
  | 'game_round'
  | 'game_win'
  | 'duel'
  | 'dice'
  | 'luck'
  | 'applause'
  | 'joke'
  | 'shoutout'
  | 'leaderboard'
  | 'profile'
  | 'ai_chat'
  | 'manual_lobby'
  | 'quick_global'
  | 'command_hint'
  | 'studio_reply';

export interface FormatLobbyMessageOptions {
  kind: LobbyFormatKind | string;
  text: string;
  botLabel?: string;
  stationName?: string;
  targetUser?: string;
  useBotPrefix?: boolean;
  orderedAnnouncements?: boolean;
}

export interface LobbyGameState {
  id: string;
  mode: 'word_chain' | 'word_builder' | 'would_you_rather' | 'truth_or_dare';
  title: string;
  prompt: string;
  currentWord?: string;
  expectedLetter?: string;
  usedWords?: string[];
  availableLetters?: string[];
  foundWords?: string[];
  sessionScores?: Record<string, number>;
  continuousUntilClosed?: boolean;
  optionA?: string;
  optionB?: string;
  votesA?: string[];
  votesB?: string[];
  round: number;
  lastPlayer?: string;
  startedAt: number;
  lastRoundActivityAt?: number;
}

const TURKISH_LOWER_MAP_CHAR = (s: string) =>
  s.toLocaleLowerCase('tr-TR').replace(/\u0307/g, '').trim();

const WORD_CHAIN_STARTERS = [
  'müzik',
  'okey',
  'radyo',
  'şarkı',
  'sevda',
  'istanbul',
  'melodi',
  'yayın',
  'kahve',
  'türkü',
  'muhabbet',
  'yakamoz',
  'gitar',
  'neşe',
  'akşam',
  'ritim',
];

const TURKISH_CHAIN_DICT: Record<string, string[]> = {
  a: ['akşam', 'anons', 'alkış', 'aşk', 'armoni', 'ayaz', 'ateş'],
  b: ['bağlama', 'beste', 'bahar', 'bulut', 'bülbül', 'beyaz'],
  c: ['canlı', 'caz', 'cevap', 'coşku', 'cümle'],
  ç: ['çay', 'çalgı', 'çiçek', 'çift', 'çınar'],
  d: ['damar', 'davul', 'deniz', 'dostluk', 'düet', 'duygu'],
  e: ['ezgi', 'efkar', 'eğlence', 'emek', 'elmas'],
  f: ['fasıl', 'ferah', 'fırtına', 'fener', 'fikir'],
  g: ['gitar', 'gece', 'gönül', 'güneş', 'gülümse'],
  h: ['huzur', 'hayal', 'hikaye', 'hasret', 'hicaz'],
  ı: ['ıhlamur', 'ışık', 'ıstaka', 'ırmak'],
  i: ['ilham', 'istanbul', 'ikram', 'izmir', 'isabet'],
  j: ['joker', 'jingle', 'jest'],
  k: ['kahve', 'kemençe', 'klarnet', 'keyif', 'kalp', 'konser'],
  l: ['lobi', 'lale', 'lezzet', 'liman'],
  m: ['melodi', 'muhabbet', 'masa', 'makam', 'mikrofon', 'müzik'],
  n: ['nota', 'nakarat', 'ney', 'neşe', 'nefes'],
  o: ['okey', 'oyun', 'orman', 'ortam', 'ozan'],
  ö: ['özlem', 'ödül', 'ömür', 'örnek'],
  p: ['piyano', 'plak', 'perde', 'parça', 'puan'],
  r: ['radyo', 'ritim', 'rüya', 'renk', 'rüzgar'],
  s: ['sahne', 'saz', 'selam', 'sevda', 'sohbet', 'stüdyo'],
  ş: ['şarkı', 'şans', 'şenlik', 'şiir', 'şölen'],
  t: ['türkü', 'tempo', 'taş', 'tebessüm', 'tını'],
  u: ['umut', 'uyum', 'ufuk', 'usta'],
  ü: ['ümmet', 'ümit', 'üstün', 'üzüm'],
  v: ['vakit', 'veda', 'vokal', 'vadi'],
  y: ['yayın', 'yakamoz', 'yıldız', 'yorum', 'yürek'],
  z: ['zar', 'zaman', 'zeybek', 'zil', 'zirve'],
};

const WOULD_YOU_RATHER_BANK: Array<{ a: string; b: string }> = [
  {
    a: 'Okeyde son taşta göstergeyle bitmek',
    b: 'Çift gidip sahte okeyle masayı süpürmek',
  },
  {
    a: 'Gece boyu efkarlı arabesk & damar çalsın',
    b: 'Sabaha kadar hareketli oyun havası & pop aksın',
  },
  {
    a: 'Tavşan kanı demli bir çay eşliğinde muhabbet',
    b: 'Köpüklü Türk kahvesi eşliğinde slow şarkılar',
  },
  {
    a: 'Herkesin sesini duyduğu canlı radyo mikrofonuna bağlanmak',
    b: 'Lobiden gizemli bir armağan şarkı göndermek',
  },
  {
    a: 'Eski 90lar nostalji Türkçe pop gecesi',
    b: 'Anadolu rock ve bağlamalı türkü şöleni',
  },
  {
    a: 'Masada sessiz sakin taktik oynamak',
    b: 'Kahkaha ve espriyle masayı birbirine katmak',
  },
  {
    a: 'İlk tanıştığın şarkıyı yıllar sonra radyoda duymak',
    b: 'Hiç bilmediğin yepyeni bir efsane parça keşfetmek',
  },
];

const TRUTH_PROMPTS = [
  'Okeyde hiç kimseye çaktırmadan yanındaki oyuncunun taşını gözetlediğin oldu mu?',
  'Radyoda çaldığında modunu 10 saniyede sıfırdan yüze çıkaran gizli şarkın hangisi?',
  'Bu lobide sohbetini en çok sevdiğin veya masada en çok çekindiğin kişi kim?',
  'Hayatında ilk kez birine armağan ettiğin şarkıyı hatırlıyor musun?',
  'Gece 02:00de tek başınayken sesini açıp eşlik ettiğin şarkı hangisi?',
];

const DARE_PROMPTS = [
  'Şimdi lobideki en sevdiğin arkadaşını @etiketleyip ona yakışan bir şarkı armağan et!',
  'Masadaki rakibine tam 1 cümlelik iddialı ama esprili bir okey meydan okuması yaz!',
  'Sıradaki şarkı için "!çal" yazıp lobide herkesin enerjisini yükseltecek bir parça seç!',
  'Bir sonraki mesajını tamamen kafiyeli iki mısra olarak lobiye bırak!',
  'Şu an lobideki herkese moral verecek en yaratıcı sloganını yaz!',
];

const TOPIC_FALLBACK_POOL: Array<(ctx: {
  station: string;
  track: string;
  u1?: string;
  u2?: string;
  tableTag?: string;
  onAir: boolean;
}) => string> = [
  ({ u1, u2 }) =>
    u1 && u2
      ? `@${u1} ile @${u2} buralardayken soralım: Gece geç saatte uykuyu kaçıran şey kahve mi yoksa kafadaki düşünceler mi? ☕`
      : `İtiraf saati: Telefonda birinin mesajını görüp bilerek 15 dakika sonra cevap verdiğiniz oldu mu? 😏`,
  ({ u1 }) =>
    u1
      ? `@${u1} sence bir insanı ilk cümlesinden mi tanırsın yoksa uzun süre susuşundan mı? 🤔`
      : `Herkes şu anki modunu tek kelimeyle yazsa lobi bugün hangi renk çıkar acaba? Benimki hafif muzip! 😉`,
  ({ u1 }) =>
    `${u1 ? `@${u1} ` : ''}Sizce bir ilişkide veya arkadaşlıkta en zor affedilen şey yalan mı yoksa ilgisizlik mi? 💬`,
  () =>
    `Küçük bir soru: Eski bir şarkı mı insanı daha fena yakalar yoksa hiç yaşanmamış bir ihtimal mi? ✨`,
  ({ u1, u2 }) =>
    u1 && u2
      ? `@${u1} ile @${u2} konuşunca lobi şenlendi resmen! Bugün keyfinize 10 üzerinden kaç veriyorsunuz? 😄`
      : `Çay mı daha çok dert dinler yoksa köpüklü kahve mi? Tarafını seç, tartışma başlasın ☕`,
  () =>
    `Lobi biraz sessizleşti gibi, herkes ekran başında çayını yudumluyor herhalde — kimler buralarda bir ses versin 👋`,
];

function tokenizeForSimilarity(text: string): string[] {
  const norm = TURKISH_LOWER_MAP_CHAR(text)
    .replace(/https?:\/\/\S+/g, '')
    .replace(/@[a-zçğıöşü0-9_.\-]+/gi, '')
    .replace(/\[[^\]]{1,40}\]/g, '')
    .replace(/[╔═╗╚╝│【】◆🎧🎙️🎶🏆🎉⏱️🔥🎲🍀💬👋✨❓🔹⚔️👏☕🤖]/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ');
  return norm
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 3);
}

export function isTooSimilarReply(candidate: string, recentReplies: string[] = []): boolean {
  if (!candidate.trim() || !Array.isArray(recentReplies) || recentReplies.length === 0) return false;
  const candNorm = TURKISH_LOWER_MAP_CHAR(candidate).replace(/\s+/g, ' ');
  const candTokens = tokenizeForSimilarity(candidate);
  const candSet = new Set(candTokens);

  for (const prev of recentReplies.slice(0, 18)) {
    const prevNorm = TURKISH_LOWER_MAP_CHAR(prev).replace(/\s+/g, ' ');
    if (!prevNorm) continue;
    if (candNorm === prevNorm) return true;
    const prevCore = prevNorm.replace(/^@\S+\s+/, '');
    const candCore = candNorm.replace(/^@\S+\s+/, '');
    if (candCore.length > 20 && (prevCore === candCore || prevCore.includes(candCore) || candCore.includes(prevCore))) {
      return true;
    }
    const prevTokens = tokenizeForSimilarity(prev);
    if (candTokens.length >= 4 && prevTokens.length >= 4) {
      let overlap = 0;
      for (const tok of candSet) {
        if (prevTokens.includes(tok)) overlap += 1;
      }
      const jaccard = overlap / Math.max(1, new Set([...candTokens, ...prevTokens]).size);
      if (jaccard >= 0.62) return true;
    }
  }
  return false;
}

export function formatLobbyMessage(opts: FormatLobbyMessageOptions): string {
  const raw = (opts.text || '').trim();
  if (!raw) return '';

  const botLabel = (opts.botLabel ?? '').trim();
  const station = (opts.stationName || 'İmaj FM').trim();
  const kind = opts.kind || 'studio_reply';
  const usePrefix = opts.useBotPrefix !== false;

  // Already richly boxed? Return cleanly capped
  if (raw.startsWith('╔═') || raw.startsWith('【')) {
    return raw.slice(0, 410);
  }

  const stripLeadingTags = (val: string) =>
    val
      .replace(/^[\s]*(?:🏆|🎉|⏱️|🎧|🎶|⏳|👋|📢|✅|🎙️|🔥|💬|⚔️|🎲|🍀|👏)\s*/u, '')
      .replace(/^\[[^\]]{2,32}\]\s*/u, '')
      .trim();

  const bodyNoOuter = stripLeadingTags(raw);

  // Extract leading @targetUser if present so mentions stay prominent, never emitting fake @Lobi / @Misafir tags
  const mentionMatch = bodyNoOuter.match(/^(@`?[A-Za-zÇĞIİÖŞÜçğıiöşü0-9_.\-]{2,28}`?)\s+([\s\S]+)$/);
  const rawMentionCandidate = mentionMatch ? mentionMatch[1].replace(/[`]/g, '') : '';
  const isFakeMention =
    rawMentionCandidate.toLowerCase() === '@lobi' ||
    rawMentionCandidate.toLowerCase() === '@misafir' ||
    rawMentionCandidate.toLowerCase() === '@lobimisafiri';
  const cleanTargetProp =
    opts.targetUser &&
    !['lobi', 'misafir', 'lobimisafiri'].includes(opts.targetUser.trim().toLowerCase())
      ? opts.targetUser.replace(/^@+|`/g, '').trim()
      : '';
  const mentionTag =
    rawMentionCandidate && !isFakeMention
      ? rawMentionCandidate
      : cleanTargetProp
      ? `@${cleanTargetProp}`
      : '';
  const innerBody = mentionMatch ? mentionMatch[2].trim() : bodyNoOuter;

  switch (kind) {
    case 'quiz_question': {
      const [qPart, optsPart] = innerBody.split(/\s*\|\s*/);
      const line1 = `╔═ 🏆 ${station.toUpperCase()} CANLI YARIŞMA ═╗`;
      const line2 = `❓ ${qPart || innerBody}`;
      const line3 = optsPart ? `🔹 ${optsPart.replace(/—.*$/, '').trim()}` : '';
      const line4 = `╚═ 💬 Cevap için "!cevap A" veya "A" yaz! (+10 Puan) ═╝`;
      return [line1, line2, line3, line4].filter(Boolean).join('\n').slice(0, 410);
    }

    case 'quiz_winner': {
      return [
        `╔═ 🎉 YARIŞMA KAZANANI ═╗`,
        `${mentionTag ? `🏆 Tebrikler ${mentionTag}!` : '🏆 Tebrikler!'}\n✨ ${innerBody.replace(/^Tebrikler\s+@?\S+!?\s*/i, '')}`,
        `╚═ 👏 ${station} kutlar! ═╝`,
      ]
        .join('\n')
        .slice(0, 410);
    }

    case 'quiz_reveal': {
      return [
        `╔═ ⏱️ YARIŞMA SONUCU ═╗`,
        `💡 ${innerBody}`,
        `╚═ 🎯 Yeni soru için "!yarışma" ═╝`,
      ]
        .join('\n')
        .slice(0, 410);
    }

    case 'request_queued': {
      const compactBody = innerBody
        .replace(/^s[ıi]ran[ıi]z\s*geldi!\s*/i, '')
        .trim();
      return `${mentionTag ? `${mentionTag} ` : ''}🎵 ${compactBody}`.slice(0, 260);
    }

    case 'request_now':
    case 'request_preempt':
    case 'now_playing': {
      const compactBody = innerBody
        .replace(/^s[ıi]ran[ıi]z\s*geldi!\s*/i, '')
        .trim();
      return `${mentionTag ? `${mentionTag} ` : ''}🎧 ${compactBody}`.slice(0, 260);
    }

    case 'queue_next_up': {
      return `${mentionTag ? `${mentionTag} ` : ''}⏳ ${innerBody}`.slice(0, 240);
    }

    case 'request_cooldown': {
      return `${mentionTag ? `${mentionTag} ` : ''}⏳ ${innerBody}`.slice(0, 220);
    }

    case 'request_not_found':
    case 'request_invalid':
    case 'request_duplicate':
    case 'request_queue_full': {
      return `${mentionTag ? `${mentionTag} ` : ''}⚠️ ${innerBody}`.slice(0, 240);
    }

    case 'lobby_anons': {
      const cleanLine = innerBody.replace(/\s+/g, ' ').trim();
      const base = `${mentionTag && !cleanLine.startsWith(mentionTag) ? `${mentionTag} ` : ''}🎙️ ${cleanLine}`;
      return (usePrefix && botLabel && !base.startsWith('[') ? `[${botLabel}] ${base}` : base).slice(0, 260);
    }

    case 'auto_welcome': {
      return [
        `【👋 HOŞ GELDİNİZ · ${station.toUpperCase()}】`,
        `☕ ${innerBody}`,
      ]
        .join('\n')
        .slice(0, 380);
    }

    case 'global_announce':
    case 'quick_global': {
      return [
        `╔═ 📢 ${station.toUpperCase()} DUYURU ═╗`,
        `🎙️ ${innerBody}`,
        `╚═ 🎧 İyi eğlenceler! ═╝`,
      ]
        .join('\n')
        .slice(0, 410);
    }

    case 'topic_starter': {
      const hasPrefix = raw.startsWith('[') || raw.startsWith('【') || raw.startsWith('╔');
      if (usePrefix && botLabel && !hasPrefix) {
        return `[${botLabel}] ${raw}`.slice(0, 400);
      }
      return raw.slice(0, 400);
    }

    case 'surprise_event': {
      return [
        `╔═ 🎁 SÜRPRİZ LOBİ ETKİNLİĞİ · ${station.toUpperCase()} ═╗`,
        `⚡ ${innerBody}`,
        `╚═ 🏆 Katıl, puanları topla! ═╝`,
      ]
        .join('\n')
        .slice(0, 410);
    }

    case 'tournament_pair': {
      return [
        `╔═ ⚔️ TURNUVA & MASA EŞLEŞMESİ ═╗`,
        `🎯 ${innerBody}`,
        `╚═ 🍀 İki tarafa da bol şans! ═╝`,
      ]
        .join('\n')
        .slice(0, 410);
    }

    case 'tournament_win': {
      return [
        `╔═ 🏆 OYUN & TURNUVA SKORU ═╗`,
        `${innerBody}`,
        `╚═ 👏 ${station} Tebrik Eder! ═╝`,
      ]
        .join('\n')
        .slice(0, 410);
    }

    case 'game_round': {
      return [
        `╔═ 🎮 LOBİ EĞLENCE OYUNU ═╗`,
        `${innerBody}`,
        `╚═ 🌟 ${station} Oyun Masası ═╝`,
      ]
        .join('\n')
        .slice(0, 410);
    }

    case 'game_win': {
      return [
        `【🏅 OYUN HAMLESİ / PUAN】`,
        `${mentionTag ? `${mentionTag} ` : ''}${innerBody}`,
      ]
        .join('\n')
        .slice(0, 380);
    }

    case 'duel':
    case 'dice':
    case 'luck':
    case 'leaderboard': {
      const headerMap: Record<string, string> = {
        duel: '⚔️ TAŞ DÜELLOSU',
        dice: '🎲 ŞANS ZARLARI',
        luck: '🍀 UĞURLU OKEY TAŞI',
        leaderboard: `🏆 ${station.toUpperCase()} LİDERLERİ`,
      };
      return [
        `【${headerMap[kind] || '🎮 OYUN'}】`,
        `${mentionTag && !innerBody.includes(mentionTag) ? `${mentionTag} ` : ''}${innerBody}`,
      ]
        .join('\n')
        .slice(0, 380);
    }

    default: {
      // Natural conversational AI / manual reply: preserve punchy natural chat rhythm with clean bot tag
      const hasPrefix = raw.startsWith('[') || raw.startsWith('【') || raw.startsWith('╔');
      if (usePrefix && botLabel && !hasPrefix) {
        return `[${botLabel}] ${raw}`.slice(0, 400);
      }
      return raw.slice(0, 400);
    }
  }
}

export function flattenLobbyFormattingForSingleLineInput(text: string): string {
  return String(text || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .join(' │ ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function getLastTurkishChainChar(word: string): string {
  const letters = TURKISH_LOWER_MAP_CHAR(word).replace(/[^a-zçğıöşü]/g, '');
  if (!letters) return 'a';
  const last = letters.slice(-1);
  if (last === 'ğ') return 'g';
  return last;
}

export function startWordChainGame(previousWord?: string): {
  state: LobbyGameState;
  announcement: string;
} {
  const pool = WORD_CHAIN_STARTERS.filter((w) => w !== previousWord);
  const starter = pool[Math.floor(Math.random() * pool.length)] || 'müzik';
  const expectedLetter = getLastTurkishChainChar(starter);
  const now = Date.now();
  const state: LobbyGameState = {
    id: `game-${now}`,
    mode: 'word_chain',
    title: 'Kelime Zinciri (Sürekli)',
    prompt: `"${starter.toLocaleUpperCase('tr-TR')}" → [ ${expectedLetter.toLocaleUpperCase('tr-TR')} ] ile başlayan kelime yaz!`,
    currentWord: starter,
    expectedLetter,
    usedWords: [starter],
    sessionScores: {},
    continuousUntilClosed: true,
    round: 1,
    startedAt: now,
    lastRoundActivityAt: now,
  };
  const announcement = [
    `🔤 KELİME ZİNCİRİ BAŞLADI (Kapatana kadar devam!)`,
    `👉 "${starter.toLocaleUpperCase('tr-TR')}" → Son harf [ ${expectedLetter.toLocaleUpperCase('tr-TR')} ] ile kelime yaz (+5p, 7+ harf +8p · Durdur: !kelimedur)`,
  ].join('\n');
  return { state, announcement };
}

export function evaluateWordChainInput(
  user: string,
  rawInput: string,
  game: LobbyGameState
): {
  accepted: boolean;
  reason?: string;
  nextState?: LobbyGameState;
  replyText?: string;
  pointsAwarded?: number;
} {
  if (game.mode !== 'word_chain' || !game.expectedLetter) {
    return { accepted: false };
  }
  const cleanCandidate = rawInput
    .replace(/^!kelime\s+/i, '')
    .trim()
    .split(/\s+/)[0] || '';
  const normWord = TURKISH_LOWER_MAP_CHAR(cleanCandidate).replace(/[^a-zçğıöşü]/g, '');

  if (normWord.length < 3) {
    return { accepted: false };
  }

  const firstChar = normWord[0];
  if (firstChar !== game.expectedLetter) {
    return {
      accepted: false,
      reason: 'wrong_letter',
    };
  }

  const used = game.usedWords || [];
  if (used.includes(normWord)) {
    return {
      accepted: false,
      reason: 'duplicate_word',
      replyText: `@${user} "${normWord}" kullanıldı! [ ${game.expectedLetter.toLocaleUpperCase('tr-TR')} ] harfinden devam 😉`,
    };
  }

  // Bot chains back with a fresh word starting with user's last letter!
  const botStartChar = getLastTurkishChainChar(normWord);
  const dictList = TURKISH_CHAIN_DICT[botStartChar] || TURKISH_CHAIN_DICT['a'];
  const freshBotWords = dictList.filter((w) => !used.includes(w) && w !== normWord);
  const botWord =
    freshBotWords[Math.floor(Math.random() * freshBotWords.length)] ||
    dictList[Math.floor(Math.random() * dictList.length)] ||
    'akşam';
  const nextExpected = getLastTurkishChainChar(botWord);
  const points = normWord.length >= 7 ? 8 : 5;
  const nextScores = {
    ...(game.sessionScores || {}),
    [user]: ((game.sessionScores || {})[user] || 0) + points,
  };

  const nextState: LobbyGameState = {
    ...game,
    currentWord: botWord,
    expectedLetter: nextExpected,
    usedWords: [...used, normWord, botWord].slice(-60),
    sessionScores: nextScores,
    round: game.round + 1,
    lastPlayer: user,
    lastRoundActivityAt: Date.now(),
  };

  const replyText = `@${user} "${normWord.toLocaleUpperCase('tr-TR')}" (+${points}p) · Bot: "${botWord.toLocaleUpperCase('tr-TR')}" 👉 Sıradaki harf [ ${nextExpected.toLocaleUpperCase('tr-TR')} ]`;
  return {
    accepted: true,
    nextState,
    replyText,
    pointsAwarded: points,
  };
}

const WORD_BUILDER_RACKS: Array<{ letters: string[]; hint: string }> = [
  { letters: ['K', 'A', 'R', 'M', 'E', 'L', 'İ', 'T'], hint: 'Klasik 8 harf' },
  { letters: ['S', 'E', 'V', 'D', 'A', 'L', 'I', 'K'], hint: 'Duygusal harfler' },
  { letters: ['M', 'Ü', 'Z', 'İ', 'K', 'A', 'L', 'T'], hint: 'Müzik harfleri' },
  { letters: ['O', 'K', 'E', 'Y', 'T', 'A', 'Ş', 'L'], hint: 'Okey masası' },
  { letters: ['G', 'Ü', 'N', 'E', 'Ş', 'L', 'İ', 'K'], hint: 'Güneşli set' },
  { letters: ['Y', 'A', 'K', 'A', 'M', 'O', 'Z', 'İ'], hint: 'Gece seti' },
  { letters: ['T', 'Ü', 'R', 'K', 'İ', 'Y', 'E', 'M'], hint: 'Anadolu seti' },
  { letters: ['B', 'A', 'Ğ', 'L', 'A', 'M', 'S', 'İ'], hint: 'Türkü seti' },
  { letters: ['H', 'A', 'Y', 'A', 'L', 'İ', 'S', 'T'], hint: 'Yaratıcı set' },
  { letters: ['R', 'A', 'D', 'Y', 'O', 'S', 'E', 'N'], hint: 'Radyo seti' },
];

export function startWordBuilderGame(
  previousRackKey?: string,
  round = 1,
  sessionScores: Record<string, number> = {}
): {
  state: LobbyGameState;
  announcement: string;
} {
  const pool = WORD_BUILDER_RACKS.filter(
    (r) => r.letters.join('') !== previousRackKey
  );
  const picked = pool[Math.floor(Math.random() * pool.length)] || WORD_BUILDER_RACKS[0];
  const letters = [...picked.letters].sort(() => Math.random() - 0.5);
  const rackStr = letters.join(' · ');
  const now = Date.now();

  const state: LobbyGameState = {
    id: `wbuild-${now}`,
    mode: 'word_builder',
    title: 'Kelime Üretme (Sürekli)',
    prompt: `Harfler: [ ${rackStr} ]`,
    availableLetters: letters,
    foundWords: [],
    usedWords: [],
    sessionScores,
    continuousUntilClosed: true,
    round,
    startedAt: now,
    lastRoundActivityAt: now,
  };

  const announcement = [
    `🧩 KELİME ÜRETME OYUNU · TUR ${round} (Kapatana kadar devam!)`,
    `🔤 Harfler: [ ${rackStr} ]`,
    `👉 Bu harflerden en az 3 harfli Türkçe kelime türet! (3-4 harf +5p · 5 harf +7p · 6+ harf +10p · Durdur: !kelimedur)`,
  ].join('\n');

  return { state, announcement };
}

export function evaluateWordBuilderInput(
  user: string,
  rawInput: string,
  game: LobbyGameState
): {
  accepted: boolean;
  reason?: string;
  nextState?: LobbyGameState;
  replyText?: string;
  pointsAwarded?: number;
  nextRoundAnnouncement?: string;
} {
  if (game.mode !== 'word_builder' || !game.availableLetters || game.availableLetters.length === 0) {
    return { accepted: false };
  }

  const cleanCandidate = rawInput
    .replace(/^!(?:kelime|kelime[üu]ret)\s+/i, '')
    .trim()
    .split(/\s+/)[0] || '';
  const normWord = TURKISH_LOWER_MAP_CHAR(cleanCandidate).replace(/[^a-zçğıöşü]/g, '');

  if (normWord.length < 3 || normWord.length > game.availableLetters.length) {
    return { accepted: false };
  }

  // Must contain at least 1 vowel to reduce random consonant spam
  if (!/[aeıioöuü]/i.test(normWord)) {
    return { accepted: false };
  }

  const poolCounts = new Map<string, number>();
  for (const ch of game.availableLetters) {
    const low = TURKISH_LOWER_MAP_CHAR(ch);
    poolCounts.set(low, (poolCounts.get(low) || 0) + 1);
  }
  for (const ch of normWord) {
    const avail = poolCounts.get(ch) || 0;
    if (avail <= 0) {
      return { accepted: false, reason: 'invalid_letters' };
    }
    poolCounts.set(ch, avail - 1);
  }

  const found = game.foundWords || [];
  if (found.includes(normWord)) {
    return {
      accepted: false,
      reason: 'duplicate_word',
      replyText: `@${user} "${normWord}" bu turda yazıldı! Aynı harflerden başka kelime dene 😉`,
    };
  }

  const points = normWord.length >= 6 ? 10 : normWord.length >= 5 ? 7 : 5;
  const nextFound = [...found, normWord];
  const nextScores = {
    ...(game.sessionScores || {}),
    [user]: ((game.sessionScores || {})[user] || 0) + points,
  };

  // Auto-advance to fresh letter rack every 4 found words so the game never stalls and stays fun until stopped!
  if (nextFound.length >= 4) {
    const nextRound = startWordBuilderGame(
      game.availableLetters.join(''),
      game.round + 1,
      nextScores
    );
    const replyText = `@${user} "${normWord.toLocaleUpperCase('tr-TR')}" (+${points}p)! 🎉 Tur ${game.round} tamamlandı — yeni harfler geliyor!`;
    return {
      accepted: true,
      nextState: nextRound.state,
      replyText,
      pointsAwarded: points,
      nextRoundAnnouncement: nextRound.announcement,
    };
  }

  const remainingSlots = 4 - nextFound.length;
  const nextState: LobbyGameState = {
    ...game,
    foundWords: nextFound,
    usedWords: [...(game.usedWords || []), normWord].slice(-60),
    sessionScores: nextScores,
    lastPlayer: user,
    lastRoundActivityAt: Date.now(),
  };

  const replyText = `@${user} "${normWord.toLocaleUpperCase('tr-TR')}" harika! (+${points}p · Yeni harflere ${remainingSlots} kelime kaldı)`;
  return {
    accepted: true,
    nextState,
    replyText,
    pointsAwarded: points,
  };
}

export function formatWordGameStopSummary(game: LobbyGameState | null): string {
  if (!game) return 'Aktif kelime oyunu kapatıldı.';
  const entries = Object.entries(game.sessionScores || {}).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) {
    return `🛑 ${game.title} kapatıldı (${game.round} tur). Katılan herkese teşekkürler!`;
  }
  const topText = entries
    .slice(0, 3)
    .map(([u, pts], idx) => `${idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'} @${u} (${pts}p)`)
    .join(' · ');
  return `🛑 ${game.title} tamamlandı! ${topText}`;
}

export function startWouldYouRatherGame(): {
  state: LobbyGameState;
  announcement: string;
} {
  const picked =
    WOULD_YOU_RATHER_BANK[Math.floor(Math.random() * WOULD_YOU_RATHER_BANK.length)];
  const state: LobbyGameState = {
    id: `wyr-${Date.now()}`,
    mode: 'would_you_rather',
    title: 'İkili Tercih Oylaması',
    prompt: `Hangisini seçersin?`,
    optionA: picked.a,
    optionB: picked.b,
    votesA: [],
    votesB: [],
    round: 1,
    startedAt: Date.now(),
  };
  const announcement = [
    `⚖️ HANGİSİNİ SEÇERSİN? (İKİLİ TERCİH)`,
    `1️⃣ ${picked.a}`,
    `2️⃣ ${picked.b}`,
    `👉 Tarafını seçmek için sohbete "1" veya "2" yaz! (+2 Puan)`,
  ].join('\n');
  return { state, announcement };
}

export function evaluateWouldYouRatherVote(
  user: string,
  rawInput: string,
  game: LobbyGameState
): {
  voted: boolean;
  nextState?: LobbyGameState;
  replyText?: string;
} {
  if (game.mode !== 'would_you_rather') return { voted: false };
  const norm = TURKISH_LOWER_MAP_CHAR(rawInput).replace(/^[!.]?tercih\s+/i, '');
  let pick: 'A' | 'B' | null = null;
  if (/^(1|a|1\)|a\))$/i.test(norm)) pick = 'A';
  if (/^(2|b|2\)|b\))$/i.test(norm)) pick = 'B';
  if (!pick) return { voted: false };

  const userKey = TURKISH_LOWER_MAP_CHAR(user);
  const prevA = (game.votesA || []).filter((u) => TURKISH_LOWER_MAP_CHAR(u) !== userKey);
  const prevB = (game.votesB || []).filter((u) => TURKISH_LOWER_MAP_CHAR(u) !== userKey);
  const votesA = pick === 'A' ? [...prevA, user] : prevA;
  const votesB = pick === 'B' ? [...prevB, user] : prevB;

  const nextState: LobbyGameState = {
    ...game,
    votesA,
    votesB,
    lastPlayer: user,
  };

  return {
    voted: true,
    nextState,
    replyText: `@${user} oyun ${pick === 'A' ? '1️⃣' : '2️⃣'} tarafına yazıldı! (+2 Puan) · Güncel Skor: 1️⃣ (${votesA.length} oy) vs 2️⃣ (${votesB.length} oy)`,
  };
}

export function createTruthOrDarePrompt(
  kind: 'truth' | 'dare' | 'mixed',
  profiles: Record<string, ListenerProfile>
): { state: LobbyGameState; announcement: string; targetUser?: string } {
  const activeUsers = Object.values(profiles)
    .sort((a, b) => b.lastSeenAt.localeCompare(a.lastSeenAt))
    .slice(0, 8)
    .map((p) => p.name);
  const targetUser =
    activeUsers.length > 0
      ? activeUsers[Math.floor(Math.random() * activeUsers.length)]
      : undefined;

  const chosenMode: 'truth' | 'dare' =
    kind === 'mixed' ? (Math.random() < 0.55 ? 'truth' : 'dare') : kind;
  const list = chosenMode === 'truth' ? TRUTH_PROMPTS : DARE_PROMPTS;
  const prompt = list[Math.floor(Math.random() * list.length)];
  const label = chosenMode === 'truth' ? 'DOĞRULUK SORUSU' : 'CESARET GÖREVİ';

  const state: LobbyGameState = {
    id: `tod-${Date.now()}`,
    mode: 'truth_or_dare',
    title: label,
    prompt,
    round: 1,
    lastPlayer: targetUser,
    startedAt: Date.now(),
  };

  const announcement = targetUser
    ? `🎯 ${label} · Masa Seçimi: @${targetUser}\n❓ ${prompt}`
    : `🎯 ${label} · Tüm Masaya!\n❓ ${prompt}`;

  return { state, announcement, targetUser };
}

export function buildSmartLobbyTopic(params: {
  stationName?: string;
  currentTrackTitle?: string;
  broadcasterOnAir?: boolean;
  personality?: LobbyPersonalityMode;
  profiles: Record<string, ListenerProfile>;
  recentChat: LobbyChatEntry[];
  recentBotReplies: string[];
}): string {
  const station = params.stationName?.trim() || 'İmaj FM';
  const track = params.currentTrackTitle?.trim() || 'Canlı Yayın';
  const onAir = Boolean(params.broadcasterOnAir);

  // Pick top active/recent speakers to invite them into conversation
  const recentUsers = Array.from(
    new Set(
      params.recentChat
        .slice(0, 12)
        .map((c) => c.user)
        .filter((u) => u && !['lobi', 'misafir', 'otomatik dj'].includes(u.toLowerCase()))
    )
  );
  const profileUsers = Object.values(params.profiles)
    .sort((a, b) => b.lastSeenAt.localeCompare(a.lastSeenAt))
    .map((p) => p.name);
  const combinedUsers = Array.from(new Set([...recentUsers, ...profileUsers]));
  const u1 = combinedUsers[0];
  const u2 = combinedUsers[1];

  const firstTable = Object.values(params.profiles).find((p) => p.tableTag)?.tableTag;

  const candidates: string[] = [];

  if (params.personality === 'arabesk' || params.personality === 'efkarli' || params.personality === 'ask_acisi') {
    candidates.push(
      `Bu gece efkarlı mıyız ne? İnsanı en çok yarım kalan sözler mi üzer yoksa geçmeyen alışkanlıklar mı? 🥀☕`,
      `${u1 ? `@${u1} ` : ''}Sizce bir insanı unutmak için zaman mı gerekir yoksa daha güzel bir hatıra mı? 💔🌙`,
      `Demli çaylar hazırsa soruyorum: Kader mi bizi seçer yoksa biz mi yanlış masaya otururuz be usta? ☕🎶`
    );
  } else if (params.personality === 'asik' || params.personality === 'siirsel') {
    candidates.push(
      `${u1 ? `@${u1} ` : ''}Sizce bir insan aşık olunca değişir mi yoksa gerçek halini mi ortaya çıkarır? ❤️✨`,
      `Tek bir cümleyle kalp kazananlardan mısınız yoksa gözleriyle konuşanlardan mı? 💫🌸`
    );
  } else if (params.personality === 'dedikoducu') {
    candidates.push(
      `Lobide sular duruldu gibi, kim hangi masada gizli taktik yapıyor dökülün bakayım 👀☕`
    );
  }

  for (const p of Object.values(params.profiles)) {
    const topPartner = p.interactedWith
      ? Object.entries(p.interactedWith).sort((a, b) => b[1] - a[1])[0]?.[0]
      : undefined;
    if (topPartner) {
      candidates.push(
        `@${p.name} ile @${topPartner} bugün bayağı koyu muhabbettesiniz! Konu neyse biz de ortak olalım bakalım 😄`
      );
      break;
    }
  }

  for (const fn of TOPIC_FALLBACK_POOL) {
    candidates.push(fn({ station, track, u1, u2, tableTag: firstTable, onAir }));
  }

  const fresh = candidates.filter((c) => !isTooSimilarReply(c, params.recentBotReplies || []));
  const pool = fresh.length > 0 ? fresh : candidates;
  const picked = pool[Math.floor(Math.random() * pool.length)];
  if (onAir) {
    return picked
      .replace(/!çal\s*[^\s.,!]*/gi, 'sohbet')
      .replace(/istek\s*iste/gi, 'sohbete katıl');
  }
  return picked;
}

export type BroadcastAwarenessPhase = 'chat_only' | 'live_dj' | 'auto_music';

export function buildDynamicWelcomeMessage(params: {
  sender: string;
  stationName?: string;
  broadcastPhase: BroadcastAwarenessPhase;
  liveDjName?: string;
  songTitle?: string;
  isLongReturn?: boolean;
  favoriteSong?: string;
  sentimentMood?: 'positive' | 'negative' | 'neutral';
  recentBotReplies: string[];
}): string {
  const user = params.sender.replace(/^@+/, '').trim();
  const station = params.stationName?.trim() || 'Okeysin';
  const dj = params.liveDjName?.trim() || 'değerli yayıncımız';
  const song = params.songTitle?.trim();

  const chatOnlyPool = [
    `Hoş geldin @${user}! Masa sohbeti tam kıvamında, çayını kap da muhabbete katıl! ☕`,
    `Selamlar @${user}, sefalar getirdin! Bugün okey taşları nasıl geliyor, formda mıyız? 🎲`,
    `@${user} aramıza katıldı! Lobide keyifli sohbetler ve bol şanslı eller dileriz ✨`,
    `Hoş bulduk değil, hoş geldin @${user}! ${params.sentimentMood === 'positive' ? 'Lobide kahkahalar havada uçuşuyor, enerji süper!' : 'Masada güzel bir muhabbet dönüyor, yerini al!'} 💬`,
    `@${user} nihayet geldi! Şimdi taşlar daha hızlı döner, sohbete renk geldi 🔥`,
    params.isLongReturn
      ? `Vay @${user}, gözlerimiz yollarda kalmıştı! Tekrar hoş geldin, masada yerin hep hazırdı! 🌟`
      : `Merhaba @${user}! Yeni taşlar, taze sohbet — okey masasında bol şanslar! 🍀`,
  ];

  const liveDjPool = [
    `Hoş geldin @${user}! Değerli ${dj} yayıncımızla ${station} yayını harikulade, muhteşem devam ediyor! 🎙️`,
    `@${user} sefalar getirdin! Mikrofonda ${dj} ile keyifler zirvede — sohbete ve eğlenceye katıl! ✨`,
    `Selam @${user}! ${dj} harika bir performansla kulakların pasını siliyor, masada bol şanslar! 🔥`,
    `@${user} tam zamanında geldin! Değerli yayıncımız ${dj} ile yayınımız şahane akıyor, keyifli oyunlar! 🎧`,
  ];

  const autoMusicPool = [
    `Hoş geldin @${user}! ${song ? `"${song}" eşliğinde` : `${station} ezgileriyle`} masada keyfin bol olsun! 🎶`,
    `@${user} aramıza katıldı! ${params.favoriteSong ? `En son "${params.favoriteSong}" sevmiştin, ` : ''}isteğin olursa "!çal Şarkı" yazabilirsin! 🎧`,
    `Selamlar @${user}! Taşlar dizildi, müzik akıyor — keyifli oyunlar dileriz! ✨`,
    `@${user} hoş geldin! ${station} eşliğinde şansın açık, elin hep okey olsun! 🍀`,
  ];

  const pool =
    params.broadcastPhase === 'live_dj'
      ? liveDjPool
      : params.broadcastPhase === 'auto_music'
      ? autoMusicPool
      : chatOnlyPool;

  const fresh = pool.filter((c) => !isTooSimilarReply(c, params.recentBotReplies));
  const finalPool = fresh.length > 0 ? fresh : pool;
  return finalPool[Math.floor(Math.random() * finalPool.length)];
}

export function detectProvocativeOrNsfwBait(text: string): boolean {
  const norm = TURKISH_LOWER_MAP_CHAR(text)
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');
  if (!norm) return false;
  return /\b(sevis|seks|sex|porno|nude|ciplak|azgin|yatak|opus|sapik|sikim|sikeyim|amk|aq|amq|siktir|orospu|yarrak|gotun|aptal\s*bot|salak\s*bot|mal\s*misin|gerizekali\s*bot|bok\s*ye)\b/i.test(
    norm
  );
}

export function buildWittyDeflectionReply(
  rawUser: string,
  recentBotReplies: string[] = []
): string {
  const cleanUser = rawUser.replace(/[`<>@]/g, '').trim();
  const isReal =
    Boolean(cleanUser) &&
    !['lobi', 'misafir', 'lobimisafiri'].includes(cleanUser.toLocaleLowerCase('tr-TR'));
  const prefix = isReal ? `@${cleanUser} ` : '';
  const pool = [
    `Gözlerim kanamadan konuyu değiştiriyorum 👀 Çay mı demledin kahve mi, oradan devam edelim! ☕`,
    `Bu mesajı moderasyon gözlüğümü takıp görmezden geliyorum 😎 Hadi temiz bir iddia aç, bakalım lobide kim kazanır?`,
    `Tansiyonu azıcık düşürelim, burası aile lobisi 😄 Bugün en çok hangi şarkı veya kahve modundasın?`,
    `Kelime dağarcığının bu tarafına bilet kesmiyoruz tatlım 😉 Gel tatlı dille makara yapalım, yoksa çay ısmarlarsın!`,
    `O cümleyi buharlaştırıp yerine mis gibi demli çay ikram ediyorum ☕ Şimdi uslu uslu anlat bakalım günün nasıl geçti?`,
  ];
  const fresh = pool.filter((p) => !isTooSimilarReply(p, recentBotReplies));
  const chosen = (fresh.length > 0 ? fresh : pool)[
    Math.floor(Math.random() * (fresh.length > 0 ? fresh.length : pool.length))
  ];
  return `${prefix}${chosen}`.trim();
}

