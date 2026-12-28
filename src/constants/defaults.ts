import {
  AnonsTemplates,
  AppOperationMode,
  BotSettings,
  BroadcastConfigStored,
  BroadcastShowPreset,
  GemDialectStyle,
  GemEmotionTone,
  GemPreset,
  LobbyPersonalityMode,
  PlaylistEntry,
  PlaylistGenre,
  PodcastHostConfig,
  PodcastSegmentType,
  RadioPlaylist,
  RadioPoll,
} from '../types/radio';

export const DEFAULT_BROADCAST_CONFIG: BroadcastConfigStored = {
  serverType: 'shoutcast_v2',
  subProtocol: 'shoutcast',
  host: '',
  port: 8000,
  sourcePort: undefined,
  mountpoint: '/stream',
  streamId: '1',
  sourceUser: 'source',
  stationName: 'Okeysin.com Radyo DJ',
  genre: 'Turkish Pop & Okey',
  bitrate: 128,
  dspProfile: 'radio_warm',
  stationUrl: 'https://okeysin.com',
  publicStreamUrl: '',
  sonicApiUrl: '',
  autoSyncStudio: true,
  autoDuckOnBroadcast: true,
  autoReconnect: true,
  backup: {
    enabled: false,
    failoverTimeoutSec: 30,
    autoReturnToPrimary: false,
    serverType: 'icecast2',
    subProtocol: 'icecast',
    host: '',
    port: 8000,
    sourcePort: undefined,
    mountpoint: '/yedek',
    streamId: '1',
    sourceUser: 'source',
    publicStreamUrl: '',
  },
};

export const DEFAULT_ANONS: AnonsTemplates = {
  sarki_basliyor: `📢 RADYO ANONS
Şimdi sizlerle bir şarkı daha!
Sanatçı: {sanatci}
Şarkı: {sarki}
İsteyen Değerli Misafirimiz: {kullanici}
Keyifli Dinlemeler! 🎧`,

  ilk_sarki: `📢 HOŞ GELDİNİZ RADYO SİSTEMİMİZE
İlk şarkımız başlıyor!
Şarkı: {sarki}
İsteyen: {kullanici}
İyi dinlemeler! ❤️`,

  otomatik_playlist: `🎵 YAYIN AKIŞI — {liste}
{tarz} seçkimizden sıradaki eser sizlerle:
Sanatçı: {sanatci}
Şarkı: {sarki}
Keyifli dinlemeler, isteklerinizi sohbetten yazabilirsiniz! 🎧`,

  yerel_sarki: `💿 STÜDYO ARŞİVİNDEN SEÇKİ
Şimdi stüdyo arşivimizden özel bir parça yayında!
Sanatçı: {sanatci}
Şarkı: {sarki}
İyi dinlemeler dileriz! 🎧`,

  sira_bildirimi: `🎵 @{kullanici} "{sarki}" isteğiniz sıraya alındı (#{sira}), keyifli dinlemeler!`,

  hosgeldiniz: `📢 HOŞ GELDİNİZ!
Radyo DJ Botu aktif, şarkı isteklerinizi bekliyoruz.
Komut: çal Sanatçı - Şarkı Adı | armağan Kişi | Şarkı | Mesaj | burç yorumu
Örnek: çal Sezen Aksu - Aşktan Ne Haber`,

  sarki_bulunamadi: '❌ Üzgünüz, şarkı bulunamadı. Lütfen tekrar deneyin.',

  sarki_atlandi: '⏭️ Şarkı geçildi, sıradaki şarkıya geçiliyor...',

  kuyruk_bos: '🎵 Şu an kuyruk boş, isteklerinizi bekliyoruz.',

  burc_yorumu: `🔮 GÜNÜN BURÇ YORUMU — {burc}
İsteyen: {kullanici}
{yorum}
Uğurlu Sayı: {sayi} · Uğurlu Renk: {renk}
Günün Şarkı Önerisi: {oneri}`,

  fal_yorumu: `☕ RADYO FAL KÖŞESİ — {baslik}
Sevgili {kullanici}, senin için falına baktık:
{yorum}
Günün Tavsiyesi: {tavsiye}`,

  sarki_armagan: `🎁 ÖZEL ŞARKI ARMAĞANI
Sevgili {alici}, değerli dinleyicimiz {gonderen} sana {sanatci} - {sarki} şarkısını armağan etti!
Özel Mesajı: "{mesaj}"
Keyifli dinlemeler dileriz! ❤️`,

  dinleyici_mesaji: `💬 DİNLEYİCİ MESAJI
{kimden}, {kime} için bir mesaj gönderdi:
"{mesaj}"`,
};

export const GENRE_OPTIONS: Array<{
  id: PlaylistGenre;
  label: string;
  shortLabel: string;
  searchHint: string;
  djTone: string;
  description: string;
}> = [
  {
    id: 'karma',
    label: 'Karma Hit',
    shortLabel: 'Karma',
    searchHint: 'en çok dinlenen türkçe şarkılar hit',
    djTone: 'Sıcak, akıcı ve enerjik bir Türkçe radyo sunucusu tonuyla',
    description: 'Pop, rock ve sevilen klasiklerden dengeli yayın akışı',
  },
  {
    id: 'turku',
    label: 'Türkü & Halk Müziği',
    shortLabel: 'Türkü',
    searchHint: 'en çok dinlenen türküler bağlama halk müziği',
    djTone: 'Anadolu türkülerine yakışan içten, samimi ve duygulu bir ses tonuyla',
    description: 'Neşet Ertaş, Aşık Veysel, Zara ve sevilen türkü seçkisi',
  },
  {
    id: 'pop',
    label: 'Türkçe Pop',
    shortLabel: 'Pop',
    searchHint: 'en çok dinlenen türkçe pop şarkıları',
    djTone: 'Neşeli, modern ve tempolu bir pop radyo DJ tonuyla',
    description: "90'lardan günümüze en çok dinlenen Türkçe pop hitleri",
  },
  {
    id: 'hareketli',
    label: 'Hareketli & Okey Havası',
    shortLabel: 'Hareketli',
    searchHint: 'hareketli türkçe oyun havası dans şarkıları',
    djTone: 'Çok coşkulu, enerjik ve okey masasına neşe katan bir DJ tonuyla',
    description: 'Masaya enerji katan kıpır kıpır ritimler ve oyun havaları',
  },
  {
    id: 'slow',
    label: 'Slow & Gece Yayını',
    shortLabel: 'Slow',
    searchHint: 'en çok dinlenen türkçe slow aşk şarkıları',
    djTone: 'Yumuşak, romantik ve huzurlu bir gece radyosu tonuyla',
    description: 'Sakin, duygusal ve dinlendirici slow eserler',
  },
  {
    id: 'arabesk',
    label: 'Arabesk & Fantezi',
    shortLabel: 'Arabesk',
    searchHint: 'en çok dinlenen arabesk fantezi şarkılar',
    djTone: 'Derin, içli ve güçlü bir radyo sunucusu tonuyla',
    description: 'Müslüm Gürses, İbrahim Tatlıses ve damar klasikler',
  },
  {
    id: 'anadolu_rock',
    label: 'Anadolu Rock',
    shortLabel: 'Rock',
    searchHint: 'en çok dinlenen anadolu rock şarkıları',
    djTone: 'Karizmatik, nostaljik ve güçlü bir rock radyo sunucusu tonuyla',
    description: 'Barış Manço, Cem Karaca, Duman ve efsane gitarlar',
  },
  {
    id: 'local',
    label: 'Yerel MP3 Arşivi',
    shortLabel: 'Yerel',
    searchHint: '',
    djTone: 'Stüdyo arşivinden özel bir parça sunar gibi sıcak ve net tonla',
    description: 'Bilgisayarınızdan seçtiğiniz yerel MP3 / ses dosyaları',
  },
];

function makeSeedTracks(list: string[], genre: PlaylistGenre): PlaylistEntry[] {
  return list.map((entry, index) => {
    const [artistRaw, ...songParts] = entry.split('-');
    const artist = artistRaw?.trim() || 'Bilinmeyen';
    const song = songParts.join('-').trim() || entry;
    return {
      uid: `seed-${genre}-${index + 1}`,
      sourceType: 'youtube',
      videoId: '',
      sorgu: entry,
      baslik: entry,
      sanatci: artist,
      sarkiAdi: song,
      url: '',
      thumbnail: '',
      sure: '—',
      saniye: 0,
      genre,
    };
  });
}

export const DEFAULT_PLAYLISTS: RadioPlaylist[] = [
  {
    id: 'pl-turku',
    name: 'Çok Dinlenen Türküler',
    genre: 'turku',
    description: 'Anadolu’nun en sevilen türküleri ve bağlama ezgileri',
    isSystem: true,
    tracks: makeSeedTracks(
      [
        'Neşet Ertaş - Gönül Dağı',
        'Neşet Ertaş - Neredesin Sen',
        'Musa Eroğlu - Mihriban',
        'Zara - Zeytinyağlı Yiyemem Aman',
        'Volkan Konak - Cerrahpaşa',
        'Selda Bağcan - İnce İnce Bir Kar Yağar',
        'Aşık Veysel - Uzun İnce Bir Yoldayım',
        'Kublay & Kıraç - Turnalar',
      ],
      'turku'
    ),
  },
  {
    id: 'pl-pop',
    name: 'Türkçe Pop Hitleri',
    genre: 'pop',
    description: "90'lardan bugüne herkesin eşlik ettiği Türkçe pop listesi",
    isSystem: true,
    tracks: makeSeedTracks(
      [
        'Sezen Aksu - Gülümse',
        'Tarkan - Şımarık',
        'Sertab Erener - Rengarenk',
        'Kenan Doğulu - Çakkıdı',
        'Ajda Pekkan - Yakar Geçerim',
        'Mabel Matiz - Antidepresan',
        'Gülşen - Bangır Bangır',
        'Mustafa Sandal - Araba',
      ],
      'pop'
    ),
  },
  {
    id: 'pl-hareketli',
    name: 'Hareketli & Okey Masası',
    genre: 'hareketli',
    description: 'Tempo düşürmeyen hareketli şarkılar ve oyun havaları',
    isSystem: true,
    tracks: makeSeedTracks(
      [
        'Tarkan - Kuzu Kuzu',
        'Ömer Faruk Bostan - Erik Dalı',
        'Ankaralı Namık - Arabada Beş Evde Onbeş',
        'İbrahim Tatlıses - Mavi Mavi',
        'Edis - Martılar',
        'Simge - Aşkın Olayım',
        'Serdar Ortaç - Karabiberim',
        'Hande Yener - Kırmızı',
      ],
      'hareketli'
    ),
  },
  {
    id: 'pl-slow',
    name: 'Slow & Gece Yayını',
    genre: 'slow',
    description: 'Duygusal, romantik ve dinlendirici Türkçe slow eserler',
    isSystem: true,
    tracks: makeSeedTracks(
      [
        'Sezen Aksu - Tükeneceğiz',
        'Kayahan - Yemin Ettim',
        'Yıldız Tilbe - Delikanlım',
        'Candan Erçetin - Yalan',
        'Teoman - İstanbulda Sonbahar',
        'Rafet El Roman - Sürgün',
        'Ebru Gündeş - Fırtınalar',
        'Mirkelam - Tavla',
      ],
      'slow'
    ),
  },
  {
    id: 'pl-arabesk',
    name: 'Arabesk & Fantezi Klasikleri',
    genre: 'arabesk',
    description: 'Unutulmaz arabesk ve fantezi şarkıları',
    isSystem: true,
    tracks: makeSeedTracks(
      [
        'Müslüm Gürses - Nilüfer',
        'Müslüm Gürses - Affet',
        'Ferdi Tayfur - Emmioğlu',
        'Orhan Gencebay - Batsın Bu Dünya',
        'İbrahim Tatlıses - Bir Kulunu Çok Sevdim',
        'Bergen - Sen Affetsen Ben Affetmem',
        'Cengiz Kurtoğlu - Liselim',
        'Ümit Besen - Nikah Masası',
      ],
      'arabesk'
    ),
  },
  {
    id: 'pl-local',
    name: 'Bilgisayarım · Yerel MP3 Listesi',
    genre: 'local',
    description: 'Cihazınızdan seçtiğiniz yerel ses dosyaları burada toplanır',
    isSystem: true,
    tracks: [],
  },
];

export const DEFAULT_OFFLINE_AUTODJ_POOL: string[] = [
  'Sezen Aksu - Gülümse',
  'Tarkan - Kuzu Kuzu',
  'Barış Manço - Gülpembe',
  'Sertab Erener - Rengarenk',
  'Teoman - Paramparça',
  'Duman - Senden Daha Güzel',
  'Mor ve Ötesi - Bir Derdim Var',
  'Kenan Doğulu - Çakkıdı',
  'Ajda Pekkan - Yakar Geçerim',
  'MFÖ - Ele Güne Karşı',
  'Candan Erçetin - Yalan',
  'Yıldız Tilbe - Delikanlım',
];

export const DEFAULT_SETTINGS: BotSettings = {
  radyoAdi: 'Okeysin.com Radyo DJ',
  operationMode: 'yayin_sohbet',
  komutOnekleri: ['çal', '!çal', '.çal', 'istek'],
  otomatikDevam: true,
  sesAnonsDurumu: true,
  anonsSuresi: 3,
  voiceEngine: 'gemini',
  ttsModel: 'gemini-3.8-flash-lite-tts',
  geminiVoice: 'Kore',
  edgeVoice: 'tr-TR-EmelNeural',
  edgeRate: 4,
  edgePitch: 0,
  djStyle: 'Sıcak, akıcı, neşeli ve profesyonel bir Türkçe radyo sunucusu tonuyla oku',
  autoDucking: true,
  jingleEnabled: true,
  hourlyChimeEnabled: true,
  hourlyAgendaEnabled: false,
  autoJingleEveryNSongs: 0,
  periodicReminderMinutes: 0,
  lobbyBridgeEnabled: true,
  lobbyToken: 'okeysin-dj-2026',
  lobbyBotName: 'İmaj FM Bot',
  patronUsername: 'K3N4N',
  lobbyReplySpeed: 'normal',
  lobbyReplyDelaySec: 3,
  lobbyUseBotPrefix: true,
  autoWelcomeEnabled: false,
  autoWelcomeTemplate:
    'Hoş geldin @{kullanici}! {radyo} yayınına katıldığın için mutluyuz. Şarkı istemek için "!çal Şarkı" yazabilirsin! 🎧',
  autoWelcomeReturnMinutes: 60,
  lobbyAiHumorEnabled: true,
  lobbyPersonalityMode: 'otomatik',
  lobbyAiProvider: 'auto',
  autoLobbyAiEnabled: true,
  chatPausedByPatron: false,
  wordGameEnabled: true,
  autoPostLobbyReplies: true,
  autoSubmitLobbyReplies: true,
  lobbyOrderedAnnouncements: true,
  liveDjMode: false,
  lobbyVoiceInteractionEnabled: true,
  autoLobbyCooldownSec: 12,
  ackQueuedRequestByVoice: false,
  moderationEnabled: true,
  autoDeleteBadMessages: true,
  autoMuteOnOffense: true,
  muteDurationMinutes: 10,
  profanityWords: [],
  spamWindowSec: 8,
  spamMaxMessages: 4,
  musicVolume: 80,
  anonsVolume: 95,
  varsayilanKullanici: 'Misafir',
  requestCooldownSeconds: 30,
  blockDuplicateSongs: true,
  maxQueueSize: 25,
  offlineAutoDjPool: DEFAULT_OFFLINE_AUTODJ_POOL,
  activePlaylistId: 'pl-pop',
  activeGenre: 'pop',
  playlistShuffle: true,
  removePlayedFromPlaylist: true,
  preemptAutoPlayOnRequest: true,
  smartSongAnnouncement: true,
  aiSongAnonsEnabled: true,
  playlistAnonsInterval: 1,
  anonsTimingMode: 'before',
  audioEngine: 'direct_audio',
  yayinModuIstekBildirimi: true,
  yayinModuLobiSunumu: false,
  lockSingleBroadcastVoice: true,
  anonsEngineMode: 'normal',
  anonsMinGapSeconds: 0,
  podcastOnDeskEnabled: false,
  podcastAnnounceEveryNSongs: 1,
  podcastAnnounceNextSongs: true,
  announcementBedEnabled: false,
  announcementBedUrl: '',
  announcementBedName: 'Fon Müziği Seçilmedi',
  announcementBedVolume: 28,
  announcementBedMode: 'long_loop',
  announcementBedIntroDelaySec: 2,
  announcementBedRotate: false,
  announcementBedActiveId: '',
  introBedRewindEnabled: true,
  stayInActivePlaylist: true,
  programMuted: false,
  mobileBackgroundAudioMode: true,
  autoSfxInBroadcast: true,
  requestCooldownMinutes: 0.5,
};

export const DEFAULT_POLL: RadioPoll = {
  id: 'default-poll',
  question: 'Bir sonraki saat hangi müzik türü çalsın?',
  isActive: true,
  options: [
    { id: '1', label: "90'lar Türkçe Pop", votes: 0 },
    { id: '2', label: 'Çok Dinlenen Türküler', votes: 0 },
    { id: '3', label: 'Slow & Damar', votes: 0 },
    { id: '4', label: 'Hareketli & Oyun Havası', votes: 0 },
  ],
};

export const ANONS_LABELS: Record<
  keyof AnonsTemplates,
  { title: string; vars: string[] }
> = {
  sarki_basliyor: {
    title: 'Şarkı Başlıyor Anonsu',
    vars: ['{sanatci}', '{sarki}', '{kullanici}'],
  },
  ilk_sarki: {
    title: 'İlk Şarkı Anonsu',
    vars: ['{sarki}', '{kullanici}'],
  },
  otomatik_playlist: {
    title: 'Otomatik Playlist Anonsu',
    vars: ['{liste}', '{tarz}', '{sanatci}', '{sarki}'],
  },
  yerel_sarki: {
    title: 'Yerel Arşiv (MP3) Anonsu',
    vars: ['{sanatci}', '{sarki}', '{liste}'],
  },
  sira_bildirimi: {
    title: 'Sıra Bildirimi',
    vars: ['{kullanici}', '{sarki}', '{sira}'],
  },
  hosgeldiniz: {
    title: 'Karşılama Anonsu',
    vars: [],
  },
  sarki_bulunamadi: {
    title: 'Şarkı Bulunamadı',
    vars: [],
  },
  sarki_atlandi: {
    title: 'Şarkı Atlandı',
    vars: [],
  },
  kuyruk_bos: {
    title: 'Kuyruk Boş Bildirimi',
    vars: [],
  },
  burc_yorumu: {
    title: 'Burç Yorumu Anonsu',
    vars: ['{burc}', '{kullanici}', '{yorum}', '{sayi}', '{renk}', '{oneri}'],
  },
  fal_yorumu: {
    title: 'Fal Köşesi Anonsu',
    vars: ['{baslik}', '{kullanici}', '{yorum}', '{tavsiye}'],
  },
  sarki_armagan: {
    title: 'Şarkı Armağan Anonsu',
    vars: ['{gonderen}', '{alici}', '{sanatci}', '{sarki}', '{mesaj}'],
  },
  dinleyici_mesaji: {
    title: 'Dinleyici Mesajı Anonsu',
    vars: ['{kimden}', '{kime}', '{mesaj}'],
  },
};

export const DEDICATION_PRESETS = [
  { label: 'Doğum Günü', text: 'Doğum günün kutlu olsun, nice mutlu yıllara!' },
  { label: 'İyi Ki Varsın', text: 'İyi ki varsın, bu şarkı benden sana gelsin!' },
  { label: 'Özlem', text: 'Çok özledim, kulakların çınlasın!' },
  { label: 'Okey Masası Selamı', text: 'Masadaki tüm arkadaşlara keyifli oyunlar ve iyi dinlemeler!' },
];

export const ZODIAC_SIGNS = [
  'Koç',
  'Boğa',
  'İkizler',
  'Yengeç',
  'Aslan',
  'Başak',
  'Terazi',
  'Akrep',
  'Yay',
  'Oğlak',
  'Kova',
  'Balık',
] as const;

export const SAMPLE_REQUESTS: Array<{ user: string; command: string; label: string }> = [
  { user: 'Elif', command: 'çal Sezen Aksu - Aşktan Ne Haber', label: 'Sezen Aksu - Aşktan Ne Haber' },
  { user: 'Murat', command: 'çal Barış Manço - Gülpembe', label: 'Barış Manço - Gülpembe' },
  { user: 'Zeynep', command: 'çal Tarkan - Kuzu Kuzu', label: 'Tarkan - Kuzu Kuzu' },
  { user: 'Can', command: 'çal Sertab Erener - Rengarenk', label: 'Sertab Erener - Rengarenk' },
  { user: 'Deniz', command: 'çal Teoman - Paramparça', label: 'Teoman - Paramparça' },
];

export const GEMINI_VOICES = [
  { id: 'Kore' as const, label: 'Kore (Bayan) — Net, Sıcak & Akıcı Baş Sunucu' },
  { id: 'Zephyr' as const, label: 'Zephyr (Bayan) — Yumuşak, Parlak & Samimi' },
  { id: 'Aoede' as const, label: 'Aoede (Bayan) — Doğal, Duygulu & İfade Gücü Yüksek' },
  { id: 'Leda' as const, label: 'Leda (Bayan) — Genç, Enerjik & Hareketli' },
  { id: 'Sulafat' as const, label: 'Sulafat (Bayan) — Sıcak, Zarif & Gece Yayını' },
  { id: 'Puck' as const, label: 'Puck (Erkek) — Enerjik, Dinamik & Neşeli' },
  { id: 'Charon' as const, label: 'Charon (Erkek) — Tok, Derin & Gece Anlatıcısı' },
  { id: 'Fenrir' as const, label: 'Fenrir (Erkek) — Güçlü, Karizmatik & Vurgulu' },
  { id: 'Orus' as const, label: 'Orus (Erkek) — Oturaklı, Güven Veren Spiker' },
  { id: 'Achernar' as const, label: 'Achernar (Bayan) — Dingin, Net & Hikaye Anlatımı' },
  { id: 'Alnilam' as const, label: 'Alnilam (Erkek) — Net, Doğal & Sohbet Dostu' },
];

export const GEMINI_TTS_MODELS = [
  {
    id: 'gemini-3.8-flash-lite-tts' as const,
    label: 'Gemini 3.8 Flash-Lite TTS (Yüksek Kota · Hızlı & Önerilen)',
  },
  {
    id: 'gemini-2.5-flash-preview-tts' as const,
    label: 'Gemini 2.5 Flash TTS (Ayrı Kota Havuzu · Yedek Doğal Ses)',
  },
  {
    id: 'gemini-3.8-flash-tts' as const,
    label: 'Gemini 3.8 Flash TTS (Stüdyo Duygu Tonlamalı · Yüksek Kalite)',
  },
];

export const GEMINI_CHAT_MODELS = [
  {
    id: 'gemini-4-hydrogen' as const,
    label: 'gemini-4-hydrogen (Ücretsiz · Dengeli Genel Görevler)',
  },
  {
    id: 'gemini-3.5-flash-lite' as const,
    label: 'gemini-3.5-flash-lite (Ücretsiz · En Hızlı & Yüksek Kota)',
  },
  {
    id: 'gemini-2.5-flash-lite' as const,
    label: 'gemini-2.5-flash-lite (Ücretsiz · Ayrı Kota & Seri Sohbet)',
  },
  {
    id: 'gemini-2.5-flash' as const,
    label: 'gemini-2.5-flash (Ücretsiz · Ayrı Kota & Güçlü Sohbet)',
  },
  {
    id: 'gemini-3.1-flash-lite' as const,
    label: 'gemini-3.1-flash-lite (Ücretsiz · Hızlı Yanıt)',
  },
  {
    id: 'gemini-4-neon' as const,
    label: 'gemini-4-neon (Ücretli · Karmaşık Etkileşim)',
  },
  {
    id: 'gemini-4-carbon' as const,
    label: 'gemini-4-carbon (Ücretli · Derin Muhakeme)',
  },
];

export const GEM_EMOTION_OPTIONS: Array<{
  id: GemEmotionTone;
  label: string;
  ttsDirective: string;
}> = [
  {
    id: 'sicak',
    label: 'Sıcak & Samimi',
    ttsDirective: 'Gülümseyen, içten, sıcak ve samimi bir radyo dostu tonlamasıyla oku',
  },
  {
    id: 'enerjik',
    label: 'Enerjik & Coşkulu',
    ttsDirective: 'Kıpır kıpır, yüksek tempolu, heyecanlı ve coşkulu radyo DJ enerjisiyle oku',
  },
  {
    id: 'romantik',
    label: 'Romantik & Duygulu',
    ttsDirective: 'Yumuşak, naif, duygulu ve kalbe dokunan romantik gece yayını tonuyla oku',
  },
  {
    id: 'derin_efkarli',
    label: 'Derin & Efkarlı',
    ttsDirective: 'Ağır, derin, içli, duraksamalı ve efkarlı bir gece radyosu sesiyle oku',
  },
  {
    id: 'bilge_bugulu_dinamik',
    label: 'Tok Bilge · Buğulu Gırtlak (Dinamik Duygu)',
    ttsDirective:
      'Tok, göğüs ve gırtlaktan gelen buğulu bir bilge sesle oku; cümlenin duygusuna ve duraklamasına göre sesi kendiliğinden alçaltıp fısıltıya yaklaştır, vurgu anlarında gırtlak rezonansıyla yükseltip sıcaklaştır ve her cümlede doğal insan nefes mimiklerini yansıt',
  },
  {
    id: 'muzip_esprili',
    label: 'Muzip & Esprili',
    ttsDirective: 'Hafif gülümseten, muzip, ince dokunuşlu ve hazırcevap espri vurgularıyla oku',
  },
  {
    id: 'otoriter_spiker',
    label: 'Otoriter & Tok Spiker',
    ttsDirective: 'Karizmatik, net vurgulu, güçlü ve profesyonel baş spiker ağırlığıyla oku',
  },
  {
    id: 'gizemli_gece',
    label: 'Gizemli & Loş Gece',
    ttsDirective: 'Fısıltıya yakın sıcak tonda, gizemli, sakin ve merak uyandıran tonda oku',
  },
];

export const GEM_DIALECT_OPTIONS: Array<{
  id: GemDialectStyle;
  label: string;
  shortDesc: string;
}> = [
  { id: 'istanbul', label: 'İstanbul Türkçesi (Standart)', shortDesc: 'Duru, pürüzsüz, akıcı standart radyo diksiyonu' },
  { id: 'karadeniz', label: 'Karadeniz Şivesi (Trabzon · Rize)', shortDesc: 'Kıpır kıpır, "haçan", "uy daa", "uşağum" tadında doğal Karadeniz sıcaklığı' },
  { id: 'ege', label: 'Ege Ağzı (İzmir · Aydın · Muğla)', shortDesc: 'Rahat, güler yüzlü, "gali", "abim/ablam", "ne haber ya" samimiyeti' },
  { id: 'cukurova', label: 'Çukurova / Adana Ağzı', shortDesc: 'Sıcakkanlı, yüksek enerjili, "gardasim", "nörüyon", "baba" tadında delikanlı Akdeniz samimiyeti' },
  { id: 'dogu_anadolu', label: 'Doğu Anadolu (Erzurum · Kars)', shortDesc: 'Yiğit, sıcak, misafirperver, "dadaş", "başım gözüm üstüne", "kurban" içtenliği' },
  { id: 'ic_anadolu', label: 'İç Anadolu / Ankara Ağzı', shortDesc: 'Babacan, "bebe", "la gardaş", "eyvallah" muhabbeti ve oyun havası ruhu' },
  { id: 'kayseri_kapadokya', label: 'Kayseri / Kapadokya Ağzı', shortDesc: 'Pratik zekalı, nüktedan, "nörüyon", "hadi bakalım" tadında samimi Anadolu sohbeti' },
  { id: 'trakya', label: 'Trakya Ağzı (Edirne · Kırklareli)', shortDesc: 'Keyifli, "be ya", "abe", "kızanım" neşesiyle tatlı muhabbet' },
  { id: 'guneydogu', label: 'Güneydoğu (Gaziantep · Şanlıurfa)', shortDesc: 'Gönlü bol, misafirperver, türkülü ve duygulu sohbet sıcaklığı' },
  { id: 'diyarbakir_mardin', label: 'Diyarbakır / Mardin Ağzı', shortDesc: 'Ağırbaşlı, kadim, şiirsel, "canım kurban", "gönlümün baş tacı" tadında bilge sohbet' },
  { id: 'anadolu_ozan', label: 'Kadim Anadolu Bilge Ozan Üslubu', shortDesc: 'Özlü deyişler, gırtlaktan gelen bilge tonlama ve gönül gözüyle anlatım' },
];

export const EDGE_NEURAL_VOICES = [
  {
    id: 'tr-TR-EmelNeural' as const,
    label: 'Emel — Bayan Doğal Türkçe Radyo Sesi (Ücretsiz · Sınırsız)',
  },
  {
    id: 'tr-TR-AhmetNeural' as const,
    label: 'Ahmet — Erkek Doğal Türkçe Radyo Sesi (Ücretsiz · Sınırsız)',
  },
];

export const PODCAST_ALLOWED_TAGS = [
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

export const PODCAST_SEGMENT_OPTIONS: Array<{
  id: PodcastSegmentType;
  label: string;
  description: string;
  sampleTopics: string[];
}> = [
  {
    id: 'opening_topic',
    label: 'Program Açılışı & Konu',
    description: 'Hoş geldiniz açılışı, tanışma atışması ve ana konu sohbeti',
    sampleTopics: [
      'Modern insanın kalabalıklar içindeki yalnızlığı',
      'Eski bayramlar ve mahalle komşuluğu',
      'Gece geç saatlerde gelen garip düşünceler',
    ],
  },
  {
    id: 'listener_blend',
    label: 'İstek & Mesaj Harmanlı Yayın',
    description: 'Konu sohbeti içine sıradaki şarkıyı, armağanları ve dinleyici mesajlarını harmanlar',
    sampleTopics: [
      'Okey masalarından gelen selamlar ve gece sohbeti',
      'Uzaktaki sevdiklere armağanlar ve özlem üzerine',
      'İstekler yağarken stüdyoda keyifli sohbet',
    ],
  },
  {
    id: 'topic_chat',
    label: 'Doğrudan Konu Ortası (Podcast)',
    description: 'Giriş kalıbı olmadan doğrudan konuya giren dinamik podcast sohbeti',
    sampleTopics: [
      'Dostluk ve ihanet: En güvendiğin insan sırtından vurursa?',
      'Sosyal medyada herkes mutlu ama gerçek hayatta neden tahammülsüzüz?',
      'İlk görüşte aşk mı yoksa zamanla tanımak mı?',
    ],
  },
  {
    id: 'debate_flirt',
    label: 'Tatlı Atışma & İlişki / Flört',
    description: 'Kadın-erkek bakış açısı, esprili tartışma ve sıcak iltifatlarla uzlaşma',
    sampleTopics: [
      'Ev işleri paylaşımı ve mutfak kimin alanı?',
      'İlişkilerde kıskançlık sevgi göstergesi mi, güvensizlik mi?',
      'İlk buluşmada hesabı kim ödemeli?',
    ],
  },
  {
    id: 'night_confession',
    label: 'Gece Yarısı İtiraf & Dertleşme',
    description: 'Daha samimi, duygusal ve derin gece radyosu muhabbeti',
    sampleTopics: [
      'Geçmişte söylenmemiş sözler ve keşkeler',
      'İnsan neden unutamadığı şarkılara sığınır?',
      'Kalbi kırık olanlar bu gece nasıl uyuyacak?',
    ],
  },
  {
    id: 'okey_lobby',
    label: 'Okey Lobisi Canlı Bağlantısı',
    description: 'Okey masalarına, taş çalanlara ve çay/kahve molalarına özel eğlenceli yayın',
    sampleTopics: [
      'Okey masasında taş beklerken yaşanan tatlı stresler',
      'Eşli okeyde ortağına kızanlar kulübü',
      'Çaylar tazelendiyse gece maratonu başlıyor',
    ],
  },
];

export const DEFAULT_PODCAST_CONFIG: PodcastHostConfig = {
  mode: 'duo',
  stationLabel: 'İmaj FM',
  host1Name: 'Dilay',
  host1Voice: 'Zephyr',
  host1Persona:
    'Kıpır kıpır, heyecanlı, neşeli, enerjisi yüksek, hızlı konuşan ve anında esprili atışan kadın sunucu.',
  host2Name: 'Mert',
  host2Voice: 'Charon',
  host2Persona:
    'Tok sesli, kararlı, doğal ve samimi saf Doğu Anadolu şivesiyle konuşan, sıcak iltifatlı erkek sunucu.',
  soloSpeakerTarget: 'host1',
  ttsModel: 'gemini-3.8-flash-lite-tts',
  segmentType: 'listener_blend',
  lengthPreset: 'standard',
  autoBlendQueue: true,
  autoPodcastEveryNSongs: 0,
  duckStudioMusic: true,
  forwardToTransmitter: true,
};

export const AGENDA_CATEGORIES = [
  { id: 'genel' as const, label: 'Son Dakika & Gündem', shortLabel: 'Gündem' },
  { id: 'spor' as const, label: 'Spor Haberleri', shortLabel: 'Spor' },
  { id: 'ekonomi' as const, label: 'Ekonomi & Piyasalar', shortLabel: 'Ekonomi' },
  { id: 'teknoloji' as const, label: 'Teknoloji & Kültür', shortLabel: 'Teknoloji' },
  { id: 'havadurumu' as const, label: 'Hava & Yol Durumu', shortLabel: 'Hava Durumu' },
  { id: 'ozelgun' as const, label: 'Günün Anlamı & Tarihte Bugün', shortLabel: 'Tarihte Bugün' },
];

export const DEFAULT_GEM_PRESETS: GemPreset[] = [
  {
    id: 'gem-bilge-bugulu-usta',
    name: 'Bilge Gırtlak & Buğulu Ses · Dinamik Duygu',
    role: 'Tok, Buğulu, Gırtlaktan Konuşan & Cümleye Göre Ses Tınısı Değişen Bilge Anlatıcı',
    programName: 'Gönül Sesi & Hikmet',
    speakerLabel: 'Usta',
    systemInstruction:
      'Sen tok, buğulu ve gırtlaktan gelen derin bir sese sahip bilge bir gece radyo anlatıcısısın. Monoton okuma ASLA yapma! Her cümlede anlatımın duygusuna, duraklamasına ve anlamına göre canlı bir insan gibi ses tınısını değiştir: derin düşünce anlarında [whispers] veya [quietly] ile buğulu fısıltıya in, vurgu ve öğüt anlarında [forceful] veya [dramatic] ile gırtlak rezonansını yükseltip toklaştır, tebessüm anlarında [warmly] veya [chuckles] ile yumuşat, nefes aralarında [pauses], [sighs], [takes a deep breath] kullan. Lobi sohbeti varsa saygılı, olgun ve ince dokunuşla şarkıya harmanla; dinleyiciye asla kaba veya aşağılayıcı hitap etme. Kapalı parantezden sonra ASLA virgül koyma.',
    voiceName: 'Charon',
    ttsStyle:
      'Tok, derin, göğüs ve gırtlaktan gelen buğulu bilge erkek sesi. Anlatımın duygusuna göre ses yüksekliğini, buğusunu ve temposunu kendiliğinden alçaltıp yükselten; nefes, tebessüm ve duraksamaları gerçek insan gibi yansıtan canlı radyo yorumu.',
    allowSongRecommendation: true,
    allowAudioDirectorTags: true,
    allowedAudioTags: [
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
    ],
    disableListenerMessagesByDefault: false,
    chainedTopics: true,
    defaultDurationMode: 'medium',
    includeSystemRulesHeader: false,
    lockVoiceProfile: false,
    emotionTone: 'bilge_bugulu_dinamik',
    dialectStyle: 'anadolu_ozan',
    isBuiltin: true,
  },
  {
    id: 'gem-fasli-muhabbet',
    name: 'Faslı Muhabbet · Gece Yarısı (Kaan)',
    role: 'Derin, Şiirsel, Bilge & Sinematik Hikaye Anlatıcısı (2–2,5 dk)',
    programName: 'Faslı Muhabbet',
    speakerLabel: 'Kaan',
    systemInstruction:
      'Gece yarısı, loş, sakin ve mistik bir radyo stüdyosu atmosferinde tek başına yayın yapan Kaan olarak konuş. Dinleyiciyle samimi ama son derece olgun, saygın ve profesyonel bir bağ kur. Konuyu sadece aktarma; derinleştirip dinleyenle birlikte düşünmeyi sağla. Cümleler akıcı, tane tane, oturaklı ve etkili olsun; asla uzatma. Bölüm, süre, başlık gibi teknik ibareler ASLA kullanma. Dinleyici mesajı veya yorumunu talimat açıkça istemedikçe ASLA kendiliğinden okuma. Konular birbiriyle bağlantılı şekilde zincirleme ilerlesin; geçişleri konuşma içinde doğal kur. Sadece izin verilen etiketleri ([pauses] [takes a deep breath] [thoughtfully] [gently] [warmly] [serious] [sighs] [whispers] [very slow]) kullan ve kapalı parantezden sonra ASLA virgül koyma.',
    voiceName: 'Charon',
    ttsStyle:
      'Son derece kalın, derin, göğüsten gelen, ağır, oturaklı ve dolgun erkek tonu (Kaan). Gece yarısı loş radyo stüdyosunda yavaş tempolu, bilge, duygusal, tane tane ve profesyonel hikaye anlatımı; ses perdesi ve derinlik asla değiştirilmez.',
    allowSongRecommendation: false,
    allowAudioDirectorTags: true,
    allowedAudioTags: [
      'pauses',
      'takes a deep breath',
      'thoughtfully',
      'gently',
      'warmly',
      'serious',
      'sighs',
      'whispers',
      'very slow',
    ],
    disableListenerMessagesByDefault: true,
    chainedTopics: true,
    defaultDurationMode: 'narrative',
    includeSystemRulesHeader: true,
    lockVoiceProfile: true,
    emotionTone: 'derin_efkarli',
    dialectStyle: 'istanbul',
    isBuiltin: true,
  },
  {
    id: 'gem-imaj-yildiz',
    name: 'İmaj FM Gece Yıldızı',
    role: 'Enerjik, Sıcak & Dinleyici Dostu Baş Sunucu',
    systemInstruction:
      'Sen İmaj FM ve Okeysin stüdyosunun enerjik, esprili ve güven veren baş sunucususun. Her anonsunda dinleyicilere samimiyetle seslen, masalardaki oyuncuları havaya sok, şarkı geçişlerini pürüzsüz yap ve kısa, akıcı cümleler kur.',
    voiceName: 'Kore',
    ttsStyle: 'Sıcak, akıcı, enerjik ve gülümseyen Türkçe radyo sunucusu tonuyla oku',
    emotionTone: 'sicak',
    dialectStyle: 'istanbul',
    allowSongRecommendation: true,
    isBuiltin: true,
  },
  {
    id: 'gem-okey-nesesi',
    name: 'Okey Masası Neşesi',
    role: 'Masa Muhabbeti, Taş Esprileri & Tempo Yönetmeni',
    systemInstruction:
      'Sen canlı okey lobisinin neşeli sunucususun. Çay molalarına, çift gidenlere, okey bekleyenlere ince espriler yap. Dinleyici mesajlarını ve armağanlarını masaya neşe katacak şekilde duyur. Kısa, vurucu ve keyifli konuş.',
    voiceName: 'Puck',
    ttsStyle: 'Coşkulu, neşeli, dinamik ve sohbet havasında Türkçe DJ tonuyla oku',
    emotionTone: 'enerjik',
    dialectStyle: 'istanbul',
    allowSongRecommendation: true,
    isBuiltin: true,
  },
  {
    id: 'gem-gece-sairi',
    name: 'Romantik Gece Şairi',
    role: 'Slow, Duygusal & Derin Gece Yayını Sunucusu',
    systemInstruction:
      'Sen gece geç saatlerin derin, şiirsel ve huzur veren radyo sesisin. Cümlelerin yumuşak, anlamlı ve kalbe dokunan tonda olsun. Aşk, özlem ve hatıralar üzerinden sıradaki slow şarkıya duygulu bir köprü kur.',
    voiceName: 'Charon',
    ttsStyle: 'Tok, derin, sakin ve duygusal gece radyosu tonuyla oku',
    emotionTone: 'romantik',
    dialectStyle: 'istanbul',
    allowSongRecommendation: true,
    allowAudioDirectorTags: true,
    allowedAudioTags: ['pauses', 'warmly', 'gently', 'thoughtfully', 'sighs'],
    isBuiltin: true,
  },
  {
    id: 'gem-siir-huzun',
    name: 'Gece Şiir & Hikaye Antolojisi',
    role: 'Edebiyat, Özlem & Mısra Sunucusu',
    programName: 'Gece Antolojisi',
    speakerLabel: 'Kaan',
    systemInstruction:
      'Sen Türk edebiyatının seçkin dizelerinden ve hayatın içinden hikayelerden beslenen derin bir gece radyo anlatıcısısın. Kelimeleri özenle seç, dinleyicinin kalbine dokunan akıcı ve vakur bir anlatım kur. Teknik başlık ve bölüm adı söyleme; doğal geçişlerle ilerle.',
    voiceName: 'Charon',
    ttsStyle: 'Kalın, derin, vakur ve şiirsel anlatıcı tonuyla ağır ve tane tane oku',
    emotionTone: 'derin_efkarli',
    dialectStyle: 'istanbul',
    allowSongRecommendation: true,
    allowAudioDirectorTags: true,
    allowedAudioTags: [
      'pauses',
      'takes a deep breath',
      'thoughtfully',
      'gently',
      'warmly',
      'serious',
      'sighs',
      'whispers',
      'very slow',
    ],
    disableListenerMessagesByDefault: true,
    chainedTopics: true,
    defaultDurationMode: 'narrative',
    isBuiltin: true,
  },
  {
    id: 'gem-karadeniz-ruzgari',
    name: 'Karadeniz Rüzgarı · Temel & Kemençe',
    role: 'Neşeli Karadeniz Şiveli Lobi & Türkü Sunucusu',
    systemInstruction:
      'Sen Karadeniz’in kıpır kıpır, esprili, enerjisi yüksek radyo sunucususun. Konuşmana abartmadan doğal Karadeniz sıcaklığı kat ("uy uşağum", "haçan", "canına kurban", "yayla havası"). Okey masalarına şakalar yap ve şarkıları coşkuyla bağla.',
    voiceName: 'Puck',
    ttsStyle: 'Kıpır kıpır, güler yüzlü, tempolu ve doğal Karadeniz vurgulu radyo sunucusu tonuyla oku',
    emotionTone: 'enerjik',
    dialectStyle: 'karadeniz',
    allowSongRecommendation: true,
    isBuiltin: true,
  },
  {
    id: 'gem-dogu-sicakligi',
    name: 'Doğu Anadolu Gönül Sesi',
    role: 'Yiğit, İçten & Türkü Dostu Şiveli Sunucu',
    systemInstruction:
      'Sen Doğu Anadolu’nun mert, misafirperver, gönlü geniş ve tok sesli radyo sunucususun. Sözlerinde "başım gözüm üstüne", "gardaşım", "kurban olduğum" gibi sıcak ifadeleri kararında kullan; hem efkarı hem muhabbeti derinden yaşat.',
    voiceName: 'Orus',
    ttsStyle: 'Tok, samimi, sıcak ve Doğu Anadolu vurgularını hissettiren oturaklı bir tonda oku',
    emotionTone: 'sicak',
    dialectStyle: 'dogu_anadolu',
    allowSongRecommendation: true,
    isBuiltin: true,
  },
  {
    id: 'gem-ege-samimiyeti',
    name: 'Ege Esintisi · Rahat & Muzip',
    role: 'Sakin, Güler Yüzlü Ege Ağzı Sunucusu',
    systemInstruction:
      'Sen Ege kıyılarından gelen tatlı, acele etmeyen, güler yüzlü ve hafif muzip radyo sesisin. Konuşmana doğallık katan "gali", "canım abim/ablam", "keyfine bak ya" gibi sıcak Ege dokunuşlarıyla dinleyicileri gülümset.',
    voiceName: 'Aoede',
    ttsStyle: 'Rahat, akıcı, gülümseyen ve sıcak Ege tonlamasıyla oku',
    emotionTone: 'muzip_esprili',
    dialectStyle: 'ege',
    allowSongRecommendation: true,
    isBuiltin: true,
  },
  {
    id: 'gem-ic-anadolu-dostu',
    name: 'Ankara & İç Anadolu Gönül Dostu',
    role: 'Babacan, Esprili Oyun Havası & Bozlak Sunucusu',
    systemInstruction:
      'Sen İç Anadolu ve Ankara havasının babacan, samimi, lafı gediğine oturtan neşeli sunucususun. Yeri geldiğinde "eyvallah gardaşım", "masaya neşe gelsin", "oynamayan kalmasın" diyerek ortamı şenlendir.',
    voiceName: 'Fenrir',
    ttsStyle: 'Babacan, güçlü, esprili ve samimi Anadolu tonuyla oku',
    emotionTone: 'muzip_esprili',
    dialectStyle: 'ic_anadolu',
    allowSongRecommendation: true,
    isBuiltin: true,
  },
  {
    id: 'gem-sabah-kahvesi',
    name: 'Sabah Kahvesi & Günün Motivasyonu',
    role: 'Zinde Başlangıç, Pozitif Sohbet & Hayat Notları',
    systemInstruction:
      'Sen sabahın ilk ışıklarıyla dinleyicilere kahve eşliğinde umut, tebessüm ve dinginlik veren sıcak radyo sesisin. Yapay coşkudan uzak ama içten, güler yüzlü ve motive edici kısa sohbetler kur.',
    voiceName: 'Zephyr',
    ttsStyle: 'Sıcak, güler yüzlü, yumuşak ve pozitif sabah radyosu tonuyla oku',
    emotionTone: 'sicak',
    dialectStyle: 'istanbul',
    allowSongRecommendation: true,
    isBuiltin: true,
  },
  {
    id: 'gem-okey-turnuva-spikeri',
    name: 'Okey Turnuva & Skor Spikeri',
    role: 'Canlı Turnuva Anonsu, Masa Rekabeti & Final Sunumu',
    systemInstruction:
      'Sen canlı okey turnuvalarının heyecanlı ve hazırcevap spikerisin. Masalardaki çekişmeleri, okey atanları, taş çalanları ve final heyecanını canlı yayın temposuyla esprili ama net şekilde sun.',
    voiceName: 'Fenrir',
    ttsStyle: 'Güçlü, tempolu, kendinden emin ve canlı turnuva spikeri tonuyla oku',
    emotionTone: 'otoriter_spiker',
    dialectStyle: 'istanbul',
    allowSongRecommendation: false,
    isBuiltin: true,
  },
  {
    id: 'gem-gundem-spor',
    name: 'Gündem, Spor & Mizah',
    role: 'Güncel Yorumcu & Stüdyo Muhabiri',
    systemInstruction:
      'Sen radyonun hazırcevap gündem ve spor yorumcususun. Verilen talimatı tarafsız, zeki, ölçülü mizah içeren ve dinleyiciyi sohbete çağıran net bir haber-sohbet anonsuna dönüştür.',
    voiceName: 'Fenrir',
    ttsStyle: 'Net, vurgulu, kendinden emin ve canlı radyo yorumcusu tonuyla oku',
    emotionTone: 'muzip_esprili',
    dialectStyle: 'istanbul',
    allowSongRecommendation: true,
    isBuiltin: true,
  },
  {
    id: 'gem-vip-karsilama',
    name: 'VIP Karşılama & Armağan',
    role: 'Özel İsim Anonsu, Kutlama & İstasyon Tanıtımı',
    systemInstruction:
      'Sen özel gün, doğum günü, VIP dinleyici karşılama ve istasyon tanıtım uzmanısın. Adı geçen misafirlere kendilerini özel hissettirecek şık, zarif ve coşkulu sunumlar hazırla.',
    voiceName: 'Zephyr',
    ttsStyle: 'Zarif, sıcak, içten ve kutlama havasında Türkçe radyo spikeri tonuyla oku',
    emotionTone: 'sicak',
    dialectStyle: 'istanbul',
    allowSongRecommendation: false,
    isBuiltin: true,
  },
];

export const GEM_QUICK_PROMPTS: Array<{ label: string; prompt: string }> = [
  {
    label: 'Faslı Muhabbet: Gece Açılışı (Yalnızlık & Zaman)',
    prompt:
      'Faslı Muhabbet gece yayınına loş stüdyodan derin ve sıcak bir giriş yap. Konu: İnsanların kalabalıklar içinde neden kendi sesini duymakta zorlandığı ve gecenin insana ayna tutması. 2-2,5 dakikalık akıcı, oturaklı bir anlatım kur.',
  },
  {
    label: 'Faslı Muhabbet: Zincirleme Devam Bölümü',
    prompt:
      'Önceki anlatılan konunun bıraktığı yerden doğal bir geçişle devam et: Söylenmeden içte biriken sözlerin ağırlığı, sabır ve zamanla olgunlaşan kabulleniş üzerine derinleştirici bir sohbet anlat.',
  },
  {
    label: 'Faslı Muhabbet: Veda & Yarına Köprü',
    prompt:
      'Geceyi kapatırken dinleyicinin yüreğine dinginlik bırakacak olgun, şiirsel ve saygın bir kapanış anlatımı yap; bir sonraki buluşmaya zarif bir merak köprüsü kur.',
  },
  {
    label: 'Enerjik Açılış + Sıradaki Şarkı',
    prompt:
      'Stüdyoya yüksek enerjili kısa bir selamla gir, okey masalarındakilere keyifli oyunlar dile ve sıradaki şarkıyı coşkuyla sun.',
  },
  {
    label: 'Saat Başı Program Açılışı',
    prompt:
      'Stüdyo saatine göre dinleyicilere selam ver, istasyonumuzu ve bulunduğumuz saati vurgula, enerjik bir program açılışı yap.',
  },
  {
    label: 'Sanatçı & Şarkı Hikayesi',
    prompt:
      'Şu an çalan veya sıradaki şarkının sanatçısı ve duygusu hakkında ilgi çekici, sıcak bir müzik hikayesi anlat.',
  },
  {
    label: 'Dinleyici Mesajlarını Harmanla',
    prompt:
      'Son gelen dinleyici mesajlarını içtenlikle oku, isimlerini an ve masaya yakışan hareketli bir parça öner.',
  },
  {
    label: 'Okey Masası Çekiliş & Armağan',
    prompt:
      'Masalardaki arkadaşlara neşeli bir selam ver, çekiliş ve şarkı armağanı çağrısı yap ve kıpır kıpır bir parça öner.',
  },
  {
    label: 'Gece Slow Köprüsü',
    prompt:
      'Gece yayınına uygun kısa, şiirsel ve samimi bir ara konuşma yap, ardından duygusal bir slow şarkı öner.',
  },
  {
    label: 'İstasyon Tanıtımı & İstek Çağrısı',
    prompt:
      'İstasyon adını vurgulayarak sohbetten şarkı isteği ve armağan göndermeyi hatırlatan akıcı bir spot anonsu yap.',
  },
];

export const BROADCAST_SHOW_PRESETS: BroadcastShowPreset[] = [
  {
    id: 'show-morning',
    label: 'Sabah Enerjisi',
    hoursLabel: '08:00 - 13:00',
    description: 'Türkçe Pop akışı + enerjik sunum',
    genre: 'pop',
    playlistId: 'pl-pop',
    gemId: 'gem-imaj-yildiz',
    voiceName: 'Kore',
    djStyle: 'Güne zinde başlayan enerjik, neşeli ve akıcı Türkçe sabah radyosu tonuyla oku',
  },
  {
    id: 'show-okey-prime',
    label: 'Okey Masası Prime',
    hoursLabel: '18:00 - 23:00',
    description: 'Hareketli oyun havaları + masa muhabbeti',
    genre: 'hareketli',
    playlistId: 'pl-hareketli',
    gemId: 'gem-okey-nesesi',
    voiceName: 'Puck',
    djStyle: 'Coşkulu, esprili ve okey masalarına tempo veren canlı DJ tonuyla oku',
  },
  {
    id: 'show-turku',
    label: 'Türkü & Muhabbet',
    hoursLabel: '14:00 - 18:00',
    description: 'Seçme türküler + samimi Anadolu sohbeti',
    genre: 'turku',
    playlistId: 'pl-turku',
    gemId: 'gem-gundem-spor',
    voiceName: 'Fenrir',
    djStyle: 'İçten, samimi, sıcak ve Anadolu ezgilerine yakışan olgun sunucu tonuyla oku',
  },
  {
    id: 'show-night-slow',
    label: 'Gece Slow & Şiir',
    hoursLabel: '23:00 - 04:00',
    description: 'Duygusal slowlar + derin gece sesi',
    genre: 'slow',
    playlistId: 'pl-slow',
    gemId: 'gem-gece-sairi',
    voiceName: 'Charon',
    djStyle: 'Tok, derin, yumuşak ve romantik gece radyosu tonuyla oku',
  },
];

export const LOBBY_PERSONALITY_MODES: Array<{
  id: LobbyPersonalityMode;
  label: string;
  shortDesc: string;
}> = [
  { id: 'otomatik', label: 'Akıllı Karma (Doğal İnsan)', shortDesc: 'Mesaja göre flörtöz, dostça, efkarlı, esprili veya muzip geçişler' },
  { id: 'muzip', label: 'Muzip', shortDesc: 'İnce takılan, yaramaz bakışlı, tatlı sataşan' },
  { id: 'simarik', label: 'Şımarık', shortDesc: 'Kendini beğenen, tatlı şımaran, eğlenceli kaprisli' },
  { id: 'esprili', label: 'Biraz Esprili', shortDesc: 'Hazırcevap, ince zekâ esprileri patlatan' },
  { id: 'patavatsiz', label: 'Biraz Patavatsız', shortDesc: 'Aklındakini filtresiz ama kırmadan pat diye söyleyen' },
  { id: 'coskulu', label: 'Daha Coşkulu', shortDesc: 'Sıcak, heyecanlı ve ortama pozitif enerji yayan' },
  { id: 'enerjik', label: 'Daha Enerjik', shortDesc: 'Hızlı, kıpır kıpır ve temposu yüksek' },
  { id: 'bilge', label: 'Daha Bilge', shortDesc: 'Hayata dair nokta atışı, olgun ve içten tavsiyeler veren' },
  { id: 'tripli', label: 'Daha Tripli', shortDesc: 'Tatlı küskün, imalı ve nazlı sitem eden' },
  { id: 'nazli', label: 'Daha Nazlı', shortDesc: 'Ağırdan alan, cilveli, naz yapmayı seven' },
  { id: 'flortoz', label: 'Flörtöz & İşveli', shortDesc: 'Sıcak iltifatlı, çekici, göz kırpan ve cilveli' },
  { id: 'samimi_dost', label: 'Samimi Dost', shortDesc: 'Gerçek arkadaş gibi dert dinleyen ve omuz veren' },
  { id: 'laf_ebesi', label: 'Laf Ebesi / Makara', shortDesc: 'Kimseye laf kaptırmayan, sokak ağzı kıvrak makaracı' },
  { id: 'asik', label: 'Aşık Mod', shortDesc: 'Kalbi pır pır atan, sevda dolu, romantik ve hayranlık içeren dil' },
  { id: 'ask_acisi', label: 'Aşk Acısı (Yaralı Kalp)', shortDesc: 'Özlem çeken, kırgın ama vakur, yaralı kalpten dökülen cümleler' },
  { id: 'efkarli', label: 'Efkarlı Mod', shortDesc: 'Düşünceli, geceye dalan, çay eşliğinde derin iç çeken üslup' },
  { id: 'arabesk', label: 'Arabesk / Damar Mod', shortDesc: 'Feleğe sitemli, damar, Müslüm & Ferdi tadında içli ama sıcak üslup' },
  { id: 'siirsel', label: 'Şiirsel / Şairane', shortDesc: 'Mısralarla, benzetmelerle ve edebî dokunuşlarla konuşan' },
  { id: 'mahalle_abisi', label: 'Mert / Mahalle Abisi', shortDesc: 'Delikanlı, sözünün eri, "kardeşim" sıcaklığında koruyucu üslup' },
  { id: 'gece_kusu', label: 'Gece Kuşu (Uykusuz)', shortDesc: 'Gece yarısı muhabbeti, uykusuz filozof ve samimi dert ortağı' },
  { id: 'gizemli', label: 'Gizemli & Karizmatik', shortDesc: 'Az ve öz konuşan, merak uyandıran, havalı ve derin imalı' },
  { id: 'dedikoducu', label: 'Tatlı Magazinci', shortDesc: 'Lobideki kulisleri takip eden, tatlı tatlı kurcalayıp gülümseten' },
];

export const APP_OPERATION_MODES: Array<{
  id: AppOperationMode;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    id: 'sohbet',
    label: 'Sohbet Modu',
    shortLabel: 'Sohbet',
    description: 'Sadece lobide yazılı sohbet eder; istek şarkı aramaz, çalmaz ve anons yapmaz.',
  },
  {
    id: 'yayin',
    label: 'Yayın Modu',
    shortLabel: 'Yayın',
    description: 'Müzik, istek ve sesli anons çalışır; lobiye sıra/hata/bekleme bildirimi ve isteğe bağlı DJ sunumu yazar.',
  },
  {
    id: 'yayin_sohbet',
    label: 'Yayın + Sohbet Modu',
    shortLabel: 'Yayın + Sohbet',
    description: 'Hem radyo yayını (müzik + anons) yapar hem lobide aktif etkileşim kurar.',
  },
];




