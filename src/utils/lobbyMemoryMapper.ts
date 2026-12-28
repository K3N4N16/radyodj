import { ListenerProfile } from '../types/radio';

export interface ExtractedChatMemory {
  facts: string[];
  genreHints: string[];
  moodHint?: 'positive' | 'negative' | 'neutral';
}

export interface SocialPairEdge {
  a: string;
  b: string;
  count: number;
  tableTag?: string;
}

export interface SocialGraphSnapshot {
  topPairs: SocialPairEdge[];
  tableClusters: Array<{ tableTag: string; members: string[] }>;
  vipRegulars: ListenerProfile[];
  summaryText: string;
}

const TR_BOUNDARY_RE = /[^a-zA-ZçğıöşüÇĞİÖŞÜ0-9]+/g;

function normalizeForPhraseMatch(text: string): string {
  return ` ${String(text || '').replace(TR_BOUNDARY_RE, ' ').trim()} `;
}

const CITY_PATTERNS: Array<{ re: RegExp; label: string }> = [
  { re: / (?:istanbul|istanbulda|istanbuldan|istanbullu|ist) /i, label: 'İstanbul' },
  { re: / (?:ankara|ankarada|ankaradan|ankaralı|ankarali) /i, label: 'Ankara' },
  { re: / (?:izmir|izmirde|izmirden|izmirli) /i, label: 'İzmir' },
  { re: / (?:bursa|bursada|bursadan|bursalı|bursali) /i, label: 'Bursa' },
  { re: / (?:antalya|antalyada|antalyadan|antalyalı|antalyali) /i, label: 'Antalya' },
  { re: / (?:adana|adanada|adanadan|adanalı|adanali) /i, label: 'Adana' },
  { re: / (?:trabzon|trabzonda|trabzondan|trabzonlu) /i, label: 'Trabzon' },
  { re: / (?:konya|konyada|konyadan|konyalı|konyali) /i, label: 'Konya' },
  { re: / (?:gaziantep|antep|gaziantepte|antepli) /i, label: 'Gaziantep' },
  { re: / (?:almanya|berlin|münih|frankfurt|gurbet) /i, label: 'Gurbetçi' },
];

const FACT_PATTERNS: Array<{ re: RegExp; label: string }> = [
  { re: / (?:çay|cay) (?:içiyorum|iciyorum|demledim|severim|var|hazır|hazir) /i, label: 'Çay sever' },
  { re: / (?:kahve|türk kahvesi|nescafe) (?:içiyorum|iciyorum|yaptım|yaptim|severim) /i, label: 'Kahve tutkunu' },
  { re: / (?:fenerbahçe|fenerbahce|fenerli|fb li) /i, label: 'Fenerbahçeli' },
  { re: / (?:galatasaray|cimbom|gs li|aslan) /i, label: 'Galatasaraylı' },
  { re: / (?:beşiktaş|besiktas|bjk li|kartal) /i, label: 'Beşiktaşlı' },
  { re: / (?:trabzonspor|ts li|fırtına) /i, label: 'Trabzonsporlu' },
  { re: / (?:101 okey|yüz bir|katlamalı|katlamali) /i, label: '101 Okey oyuncusu' },
  { re: / (?:çanak okey|canak okey) /i, label: 'Çanak Okeyci' },
  { re: / (?:eşli okey|esli okey|ortağım|ortagim) /i, label: 'Eşli masa oyuncusu' },
  { re: / (?:gece vardiya|nöbet|nobet|işten geldim|isten geldim|mesai) /i, label: 'Çalışkan / mesai sonrası' },
  { re: / (?:doğum günüm|dogum gunum|yaş günüm|yas gunum) /i, label: 'Doğum günü kutluyor' },
  { re: / (?:çift gid|cift gid|okey at|gösterge yap|gosterge yap) /i, label: 'İddialı okeyci' },
  { re: / (?:kedi|köpek|kopek|evcil) /i, label: 'Hayvansever' },
  { re: / (?:müzik|muzik|şarkı|sarki|türkü|turku) (?:dinliyorum|severim|aşığıyım) /i, label: 'Müzik tutkunu' },
  { re: / (?:gece kuşu|uykum yok|uyuyamıyorum|sabaha kadar) /i, label: 'Gece kuşu' },
];

const GENRE_PATTERNS: Array<{ re: RegExp; genre: string }> = [
  { re: / (?:arabesk|damar|müslüm|muslum|ferdi|orhan|ibrahim tatlıses|ibrahim tatlises) /i, genre: 'Arabesk' },
  { re: / (?:türkü|turku|bağlama|baglama|bozlak|neşet|neset|halk müziği|halk muzigi) /i, genre: 'Türkü' },
  { re: / (?:slow|duygusal|romantik|sezen|ahmet kaya) /i, genre: 'Slow' },
  { re: / (?:pop|tarkan|hadise|hande|gülşen|gulsen|90 lar) /i, genre: 'Türkçe Pop' },
  { re: / (?:oyun havası|oyun havasi|halay|çiftetelli|ciftetelli|ankara havası|hareketli) /i, genre: 'Oyun Havası' },
  { re: / (?:anadolu rock|barış manço|baris manco|cem karaca|haluk levent|duman) /i, genre: 'Anadolu Rock' },
  { re: / (?:sanat müziği|sanat muzigi|tsm|zekai|zeki müren|zeki muren) /i, genre: 'TSM' },
];

export function extractMemorableFactsFromChat(message: string): ExtractedChatMemory {
  const text = String(message || '').trim();
  if (!text) return { facts: [], genreHints: [] };
  const padded = normalizeForPhraseMatch(text);

  const facts: string[] = [];
  const genreHints: string[] = [];

  for (const c of CITY_PATTERNS) {
    if (c.re.test(padded) && !facts.includes(c.label)) {
      facts.push(c.label);
    }
  }
  for (const f of FACT_PATTERNS) {
    if (f.re.test(padded) && !facts.includes(f.label)) {
      facts.push(f.label);
    }
  }
  for (const g of GENRE_PATTERNS) {
    if (g.re.test(padded) && !genreHints.includes(g.genre)) {
      genreHints.push(g.genre);
    }
  }

  let moodHint: ExtractedChatMemory['moodHint'];
  if (/(harika|süper|super|muhteşem|şahane|mutlu|keyifli|😂|🤣|❤️|🔥|👏)/i.test(text)) {
    moodHint = 'positive';
  } else if (/(sıkıldım|sikildim|yorgun|üzgün|uzgun|kötü|kotu|şanssız|sanssiz|moralim\s*bozuk)/i.test(text)) {
    moodHint = 'negative';
  }

  return {
    facts: facts.slice(0, 4),
    genreHints: genreHints.slice(0, 3),
    moodHint,
  };
}

export function inferGenresFromSongTitle(songTitle: string): string[] {
  const padded = normalizeForPhraseMatch(songTitle);
  if (!padded.trim()) return [];
  const matched: string[] = [];
  for (const g of GENRE_PATTERNS) {
    if (g.re.test(padded) && !matched.includes(g.genre)) {
      matched.push(g.genre);
    }
  }
  return matched.slice(0, 2);
}

export function buildSocialInteractionGraph(
  profiles: Record<string, ListenerProfile>
): SocialGraphSnapshot {
  const all = Object.values(profiles || {});
  const pairMap = new Map<string, SocialPairEdge>();
  const tableMap = new Map<string, Set<string>>();

  for (const p of all) {
    if (p.tableTag) {
      const set = tableMap.get(p.tableTag) || new Set<string>();
      set.add(p.name);
      tableMap.set(p.tableTag, set);
    }
    if (p.interactedWith) {
      for (const [partner, count] of Object.entries(p.interactedWith)) {
        if (!partner || partner.toLowerCase() === p.name.toLowerCase() || count <= 0) continue;
        const [first, second] = [p.name, partner].sort((x, y) =>
          x.localeCompare(y, 'tr-TR')
        );
        const key = `${first.toLowerCase()}::${second.toLowerCase()}`;
        const existing = pairMap.get(key);
        if (existing) {
          existing.count = Math.max(existing.count, count);
          if (!existing.tableTag && p.tableTag) existing.tableTag = p.tableTag;
        } else {
          pairMap.set(key, {
            a: first,
            b: second,
            count,
            tableTag: p.tableTag,
          });
        }
      }
    }
  }

  const topPairs = Array.from(pairMap.values())
    .sort((x, y) => y.count - x.count)
    .slice(0, 6);

  const tableClusters = Array.from(tableMap.entries())
    .map(([tableTag, members]) => ({ tableTag, members: Array.from(members).slice(0, 6) }))
    .filter((t) => t.members.length > 0)
    .slice(0, 6);

  const vipRegulars = [...all]
    .sort((x, y) => y.points - x.points || y.chatCount - x.chatCount)
    .slice(0, 5);

  const summaryParts: string[] = [];
  if (topPairs.length > 0) {
    summaryParts.push(
      `Eşleşen Çiftler: ${topPairs
        .slice(0, 3)
        .map((p) => `${p.a} ↔ ${p.b} (${p.count}x)`)
        .join(', ')}`
    );
  }
  if (tableClusters.length > 0) {
    summaryParts.push(
      `Masalar: ${tableClusters
        .slice(0, 3)
        .map((c) => `${c.tableTag}: ${c.members.join(', ')}`)
        .join(' | ')}`
    );
  }

  return {
    topPairs,
    tableClusters,
    vipRegulars,
    summaryText: summaryParts.join(' · '),
  };
}

const FOOTBALL_CHAT_CONTEXT_RE =
  /\b(galatasaray|fenerbahçe|fenerbahce|beşiktaş|besiktas|trabzonspor|cimbom|gs|fb|bjk|ts|maç|mac|derbi|gol|futbol|takım|takim|lig|şampiyon|sampiyon)\b/i;

const TEAM_FACT_RE =
  /(galatasaray|fenerbahçe|fenerbahce|beşiktaş|besiktas|trabzonspor|cimbom|fener)/i;

function filterContextualFacts(facts: string[] | undefined, currentMessage = ''): string[] {
  if (!facts || facts.length === 0) return [];
  const allowFootball = FOOTBALL_CHAT_CONTEXT_RE.test(String(currentMessage || ''));
  return allowFootball ? facts : facts.filter((f) => !TEAM_FACT_RE.test(f));
}

export function analyzeListenerPersonality(
  message: string,
  existing?: ListenerProfile | null
): { personalitySummary: string; speechStyle: string } {
  const text = String(message || '').trim();
  const hasLaughOrEmoji = /(?:😂|🤣|😄|😉|😊|hahaha|hehe|sjsj|xd|:d)/i.test(text);
  const hasWarmHeart = /(?:❤️|♥|canım|kardeşim|dostum|selamlar|hayırlı|eyvallah|teşekkür)/i.test(text);
  const hasExcitement = /(?:!{1,}|harika|süper|muhteşem|şahane|efsane|haydi|coş)/i.test(text);
  const hasMelancholy = /(?:efkar|hüzün|üzgün|özlem|aşk|hasret|yalnız|dert|damar)/i.test(text);
  const isShortDirect = text.length > 0 && text.length <= 28;
  const isStoryteller = text.length >= 75;

  let speechStyle = existing?.speechStyle || 'Samimi & Doğal';
  let personalitySummary = existing?.personalitySummary || 'Sıcakkanlı radyo müdavimi';

  if (hasLaughOrEmoji) {
    speechStyle = 'Esprili & Neşeli';
    personalitySummary = 'Mizahı seven, ortama neşe katan enerjik katılımcı';
  } else if (hasMelancholy) {
    speechStyle = 'Duygusal & İçten';
    personalitySummary = 'Müziği derinden hisseden, içten ve duygusal dinleyici';
  } else if (hasExcitement) {
    speechStyle = 'Coşkulu & Atak';
    personalitySummary = 'Yüksek enerjili, sohbete ve müziğe çabuk ısınan müdavim';
  } else if (hasWarmHeart) {
    speechStyle = 'Kibar & Dostane';
    personalitySummary = 'Saygılı, selamlaşmayı ve gönül almayı seven sıcak dost';
  } else if (isStoryteller) {
    speechStyle = 'Anlatıcı & Sohbet Sever';
    personalitySummary = 'Düşüncelerini paylaşmayı seven, akıcı sohbet arkadaşı';
  } else if (isShortDirect) {
    speechStyle = 'Tok & Net';
    personalitySummary = 'Kısa ve net konuşan, masada gözlemci müdavim';
  }

  return { personalitySummary, speechStyle };
}

export function buildMemoryRecognitionHint(
  profile: ListenerProfile | null | undefined,
  allProfiles: Record<string, ListenerProfile>,
  isChatOnly: boolean,
  currentMessage = ''
): string {
  if (!profile) return '';
  const bits: string[] = [];
  const rank =
    profile.points >= 50
      ? 'Efsane müdavim'
      : profile.points >= 25
      ? 'Altın müdavim'
      : profile.points >= 10
      ? 'Tanıdık müdavim'
      : '';
  if (rank) bits.push(`${rank} (${profile.points} puan)`);
  if (profile.personalitySummary || profile.speechStyle) {
    bits.push(
      `Kişilik & Üslup: ${[profile.speechStyle, profile.personalitySummary]
        .filter(Boolean)
        .join(' — ')}`
    );
  }
  const safeFacts = filterContextualFacts(profile.rememberedFacts, currentMessage);
  if (safeFacts.length > 0) {
    bits.push(`Bilinen özellikler: ${safeFacts.slice(0, 3).join(', ')}`);
  }
  if (!isChatOnly && profile.favoriteGenres && profile.favoriteGenres.length > 0) {
    bits.push(`Sevdiği tarz: ${profile.favoriteGenres.slice(0, 2).join(', ')}`);
  }
  if (!isChatOnly && profile.recentSongs && profile.recentSongs.length > 0) {
    bits.push(`Son isteği: "${profile.recentSongs[0]}"`);
  }
  if (profile.interactedWith && Object.keys(profile.interactedWith).length > 0) {
    const topPartner = Object.entries(profile.interactedWith).sort((a, b) => b[1] - a[1])[0];
    if (topPartner) {
      bits.push(`Sık sohbet arkadaşı: @${topPartner[0]} (${topPartner[1]}x)`);
    }
  } else {
    const graph = buildSocialInteractionGraph(allProfiles);
    const matchedEdge = graph.topPairs.find(
      (e) =>
        e.a.toLowerCase() === profile.name.toLowerCase() ||
        e.b.toLowerCase() === profile.name.toLowerCase()
    );
    if (matchedEdge) {
      const other =
        matchedEdge.a.toLowerCase() === profile.name.toLowerCase() ? matchedEdge.b : matchedEdge.a;
      bits.push(`Tanıdık ikili: @${other}`);
    }
  }
  return bits.join(' · ');
}

export function buildMemorySummaryCard(
  profile: ListenerProfile | null | undefined,
  cleanUser: string,
  isChatOnly = false,
  currentMessage = ''
): string {
  if (!profile) {
    return `Seni yeni tanımaya başlıyorum, birkaç sohbet sonra her detayını aklımda tutarım 😉`;
  }
  const parts: string[] = [];
  parts.push(`${profile.chatCount} sohbet · ${profile.points} puan`);
  if (profile.speechStyle) {
    parts.push(`Üslup: ${profile.speechStyle}`);
  }
  const safeFacts = filterContextualFacts(profile.rememberedFacts, currentMessage);
  if (safeFacts.length > 0) {
    parts.push(`Özellikler: ${safeFacts.slice(0, 3).join(', ')}`);
  }
  if (!isChatOnly && profile.favoriteGenres && profile.favoriteGenres.length > 0) {
    parts.push(`Tarz: ${profile.favoriteGenres.slice(0, 2).join(', ')}`);
  }
  if (!isChatOnly && profile.recentSongs && profile.recentSongs.length > 0) {
    parts.push(`Son istek: "${profile.recentSongs[0]}"`);
  }
  if (profile.interactedWith && Object.keys(profile.interactedWith).length > 0) {
    const partners = Object.entries(profile.interactedWith)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([n, c]) => `@${n} (${c}x)`);
    if (partners.length > 0) parts.push(`Sohbet partneri: ${partners.join(', ')}`);
  }
  if (profile.aiNote) {
    parts.push(`Notum: ${profile.aiNote}`);
  }
  return `Tabii ki tanıyorum ${cleanUser}! 🧠 ${parts.join(' · ')}`;
}

