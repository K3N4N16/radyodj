export type AnonsKey =
  | 'sarki_basliyor'
  | 'ilk_sarki'
  | 'otomatik_playlist'
  | 'yerel_sarki'
  | 'sira_bildirimi'
  | 'hosgeldiniz'
  | 'sarki_bulunamadi'
  | 'sarki_atlandi'
  | 'kuyruk_bos'
  | 'burc_yorumu'
  | 'fal_yorumu'
  | 'sarki_armagan'
  | 'dinleyici_mesaji';

export type AnonsTemplates = Record<AnonsKey, string>;

export type GeminiVoiceName =
  | 'Kore'
  | 'Puck'
  | 'Charon'
  | 'Fenrir'
  | 'Zephyr'
  | 'Aoede'
  | 'Leda'
  | 'Orus'
  | 'Sulafat'
  | 'Achernar'
  | 'Alnilam';

export type GeminiTtsModel =
  | 'gemini-3.8-flash-lite-tts'
  | 'gemini-2.5-flash-preview-tts'
  | 'gemini-3.8-flash-tts';

export type AnonsEngineMode = 'normal' | 'gem_all';

export type GemEmotionTone =
  | 'sicak'
  | 'enerjik'
  | 'romantik'
  | 'derin_efkarli'
  | 'muzip_esprili'
  | 'otoriter_spiker'
  | 'gizemli_gece'
  | 'bilge_bugulu_dinamik';

export type GemDialectStyle =
  | 'istanbul'
  | 'karadeniz'
  | 'ege'
  | 'cukurova'
  | 'dogu_anadolu'
  | 'ic_anadolu'
  | 'kayseri_kapadokya'
  | 'trakya'
  | 'guneydogu'
  | 'diyarbakir_mardin'
  | 'anadolu_ozan';

export type EdgeNeuralVoiceId = 'tr-TR-EmelNeural' | 'tr-TR-AhmetNeural';

export type VoiceEngine = 'gemini' | 'edge_neural' | 'browser';

export type FortuneType = 'kahve' | 'tarot' | 'bilmece';

export type PlaylistGenre =
  | 'karma'
  | 'turku'
  | 'pop'
  | 'hareketli'
  | 'slow'
  | 'arabesk'
  | 'anadolu_rock'
  | 'local';

export type AnonsTimingMode = 'before' | 'after' | 'both' | 'overlay';

export type AudioEngineMode = 'direct_audio' | 'auto' | 'youtube';

export type AudioPlaybackState = 'idle' | 'loading' | 'playing' | 'paused' | 'blocked' | 'error';

export type TrackSourceType = 'youtube' | 'local' | 'direct';

export interface PlaylistEntry {
  uid: string;
  sourceType: TrackSourceType;
  videoId?: string;
  altVideoIds?: string[];
  audioPreviewUrl?: string;
  directAudioUrl?: string;
  directAudioSource?: 'soundcloud' | 'deezer' | 'spotify';
  sorgu: string;
  baslik: string;
  sanatci: string;
  sarkiAdi: string;
  url: string;
  thumbnail: string;
  sure: string;
  saniye: number;
  genre?: PlaylistGenre;
  fileName?: string;
  localUrl?: string;
  isLiveStream?: boolean;
}

export interface RadioPlaylist {
  id: string;
  name: string;
  genre: PlaylistGenre;
  description?: string;
  isSystem?: boolean;
  tracks: PlaylistEntry[];
}

export interface DedicationInfo {
  gonderen: string;
  alici: string;
  mesaj: string;
}

export interface ListenerMessage {
  id: string;
  from: string;
  to: string;
  message: string;
  timestamp: string;
  likes: number;
  readOnAir: boolean;
}

export interface HoroscopeResult {
  sign: string;
  dateLabel: string;
  summary: string;
  love: string;
  career: string;
  luckyNumber: number;
  luckyColor: string;
  recommendedSong: string;
  broadcastScript: string;
  cached?: boolean;
}

export interface FortuneResult {
  type: FortuneType;
  user: string;
  title: string;
  symbols: string[];
  reading: string;
  advice: string;
  broadcastScript: string;
}

export interface DjTalkResult {
  topic: string;
  question: string;
  broadcastScript: string;
}

export type AgendaCategory =
  | 'genel'
  | 'spor'
  | 'ekonomi'
  | 'teknoloji'
  | 'havadurumu'
  | 'ozelgun';

export interface AgendaHeadline {
  title: string;
  source: string;
  summary: string;
  publishedAt?: string;
}

export interface AgendaResult {
  category: AgendaCategory;
  categoryLabel: string;
  dateLabel: string;
  headlines: AgendaHeadline[];
  broadcastScript: string;
  closingSongSuggestion: string;
  hasLiveFeed: boolean;
  fetchedAt: string;
}

export type VoiceClipCategory = 'kayit' | 'anons' | 'jingle' | 'efekt' | 'gundem' | 'spot';

export interface VoiceClipItem {
  id: string;
  name: string;
  category: VoiceClipCategory;
  mimeType: string;
  durationSec: number;
  durationLabel: string;
  source: 'recording' | 'upload';
  createdAt: string;
  playCount: number;
}

export interface PendingVoiceIntro {
  clipId: string;
  name: string;
  queuedAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  answerText: string;
  explanation: string;
  broadcastScript: string;
  winner?: string;
  isSolved: boolean;
}

export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export interface RadioPoll {
  id: string;
  question: string;
  options: PollOption[];
  isActive: boolean;
}

export type KeySlotStatus = 'ready' | 'cooldown' | 'invalid';

export interface PublicSlotStatus {
  index: number;
  label: string;
  status: KeySlotStatus;
  cooldownRemainingSec: number;
  successCount: number;
  errorCount: number;
  textCount?: number;
  ttsCount?: number;
  ttsLimit?: number;
  ttsRemaining?: number;
  lastError?: string;
  lastUsedAt?: string;
}

export type LobbyPersonalityMode =
  | 'otomatik'
  | 'muzip'
  | 'simarik'
  | 'esprili'
  | 'patavatsiz'
  | 'coskulu'
  | 'enerjik'
  | 'bilge'
  | 'tripli'
  | 'nazli'
  | 'flortoz'
  | 'samimi_dost'
  | 'laf_ebesi'
  | 'asik'
  | 'ask_acisi'
  | 'efkarli'
  | 'arabesk'
  | 'siirsel'
  | 'mahalle_abisi'
  | 'gece_kusu'
  | 'gizemli'
  | 'dedikoducu';

export type LobbyAiProvider = 'auto' | 'gemini' | 'groq';

export type AppOperationMode = 'sohbet' | 'yayin' | 'yayin_sohbet';

export interface PublicGroqSlotStatus {
  index: number;
  label: string;
  status: KeySlotStatus;
  cooldownRemainingSec: number;
  successCount: number;
  errorCount: number;
  totalRequests?: number;
  lastError?: string;
  lastUsedAt?: string;
}

export interface GroqStatusSnapshot {
  maxSlots: number;
  configuredCount: number;
  readyCount: number;
  cooldownCount: number;
  invalidCount: number;
  activeSlotIndex: number | null;
  model: string;
  fallbackModels?: string[];
  cycleCount?: number;
  successCount: number;
  errorCount: number;
  totalRequests?: number;
  lastError?: string;
  slots: PublicGroqSlotStatus[];
}

export interface PoolStatusSnapshot {
  maxSlots: number;
  configuredCount: number;
  readyCount: number;
  cooldownCount: number;
  invalidCount: number;
  activeSlotIndex: number | null;
  activeTtsSlotIndex?: number | null;
  cycleCount?: number;
  ttsCycleCount?: number;
  ttsLimitPerKey?: number;
  totalTextCount?: number;
  totalTtsCount?: number;
  totalTtsRemaining?: number;
  slots: PublicSlotStatus[];
  groq?: GroqStatusSnapshot;
}

export interface ListenerProfile {
  name: string;
  normalizedKey: string;
  firstSeenAt: string;
  lastSeenAt: string;
  chatCount: number;
  requestCount: number;
  dedicationCount: number;
  points: number;
  recentSongs: string[];
  recentTopics: string[];
  aiNote?: string;
  tableTag?: string;
  interactedWith?: Record<string, number>;
  recentReplies?: string[];
  rememberedFacts?: string[];
  favoriteGenres?: string[];
  lastMood?: 'positive' | 'negative' | 'neutral';
  visitCount?: number;
  personalitySummary?: string;
  speechStyle?: string;
}

export interface LobbyChatEntry {
  id: string;
  user: string;
  text: string;
  timestamp: string;
  createdAtMs?: number;
  source?: string;
}

export type GeminiChatModel =
  | 'gemini-4-hydrogen'
  | 'gemini-3.5-flash-lite'
  | 'gemini-2.5-flash-lite'
  | 'gemini-2.5-flash'
  | 'gemini-3.1-flash-lite'
  | 'gemini-4-neon'
  | 'gemini-4-carbon';

export interface GemChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  model?: GeminiChatModel;
  timestamp: string;
  error?: boolean;
}

export type LobbyEventKind =
  | 'surprise_trivia'
  | 'word_chain'
  | 'would_you_rather'
  | 'truth_or_dare';

export interface LobbyReplyEntry {
  id: string;
  targetUser?: string;
  text: string;
  kind: string;
  timestamp: string;
}

export interface MutedUserEntry {
  normalizedKey: string;
  name: string;
  reason: 'profanity' | 'spam' | 'manual';
  mutedAt: string;
  expiresAt: number | null;
  offenseCount: number;
  lastMessage?: string;
}

export interface ModerationEventEntry {
  id: string;
  user: string;
  reason: 'profanity' | 'spam' | 'manual';
  action: 'deleted' | 'muted' | 'deleted_and_muted';
  detail: string;
  messageSnippet: string;
  timestamp: string;
}

export interface BridgeHeartbeatStatus {
  connected: boolean;
  mode?: 'metaren_ws' | 'tampermonkey';
  version?: string;
  pageUrl?: string;
  activeNick?: string;
  hasInput?: boolean;
  autoPostEnabled?: boolean;
  autoSubmitEnabled?: boolean;
  inIframe?: boolean;
  lastSeenAt?: string;
  receivedCount?: number;
  deliveredCount?: number;
  lastDeliveryOk?: boolean;
  lastDeliveryError?: string;
}

export interface BotSettings {
  radyoAdi: string;
  operationMode?: AppOperationMode;
  komutOnekleri: string[];
  otomatikDevam: boolean;
  sesAnonsDurumu: boolean;
  anonsSuresi: number;
  voiceEngine: VoiceEngine;
  ttsModel: GeminiTtsModel;
  geminiVoice: GeminiVoiceName;
  edgeVoice?: EdgeNeuralVoiceId;
  edgeRate?: number;
  edgePitch?: number;
  djStyle: string;
  autoDucking: boolean;
  jingleEnabled: boolean;
  hourlyChimeEnabled: boolean;
  hourlyAgendaEnabled?: boolean;
  autoJingleEveryNSongs?: number;
  periodicReminderMinutes: number;
  lobbyBridgeEnabled: boolean;
  lobbyToken: string;
  lobbyBotName?: string;
  lobbyUseBotPrefix?: boolean;
  autoWelcomeEnabled?: boolean;
  autoWelcomeTemplate?: string;
  autoWelcomeReturnMinutes?: number;
  lobbyAiHumorEnabled?: boolean;
  lobbyPersonalityMode?: LobbyPersonalityMode;
  lobbyAiProvider?: LobbyAiProvider;
  autoLobbyAiEnabled?: boolean;
  autoPostLobbyReplies?: boolean;
  autoSubmitLobbyReplies?: boolean;
  lobbyOrderedAnnouncements?: boolean;
  liveDjMode?: boolean;
  liveDjName?: string;
  lobbyVoiceInteractionEnabled?: boolean;
  autoLobbyCooldownSec?: number;
  ackQueuedRequestByVoice?: boolean;
  formattedLobbyMessages?: boolean;
  autoTopicStarterEnabled?: boolean;
  chatPausedByPatron?: boolean;
  wordGameEnabled?: boolean;
  patronUsername?: string;
  lobbyReplySpeed?: 'hizli' | 'normal' | 'yavas';
  lobbyReplyDelaySec?: number;
  moderationEnabled?: boolean;
  autoDeleteBadMessages?: boolean;
  autoMuteOnOffense?: boolean;
  muteDurationMinutes?: number;
  profanityWords?: string[];
  spamWindowSec?: number;
  spamMaxMessages?: number;
  musicVolume: number;
  anonsVolume: number;
  varsayilanKullanici: string;
  requestCooldownSeconds: number;
  blockDuplicateSongs: boolean;
  maxQueueSize: number;
  offlineAutoDjPool: string[];
  activePlaylistId: string;
  activeGenre: PlaylistGenre;
  playlistShuffle: boolean;
  removePlayedFromPlaylist?: boolean;
  preemptAutoPlayOnRequest: boolean;
  smartSongAnnouncement: boolean;
  aiSongAnonsEnabled: boolean;
  playlistAnonsInterval: number;
  anonsTimingMode: AnonsTimingMode;
  audioEngine: AudioEngineMode;
  yayinModuIstekBildirimi?: boolean;
  yayinModuLobiSunumu?: boolean;
  lockSingleBroadcastVoice?: boolean;
  anonsEngineMode?: AnonsEngineMode;
  anonsMinGapSeconds?: number;
  podcastOnDeskEnabled?: boolean;
  podcastAnnounceEveryNSongs?: number;
  podcastAnnounceNextSongs?: boolean;
  announcementBedEnabled?: boolean;
  announcementBedUrl?: string;
  announcementBedName?: string;
  announcementBedVolume?: number;
  announcementBedMode?: 'long_loop' | 'duck_smooth';
  announcementBedIntroDelaySec?: number;
  announcementBedRotate?: boolean;
  announcementBedActiveId?: string;
  introBedRewindEnabled?: boolean;
  stayInActivePlaylist?: boolean;
  programMuted?: boolean;
  mobileBackgroundAudioMode?: boolean;
  autoSfxInBroadcast?: boolean;
  requestCooldownMinutes?: number;
}

export interface TrackItem {
  uid: string;
  sourceType?: TrackSourceType;
  videoId: string;
  altVideoIds?: string[];
  audioPreviewUrl?: string;
  directAudioUrl?: string;
  directAudioSource?: 'soundcloud' | 'deezer' | 'spotify';
  localUrl?: string;
  fileName?: string;
  sorgu: string;
  baslik: string;
  sanatci: string;
  sarkiAdi: string;
  url: string;
  thumbnail: string;
  sure: string;
  saniye: number;
  kullanici: string;
  addedAt: string;
  isAutoDj?: boolean;
  isPlaylistTrack?: boolean;
  playlistId?: string;
  playlistEntryUid?: string;
  playlistName?: string;
  genre?: PlaylistGenre;
  likes?: number;
  armagan?: DedicationInfo;
  immediateStartNotified?: boolean;
  isLiveStream?: boolean;
  resumeAtSeconds?: number;
  skipAnnouncement?: boolean;
}

export type LogLevel = 'BİLGİ' | 'BAŞARILI' | 'UYARI' | 'HATA' | 'ANONS' | 'SOHBET';

export interface ConsoleLogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  message: string;
  sender?: string;
}

export type ActiveTab =
  | 'users'
  | 'bot'
  | 'stats'
  | 'desk'
  | 'live'
  | 'spotify'
  | 'program'
  | 'gem'
  | 'podcast'
  | 'broadcaster'
  | 'queue'
  | 'playlists'
  | 'entertainment'
  | 'announcements'
  | 'settings';

export type LiveShowStyleMode =
  | 'otomatik_karma'
  | 'espri_fikra'
  | 'hikaye_anlatici'
  | 'siir_romantik'
  | 'muzip_simarik'
  | 'sarki_eslik'
  | 'bilge_sohbet';

export type LiveHostMode = 'solo' | 'duo';

export type PodcastBroadcastMode = 'duo' | 'solo';

export type PodcastSegmentType =
  | 'opening_topic'
  | 'topic_chat'
  | 'listener_blend'
  | 'debate_flirt'
  | 'night_confession'
  | 'okey_lobby';

export type PodcastLengthPreset = 'short' | 'standard' | 'long';

export interface PodcastHostConfig {
  mode: PodcastBroadcastMode;
  stationLabel: string;
  host1Name: string;
  host1Voice: GeminiVoiceName;
  host1Persona: string;
  host2Name: string;
  host2Voice: GeminiVoiceName;
  host2Persona: string;
  soloSpeakerTarget: 'host1' | 'host2';
  ttsModel: GeminiTtsModel;
  segmentType: PodcastSegmentType;
  lengthPreset: PodcastLengthPreset;
  autoBlendQueue: boolean;
  autoPodcastEveryNSongs: number;
  duckStudioMusic: boolean;
  forwardToTransmitter: boolean;
}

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

export interface PodcastGenerationResult {
  mode: PodcastBroadcastMode;
  scriptText: string;
  lines: PodcastDialogueLine[];
  validation: PodcastValidationResult;
  usedTopic: string;
  blendedTrackTitle?: string;
  blendedMessagesCount: number;
  sfxCue?: PodcastSfxCue;
  generatedAt: string;
}

export type BroadcastServerType =
  | 'shoutcast_v2'
  | 'shoutcast_v1'
  | 'icecast2'
  | 'radiosonic';

export interface BackupServerConfigStored {
  enabled: boolean;
  failoverTimeoutSec: number;
  autoReturnToPrimary: boolean;
  serverType: BroadcastServerType;
  subProtocol: 'shoutcast' | 'icecast';
  host: string;
  port: number;
  sourcePort?: number;
  mountpoint: string;
  streamId: string;
  sourceUser: string;
  publicStreamUrl: string;
}

export type BroadcastDspProfile = 'radio_warm' | 'clean' | 'club_punch' | 'voice_clarity';

export interface BroadcastConfigStored {
  serverType: BroadcastServerType;
  subProtocol: 'shoutcast' | 'icecast';
  host: string;
  port: number;
  sourcePort?: number;
  mountpoint: string;
  streamId: string;
  sourceUser: string;
  stationName: string;
  genre: string;
  bitrate: number;
  dspProfile?: BroadcastDspProfile;
  stationUrl: string;
  publicStreamUrl: string;
  sonicApiUrl: string;
  autoSyncStudio: boolean;
  autoDuckOnBroadcast: boolean;
  autoReconnect: boolean;
  backup: BackupServerConfigStored;
}

export interface ServerListenerStats {
  online: boolean;
  listeners: number;
  peakListeners: number;
  maxListeners: number;
  bitrate: number;
  serverTitle: string;
  currentSong: string;
  autodjActive?: boolean | null;
  rawSource?: string;
  checkedAt: string;
}

export interface BroadcastEventEntry {
  id: string;
  time: string;
  level: 'info' | 'success' | 'warn' | 'error';
  text: string;
}

export interface BroadcastProfilePreset {
  id: string;
  name: string;
  serverType: BroadcastServerType;
  subProtocol: 'shoutcast' | 'icecast';
  host: string;
  port: number;
  sourcePort?: number;
  mountpoint: string;
  streamId: string;
  sourceUser: string;
  stationName: string;
  genre: string;
  bitrate: number;
  stationUrl: string;
  publicStreamUrl: string;
}

export type BroadcastRecordingMode = 'full' | 'music_only' | 'voice_only';

export interface BroadcastRecordingStatus {
  recording: boolean;
  mode: BroadcastRecordingMode;
  startedAt: string | null;
  durationSeconds: number;
  bytesRecorded: number;
  fileName: string | null;
  hasDownloadableFile: boolean;
}

export interface BroadcastBedItem {
  id: string;
  label: string;
  sourceType: 'upload' | 'url';
  sourceUrl: string;
  durationSec: number;
  createdAt: string;
}

export interface BroadcastBedStatus {
  enabled: boolean;
  hasAudio: boolean;
  activeId: string | null;
  label: string;
  sourceUrl: string;
  volume: number;
  mode: 'long_loop' | 'duck_smooth';
  introDelaySec: number;
  rotateOnEach: boolean;
  durationSec: number;
  items: BroadcastBedItem[];
}

export interface BroadcastServerSavedItem {
  id: string;
  name: string;
  serverType: BroadcastServerType;
  subProtocol: 'shoutcast' | 'icecast';
  host: string;
  port: number;
  sourcePort?: number;
  mountpoint: string;
  streamId: string;
  sourceUser: string;
  stationName: string;
  genre: string;
  bitrate: number;
  dspProfile?: BroadcastDspProfile;
  stationUrl: string;
  publicStreamUrl: string;
  sonicApiUrl: string;
  hasSourcePassword: boolean;
  hasAdminPassword: boolean;
  hasSonicApiKey: boolean;
  isActive?: boolean;
  updatedAt: string;
}

export interface BroadcastStatusSnapshot {
  state: 'idle' | 'connecting' | 'live' | 'reconnecting' | 'error';
  activeTarget: 'primary' | 'backup';
  serverType: BroadcastServerType;
  host: string;
  port: number;
  sourcePort: number;
  mountpoint: string;
  streamId: string;
  stationName: string;
  bitrate: number;
  dspProfile?: BroadcastDspProfile;
  publicStreamUrl: string;
  startedAt: string | null;
  uptimeSeconds: number;
  bytesSent: number;
  currentSong: string;
  musicSourceLabel?: string;
  audioSourceStatus: 'silence' | 'music' | 'announcing' | 'buffering';
  reconnectAttempts: number;
  lastError: string | null;
  hasSourcePassword: boolean;
  hasAdminPassword: boolean;
  hasSonicApiKey: boolean;
  backupConfigured: boolean;
  hasBackupSourcePassword: boolean;
  hasBackupAdminPassword: boolean;
  failoverElapsedSec: number;
  failoverTimeoutSec: number;
  failoverCount: number;
  lastFailoverAt: string | null;
  localMonitorListeners: number;
  bed?: BroadcastBedStatus;
  recording?: BroadcastRecordingStatus;
  activeServerId?: string | null;
  stats: ServerListenerStats | null;
  events: BroadcastEventEntry[];
}

export interface PublicTrackSummary {
  baslik: string;
  sanatci: string;
  sarkiAdi: string;
  kullanici: string;
  sure: string;
  thumbnail: string;
  isAutoDj?: boolean;
  isPlaylistTrack?: boolean;
  playlistName?: string;
  sourceType?: TrackSourceType;
  armagan?: DedicationInfo;
}

export interface PublicRadioState {
  stationName: string;
  liveDjName?: string;
  liveDjMode?: boolean;
  isPlaying: boolean;
  isAnnouncing: boolean;
  currentTrack: PublicTrackSummary | null;
  queue: PublicTrackSummary[];
  activeAnonsText: string;
  activePlaylistName?: string;
  activeGenreLabel?: string;
  streamUrl?: string;
  broadcastLive?: boolean;
  listenerCount?: number;
  activeQuiz: {
    id: string;
    question: string;
    options: string[];
    isSolved: boolean;
    winner?: string;
  } | null;
  poll: RadioPoll;
  publicLogs: ConsoleLogEntry[];
  updatedAt: string;
}

export type GemEffectCue = 'none' | 'jingle' | 'applause' | 'chime' | 'dedication';

export type GemDurationMode = 'short' | 'medium' | 'long' | 'narrative';

export interface GemPreset {
  id: string;
  name: string;
  role: string;
  systemInstruction: string;
  voiceName: GeminiVoiceName;
  ttsStyle: string;
  allowSongRecommendation: boolean;
  isBuiltin?: boolean;
  programName?: string;
  speakerLabel?: string;
  allowAudioDirectorTags?: boolean;
  allowedAudioTags?: string[];
  disableListenerMessagesByDefault?: boolean;
  chainedTopics?: boolean;
  defaultDurationMode?: GemDurationMode;
  includeSystemRulesHeader?: boolean;
  lockVoiceProfile?: boolean;
  emotionTone?: GemEmotionTone;
  dialectStyle?: GemDialectStyle;
}

export interface GemInteractionResponse {
  broadcastScript: string;
  spokenTone: string;
  directorNote: string;
  recommendedSongQuery: string;
  effectCue: GemEffectCue;
  generatedAt: string;
  fullDirectorOutput?: string;
  wordCount?: number;
  estimatedDurationSec?: number;
  chainedTopicNote?: string;
}

export interface GemHistoryEntry {
  id: string;
  gemId: string;
  gemName: string;
  instruction: string;
  result: GemInteractionResponse;
  spokenOnAir: boolean;
  queuedSong?: string;
}

export interface BroadcastShowPreset {
  id: string;
  label: string;
  hoursLabel: string;
  description: string;
  genre: PlaylistGenre;
  playlistId: string;
  gemId: string;
  voiceName: GeminiVoiceName;
  djStyle: string;
}

export type MetarenConnectionState =
  | 'disconnected'
  | 'connecting'
  | 'authenticating'
  | 'connected'
  | 'reconnecting'
  | 'error';

export type MetarenUserRank = 'admin' | 'prem' | 'member' | 'guest';

export interface MetarenOnlineUser {
  nick: string;
  rank: MetarenUserRank;
  yetki: number;
  prem: number;
  tip?: number;
  cins?: string;
  masa?: string;
  susmus?: boolean;
}

export interface MetarenWelcomeConfig {
  enabled: boolean;
  adminEnabled: boolean;
  premEnabled: boolean;
  memberEnabled: boolean;
  guestEnabled: boolean;
  template: string;
  cooldownMinutes: number;
  announceScores: boolean;
}

export type MetarenPresenceMode = 'online' | 'busy' | 'away';

export interface MetarenTableSeat {
  nick: string;
  seatType: 'empty' | 'player' | 'robot';
}

export interface MetarenTableInfo {
  no: string;
  displayNo: string;
  points: string;
  isDuel: boolean;
  duelPoints: string;
  isPaired: boolean;
  isPrivate: boolean;
  chatLocked: boolean;
  spectatorsLocked: boolean;
  spectatorCount: number;
  status: 'waiting' | 'playing';
  seats: MetarenTableSeat[];
}

export interface MetarenPrivateMessage {
  id: string;
  direction: 'in' | 'out';
  peerNick: string;
  rank?: MetarenUserRank;
  text: string;
  time: string;
  timestamp: string;
}

export interface MetarenIntelRecord {
  id: string;
  kind:
    | 'ip'
    | 'same_ip'
    | 'browser'
    | 'login_time'
    | 'idle_time'
    | 'clone_scan'
    | 'moderation'
    | 'table_state'
    | 'system';
  targetNick?: string;
  title: string;
  detail: string;
  time: string;
}

export interface MetarenTournamentEvent {
  id: string;
  kind: 'status' | 'match' | 'notice' | 'event' | 'message';
  title: string;
  detail: string;
  time: string;
}

export interface MetarenModuleConfig {
  privateSongRequestEnabled: boolean;
  privateAiReplyEnabled: boolean;
  tableChatListenEnabled: boolean;
  tournamentAnnounceEnabled: boolean;
  autoFloodGuardEnabled: boolean;
  floodMaxMessages: number;
  floodWindowSec: number;
  autoMuteMinutes: number;
  botPresenceMode: MetarenPresenceMode;
  botPresenceNote: string;
  autoPrivateWelcomeEnabled?: boolean;
  privateWelcomeTemplate?: string;
  autoPresenceSyncEnabled?: boolean;
  autoPrivateRequestAckEnabled?: boolean;
}

export interface MetarenEventEntry {
  id: string;
  time: string;
  kind:
    | 'system'
    | 'lobby_in'
    | 'lobby_out'
    | 'private_in'
    | 'table_in'
    | 'join'
    | 'leave'
    | 'score'
    | 'global'
    | 'intel'
    | 'tournament'
    | 'error';
  user?: string;
  text: string;
}

export interface MetarenStatusSnapshot {
  siteId?: string;
  siteLabel?: string;
  syncOutbound?: boolean;
  state: MetarenConnectionState;
  connected: boolean;
  wssUrl: string;
  botNick: string;
  finger?: string;
  hasUserHash: boolean;
  autoReconnect: boolean;
  autoConnectOnBoot?: boolean;
  reconnectAttempts: number;
  pingMs: number | null;
  connectedAt: string | null;
  lastMessageAt: string | null;
  lastError: string | null;
  sentCount: number;
  receivedCount: number;
  roomTopic: string;
  isDj: boolean;
  adminLevel: number;
  radioUrl: string;
  lobbyChatLocked: boolean;
  onlineCounts: {
    total: number;
    admins: number;
    premiums: number;
    members: number;
    guests: number;
  };
  onlineUsers: MetarenOnlineUser[];
  tables: MetarenTableInfo[];
  privateMessages: MetarenPrivateMessage[];
  intelLogs: MetarenIntelRecord[];
  tournamentEvents: MetarenTournamentEvent[];
  welcomeConfig: MetarenWelcomeConfig;
  modules: MetarenModuleConfig;
  events: MetarenEventEntry[];
}

export interface MetarenSiteSummary {
  siteId: string;
  label: string;
  syncOutbound: boolean;
  state: MetarenConnectionState;
  connected: boolean;
  wssUrl: string;
  botNick: string;
  hasUserHash: boolean;
  autoConnectOnBoot?: boolean;
  onlineTotal: number;
  pingMs: number | null;
  lastError: string | null;
}

export interface MetarenMultiSiteState {
  activeSiteId: string;
  sites: MetarenSiteSummary[];
  snapshots?: Record<string, MetarenStatusSnapshot>;
}

export type BroadcastScheduleMode = '24_7_slots' | 'daily_window';

export interface BroadcastScheduleSlot {
  id: string;
  label: string;
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  days: number[]; // 0=Pazar ... 6=Cumartesi
  genre: PlaylistGenre;
  playlistId: string;
  gemId?: string;
  voiceName: GeminiVoiceName;
  edgeVoice?: EdgeNeuralVoiceId;
  djStyle: string;
  openingScript?: string;
  closingScript?: string;
  announceTransition: boolean;
  enabled: boolean;
}

export interface BroadcastAutoScheduleConfig {
  enabled: boolean;
  mode: BroadcastScheduleMode;
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  activeDays: number[]; // 0=Pazar ... 6=Cumartesi
  closingWarningMinutes: number;
  autoStartBroadcast: boolean;
  autoStopAtEnd: boolean;
  announceInLobby: boolean;
  openingAnnouncement: string;
  closingWarningAnnouncement: string;
  closingAnnouncement: string;
  slots: BroadcastScheduleSlot[];
}

export interface RequestFilterConfig {
  blacklistTerms: string[];
  songRepeatCooldownMinutes: number;
  maxRequestsPerUserPerHour: number;
}

export interface RequestHistoryRecord {
  id: string;
  query: string;
  title: string;
  artist: string;
  song: string;
  requester: string;
  timestamp: string;
  createdAtMs: number;
  hasDedication?: boolean;
  status: 'accepted' | 'blocked';
  reason?: string;
}

export type ScheduledTemplateCategory =
  | 'sponsor'
  | 'hosgeldin'
  | 'turnuva'
  | 'ozel_gun'
  | 'kapanis'
  | 'genel';

export interface ScheduledAnnouncementTemplate {
  id: string;
  title: string;
  category: ScheduledTemplateCategory;
  text: string;
  enabled: boolean;
  repeatEveryMinutes: number; // 0 = disabled
  everyNSongs: number; // 0 = disabled
  triggerTime?: string; // optional exact HH:MM
  playJingle: boolean;
  sendToLobby: boolean;
  playCount: number;
  lastPlayedAt?: string;
  lastPlayedAtMs?: number;
}

export type HealthIncidentKind =
  | 'silence'
  | 'anons_delay'
  | 'drop'
  | 'recovery'
  | 'error'
  | 'schedule';

export interface HealthIncidentEntry {
  id: string;
  timestamp: string;
  kind: HealthIncidentKind;
  severity: 'info' | 'warn' | 'error';
  message: string;
}

export interface BroadcastHealthState {
  silenceEvents: number;
  anonsDelayEvents: number;
  dropEvents: number;
  recoveryCount: number;
  lastIncidentAt: string | null;
  lastAnonsLatencyMs: number;
  avgAnonsLatencyMs: number;
  anonsCount: number;
  autoRecoveryEnabled: boolean;
  silenceThresholdSec: number;
  incidents: HealthIncidentEntry[];
}

export interface WeeklyScoreArchive {
  id: string;
  weekLabel: string;
  archivedAt: string;
  topWinners: Array<{ name: string; points: number }>;
  totalPlayers: number;
  totalPoints: number;
  announced: boolean;
}

export type SpotifyPlayMode = 'sequential' | 'shuffle';
export type SpotifyRepeatMode = 'none' | 'list' | 'track';
export type TimedBroadcastAfterAction =
  | 'stop'
  | 'next_spotify_playlist'
  | 'studio_playlist';

export interface SpotifySavedPlaylist {
  id: string;
  name: string;
  url: string;
  entityType: 'track' | 'album' | 'playlist';
  thumbnail?: string;
  createdAt: string;
  totalSourceCount?: number;
  tracks: PlaylistEntry[];
}

export interface SpotifyPlayerConfig {
  playMode: SpotifyPlayMode;
  repeatMode: SpotifyRepeatMode;
  smartArtistSpread: boolean;
  audioOnlyLock: boolean;
  announceEveryNSongs: number;
  skipFirstAnnouncement: boolean;
  announceInLobby: boolean;
  removePlayedTracks: boolean;
  crossfadeEnabled: boolean;
  autoContinueNextPlaylist: boolean;
}

export interface TimedBroadcastConfig {
  enabled: boolean;
  durationMinutes: number;
  songLimit: number;
  endsAtMs: number | null;
  songsRemaining: number | null;
  fadeOutBeforeStop: boolean;
  speakClosingAnnouncement: boolean;
  closingText: string;
  afterFinishAction: TimedBroadcastAfterAction;
}


