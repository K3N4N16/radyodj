import { GENRE_OPTIONS } from '../constants/defaults';
import { sanitizeRespectfulTurkish } from '../constants/audioDirector';
import { AnonsTemplates, PlaylistGenre, TrackItem } from '../types/radio';
import { apiFetch } from './authSession';
import { formatAnons } from './botHelpers';

export function detectTrackGenre(track: TrackItem): PlaylistGenre {
  if (track.genre) return track.genre;
  if (track.sourceType === 'local') return 'local';

  const haystack = `${track.baslik} ${track.sanatci} ${track.sarkiAdi} ${track.playlistName || ''}`.toLowerCase();

  if (
    /(türkü|turku|neşet ertaş|neset ertas|aşık veysel|asik veysel|musa eroğlu|zara|selda bağcan|bozlak|uzun hava|bağlama|baglama|volkan konak)/i.test(
      haystack
    )
  ) {
    return 'turku';
  }
  if (
    /(oyun havası|oyun havasi|halay|erik dalı|erik dali|ankara|çiftetelli|ciftetelli|roman|kuzu kuzu|bangır|şemmame|hareketli)/i.test(
      haystack
    )
  ) {
    return 'hareketli';
  }
  if (
    /(müslüm|muslum|ibrahim tatlıses|ferdi tayfur|orhan gencebay|bergen|cengiz kurtoğlu|ümit besen|arabesk|damar)/i.test(
      haystack
    )
  ) {
    return 'arabesk';
  }
  if (
    /(slow|tükeneceğiz|tukenecegiz|yemin ettim|yalan|delikanlım|istanbul'da sonbahar|akustik|romantik)/i.test(
      haystack
    )
  ) {
    return 'slow';
  }
  if (
    /(barış manço|baris manco|cem karaca|duman|mor ve ötesi|teoman|kıraç|haluk levent|anadolu rock|mfö)/i.test(
      haystack
    )
  ) {
    return 'anadolu_rock';
  }
  return 'pop';
}

export function getGenreInfo(genre: PlaylistGenre) {
  return GENRE_OPTIONS.find((g) => g.id === genre) || GENRE_OPTIONS[0];
}

export function getTimeOfDayGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 12) return 'Günaydınlar';
  if (hour >= 12 && hour < 18) return 'Keyifli günler';
  if (hour >= 18 && hour < 23) return 'İyi akşamlar';
  return 'İyi geceler';
}

export function getGenreDjStyle(track: TrackItem, baseStyle: string): string {
  const detected = detectTrackGenre(track);
  const info = getGenreInfo(detected);
  if (detected === 'karma') return baseStyle;
  return `${info.djTone}; ${baseStyle}`;
}

const NOISE_PARENS_RE =
  /\((?:[^)]*(?:official|audio|video|lyric|klip|clip|hd|4k|8k|remaster|canlı|live|akustik|cover|yeni|full|albüm|album|feat\.?|ft\.?|19\d\d|20\d\d)[^)]*)\)/gi;
const NOISE_BRACKETS_RE = /\[[^\]]*\]/g;
const CHANNEL_SUFFIX_RE =
  /\s+[-–|]\s+(?:topic|esen\s*müzik|netd\s*müzik|poll\s*production|dmc|avrupa\s*müzik|dokuz\s*sekiz|seyhan\s*müzik|kral\s*müzik|official(?:\s*channel)?|vevo)\b.*$/i;
const TRAILING_YEAR_RE = /\s*(?:[-–|/•]\s*)?\b(?:19[6-9]\d|20[0-3]\d)\b(?=\s|$)/g;
const EXTRA_NOISE_WORDS_RE =
  /\b(?:official\s*(?:music\s*)?(?:audio|video|lyric\s*video|klip)|lyric\s*video|full\s*alb[üu]m|yeni\s*klip|4k|hd)\b/gi;

export function cleanArtistAndSongParts(
  rawArtist?: string,
  rawSong?: string
): { artist: string; song: string; fullTitle: string } {
  const stripNoise = (val: string) =>
    String(val || '')
      .replace(/#\S+/g, ' ')
      .replace(NOISE_PARENS_RE, ' ')
      .replace(NOISE_BRACKETS_RE, ' ')
      .replace(CHANNEL_SUFFIX_RE, '')
      .replace(EXTRA_NOISE_WORDS_RE, ' ')
      .replace(TRAILING_YEAR_RE, ' ')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ')
      .replace(/\s*[|•]\s*$/g, '')
      .replace(/\s*[-–]+\s*$/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

  let artist = stripNoise(rawArtist || '');
  let song = stripNoise(rawSong || '');

  if (song.includes(' - ')) {
    const [left, ...rest] = song.split(' - ').map((p) => p.trim()).filter(Boolean);
    if (left && rest.length > 0) {
      if (!artist || artist.toLowerCase() === 'bilinmeyen') {
        artist = left;
        song = rest.join(' - ');
      } else if (left.toLowerCase() === artist.toLowerCase()) {
        song = rest.join(' - ');
      }
    }
  }

  if (artist.toLowerCase() === 'bilinmeyen') artist = '';
  const fullTitle =
    artist && song
      ? song.toLowerCase().includes(artist.toLowerCase())
        ? song
        : `${artist} - ${song}`
      : song || artist || 'Seçme Parça';

  return {
    artist,
    song: song || fullTitle,
    fullTitle,
  };
}

export function cleanArtistAndSongTitle(rawArtist?: string, rawSong?: string): string {
  return cleanArtistAndSongParts(rawArtist, rawSong).fullTitle;
}

const GENRE_POETIC_BRIDGES: Record<PlaylistGenre, string[]> = {
  turku: [
    'Gönül telimize dokunan bir dize der ki, söz yürekten çıkarsa her kulakta yankı bulur.',
    'Bağlamanın her tezene vuruşu biraz memleket, biraz da yarım kalmış bir hatıra fısıldar.',
    'Anadolu’nun kadim hikayelerinden süzülen samimi bir ezgi şimdi kulaklarımıza misafir oluyor.',
    'Neşet ustadan yadigâr bir sıcaklık gibi, türkünün samimiyeti odanın havasını bir anda yumuşatıyor.',
  ],
  pop: [
    'Bazen tek bir nakarat, günün bütün telaşını omuzlardan alıp yerini tebessüme bırakır.',
    'İyi müzik kalabalıkta bile insanı kendi güzel anısına götüren görünmez bir köprüdür.',
    'Şimdi sözleri dilimize dolanacak, ritmiyle modumuzu tazeleyecek çok sevilen bir parça geliyor.',
    'Radyo başında çaylar tazelendiyse, şimdi kulaklara iyi gelecek taze bir frekans bırakalım.',
  ],
  hareketli: [
    'Hayat kısa, ritim hızlı — o yüzden müziğin sesini biraz açıp keyfi yakalamak gerek.',
    'Güzel bir melodi ortamın havasını saniyeler içinde şenlendirir, neşemizi katlayalım.',
    'Sözleriyle yüz güldüren, temposuyla enerjiyi zirveye çıkaran kıpır kıpır bir eser sizlerle.',
    'Yerinde duramayanlar için tempo yükseliyor; okey taşı atarken bile ritim tutturacak bir parça geliyor.',
  ],
  slow: [
    'Bazı şarkılar vardır, söylenmemiş bütün cümleleri bizim yerimize sessizce fısıldar.',
    'Bir mısra bazen bir ömürlük hissi taşır; kalbe dokunan yumuşak bir mola veriyoruz.',
    'Günün yorgunluğunu dindiren, her notasında ayrı bir anlam saklı içten bir slow eser geliyor.',
    'Sohbet biraz derinleştiyse, tam bu anın fonuna yakışacak sakin bir melodi bırakalım.',
  ],
  arabesk: [
    'Her kelimesi yaşanmışlıktan süzülen şarkılar, gönlümüzün en dürüst tercümanıdır.',
    'Gönül defterinden bir sayfa daha açılıyor; derin sözleriyle iz bırakan özel bir klasik yayında.',
    'Duygunun ve vefanın en güçlü halini anlatan unutulmaz bir eserle devam ediyoruz.',
    'Damardan gelen bir selam gibi; efkârı da keyfi de aynı masada buluşturan usta işi bir parça geliyor.',
  ],
  anadolu_rock: [
    'Eskimeyen gitarlar ve derin dizeler buluştuğunda zaman durur, geriye sadece güzel izler kalır.',
    'Hem düşündüren hem de ruhu besleyen zamansız bir Anadolu rock eseri şimdi mikrofonumuzda.',
    'Nesiller değişse de aynı heyecanla eşlik edilen efsane bir parça geliyor.',
    'Elektro gitarla bağlamanın kardeş olduğu o eşsiz sesten zamansız bir parça şimdi sizlerle.',
  ],
  karma: [
    'Doğru şarkı tam zamanında çaldığında, günün bütün rengi bir anda güzelleşir.',
    'Sözüyle anlam katan, melodisiyle keyfimizi tazeleyen seçkin bir eser sizlerle.',
    'Yayın akışımız hız kesmeden devam ediyor; sıradaki seçimimiz kulakların pasını silmeye geliyor.',
  ],
  local: [
    'Stüdyo arşivimizin özenle saklanan nadide parçalarından biri şimdi yayında.',
    'Kendi arşivimizden seçtiğimiz, dinledikçe ayrı bir tat veren özel bir eserle devam ediyoruz.',
    'Arşivin en kıymetli raflarından tozunu alıp getirdiğimiz özel bir kayıt şimdi mikrofonumuzda.',
  ],
};

const PRESENTER_OPENINGS = [
  'Mikrofon başında tempo hiç düşmüyor',
  'Stüdyo ışıklarımız yanıyor ve yayın akışımız hız kesmiyor',
  'Kulaklıkları biraz daha yaklaştıralım',
  'Frekansımızdan sıcak bir selam gönderelim',
  'Sıradaki durakta kulaklara iyi gelecek bir seçim var',
  'Yayın masasında enerjimiz yerli yerinde',
  'Radyomuzun canlı akışında yeni bir sayfa açıyoruz',
  'Sohbet koyulaşırken fona çok yakışacak bir parça seçtik',
  'Günün yorgunluğunu unutturacak bir geçiş yapıyoruz',
  'İşte tam bu ana yakışacak o güzel ritim kapıda',
  'Bakalım bu parça odadaki havayı nasıl değiştirecek',
  'Frekansımızı dinleyen tüm dostlara keyifli bir merhaba',
  'Sıradaki şarkımız doğrudan iyi hissetme garantili',
  'Kayıt dönüyor, mikrofonumuzda taze bir heyecan var',
  'Arkamıza yaslanıp müziğe kulak verme vakti',
  'Yayınımızın nabzı bu kez bambaşka bir notayla atıyor',
];

const PRESENTER_CLOSINGS = [
  'Sesi biraz açın, güzel anılar başlasın.',
  'Herkese bol şans ve keyifli dinlemeler.',
  'Çaylar hazırsa bu parça hepimize iyi gelecek.',
  'Taşlar dizilirken kulağınız bizde olsun.',
  'Yüzünüzden tebessüm eksik olmasın, buyurun dinleyelim.',
  'Ritim hiç bozulmasın, keyifler daim olsun.',
  'Gününüzü güzelleştirmesi dileğiyle yayında.',
  'Şimdi söz de sahne de notalarda.',
  'Müziğin tadını çıkarın, mikrofon bizde.',
  'Tüm dostlara selam olsun, dinlemeye devam.',
];

const recentLocalPickMap = new Map<string, number[]>();
const recentLocalFullScripts: string[] = [];

function pickNonRepeatingIndex(length: number, namespace: string): number {
  if (length <= 1) return 0;
  const recent = recentLocalPickMap.get(namespace) || [];
  const candidates: number[] = [];
  const avoidWindow = Math.min(length - 1, 6);
  const blocked = new Set(recent.slice(-avoidWindow));
  for (let i = 0; i < length; i += 1) {
    if (!blocked.has(i)) candidates.push(i);
  }
  const pool = candidates.length > 0 ? candidates : Array.from({ length }, (_, idx) => idx);
  const chosen = pool[Math.floor(Math.random() * pool.length)] ?? 0;
  recentLocalPickMap.set(namespace, [...recent, chosen].slice(-12));
  return chosen;
}

function pickNonRepeating<T>(arr: T[], namespace: string): T {
  const idx = pickNonRepeatingIndex(arr.length, namespace);
  return arr[idx] ?? arr[0];
}

function recordLocalScript(script: string) {
  const clean = script.trim();
  if (!clean) return;
  recentLocalFullScripts.unshift(clean);
  if (recentLocalFullScripts.length > 12) {
    recentLocalFullScripts.length = 12;
  }
}

function buildWittyLobbyBridge(
  recentLobbyChat: Array<{ user: string; text: string }>,
  recentLobbyUsers: string[],
  songName: string,
  humorEnabled: boolean
): { voiceNote: string; lobbyNote: string } {
  const cleanEntries = recentLobbyChat
    .map((m) => ({
      user: String(m.user || '').replace(/[`<>@]/g, '').trim(),
      text: String(m.text || '').replace(/\s+/g, ' ').trim(),
    }))
    .filter(
      (m) =>
        m.user &&
        m.text &&
        m.text.length >= 3 &&
        !/^(?:!|\.|çal|cal|istek|sıra|sira|çalan|calan|armağan|armagan)/i.test(m.text) &&
        !['lobi', 'misafir', 'lobimisafiri'].includes(m.user.toLowerCase())
    );

  if (!humorEnabled) {
    if (recentLobbyUsers.length > 0) {
      const firstUser = recentLobbyUsers[0];
      return {
        voiceNote: `Lobideki ${firstUser} ve tüm dostlarımıza selam olsun`,
        lobbyNote: `${firstUser} ve tüm dostlara keyifli dinlemeler!`,
      };
    }
    return { voiceNote: '', lobbyNote: '' };
  }

  const target = cleanEntries[0];
  if (target) {
    const shortSnippet = target.text.slice(0, 46).replace(/["]/g, '');
    const lowerTxt = shortSnippet.toLocaleLowerCase('tr-TR');
    if (/(çay|kahve|oralet|içecek)/i.test(lowerTxt)) {
      return {
        voiceNote: `Bu arada ${target.user} lobide çay kahve muhabbeti açmışken, bu parça da demini tam tutturacak`,
        lobbyNote: `@${target.user} çaylar demlendiyse fona "${songName}" çok yakışır, afiyetle dinleyelim!`,
      };
    }
    if (/(okey|taş|ıstaka|yen|kaza|şans|el)/i.test(lowerTxt)) {
      return {
        voiceNote: `${target.user} masada taşların tozunu attırırken, şansı ikiye katlayacak melodiyi gönderiyoruz`,
        lobbyNote: `@${target.user} ıstakayı sağlama al, "${songName}" taşları doğru yere getirir belki!`,
      };
    }
    if (/(uyu|uyku|yorgun|gece|sabah|iş)/i.test(lowerTxt)) {
      return {
        voiceNote: `${target.user} biraz yorgunluk sinyali vermiş ama biz bu şarkıyla enerjiyi hemen tazeleriz`,
        lobbyNote: `@${target.user} yorgunluğu kapıda bırak, "${songName}" ilacı gibi gelecek!`,
      };
    }
    if (/(gül|haha|hihi|😂|😄|espri|şaka|komik)/i.test(lowerTxt)) {
      return {
        voiceNote: `Lobide ${target.user} kahkahaları patlatmışken, neşeyi bozmadan tempoyu sürdürüyoruz`,
        lobbyNote: `@${target.user} lobinin neşesi yerinde, üstüne "${songName}" cuk oturdu!`,
      };
    }
    const humorousAngles = [
      {
        voiceNote: `Lobide ${target.user} az önce "${shortSnippet}" diyerek konuya hızlı girmiş, biz de bu parçayla pası karşılıyoruz`,
        lobbyNote: `@${target.user} "${shortSnippet}" derken biz de fona "${songName}" bıraktık, keyifler daim!`,
      },
      {
        voiceNote: `Sohbette ${target.user} sözü ortaya bırakmışken, radyo masası da cevabı bu güzel şarkıyla veriyor`,
        lobbyNote: `@${target.user} bu muhabbetin üstüne "${songName}" şahane gider dedik!`,
      },
      {
        voiceNote: `Lobide ${target.user} rüzgârı eserken biz de arkadan fon müziğini eksik etmeyelim dedik`,
        lobbyNote: `@${target.user} ve lobi tayfasına stüdyodan neşeli bir "${songName}" molası!`,
      },
    ];
    return pickNonRepeating(humorousAngles, 'witty_chat_angle');
  }

  if (recentLobbyUsers.length >= 2) {
    const u1 = recentLobbyUsers[0];
    const u2 = recentLobbyUsers[1];
    const multiAngles = [
      {
        voiceNote: `${u1} ile ${u2} lobide muhabbetin hakkını verirken biz de fona tatlı bir tempo bırakalım`,
        lobbyNote: `@${u1} ve @${u2} sohbetiniz bol olsun, fona "${songName}" hediyemizdir!`,
      },
      {
        voiceNote: `Lobide ${u1} ve ${u2} nöbeti devralmış görünüyor, çaylar tazeyse parça da hazır`,
        lobbyNote: `@${u1}, @${u2} ve tüm lobiye "${songName}" ile keyifli dakikalar!`,
      },
    ];
    return pickNonRepeating(multiAngles, 'witty_multi_user');
  }

  if (recentLobbyUsers.length === 1) {
    const u1 = recentLobbyUsers[0];
    return {
      voiceNote: `Lobimizin nabzını tutan ${u1} ve bizi dinleyen herkese sıcak bir merhaba`,
      lobbyNote: `@${u1} başta olmak üzere tüm lobiye "${songName}" geliyor, keyifli dinlemeler!`,
    };
  }

  const soloWitty = [
    {
      voiceNote: '',
      lobbyNote: `Şimdi yayında "${songName}" — çaylar tazelensin, keyifli dinlemeler!`,
    },
    {
      voiceNote: '',
      lobbyNote: `Sıradaki parçamız "${songName}"! Stüdyodan tüm lobiye sıcak selamlar.`,
    },
    {
      voiceNote: '',
      lobbyNote: `Kulakların pasını silen seçim: "${songName}" yayında, iyi eğlenceler!`,
    },
    {
      voiceNote: '',
      lobbyNote: `Radyo akışımız "${songName}" ile devam ediyor; okeyde şansınız bol olsun!`,
    },
  ];
  return pickNonRepeating(soloWitty, 'witty_solo_lobby');
}

const SOLO_CONVERSATIONAL_REFLECTIONS = [
  'Bazen bir çay bardağının sıcaklığında, bazen eski bir dostun sesinde aradığımız huzur tek bir melodide toplanıyor.',
  'Günün koşturmacası içinde insan kendi nefesini dinlemeyi unutuyor; işte müzik tam da o soluklanma anı için var.',
  'Lobide sohbet koyulaşırken ya da masada taşlar dizilirken, güzel bir parça her anın tadını ikiye katlar.',
  'Hayat her zaman düz bir çizgide akmıyor elbette; kimi zaman güldüren, kimi zaman düşündüren notalar iyi ki var.',
  'Şöyle arkamıza yaslanıp birkaç dakika sadece şarkının anlattığı hikayeye kulak verelim.',
  'Dostlukların da güzel şarkılar gibi ortak bir ritmi vardır; frekans tutunca muhabbet kendiliğinden akar.',
];

export interface RichSongPresentation {
  script: string;
  lobbyLine: string;
}

export async function composeRichSongPresentation(params: {
  track: TrackItem;
  anons: AnonsTemplates;
  isFirst: boolean;
  smartEnabled: boolean;
  aiSongAnonsEnabled: boolean;
  stationName?: string;
  humorEnabled?: boolean;
  recentLobbyUsers?: string[];
  recentChatSnippet?: string;
  recentLobbyChat?: Array<{ user: string; text: string }>;
  recentAnnouncements?: string[];
  activeTopic?: string;
  broadcasterOnAir?: boolean;
  isPlaylistTransition?: boolean;
  endedTrackTitle?: string;
  timingMode?: 'before' | 'after' | 'both' | 'overlay';
  isSoloEnding?: boolean;
  gemName?: string;
  gemRole?: string;
  emotionTone?: string;
  dialectStyle?: string;
  fastMode?: boolean;
}): Promise<RichSongPresentation> {
  const {
    track,
    anons,
    isFirst,
    smartEnabled,
    aiSongAnonsEnabled,
    stationName = 'İmaj FM',
    humorEnabled = true,
    recentLobbyUsers = [],
    recentChatSnippet = '',
    recentLobbyChat = [],
    recentAnnouncements = [],
    activeTopic = '',
    broadcasterOnAir = false,
    isPlaylistTransition = false,
    endedTrackTitle = '',
    timingMode = 'before',
    isSoloEnding = false,
    gemName = '',
    gemRole = '',
    emotionTone = '',
    dialectStyle = '',
    fastMode = false,
  } = params;
  const genre = detectTrackGenre(track);
  const genreInfo = getGenreInfo(genre);
  const clean = cleanArtistAndSongParts(track.sanatci, track.sarkiAdi);
  const cleanTitle = clean.fullTitle;
  const combinedHistory = [...recentAnnouncements, ...recentLocalFullScripts].slice(0, 8);
  const wittyBridge = buildWittyLobbyBridge(recentLobbyChat, recentLobbyUsers, cleanTitle, humorEnabled);
  const timingPromptNote = isSoloEnding
    ? `Az önce çalan "${endedTrackTitle || cleanTitle}" eseri tamamlandı ve şu an sırada yeni parça yok; ${stationName} radyo logosu eşliğinde biten şarkıyı değerlendirip lobideki dinleyicilerle sohbet ederek yayını sıcakça kapat.`
    : endedTrackTitle
    ? timingMode === 'after'
      ? `Az önce "${endedTrackTitle}" parçası geçmişte kaldı; önce biten şarkı hakkında yorum ve lobi sohbeti yap, ${stationName} logosuyla ardından sıradaki "${cleanTitle}" eserini sun.`
      : timingMode === 'both'
      ? `İki bölümlü tam geçiş anonsu yap: Önce az önce biten "${endedTrackTitle}" parçasını ve lobi sohbetini yorumla, ardından ${stationName} logosuyla sıradaki "${cleanTitle}" eserini coşkuyla sun.`
      : `Az önce "${endedTrackTitle}" çaldı; ${stationName} logosu ve lobi sohbetiyle sıradaki "${cleanTitle}" eserine bağlan.`
    : '';
  const endedNoteTopic = [timingPromptNote, activeTopic].filter(Boolean).join(' ').trim();

  // Unified AI DJ presentation: blends request/archive/dedication + recent lobby jokes/chat + anti-repetition
  if (smartEnabled && aiSongAnonsEnabled) {
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), fastMode ? 7500 : 9500);
      const res = await apiFetch('/api/song-anons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          artist: clean.artist,
          songName: clean.song,
          genre: genreInfo.label,
          user: track.kullanici,
          playlistName: track.playlistName || '',
          stationName,
          humorEnabled,
          isLocal: track.sourceType === 'local',
          isPlaylistTransition: isPlaylistTransition || Boolean(track.isPlaylistTrack || track.isAutoDj),
          recentLobbyUsers: recentLobbyUsers.slice(0, 4),
          recentChatSnippet: recentChatSnippet.slice(0, 180),
          recentLobbyChat: recentLobbyChat.slice(0, 5),
          recentAnnouncements: combinedHistory,
          activeTopic: endedNoteTopic.slice(0, 240),
          dedication: isSoloEnding ? undefined : track.armagan || undefined,
          broadcasterOnAir,
          gemName,
          gemRole,
          emotionTone,
          dialectStyle,
          fastMode,
        }),
      });
      window.clearTimeout(timeoutId);
      if (res.ok) {
        const data = (await res.json()) as { script?: string; lobbyLine?: string };
        if (data.script && data.script.trim()) {
          const cleanScript = sanitizeRespectfulTurkish(data.script.trim());
          recordLocalScript(cleanScript);
          const fallbackLobbyLine =
            track.armagan && !isSoloEnding
              ? `${track.armagan.gonderen} → @${track.armagan.alici}: "${cleanTitle}" armağanıyla yayındayız!`
              : wittyBridge.lobbyNote || `Şimdi yayında: "${cleanTitle}" — keyifli dinlemeler!`;
          return {
            script: cleanScript,
            lobbyLine: sanitizeRespectfulTurkish((data.lobbyLine || '').trim() || fallbackLobbyLine),
          };
        }
      }
    } catch {
      // Fall back smoothly to local unified smart presenter
    }
  }

  if (!smartEnabled) {
    let basicScript = '';
    if (isSoloEnding) {
      basicScript = `${stationName} mikrofonlarından merhaba! Az önce ${endedTrackTitle || cleanTitle} eserini keyifle dinledik. Sohbetiniz ve eşlik ettiğiniz için teşekkürler, yeni isteklerinizi bekliyoruz.`;
    } else if (track.armagan) {
      basicScript = formatAnons(anons.sarki_armagan, {
        gonderen: track.armagan.gonderen,
        alici: track.armagan.alici,
        sanatci: clean.artist || 'Değerli Sanatçı',
        sarki: clean.song,
        mesaj: track.armagan.mesaj,
      });
    } else if (track.sourceType === 'local') {
      basicScript = formatAnons(anons.yerel_sarki, {
        sanatci: clean.artist,
        sarki: clean.song,
        liste: track.playlistName || 'Yerel Arşiv',
      });
    } else if (track.isPlaylistTrack || track.isAutoDj) {
      basicScript = formatAnons(anons.otomatik_playlist, {
        liste: track.playlistName || genreInfo.label,
        tarz: genreInfo.label,
        sanatci: clean.artist,
        sarki: clean.song,
      });
    } else if (isFirst) {
      basicScript = formatAnons(anons.ilk_sarki, {
        sarki: clean.fullTitle,
        kullanici: track.kullanici,
      });
    } else {
      basicScript = formatAnons(anons.sarki_basliyor, {
        sanatci: clean.artist,
        sarki: clean.song,
        kullanici: track.kullanici,
      });
    }
    const safeBasic = sanitizeRespectfulTurkish(basicScript);
    recordLocalScript(safeBasic);
    return {
      script: safeBasic,
      lobbyLine: sanitizeRespectfulTurkish(
        wittyBridge.lobbyNote || `Şimdi yayında: "${cleanTitle}" — keyifli dinlemeler!`
      ),
    };
  }

  const greeting = getTimeOfDayGreeting();
  const opening = pickNonRepeating(PRESENTER_OPENINGS, 'presenter_opening');
  const poeticLine = pickNonRepeating(
    GENRE_POETIC_BRIDGES[genre] || GENRE_POETIC_BRIDGES.karma,
    `poetic_${genre}`
  );
  const reflection = pickNonRepeating(SOLO_CONVERSATIONAL_REFLECTIONS, 'solo_reflection');
  const closing = pickNonRepeating(PRESENTER_CLOSINGS, 'presenter_closing');
  const songLabel = clean.artist ? `${clean.artist} imzalı ${clean.song}` : clean.song;
  const endedBridge = isSoloEnding
    ? `Az önce ${endedTrackTitle || songLabel} eserini uğurladık; ${stationName} frekansında güzel bir anı olarak yerini aldı.`
    : endedTrackTitle
    ? timingMode === 'after' || timingMode === 'both'
      ? `Az önce kulaklarımızda yer eden ${endedTrackTitle} eseri geride kalırken tadı hâlâ damağımızda; ${stationName} farkıyla şimdi yeni şarkıya bağlanıyoruz.`
      : `Az önce dinlediğimiz ${endedTrackTitle} eserinin ardından tempomuzu hiç düşürmeden devam ediyoruz.`
    : '';
  const topicNote = activeTopic
    ? `Lobimizde az önce "${activeTopic.slice(0, 70)}" konuşulurken bu ruh haline çok yakışan bir seçime geçiyoruz.`
    : '';
  const hospitalityPrompts = [
    `Çayını kahvesini kapan herkes sohbete dahil olsun, bu şarkıdaki en sevdiğiniz hissi lobiden mutlaka yazın.`,
    `Yayın masasında biz enerjimizi yüksek tutuyoruz; peki lobideki dostlarımızda keyifler nasıl, ses verin bakalım.`,
    `Günün temposunu biraz hafifletip müziğin ritmine teslim olma vakti; sıradaki parçamız hepimize iyi gelecek.`,
    `Mikrofon başından lobideki her bir masaya ve güzel kalpli dinleyicilerimize ayrı ayrı sıcak selamlarımızı gönderiyoruz.`,
  ];
  const banterExtra = pickNonRepeating(hospitalityPrompts, 'hospitality_extra');
  const leadIntro =
    Math.random() < 0.45 ? `${greeting}, ${stationName} dinleyicileri.` : `${opening}!`;

  let localScript = '';
  let localLobbyLine = '';

  if (isSoloEnding) {
    const voiceContext = wittyBridge.voiceNote ? `${wittyBridge.voiceNote}. ${reflection}` : reflection;
    localScript = `${leadIntro} ${endedBridge} ${voiceContext} ${banterExtra} ${stationName} yayın masası yeni şarkı isteklerinizi ve mesajlarınızı lobiden bekliyor.`;
    localLobbyLine = wittyBridge.lobbyNote || `${stationName}: "${endedTrackTitle || cleanTitle}" tamamlandı — yeni isteklerinizi bekliyoruz!`;
  } else if (track.armagan) {
    const notePart = track.armagan.mesaj ? ` "${track.armagan.mesaj}" notuyla` : '';
    const extraBridge = wittyBridge.voiceNote ? `${wittyBridge.voiceNote}. ${reflection}` : reflection;
    localScript = `${leadIntro} ${endedBridge ? `${endedBridge} ` : ''}${poeticLine} ${extraBridge} Sevgili ${track.armagan.gonderen},${notePart} bu özel anı ${track.armagan.alici} için seçti; ${banterExtra} Şimdi ${songLabel} sizlerle. ${closing}`;
    localLobbyLine = `🎁 ${track.armagan.gonderen} → @${track.armagan.alici}: "${cleanTitle}" armağanı şimdi yayında!`;
  } else if (track.sourceType === 'local') {
    const voiceContext = wittyBridge.voiceNote ? `${wittyBridge.voiceNote}. ${reflection}` : reflection;
    localScript = `${leadIntro} ${endedBridge ? `${endedBridge} ` : ''}${poeticLine} ${voiceContext} ${banterExtra} Stüdyo arşivimizden özenle seçtiğimiz ${songLabel} şimdi kulaklarımıza misafir oluyor. ${closing}`;
    localLobbyLine = wittyBridge.lobbyNote || `Arşivden özel seçim: "${cleanTitle}" şimdi yayında!`;
  } else if (track.isPlaylistTrack || track.isAutoDj || isPlaylistTransition) {
    const bridgePart = topicNote
      ? topicNote
      : wittyBridge.voiceNote
      ? `${wittyBridge.voiceNote}. ${reflection}`
      : reflection;
    localScript = `${leadIntro} ${endedBridge ? `${endedBridge} ` : ''}${poeticLine} ${bridgePart} ${banterExtra} ${stationName} akışında şimdi ${songLabel} yayında. ${closing}`;
    localLobbyLine = wittyBridge.lobbyNote || `Şimdi yayında: "${cleanTitle}" — keyifli dinlemeler!`;
  } else {
    const cleanRequester =
      track.kullanici && track.kullanici !== 'Misafir' && track.kullanici !== 'Otomatik DJ'
        ? track.kullanici
        : '';
    const requesterVariations = cleanRequester
      ? [
          `${cleanRequester} dostumuzun kulaklarının pasını silecek harika isteği sıraya oturdu`,
          `${cleanRequester} bu güzel seçimiyle yayınımıza ayrı bir sıcaklık kattı`,
          `Mikrofondan ${cleanRequester} için özel bir selamla ve güzel dileklerle geliyor`,
        ]
      : ['Dinleyicilerimizden gelen bu harika seçimle'];
    const requesterBridge = pickNonRepeating(requesterVariations, 'requester_bridge');
    const banterTail = wittyBridge.voiceNote ? `${wittyBridge.voiceNote}. ${reflection}` : reflection;
    localScript = `${leadIntro} ${endedBridge ? `${endedBridge} ` : ''}${poeticLine} ${banterTail} ${banterExtra} ${requesterBridge}; ${songLabel} şimdi sizlerle. ${closing}`;
    localLobbyLine = cleanRequester
      ? `@${cleanRequester} isteğin "${cleanTitle}" şimdi yayında — ${wittyBridge.lobbyNote || 'keyifli dinlemeler!'}`
      : wittyBridge.lobbyNote || `Şimdi yayında: "${cleanTitle}" — keyifli dinlemeler!`;
  }

  const finalScript = sanitizeRespectfulTurkish(localScript.replace(/\s{2,}/g, ' ').trim());
  const finalLobbyLine = sanitizeRespectfulTurkish(localLobbyLine.replace(/\s{2,}/g, ' ').trim());
  recordLocalScript(finalScript);
  return {
    script: finalScript,
    lobbyLine: finalLobbyLine,
  };
}

export async function composeSmartSongAnnouncement(params: {
  track: TrackItem;
  anons: AnonsTemplates;
  isFirst: boolean;
  smartEnabled: boolean;
  aiSongAnonsEnabled: boolean;
  recentLobbyUsers?: string[];
  recentChatSnippet?: string;
  activeTopic?: string;
  broadcasterOnAir?: boolean;
  isPlaylistTransition?: boolean;
}): Promise<string> {
  const result = await composeRichSongPresentation(params);
  return result.script;
}
