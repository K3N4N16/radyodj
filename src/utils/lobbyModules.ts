import { LobbyPersonalityMode } from '../types/radio';
import { cleanLobbyNickname, normalizeTurkishLower } from './botHelpers';
import { isTooSimilarReply } from './lobbyEntertainment';

export type TreatItemKind = 'cay' | 'kahve' | 'ihlamur' | 'limonata' | 'sut';

const POETRY_POOL: Partial<Record<LobbyPersonalityMode | 'genel', string[]>> = {
  asik: [
    'Gülüşün düşünce okey masasına bile, taşlar kendiliğinden sıraya girer sevdiğim ✨❤️',
    'Bir selamın yeter gecemi aydınlatmaya, kalbim adını sayıklar her satırda 💫',
    'Gözlerin bir nakarat gibi dolanır aklımda, hangi şarkıyı açsam hep seni anlatır ❤️',
    'Sen lobide bir cümle yazınca, benim dünyamda bahar yeniden başlar 🌸❤️',
  ],
  ask_acisi: [
    'Giden bir daha dönmez derler ama insan yine de her bildirimde onu sanır... 💔',
    'Çay soğur, gece geçer, herkes güler ama yarım kalan sözün sızısı hep taze kalır 🥀',
    'Unuttum demek kolay da, bir şarkının tam nakaratında yine göğsün sıkışır işte 💔',
    'Biz taşları değil, birbirimize verdiğimiz sözleri kaybettik bu masada... 🥀',
  ],
  efkarli: [
    'Bardakta çay demini aldı, gecenin sessizliği yine eski defterleri açtı... ☕🌙',
    'Bazen kalabalığın ortasında bile tek kelime etmeden uzaklara dalarsın ya, öyle bir gece işte 🌫️',
    'Kiminin derdi taş dönmemesi, kiminin derdi dönmeyen yıllar... Afiyet olsun efkara ☕',
    'Gece uzadıkça cümleler kısalır, insan sustuğu yerden anlaşılır bazen 🌙',
  ],
  arabesk: [
    'Felek bize okeyde bile sahte taş vermedi, hep elin sonunda yarım bıraktı be usta 🥀🎶',
    'Gönül yorgun, yollar yokuş; bir damar türkü aç da kaderle iki kelam edelim 💔',
    'Sen gideli masada çift bile dönmüyor, her şey eksik, her şarkı biraz hüzünlü 🥀',
    'Acıyı gülüşün altına sakladık, derdi çay kaşığıyla karıştırdık bu gece ☕💔',
  ],
  siirsel: [
    'Gece iner usulca ekranın camına, iki satır muhabbet şifa olur yorgun cana ✨',
    'Bir fincan kahve kokusu sarar odaları, dost sesi ısıtır en soğuk akşamları ☕',
    'Kelimeler yıldız olur dökülür satırlara, tebessüm iz bırakır güzel hatıralara 🌙',
  ],
  genel: [
    'Çaylar taze, sohbet koyu; masada taşlar dönsün, eksik kalmasın oyun! ☕✨',
    'Akşam oldu lobi şenlendi, tatlı dille konuşanın yüzü hep güldü 😄',
    'Okey taşı elden ele, güzel söz gönülden gönüle gider bu gece 🎲🌟',
    'Bir selamla başlar en güzel dostluk, çay eşliğinde uzar gider bu hoşluk ☕💬',
  ],
};

const DAILY_QUOTE_POOL: Record<'quote' | 'efkar' | 'advice', string[]> = {
  quote: [
    'Hayat bir okey masası gibidir; eline her zaman istediğin taş gelmez ama elindekini en güzel nasıl dizeceğini sen seçersin. ✨',
    'İnsanı yoran yolun uzunluğu değil, kiminle yürüdüğünü bilememektir. Samimi iki dost bin kalabalığa bedeldir. 🌿',
    'Güzel söz söylemek bedavadır ama bir insanın bütün gününü değiştirecek kadar değerlidir. 💬',
    'Zaman her şeyi unutturmaz belki ama neyin uğruna üzülüp neyin uğruna gülümseyeceğini öğretir. 🌟',
    'Kahvenin köpüğü, çayın demi, sohbetin ise samimisi makbuldür. ☕',
  ],
  efkar: [
    'Bazen insan hiçbir şeye kızgın değildir, sadece çok yorulmuştur. Demli bir çay al, derin nefes çek, geçecek bu da. ☕🌙',
    'Herkese yetişmeye çalışırken kendini unuttuğun günler olur; bugün biraz durup kendi kalbini dinle. 🥀',
    'Felek tersine dönse de üzülme; en koyu gece bile sabaha karşı mutlaka aydınlanır. 💔✨',
    'Susmak bazen cevapsızlıktan değil, anlatsan da anlaşılmayacağını bildiğindendir. Efkarın da bir vakti var elbet. 🌙',
  ],
  advice: [
    'Küçük bir tavsiye: Cevabını bilmediğin mesajlara aceleyle değil, bir yudum su içip sakinleşince yaz. Doğru karar hep serinkanlılıktan çıkar. 🌿',
    'Bugünün tavsiyesi: Seni yoran insanları ikna etmeye çalışma, enerjini seni olduğun gibi sevenlere sakla. ✨',
    'Masada da hayatta da kural aynı: Sabırlı olan ve taşını iyi takip eden sonunda mutlaka kazanır! 🎯',
    'Bugün kendine küçük bir iyilik yap; sevdiğin bir şarkıyı aç ve kafandaki yarım kalmış hesapları yarına bırak. ☕',
  ],
};

const PLAYFUL_ROAST_POOL: string[] = [
  'Masada elin karışmış gibi duruyor ama havandan da geçilmiyor, haydi göster bakalım marifetini 😎',
  'Cevabın o kadar iddialıydı ki çay kaşığı bile şaşırdı kaldı, şimdi top sende! ☕😏',
  'Taşları saymayı unuttuysan sorun değil, puanları ben senin yerine sayarım 😉🎲',
  'Bu özgüvenle yarışmaya girsen soru sormadan ödülü isterdin herhalde 😂✨',
  'Sözlerin çok keskin ama benim hazırcevaplığımın yanında biraz çay içip dinlenmesi lazım 😄🔥',
  'Lobide rüzgar estirdin yine, şapkanı sıkı tut da taşların uçmasın 💨😎',
];

const COMPATIBILITY_COMMENTS: Array<{ min: number; text: string }> = [
  { min: 90, text: 'Efsane uyum! Okeyde de muhabbette de aynı taşı gözünden tanırsınız ❤️🔥' },
  { min: 75, text: 'Çok sıcak bir enerji var! Birlikte masa açsanız kimse kolay kolay yenemez ✨💫' },
  { min: 55, text: 'Tatlı bir çekişme ve güzel denge! Biraz naz biraz muhabbetle şahane ikili 😉☕' },
  { min: 35, text: 'Zıt kutuplar birbirini çeker derler, ikinizden bomba gibi atışma çıkar 😄⚡' },
  { min: 0, text: 'Bugün yıldızlar biraz nazlı ama bir çay ısmarlasan anında barışırsınız ☕😅' },
];

export function buildLobbyPoemReply(params: {
  actor?: string;
  topic?: string;
  personality?: LobbyPersonalityMode;
  recentBotReplies?: string[];
}): string {
  const actor = cleanLobbyNickname(params.actor || '', '');
  const isReal = actor && !['lobi', 'misafir', 'lobimisafiri'].includes(normalizeTurkishLower(actor));
  const prefix = isReal ? `@${actor} ` : '';
  const cleanTopic = (params.topic || '').trim();
  const mode = params.personality || 'otomatik';

  let bank: string[] = POETRY_POOL.genel || [];
  if (mode === 'asik' || /aşk|ask|sevda|kalp|sevgili/i.test(cleanTopic)) {
    bank = POETRY_POOL.asik || bank;
  } else if (mode === 'ask_acisi' || /acı|aci|ayrıl|terk|özlem/i.test(cleanTopic)) {
    bank = POETRY_POOL.ask_acisi || bank;
  } else if (mode === 'efkarli' || /efkar|gece|hüzün|huzun/i.test(cleanTopic)) {
    bank = POETRY_POOL.efkarli || bank;
  } else if (mode === 'arabesk' || /arabesk|damar|felek|kader/i.test(cleanTopic)) {
    bank = POETRY_POOL.arabesk || bank;
  } else if (mode === 'siirsel') {
    bank = POETRY_POOL.siirsel || bank;
  } else {
    const allPools = [
      ...(POETRY_POOL.genel || []),
      ...(POETRY_POOL.siirsel || []),
      ...(POETRY_POOL.asik || []),
      ...(POETRY_POOL.efkarli || []),
    ];
    bank = allPools;
  }

  const fresh = bank.filter((line) => !isTooSimilarReply(line, params.recentBotReplies || []));
  const pool = fresh.length > 0 ? fresh : bank;
  const verse = pool[Math.floor(Math.random() * pool.length)];

  if (cleanTopic && cleanTopic.startsWith('@')) {
    return `📜 ${cleanTopic} için özel dörtlük: "${verse}"`;
  }
  return `${prefix}📜 ${verse}`.trim();
}

export function buildHospitalityReply(params: {
  sender: string;
  kind: TreatItemKind;
  rawArg?: string;
}): {
  replyText: string;
  recipient?: string;
  senderPoints: number;
  recipientPoints: number;
} {
  const cleanSender = cleanLobbyNickname(params.sender || '', '');
  const senderOk =
    cleanSender && !['lobi', 'misafir', 'lobimisafiri'].includes(normalizeTurkishLower(cleanSender));
  const targetMatch = (params.rawArg || '').match(/@?([A-Za-zÇĞIİÖŞÜçğıiöşü0-9_.\-]{2,26})/);
  const candidateTarget = targetMatch ? cleanLobbyNickname(targetMatch[1], '') : '';
  const skipTargetWords = new Set(['çay', 'cay', 'kahve', 'ikram', 'ıhlamur', 'ihlamur', 'limonata', 'sut', 'süt', 'ismarla', 'ısmarla', 'herkese', 'lobiye', 'lobi']);
  const validRecipient =
    candidateTarget &&
    !skipTargetWords.has(normalizeTurkishLower(candidateTarget)) &&
    normalizeTurkishLower(candidateTarget) !== normalizeTurkishLower(cleanSender)
      ? candidateTarget
      : undefined;

  const labelMap: Record<TreatItemKind, { emoji: string; item: string; desc: string }> = {
    cay: { emoji: '☕', item: 'tavşan kanı demli çay', desc: 'ince bellide dumanı üstünde!' },
    kahve: { emoji: '☕', item: 'bol köpüklü orta Türk kahvesi', desc: 'kırk yıl hatırı olsun!' },
    ihlamur: { emoji: '🍵', item: 'sıcacık limonlu ıhlamur', desc: 'içinizi ısıtsın!' },
    limonata: { emoji: '🍋', item: 'buz gibi ev yapımı limonata', desc: 'ferahlık gelsin!' },
    sut: { emoji: '🥛', item: 'tarçınlı ılık süt', desc: 'tatlı rüyalar & huzur!' },
  };
  const info = labelMap[params.kind];
  const senderTag = senderOk ? `@${cleanSender}` : 'Lobi dostu';

  if (validRecipient) {
    return {
      replyText: `${info.emoji} ${senderTag}, @${validRecipient} için ${info.item} ısmarladı — ${info.desc} (+2 Puan)`,
      recipient: validRecipient,
      senderPoints: 1,
      recipientPoints: 2,
    };
  }

  return {
    replyText: `${info.emoji} ${senderTag} tüm masaya ${info.item} ikram etti — ${info.desc} Afiyet olsun! (+1 Puan)`,
    senderPoints: 1,
    recipientPoints: 0,
  };
}

export function buildLoveCompatibilityReply(params: {
  sender: string;
  rawArg?: string;
  personality?: LobbyPersonalityMode;
}): { replyText: string; firstName: string; secondName: string; percent: number } {
  const cleanSender = cleanLobbyNickname(params.sender || '', 'Sen');
  const raw = (params.rawArg || '').trim();
  const tokens = raw
    .replace(/@/g, '')
    .split(/[\s,|&+\-]+/)
    .map((t) => cleanLobbyNickname(t, ''))
    .filter((t) => t.length >= 2);

  let firstName = cleanSender;
  let secondName = 'Şanslı Kişi';

  if (tokens.length >= 2) {
    firstName = tokens[0];
    secondName = tokens[1];
  } else if (tokens.length === 1) {
    firstName = cleanSender;
    secondName = tokens[0];
  }

  // Deterministic per-day seed so same pair gets consistent score during the day
  const dayKey = new Date().toISOString().slice(0, 10);
  const pairSorted = [normalizeTurkishLower(firstName), normalizeTurkishLower(secondName)]
    .sort()
    .join('::');
  const seedStr = `${dayKey}::${pairSorted}`;
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  const percent = 28 + (hash % 73); // 28% .. 100%

  const filled = Math.max(1, Math.min(5, Math.round(percent / 20)));
  const hearts = '❤️'.repeat(filled) + '🤍'.repeat(5 - filled);

  let comment =
    COMPATIBILITY_COMMENTS.find((c) => percent >= c.min)?.text || COMPATIBILITY_COMMENTS[0].text;
  if (params.personality === 'arabesk' || params.personality === 'ask_acisi') {
    comment =
      percent >= 70
        ? 'Kader sizi aynı masada buluşturmuş, sakın birbirinizin taşını kırmayın be! 🥀❤️'
        : 'Yollar biraz engebeli ama seven kalp yokuşu da çıkar be usta 💔☕';
  }

  const firstTag = firstName === 'Sen' ? 'Sen' : `@${firstName}`;
  const secondTag = secondName === 'Şanslı Kişi' ? secondName : `@${secondName}`;

  return {
    replyText: `💘 UYUM ÖLÇER: ${firstTag} 💞 ${secondTag} → ${hearts} %${percent} · ${comment}`,
    firstName,
    secondName,
    percent,
  };
}

export function buildDailyQuoteReply(params: {
  actor?: string;
  kind: 'quote' | 'efkar' | 'advice';
  personality?: LobbyPersonalityMode;
  recentBotReplies?: string[];
}): string {
  const actor = cleanLobbyNickname(params.actor || '', '');
  const isReal = actor && !['lobi', 'misafir', 'lobimisafiri'].includes(normalizeTurkishLower(actor));
  const prefix = isReal ? `@${actor} ` : '';

  const effectiveKind: 'quote' | 'efkar' | 'advice' =
    params.kind === 'quote' &&
    (params.personality === 'efkarli' ||
      params.personality === 'arabesk' ||
      params.personality === 'ask_acisi')
      ? 'efkar'
      : params.kind;

  const pool = DAILY_QUOTE_POOL[effectiveKind] || DAILY_QUOTE_POOL.quote;
  const fresh = pool.filter((q) => !isTooSimilarReply(q, params.recentBotReplies || []));
  const list = fresh.length > 0 ? fresh : pool;
  const picked = list[Math.floor(Math.random() * list.length)];
  const icon = effectiveKind === 'efkar' ? '🌙' : effectiveKind === 'advice' ? '🌿' : '📜';
  return `${prefix}${icon} ${picked}`.trim();
}

export function buildPlayfulRoastReply(params: {
  sender?: string;
  rawArg?: string;
  recentBotReplies?: string[];
}): string {
  const targetClean = cleanLobbyNickname((params.rawArg || '').replace(/^@+/, ''), '');
  const senderClean = cleanLobbyNickname(params.sender || '', '');
  const recipient = targetClean || senderClean;
  const isReal =
    recipient && !['lobi', 'misafir', 'lobimisafiri'].includes(normalizeTurkishLower(recipient));
  const prefix = isReal ? `@${recipient} ` : '';
  const fresh = PLAYFUL_ROAST_POOL.filter(
    (line) => !isTooSimilarReply(line, params.recentBotReplies || [])
  );
  const pool = fresh.length > 0 ? fresh : PLAYFUL_ROAST_POOL;
  const line = pool[Math.floor(Math.random() * pool.length)];
  return `${prefix}${line}`.trim();
}
