import { useCallback, useEffect, useRef, useState } from 'react';
import { AnnouncementsView } from './components/AnnouncementsView';
import { StatsPanel } from './components/StatsPanel';
import { UsersPanel } from './components/UsersPanel';
import { AuthGate } from './components/AuthGate';
import { BroadcastDesk } from './components/BroadcastDesk';
import { BroadcasterView } from './components/BroadcasterView';
import { EntertainmentView } from './components/EntertainmentView';
import { GemStudioView } from './components/GemStudioView';
import { ListenerFrameView } from './components/ListenerFrameView';
import { ListenerPopupView } from './components/ListenerPopupView';
import { LiveStudioView } from './components/LiveStudioView';
import { LocalAudioDeck } from './components/LocalAudioDeck';
import { PersistentPlayerDock } from './components/PersistentPlayerDock';
import { PlaylistsView } from './components/PlaylistsView';
import { PodcastStudioView } from './components/PodcastStudioView';
import { ProgramScheduleView } from './components/ProgramScheduleView';
import { QueueView } from './components/QueueView';
import { SettingsCodeView } from './components/SettingsCodeView';
import { SpotifyPlayerView } from './components/SpotifyPlayerView';
import { TopBar } from './components/TopBar';
import { YouTubeDeck, YTPlayerInstance } from './components/YouTubeDeck';
import { sanitizeRespectfulTurkish } from './constants/audioDirector';
import {
  DEFAULT_ANONS,
  DEFAULT_BROADCAST_CONFIG,
  DEFAULT_GEM_PRESETS,
  DEFAULT_PLAYLISTS,
  DEFAULT_PODCAST_CONFIG,
  DEFAULT_POLL,
  DEFAULT_SETTINGS,
  GENRE_OPTIONS,
  LOBBY_PERSONALITY_MODES,
} from './constants/defaults';
import {
  ActiveTab,
  AgendaCategory,
  AgendaResult,
  AnonsKey,
  AnonsTemplates,
  AppOperationMode,
  AudioEngineMode,
  AudioPlaybackState,
  BackupServerConfigStored,
  BotSettings,
  BridgeHeartbeatStatus,
  BroadcastAutoScheduleConfig,
  BroadcastConfigStored,
  BroadcastHealthState,
  BroadcastScheduleSlot,
  BroadcastShowPreset,
  BroadcastStatusSnapshot,
  ConsoleLogEntry,
  DedicationInfo,
  DjTalkResult,
  EdgeNeuralVoiceId,
  FortuneResult,
  FortuneType,
  GemDurationMode,
  GemEffectCue,
  GemHistoryEntry,
  GemInteractionResponse,
  GemPreset,
  GeminiVoiceName,
  HealthIncidentKind,
  HoroscopeResult,
  ListenerMessage,
  ListenerProfile,
  LobbyChatEntry,
  LobbyEventKind,
  LobbyPersonalityMode,
  LobbyReplyEntry,
  LogLevel,
  MetarenMultiSiteState,
  MetarenStatusSnapshot,
  PendingVoiceIntro,
  PlaylistEntry,
  ModerationEventEntry,
  MutedUserEntry,
  PlaylistGenre,
  PodcastBroadcastMode,
  PodcastGenerationResult,
  PodcastHostConfig,
  PodcastValidationResult,
  PoolStatusSnapshot,
  QuizQuestion,
  RadioPlaylist,
  RadioPoll,
  RequestFilterConfig,
  RequestHistoryRecord,
  ScheduledAnnouncementTemplate,
  SpotifyPlayerConfig,
  SpotifySavedPlaylist,
  TimedBroadcastConfig,
  TrackItem,
  VoiceClipCategory,
  VoiceClipItem,
  VoiceEngine,
  WeeklyScoreArchive,
} from './types/radio';
import {
  DEFAULT_SPOTIFY_CONFIG,
  DEFAULT_TIMED_BROADCAST_CONFIG,
  smartShuffleTracks,
} from './utils/spotifyHelpers';
import {
  appendHealthIncident,
  buildWeeklyArchiveFromScoreboard,
  checkRequestBlacklist,
  DEFAULT_ANNOUNCEMENT_TEMPLATES,
  DEFAULT_AUTO_SCHEDULE_CONFIG,
  DEFAULT_HEALTH_STATE,
  DEFAULT_REQUEST_FILTER_CONFIG,
  findDuplicateRequestInFlow,
  formatScheduleTemplate,
  formatWeeklyChampionsAnnouncement,
  getActiveScheduleSlot,
  isWithinDailyBroadcastWindow,
  minutesUntilTime,
  normalizeStrictArtistKey,
  normalizeStrictQueryKey,
  normalizeStrictSongKey,
} from './utils/broadcastProgram';
import { apiFetch, clearAuthSession, installAuthFetchInterceptor } from './utils/authSession';
import {
  cleanArtistAndSongTitle,
  composeRichSongPresentation,
  getGenreDjStyle,
} from './utils/anonsComposer';
import {
  cleanLobbyNickname,
  extractInlineDedicationFromRequest,
  extractRequestQuery,
  formatAnons,
  generateSessionReportTxt,
  matchBotMention,
  normalizeTurkishLower,
  nowTimeStr,
  parseChatInput,
  parseDedicationCommand,
  parseLobbyBotCommand,
  parseMessageCommand,
  resolveEffectiveBotName,
} from './utils/botHelpers';
import {
  buildDailyQuoteReply,
  buildHospitalityReply,
  buildLobbyPoemReply,
  buildLoveCompatibilityReply,
  buildPlayfulRoastReply,
  TreatItemKind,
} from './utils/lobbyModules';
import { buildEntriesFromLocalFiles } from './utils/localAudio';
import { deleteLocalTrackBlob, loadAllLocalTrackObjectUrls } from './utils/localAudioDb';
import {
  detectProfanity,
  detectSpam,
  hasRealNicknameLetters,
  isLikelySystemLine,
  isUserCurrentlyMuted,
  SpamTrackerEntry,
} from './utils/moderation';
import {
  BroadcastAwarenessPhase,
  buildDynamicWelcomeMessage,
  buildSmartLobbyTopic,
  buildWittyDeflectionReply,
  createTruthOrDarePrompt,
  detectProvocativeOrNsfwBait,
  evaluateWordBuilderInput,
  evaluateWordChainInput,
  evaluateWouldYouRatherVote,
  formatLobbyMessage,
  formatWordGameStopSummary,
  isTooSimilarReply,
  LobbyGameState,
  startWordBuilderGame,
  startWordChainGame,
  startWouldYouRatherGame,
} from './utils/lobbyEntertainment';
import { analyzeLobbySentiment, LobbySentimentResult } from './utils/lobbySentiment';
import {
  LobbySilenceAnalysis,
  scanLobbySilence,
} from './utils/lobbySilenceMonitor';
import {
  analyzeListenerPersonality,
  buildMemoryRecognitionHint,
  buildMemorySummaryCard,
  extractMemorableFactsFromChat,
  inferGenresFromSongTitle,
} from './utils/lobbyMemoryMapper';
import { isPatronUser, parsePatronDirective } from './utils/patronCommands';
import {
  applyTournamentOutcomeToScoreboard,
  buildTournamentOutcomeInteraction,
  buildTournamentReaction,
  detectTournamentOrMatchEvent,
  TournamentMatchEvent,
} from './utils/lobbyTournamentTracker';
import { playSoundEffect, setSoundboardMuted, SoundEffectType } from './utils/soundboard';
import {
  evaluateCommandForOperationMode,
  isBroadcastModuleEnabled,
  isLobbyChatModuleEnabled,
  resolveOperationMode,
} from './utils/operationMode';
import {
  playAudioBlobAnnouncement,
  playPreSynthesizedAudio,
  playVoiceAnnouncement,
  preStartClientBedLoop,
  setClientBedAudioConfig,
  setProgramAudioMuted,
  stopActiveAnnouncement,
  synthesizeSpeechAudio,
} from './utils/speechPlayer';
import {
  createBackgroundInterval,
  setBackgroundAudioKeepAlive,
  unlockAudioPlayback,
  updateMediaSession,
} from './utils/backgroundAudio';
import {
  deleteVoiceClipFromDb,
  getVoiceClipBlob,
  listVoiceClipsFromDb,
  probeAudioBlobDuration,
  saveVoiceClipToDb,
} from './utils/voiceClipsDb';

const STORAGE_SETTINGS_KEY = 'okeysin_dj_settings_v3';
const STORAGE_ANONS_KEY = 'okeysin_dj_anons_v3';
const STORAGE_MESSAGES_KEY = 'okeysin_dj_messages_v1';
const STORAGE_SCORES_KEY = 'okeysin_dj_scores_v1';
const STORAGE_PLAYLISTS_KEY = 'okeysin_dj_playlists_v1';
const STORAGE_PLAYLIST_CURSORS_KEY = 'okeysin_dj_playlist_cursors_v1';
const STORAGE_BROADCAST_KEY = 'okeysin_dj_broadcast_v1';
const STORAGE_PODCAST_KEY = 'okeysin_dj_podcast_v1';
const STORAGE_GEMS_KEY = 'okeysin_dj_gems_v1';
const STORAGE_ACTIVE_GEM_KEY = 'okeysin_dj_active_gem_v1';
const STORAGE_AUTO_GEM_INTERVAL_KEY = 'okeysin_dj_auto_gem_n_v1';
const STORAGE_LISTENER_PROFILES_KEY = 'okeysin_dj_listener_profiles_v1';
const STORAGE_MUTED_USERS_KEY = 'okeysin_dj_muted_users_v1';
const STORAGE_AUTO_SCHEDULE_KEY = 'okeysin_dj_auto_schedule_v1';
const STORAGE_REQUEST_FILTER_KEY = 'okeysin_dj_request_filter_v1';
const STORAGE_REQUEST_HISTORY_KEY = 'okeysin_dj_request_history_v1';
const STORAGE_SCHEDULED_TEMPLATES_KEY = 'okeysin_dj_scheduled_templates_v1';
const STORAGE_HEALTH_STATE_KEY = 'okeysin_dj_health_state_v1';
const STORAGE_WEEKLY_ARCHIVES_KEY = 'okeysin_dj_weekly_archives_v1';
const STORAGE_SPOTIFY_PLAYLISTS_KEY = 'okeysin_dj_spotify_playlists_v1';
const STORAGE_SPOTIFY_ACTIVE_ID_KEY = 'okeysin_dj_spotify_active_id_v1';
const STORAGE_SPOTIFY_CONFIG_KEY = 'okeysin_dj_spotify_config_v1';
const STORAGE_TIMED_BROADCAST_KEY = 'okeysin_dj_timed_broadcast_v1';

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback)) {
      return (Array.isArray(parsed) ? parsed : fallback) as T;
    }
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

interface AdminStudioProps {
  adminUsername: string;
  authMode: 'env' | 'local_setup';
  onUpdateAdminUsername: (username: string) => void;
  onLogout: () => void;
}

function normalizePlaylistDedupeText(raw: string): string {
  return raw
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')
    .replace(/\b(official|video|audio|lyrics|hd|4k|hq|klip|remix)\b/gi, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function getPlaylistEntryDedupeKey(entry: PlaylistEntry): string {
  if (entry.videoId && entry.videoId.trim()) {
    return `yt:${entry.videoId.trim().toLowerCase()}`;
  }
  if (entry.sourceType === 'local') {
    const locId = entry.fileName || entry.sarkiAdi || entry.baslik || entry.uid;
    return `loc:${normalizePlaylistDedupeText(locId) || locId.toLowerCase()}`;
  }
  if (entry.isLiveStream) {
    return `live:${(entry.directAudioUrl || entry.url || entry.baslik).trim().toLowerCase()}`;
  }
  const combined =
    entry.sanatci && entry.sarkiAdi
      ? `${entry.sanatci} ${entry.sarkiAdi}`
      : entry.baslik || entry.sorgu || '';
  const norm = normalizePlaylistDedupeText(combined);
  return norm ? `song:${norm}` : `uid:${entry.uid}`;
}

function dedupePlaylistEntries(entries: PlaylistEntry[]): PlaylistEntry[] {
  const seen = new Set<string>();
  const out: PlaylistEntry[] = [];
  for (const entry of entries) {
    const primaryKey = getPlaylistEntryDedupeKey(entry);
    const titleFallback = normalizePlaylistDedupeText(
      entry.sanatci && entry.sarkiAdi ? `${entry.sanatci} ${entry.sarkiAdi}` : entry.baslik || ''
    );
    const titleKey = titleFallback ? `song:${titleFallback}` : '';
    if (seen.has(primaryKey) || (titleKey && !entry.isLiveStream && seen.has(titleKey))) {
      continue;
    }
    seen.add(primaryKey);
    if (titleKey && !entry.isLiveStream) seen.add(titleKey);
    out.push(entry);
  }
  return out;
}

function AdminStudio({
  adminUsername,
  authMode,
  onUpdateAdminUsername,
  onLogout,
}: AdminStudioProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('desk');
  const [allowedTabs, setAllowedTabs] = useState<string[]>();
  const [access, setAccess] = useState<{ daysLeft: number | null; isAdmin: boolean; showCode: boolean }>();
  useEffect(() => {
    fetch('/api/access/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((a) => { if (a) { setAllowedTabs(a.tabs); setAccess(a); } })
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (allowedTabs?.length && !allowedTabs.includes(activeTab)) setActiveTab(allowedTabs[0] as ActiveTab);
  }, [allowedTabs, activeTab]);
  const [settings, setSettings] = useState<BotSettings>(() => {
    const loaded = loadStored(STORAGE_SETTINGS_KEY, DEFAULT_SETTINGS);
    if ((loaded.voiceEngine as string) === 'turbo_hybrid') {
      return { ...loaded, voiceEngine: 'gemini' };
    }
    return loaded;
  });
  const [anons, setAnons] = useState<AnonsTemplates>(() =>
    loadStored(STORAGE_ANONS_KEY, DEFAULT_ANONS)
  );

  const [playlists, setPlaylists] = useState<RadioPlaylist[]>(() => {
    const stored = loadStored<RadioPlaylist[]>(STORAGE_PLAYLISTS_KEY, DEFAULT_PLAYLISTS);
    // Ensure system playlists are always available if missing & deduplicate entries cleanly
    const existingIds = new Set(stored.map((p) => p.id));
    const missingDefaults = DEFAULT_PLAYLISTS.filter((d) => !existingIds.has(d.id));
    return [...stored, ...missingDefaults].map((pl) => ({
      ...pl,
      tracks: dedupePlaylistEntries(pl.tracks || []),
    }));
  });
  const [playlistCursors, setPlaylistCursors] = useState<Record<string, number>>(() =>
    loadStored<Record<string, number>>(STORAGE_PLAYLIST_CURSORS_KEY, {})
  );
  const [isPlaylistGenerating, setIsPlaylistGenerating] = useState(false);

  const [currentTrack, setCurrentTrack] = useState<TrackItem | null>(null);
  const [queue, setQueue] = useState<TrackItem[]>([]);
  const [history, setHistory] = useState<TrackItem[]>([]);
  const [listenerMessages, setListenerMessages] = useState<ListenerMessage[]>(() =>
    loadStored<ListenerMessage[]>(STORAGE_MESSAGES_KEY, [])
  );
  const [scoreboard, setScoreboard] = useState<Record<string, number>>(() =>
    loadStored<Record<string, number>>(STORAGE_SCORES_KEY, {})
  );
  const [activeQuiz, setActiveQuiz] = useState<QuizQuestion | null>(null);
  const [poll, setPoll] = useState<RadioPoll>(DEFAULT_POLL);
  const [lastLuckyWinner, setLastLuckyWinner] = useState<string | null>(null);
  const [lobbyConnected, setLobbyConnected] = useState(false);
  const [bridgeHeartbeat, setBridgeHeartbeat] = useState<BridgeHeartbeatStatus>({
    connected: false,
  });
  const [metarenStatus, setMetarenStatus] = useState<MetarenStatusSnapshot | null>(null);
  const [metarenMultiSite, setMetarenMultiSite] = useState<MetarenMultiSiteState | null>(null);
  const [bridgeReconnectNonce, setBridgeReconnectNonce] = useState(0);
  const [listenerProfiles, setListenerProfiles] = useState<Record<string, ListenerProfile>>(() =>
    loadStored<Record<string, ListenerProfile>>(STORAGE_LISTENER_PROFILES_KEY, {})
  );
  const [lobbyChatFeed, setLobbyChatFeed] = useState<LobbyChatEntry[]>([]);
  const [lobbyReplies, setLobbyReplies] = useState<LobbyReplyEntry[]>([]);
  const [lobbyGame, setLobbyGame] = useState<LobbyGameState | null>(null);
  const [lobbySilenceAnalysis, setLobbySilenceAnalysis] = useState<LobbySilenceAnalysis>(() =>
    scanLobbySilence([])
  );
  const [lobbySentiment, setLobbySentiment] = useState<LobbySentimentResult>(() =>
    analyzeLobbySentiment([])
  );
  const [tournamentEvents, setTournamentEvents] = useState<TournamentMatchEvent[]>([]);
  const [isLobbyAiReplying, setIsLobbyAiReplying] = useState(false);
  const [mutedUsers, setMutedUsers] = useState<Record<string, MutedUserEntry>>(() =>
    loadStored<Record<string, MutedUserEntry>>(STORAGE_MUTED_USERS_KEY, {})
  );
  const [moderationLog, setModerationLog] = useState<ModerationEventEntry[]>([]);
  const [poolStatus, setPoolStatus] = useState<PoolStatusSnapshot | null>(null);
  const [isPoolLoading, setIsPoolLoading] = useState(false);

  const [autoSchedule, setAutoSchedule] = useState<BroadcastAutoScheduleConfig>(() => {
    const loaded = loadStored<BroadcastAutoScheduleConfig>(
      STORAGE_AUTO_SCHEDULE_KEY,
      DEFAULT_AUTO_SCHEDULE_CONFIG
    );
    return {
      ...DEFAULT_AUTO_SCHEDULE_CONFIG,
      ...loaded,
      slots: Array.isArray(loaded.slots) && loaded.slots.length > 0
        ? loaded.slots
        : DEFAULT_AUTO_SCHEDULE_CONFIG.slots,
      activeDays: Array.isArray(loaded.activeDays) && loaded.activeDays.length > 0
        ? loaded.activeDays
        : DEFAULT_AUTO_SCHEDULE_CONFIG.activeDays,
    };
  });
  const [requestFilter, setRequestFilter] = useState<RequestFilterConfig>(() => {
    const loaded = loadStored<RequestFilterConfig>(
      STORAGE_REQUEST_FILTER_KEY,
      DEFAULT_REQUEST_FILTER_CONFIG
    );
    return {
      ...DEFAULT_REQUEST_FILTER_CONFIG,
      ...loaded,
      blacklistTerms: Array.isArray(loaded.blacklistTerms) ? loaded.blacklistTerms : [],
    };
  });
  const [requestHistory, setRequestHistory] = useState<RequestHistoryRecord[]>(() =>
    loadStored<RequestHistoryRecord[]>(STORAGE_REQUEST_HISTORY_KEY, [])
  );
  const [scheduledTemplates, setScheduledTemplates] = useState<ScheduledAnnouncementTemplate[]>(() =>
    loadStored<ScheduledAnnouncementTemplate[]>(
      STORAGE_SCHEDULED_TEMPLATES_KEY,
      DEFAULT_ANNOUNCEMENT_TEMPLATES
    )
  );
  const [healthState, setHealthState] = useState<BroadcastHealthState>(() => ({
    ...DEFAULT_HEALTH_STATE,
    ...loadStored<BroadcastHealthState>(STORAGE_HEALTH_STATE_KEY, DEFAULT_HEALTH_STATE),
  }));
  const [weeklyArchives, setWeeklyArchives] = useState<WeeklyScoreArchive[]>(() =>
    loadStored<WeeklyScoreArchive[]>(STORAGE_WEEKLY_ARCHIVES_KEY, [])
  );
  const [spotifyPlaylists, setSpotifyPlaylists] = useState<SpotifySavedPlaylist[]>(() =>
    loadStored<SpotifySavedPlaylist[]>(STORAGE_SPOTIFY_PLAYLISTS_KEY, [])
  );
  const [activeSpotifyPlaylistId, setActiveSpotifyPlaylistId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_SPOTIFY_ACTIVE_ID_KEY) || '';
    } catch {
      return '';
    }
  });
  const [spotifyConfig, setSpotifyConfig] = useState<SpotifyPlayerConfig>(() => ({
    ...DEFAULT_SPOTIFY_CONFIG,
    ...loadStored<SpotifyPlayerConfig>(STORAGE_SPOTIFY_CONFIG_KEY, DEFAULT_SPOTIFY_CONFIG),
  }));
  const [timedBroadcast, setTimedBroadcast] = useState<TimedBroadcastConfig>(() => {
    const loaded = {
      ...DEFAULT_TIMED_BROADCAST_CONFIG,
      ...loadStored<TimedBroadcastConfig>(STORAGE_TIMED_BROADCAST_KEY, DEFAULT_TIMED_BROADCAST_CONFIG),
    };
    // Clear expired wall-clock timer after reload
    if (loaded.enabled && loaded.endsAtMs && loaded.endsAtMs <= Date.now()) {
      return { ...loaded, enabled: false, endsAtMs: null, songsRemaining: null };
    }
    return loaded;
  });
  const [isSpotifyLoading, setIsSpotifyLoading] = useState(false);
  const [spotifyError, setSpotifyError] = useState<string | null>(null);
  const [isSpotifySessionActive, setIsSpotifySessionActive] = useState(false);

  const spotifyPlaylistsRef = useRef(spotifyPlaylists);
  spotifyPlaylistsRef.current = spotifyPlaylists;
  const activeSpotifyPlaylistIdRef = useRef(activeSpotifyPlaylistId);
  activeSpotifyPlaylistIdRef.current = activeSpotifyPlaylistId;
  const spotifyConfigRef = useRef(spotifyConfig);
  spotifyConfigRef.current = spotifyConfig;
  const timedBroadcastRef = useRef(timedBroadcast);
  timedBroadcastRef.current = timedBroadcast;
  const isSpotifySessionActiveRef = useRef(isSpotifySessionActive);
  isSpotifySessionActiveRef.current = isSpotifySessionActive;
  const spotifyQueueOrderRef = useRef<string[]>([]);
  const spotifyCursorRef = useRef<number>(0);
  const spotifySongsPlayedRef = useRef<number>(0);
  const timedFinishInFlightRef = useRef<boolean>(false);
  const spotifyAdvanceRef = useRef<(direction: 'next' | 'prev', fromTrackEnd?: boolean) => Promise<void>>(
    async () => {}
  );

  const autoScheduleRef = useRef(autoSchedule);
  autoScheduleRef.current = autoSchedule;
  const requestFilterRef = useRef(requestFilter);
  requestFilterRef.current = requestFilter;
  const requestHistoryRef = useRef(requestHistory);
  requestHistoryRef.current = requestHistory;
  const scheduledTemplatesRef = useRef(scheduledTemplates);
  scheduledTemplatesRef.current = scheduledTemplates;
  const healthStateRef = useRef(healthState);
  healthStateRef.current = healthState;

  const lastAppliedSlotIdRef = useRef<string | null>(null);
  const lastDailyOpenKeyRef = useRef<string>('');
  const lastDailyWarnKeyRef = useRef<string>('');
  const lastDailyCloseKeyRef = useRef<string>('');
  const lastTemplateMinuteKeyRef = useRef<Record<string, string>>({});
  const songsPlayedSinceStartRef = useRef<number>(0);
  const lastSilenceCheckElapsedRef = useRef<{ sec: number; atMs: number; uid: string }>({
    sec: 0,
    atMs: Date.now(),
    uid: '',
  });
  const prevBroadcastStateRef = useRef<string>('idle');
  const scheduleStopRef = useRef<() => void>(() => {});
  const scheduleResumeRef = useRef<() => Promise<void>>(async () => {});
  const scheduleAdvanceRef = useRef<() => void>(() => {});
  const scheduleLobbyReplyRef = useRef<(text: string, kind: string) => void>(() => {});

  const [broadcastConfig, setBroadcastConfig] = useState<BroadcastConfigStored>(() => {
    const loaded = loadStored(STORAGE_BROADCAST_KEY, DEFAULT_BROADCAST_CONFIG);
    return {
      ...DEFAULT_BROADCAST_CONFIG,
      ...loaded,
      backup: {
        ...DEFAULT_BROADCAST_CONFIG.backup,
        ...(loaded.backup || {}),
      },
    };
  });
  const [sourcePassword, setSourcePassword] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [backupSourcePassword, setBackupSourcePassword] = useState('');
  const [backupAdminPassword, setBackupAdminPassword] = useState('');
  const [sonicApiKey, setSonicApiKey] = useState('');
  const [broadcastStatus, setBroadcastStatus] = useState<BroadcastStatusSnapshot | null>(null);
  const [isBroadcastBusy, setIsBroadcastBusy] = useState(false);
  const [isBroadcastTesting, setIsBroadcastTesting] = useState(false);
  const [isBackupTesting, setIsBackupTesting] = useState(false);
  const [broadcastTestMsg, setBroadcastTestMsg] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [backupTestMsg, setBackupTestMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [suggestedBroadcastPort, setSuggestedBroadcastPort] = useState<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isStartingBroadcast, setIsStartingBroadcast] = useState(false);
  const [audioPlaybackState, setAudioPlaybackState] = useState<AudioPlaybackState>('idle');
  const [audioUnlockTick, setAudioUnlockTick] = useState(0);
  const [isStopped, setIsStopped] = useState(false);
  const [isAnnouncing, setIsAnnouncing] = useState(false);
  const [isMicDucking, setIsMicDucking] = useState(false);
  const isMicDuckingRef = useRef(false);
  isMicDuckingRef.current = isMicDucking;
  const [liveDuckRatio, setLiveDuckRatio] = useState(0.18);
  const [liveDuckFadeProfile, setLiveDuckFadeProfile] = useState<'yumusak' | 'dengeli' | 'hizli'>('yumusak');
  const [liveStudioVisited, setLiveStudioVisited] = useState(false);
  const [liveExclusiveLockActive, setLiveExclusiveLockActive] = useState(false);
  const liveExclusiveLockActiveRef = useRef(false);
  liveExclusiveLockActiveRef.current = liveExclusiveLockActive;
  const handleLiveDeskDuckChange = useCallback(
    (ducking: boolean, duckLevelRatio?: number, fadeProfile?: 'yumusak' | 'dengeli' | 'hizli') => {
      setIsMicDucking(ducking);
      if (typeof duckLevelRatio === 'number' && Number.isFinite(duckLevelRatio)) {
        setLiveDuckRatio(Math.max(0.05, Math.min(0.8, duckLevelRatio)));
      }
      if (fadeProfile === 'yumusak' || fadeProfile === 'dengeli' || fadeProfile === 'hizli') {
        setLiveDuckFadeProfile(fadeProfile);
      }
    },
    []
  );
  useEffect(() => {
    if (activeTab === 'live' && !liveStudioVisited) {
      setLiveStudioVisited(true);
    }
  }, [activeTab, liveStudioVisited]);
  const [isSearching, setIsSearching] = useState(false);
  const [isAutoDjLoading, setIsAutoDjLoading] = useState(false);
  const [isHoroscopeLoading, setIsHoroscopeLoading] = useState(false);
  const [isFortuneLoading, setIsFortuneLoading] = useState(false);
  const [isDjTalkLoading, setIsDjTalkLoading] = useState(false);
  const [isAgendaLoading, setIsAgendaLoading] = useState(false);
  const [isQuizLoading, setIsQuizLoading] = useState(false);
  const [podcastConfig, setPodcastConfig] = useState<PodcastHostConfig>(() =>
    loadStored(STORAGE_PODCAST_KEY, DEFAULT_PODCAST_CONFIG)
  );
  const [isPodcastGenerating, setIsPodcastGenerating] = useState(false);
  const [isPodcastSynthesizing, setIsPodcastSynthesizing] = useState(false);
  const [isPodcastPlayingOnAir, setIsPodcastPlayingOnAir] = useState(false);
  const [latestPodcastGen, setLatestPodcastGen] = useState<PodcastGenerationResult | null>(null);
  const [latestPodcastAudio, setLatestPodcastAudio] = useState<{
    audioBase64: string;
    mimeType: string;
  } | null>(null);
  const [podcastStatusBanner, setPodcastStatusBanner] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [latestHoroscope, setLatestHoroscope] = useState<HoroscopeResult | null>(null);
  const [latestFortune, setLatestFortune] = useState<FortuneResult | null>(null);
  const [latestAgenda, setLatestAgenda] = useState<AgendaResult | null>(null);
  const [voiceClips, setVoiceClips] = useState<VoiceClipItem[]>([]);
  const [pendingVoiceIntro, setPendingVoiceIntro] = useState<PendingVoiceIntro | null>(null);
  const [gems, setGems] = useState<GemPreset[]>(() => {
    const stored = loadStored<GemPreset[]>(STORAGE_GEMS_KEY, DEFAULT_GEM_PRESETS);
    const defaultById = new Map(DEFAULT_GEM_PRESETS.map((d) => [d.id, d]));
    const hydratedStored = stored.map((g) => {
      const def = defaultById.get(g.id);
      if (!def) return g;
      return {
        ...def,
        ...g,
        isBuiltin: def.isBuiltin ?? g.isBuiltin,
        programName: g.programName ?? def.programName,
        speakerLabel: g.speakerLabel ?? def.speakerLabel,
        allowAudioDirectorTags: g.allowAudioDirectorTags ?? def.allowAudioDirectorTags,
        allowedAudioTags: g.allowedAudioTags ?? def.allowedAudioTags,
        disableListenerMessagesByDefault:
          g.disableListenerMessagesByDefault ?? def.disableListenerMessagesByDefault,
        chainedTopics: g.chainedTopics ?? def.chainedTopics,
        defaultDurationMode: g.defaultDurationMode ?? def.defaultDurationMode,
        includeSystemRulesHeader: g.includeSystemRulesHeader ?? def.includeSystemRulesHeader,
        lockVoiceProfile: g.lockVoiceProfile ?? def.lockVoiceProfile,
        emotionTone: g.emotionTone ?? def.emotionTone,
        dialectStyle: g.dialectStyle ?? def.dialectStyle,
      };
    });
    const existingIds = new Set(hydratedStored.map((g) => g.id));
    const missingDefaults = DEFAULT_GEM_PRESETS.filter((d) => !existingIds.has(d.id));
    const fasliMissing = missingDefaults.filter((d) => d.id === 'gem-fasli-muhabbet');
    const otherMissing = missingDefaults.filter((d) => d.id !== 'gem-fasli-muhabbet');
    return [...fasliMissing, ...hydratedStored, ...otherMissing];
  });
  const [activeGemId, setActiveGemId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_ACTIVE_GEM_KEY) || DEFAULT_GEM_PRESETS[0].id;
    } catch {
      return DEFAULT_GEM_PRESETS[0].id;
    }
  });
  const [autoGemEveryNSongs, setAutoGemEveryNSongs] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(STORAGE_AUTO_GEM_INTERVAL_KEY) || 0) || 0;
    } catch {
      return 0;
    }
  });
  const [gemHistory, setGemHistory] = useState<GemHistoryEntry[]>([]);
  const [isGemLoading, setIsGemLoading] = useState(false);
  const [isGemTranscribing, setIsGemTranscribing] = useState(false);
  const [externalGemTranscript, setExternalGemTranscript] = useState<string>('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [activeAnonsText, setActiveAnonsText] = useState(() =>
    formatAnons(DEFAULT_ANONS.hosgeldiniz, {})
  );
  const [logs, setLogs] = useState<ConsoleLogEntry[]>(() => [
    {
      id: makeId(),
      timestamp: nowTimeStr(),
      level: 'BAŞARILI',
      message: 'Radyo DJ Botu (Oto-Playlist, Yerel MP3, Lobi Köprüsü & Gem AI Sürümü) başlatıldı.',
    },
    {
      id: makeId(),
      timestamp: nowTimeStr(),
      level: 'ANONS',
      message: formatAnons(DEFAULT_ANONS.hosgeldiniz, {}),
    },
  ]);

  const [showVideo, setShowVideo] = useState(false);

  const playerRef = useRef<YTPlayerInstance | null>(null);
  const localAudioRef = useRef<HTMLAudioElement | null>(null);
  const hasPlayedFirstRef = useRef(false);
  const playSessionRef = useRef(0);
  const autoDjCooldownUntilRef = useRef(0);
  const lastAnnouncedHourRef = useRef<number>(-1);
  const lastUserRequestRef = useRef<Map<string, number>>(new Map());
  const cooldownNoticeMapRef = useRef<Map<string, number>>(new Map());
  const recentAnnouncementsRef = useRef<string[]>([]);
  const playlistCursorRef = useRef<Map<string, number>>(
    new Map(Object.entries(loadStored<Record<string, number>>(STORAGE_PLAYLIST_CURSORS_KEY, {})))
  );
  const autoPlaylistPlayCountRef = useRef(0);
  const podcastTrackCountRef = useRef(0);
  const gemTrackCountRef = useRef(0);
  const jingleTrackCountRef = useRef(0);
  const jingleRotationCursorRef = useRef(0);
  const isPodcastBusyRef = useRef(false);
  const isPodcastSynthesizingRef = useRef(false);
  const resumeInFlightRef = useRef(false);
  const chatHandlerRef = useRef<(input: string) => Promise<void>>(async () => {});
  const failedVideoIdsRef = useRef<Map<string, Set<string>>>(new Map());
  const failedDirectTrackIdsRef = useRef<Map<string, Set<string>>>(new Map());
  const failedAudioUidRef = useRef<Set<string>>(new Set());
  const failedRetryCountRef = useRef<Map<string, number>>(new Map());
  const advancingLockRef = useRef(false);
  const lastEndedTrackUidRef = useRef<string>('');
  const autoDjLockRef = useRef(false);
  const prefetchedNextRef = useRef<{
    playlistId: string;
    entryUid: string;
    track: TrackItem;
  } | null>(null);
  const prefetchInFlightUidRef = useRef<string>('');
  const isPodcastPlayingOnAirRef = useRef<boolean>(false);
  isPodcastPlayingOnAirRef.current = isPodcastPlayingOnAir;
  const sessionSongPlayCountRef = useRef<Map<string, number>>(new Map());
  const sessionArtistPlayCountRef = useRef<Map<string, number>>(new Map());
  const lastPlayedArtistKeyRef = useRef<string>('');
  const latestPodcastSfxCueRef = useRef<'none' | 'laugh' | 'applause' | 'jingle'>('none');
  const idleSinceRef = useRef<number | null>(null);
  const errorSinceRef = useRef<number | null>(null);
  const blockedSinceRef = useRef<number | null>(null);
  const loadingSinceRef = useRef<number | null>(null);
  const frozenSinceRef = useRef<number | null>(null);
  const lastWatchdogElapsedRef = useRef<number>(-1);
  const lastRenderedElapsedRef = useRef<number>(-1);
  const latePreprepUidRef = useRef<string>('');
  const lastSilenceResyncAtRef = useRef<number>(0);

  // Authoritative mutable refs to eliminate stale closures during async playback transitions
  const currentTrackRef = useRef<TrackItem | null>(currentTrack);
  currentTrackRef.current = currentTrack;
  const queueRef = useRef<TrackItem[]>(queue);
  queueRef.current = queue;
  const isStoppedRef = useRef<boolean>(isStopped);
  isStoppedRef.current = isStopped;
  const isPlayingRef = useRef<boolean>(isPlaying);
  isPlayingRef.current = isPlaying;
  const audioPlaybackStateRef = useRef<AudioPlaybackState>(audioPlaybackState);
  audioPlaybackStateRef.current = audioPlaybackState;
  const playlistsRef = useRef<RadioPlaylist[]>(playlists);
  playlistsRef.current = playlists;
  const settingsRef = useRef<BotSettings>(settings);
  settingsRef.current = settings;
  const historyRef = useRef<TrackItem[]>(history);
  historyRef.current = history;
  const listenerMessagesRef = useRef<ListenerMessage[]>(listenerMessages);
  listenerMessagesRef.current = listenerMessages;
  const podcastConfigRef = useRef<PodcastHostConfig>(podcastConfig);
  podcastConfigRef.current = podcastConfig;
  const broadcastConfigRef = useRef<BroadcastConfigStored>(broadcastConfig);
  broadcastConfigRef.current = broadcastConfig;
  const broadcastLiveRef = useRef<boolean>(false);
  broadcastLiveRef.current = Boolean(
    broadcastStatus &&
      (broadcastStatus.state === 'live' ||
        broadcastStatus.state === 'connecting' ||
        broadcastStatus.state === 'reconnecting')
  );
  const voiceClipsRef = useRef<VoiceClipItem[]>(voiceClips);
  voiceClipsRef.current = voiceClips;
  const pendingVoiceIntroRef = useRef<PendingVoiceIntro | null>(pendingVoiceIntro);
  pendingVoiceIntroRef.current = pendingVoiceIntro;
  const gemsRef = useRef<GemPreset[]>(gems);
  gemsRef.current = gems;
  const activeGemIdRef = useRef<string>(activeGemId);
  activeGemIdRef.current = activeGemId;
  const autoGemEveryNSongsRef = useRef<number>(autoGemEveryNSongs);
  autoGemEveryNSongsRef.current = autoGemEveryNSongs;
  const gemHistoryRef = useRef<GemHistoryEntry[]>(gemHistory);
  gemHistoryRef.current = gemHistory;
  const listenerProfilesRef = useRef<Record<string, ListenerProfile>>(listenerProfiles);
  listenerProfilesRef.current = listenerProfiles;
  const lobbyChatFeedRef = useRef<LobbyChatEntry[]>(lobbyChatFeed);
  lobbyChatFeedRef.current = lobbyChatFeed;
  const lobbyGameRef = useRef<LobbyGameState | null>(lobbyGame);
  lobbyGameRef.current = lobbyGame;
  const broadcastStatusRef = useRef<BroadcastStatusSnapshot | null>(broadcastStatus);
  broadcastStatusRef.current = broadcastStatus;
  const lobbySentimentRef = useRef<LobbySentimentResult>(lobbySentiment);
  lobbySentimentRef.current = lobbySentiment;
  const recentBotRepliesRef = useRef<string[]>([]);
  const lastLobbyIncomingChatAtRef = useRef<number>(0);
  const lastTopicStarterAtRef = useRef<number>(0);
  const lastSilenceEventKindRef = useRef<LobbyEventKind | null>(null);
  const silenceReengageInFlightRef = useRef<boolean>(false);
  const mutedUsersRef = useRef<Record<string, MutedUserEntry>>(mutedUsers);
  mutedUsersRef.current = mutedUsers;
  const spamTrackerRef = useRef<Map<string, SpamTrackerEntry>>(new Map());
  const lastLobbyAiReplyAtRef = useRef<number>(0);
  const lobbyChatCounterRef = useRef<number>(0);
  const lobbyAiInFlightRef = useRef<boolean>(false);
  const mentionQueueRef = useRef<Array<{ sender: string; message: string; at: number }>>([]);
  const lastSpeakerRef = useRef<{ user: string; at: number } | null>(null);
  const welcomeCooldownRef = useRef<Map<string, number>>(new Map());
  const bridgeHeartbeatRef = useRef<BridgeHeartbeatStatus>(bridgeHeartbeat);
  bridgeHeartbeatRef.current = bridgeHeartbeat;
  const activeQuizRef = useRef<QuizQuestion | null>(activeQuiz);
  activeQuizRef.current = activeQuiz;
  const elapsedSecondsRef = useRef<number>(0);
  const interruptedStreamRef = useRef<{ track: TrackItem; resumeAtSeconds: number } | null>(null);
  const lastNonStreamPlaylistIdRef = useRef<string>(settings.activePlaylistId || 'pl-pop');
  const isAnnouncingRef = useRef<boolean>(isAnnouncing);
  isAnnouncingRef.current = isAnnouncing;
  const [isIntroBedActive, setIsIntroBedActive] = useState(false);
  const isIntroBedActiveRef = useRef<boolean>(false);
  isIntroBedActiveRef.current = isIntroBedActive;
  const volumeRampTimerRef = useRef<number | null>(null);
  const introDuckLockCountRef = useRef<number>(0);
  const lastIntroRewindRef = useRef<{ uid: string; atMs: number }>({ uid: '', atMs: 0 });
  const rewoundIntroUidsRef = useRef<Set<string>>(new Set());
  const consecutiveTrackErrorsRef = useRef<number>(0);
  const speechActiveCountRef = useRef<number>(0);

  const clearActiveVolumeRamp = useCallback(() => {
    if (volumeRampTimerRef.current !== null) {
      window.clearInterval(volumeRampTimerRef.current);
      volumeRampTimerRef.current = null;
    }
  }, []);

  const clampAudioToDuckedNow = useCallback(() => {
    clearActiveVolumeRamp();
    try {
      const rawVol = Math.max(0, Math.min(1, settingsRef.current.musicVolume / 100));
      const duckRatio = settingsRef.current.programMuted ? 0 : Math.max(0.05, rawVol * 0.13);
      if (localAudioRef.current) {
        localAudioRef.current.volume = duckRatio;
      }
      if (playerRef.current) {
        playerRef.current.setVolume?.(
          settingsRef.current.programMuted
            ? 0
            : Math.max(6, Math.round(settingsRef.current.musicVolume * 0.13))
        );
      }
    } catch {
      // ignore
    }
  }, [clearActiveVolumeRamp]);

  const fadeLocalAudioUpFromDucked = useCallback(() => {
    clearActiveVolumeRamp();
    if (
      !localAudioRef.current ||
      !localAudioRef.current.src ||
      settingsRef.current.programMuted ||
      isAnnouncingRef.current ||
      isIntroBedActiveRef.current ||
      isMicDuckingRef.current ||
      introDuckLockCountRef.current > 0
    ) {
      return;
    }
    const targetVol = Math.max(0, Math.min(1, settingsRef.current.musicVolume / 100));
    const startVol = Math.min(localAudioRef.current.volume, Math.max(0.05, targetVol * 0.13));
    localAudioRef.current.volume = startVol;
    let step = 0;
    volumeRampTimerRef.current = window.setInterval(() => {
      if (
        isAnnouncingRef.current ||
        isIntroBedActiveRef.current ||
        isMicDuckingRef.current ||
        introDuckLockCountRef.current > 0 ||
        settingsRef.current.programMuted
      ) {
        clampAudioToDuckedNow();
        return;
      }
      step += 1;
      if (!localAudioRef.current || step >= 8) {
        if (localAudioRef.current) localAudioRef.current.volume = targetVol;
        clearActiveVolumeRamp();
        return;
      }
      localAudioRef.current.volume = startVol + ((targetVol - startVol) * step) / 8;
    }, 45);
  }, [clampAudioToDuckedNow, clearActiveVolumeRamp]);

  const rewindActivePlaybackToStart = useCallback(() => {
    clearActiveVolumeRamp();
    try {
      const trackNow = currentTrackRef.current;
      if (!trackNow || trackNow.isLiveStream) return;
      if (trackNow.saniye > 0 && trackNow.saniye <= 35) return;
      // Idempotent guard: guarantee any track is NEVER intro-bed rewound more than once
      if (trackNow.uid && rewoundIntroUidsRef.current.has(trackNow.uid)) {
        return;
      }
      if (trackNow.uid) {
        if (rewoundIntroUidsRef.current.size > 60) {
          const oldest = rewoundIntroUidsRef.current.values().next().value;
          if (oldest) rewoundIntroUidsRef.current.delete(oldest);
        }
        rewoundIntroUidsRef.current.add(trackNow.uid);
        lastIntroRewindRef.current = { uid: trackNow.uid, atMs: Date.now() };
      }
      if (localAudioRef.current && localAudioRef.current.src) {
        if (localAudioRef.current.currentTime > 0.25) {
          localAudioRef.current.currentTime = 0;
        }
        elapsedSecondsRef.current = 0;
        lastRenderedElapsedRef.current = 0;
        setElapsedSeconds(0);
      } else if (playerRef.current && trackNow.videoId) {
        if (elapsedSecondsRef.current > 0.25) {
          playerRef.current.seekTo?.(0, true);
        }
        elapsedSecondsRef.current = 0;
        lastRenderedElapsedRef.current = 0;
        setElapsedSeconds(0);
      }
    } catch {
      // ignore seek limitations on unbuffered streams
    }
  }, [clearActiveVolumeRamp]);

  const acquireIntroDuckLock = useCallback(() => {
    introDuckLockCountRef.current += 1;
    speechActiveCountRef.current += 1;
    isIntroBedActiveRef.current = true;
    setIsIntroBedActive(true);
    isAnnouncingRef.current = true;
    setIsAnnouncing(true);
    clampAudioToDuckedNow();
  }, [clampAudioToDuckedNow]);

  const releaseIntroDuckLockAndRewind = useCallback(
    (allowRewind: boolean) => {
      const nextLockCount = Math.max(0, introDuckLockCountRef.current - 1);
      introDuckLockCountRef.current = nextLockCount;
      // Only rewind & restore volume when the OUTERMOST voice block (DJ/Podcast/Duo/Gem) completely finishes
      const shouldFinalize = nextLockCount === 0;
      const shouldRewind =
        shouldFinalize &&
        allowRewind &&
        !isStoppedRef.current &&
        settingsRef.current.introBedRewindEnabled !== false &&
        !settingsRef.current.announcementBedEnabled;
      if (shouldRewind) {
        rewindActivePlaybackToStart();
      }
      if (shouldFinalize) {
        isIntroBedActiveRef.current = false;
        setIsIntroBedActive(false);
      }
      speechActiveCountRef.current = Math.max(0, speechActiveCountRef.current - 1);
      if (speechActiveCountRef.current === 0 && nextLockCount === 0) {
        isAnnouncingRef.current = false;
        setIsAnnouncing(false);
      }
      if (shouldFinalize && !isStoppedRef.current && speechActiveCountRef.current === 0) {
        fadeLocalAudioUpFromDucked();
      }
    },
    [fadeLocalAudioUpFromDucked, rewindActivePlaybackToStart]
  );

  const forceResetIntroDuckLock = useCallback(() => {
    clearActiveVolumeRamp();
    introDuckLockCountRef.current = 0;
    speechActiveCountRef.current = 0;
    isIntroBedActiveRef.current = false;
    setIsIntroBedActive(false);
    isAnnouncingRef.current = false;
    setIsAnnouncing(false);
  }, [clearActiveVolumeRamp]);

  const speechChainRef = useRef<Promise<void>>(Promise.resolve());
  const speakGenerationRef = useRef<number>(0);
  const lastLobbyPostAtRef = useRef<number>(0);
  const lastSentSignatureMapRef = useRef<Map<string, number>>(new Map());
  const pendingLobbyTopicHintRef = useRef<string>('');
  const lastWordGameNudgeAtRef = useRef<number>(0);
  const lastMentionTimerRef = useRef<number | null>(null);
  const lastVoicePresentationAtRef = useRef<number>(0);
  const justSpokeAfterRef = useRef<boolean>(false);
  const activeMetarenSiteIdRef = useRef<string>('site-1');
  if (metarenMultiSite?.activeSiteId) {
    activeMetarenSiteIdRef.current = metarenMultiSite.activeSiteId;
  } else if (metarenStatus?.siteId) {
    activeMetarenSiteIdRef.current = metarenStatus.siteId;
  }
  const runAutoGemForTrackRef = useRef<
    (
      track: TrackItem,
      options?: {
        endedTrack?: TrackItem | null;
        upcomingTrack?: TrackItem | null;
        timingMode?: string;
        holdAndResumeCurrent?: boolean;
      }
    ) => Promise<void>
  >(async () => {});
  const prepreparedTransitionRef = useRef<{
    endedTrackUid: string;
    nextTrackKey: string;
    engineKind: 'podcast' | 'gem' | 'dj';
    timingMode: string;
    scriptText: string;
    sfxCue?: 'none' | 'laugh' | 'applause' | 'jingle';
    audioBase64?: string;
    mimeType?: string;
    djStyle?: string;
    voiceName?: GeminiVoiceName;
    isDedication?: boolean;
    usedPodcastKey?: string;
  } | null>(null);
  const preprepareTimerRef = useRef<number | null>(null);
  const preprepareInFlightUidRef = useRef<string>('');
  const preprepareEpochRef = useRef<number>(0);
  const prepreparePromiseRef = useRef<{
    uid: string;
    epoch: number;
    promise: Promise<void>;
  } | null>(null);
  const prefetchedAutoDjRef = useRef<{ forUid: string; track: TrackItem } | null>(null);
  const preprepareTransitionRef = useRef<
    (endedTrack: TrackItem, sessionId: number, forceRestart?: boolean) => Promise<void>
  >(async () => {});
  const handleRequestAgendaRef = useRef<
    (category: AgendaCategory, customNote?: string, speakNow?: boolean) => Promise<void>
  >(async () => {});

  // Immediately silence & discard any pending normal TTS/Podcast/Gem/bed when Live Studio takes exclusive air control
  useEffect(() => {
    if (!liveExclusiveLockActive) return;
    speakGenerationRef.current += 1;
    stopActiveAnnouncement();
    if (preprepareTimerRef.current !== null) {
      window.clearTimeout(preprepareTimerRef.current);
      preprepareTimerRef.current = null;
    }
    preprepareEpochRef.current += 1;
    prepreparedTransitionRef.current = null;
    prepreparePromiseRef.current = null;
    preprepareInFlightUidRef.current = '';
    setIsPodcastPlayingOnAir(false);
    isPodcastPlayingOnAirRef.current = false;
    pendingVoiceIntroRef.current = null;
    setPendingVoiceIntro(null);
    forceResetIntroDuckLock();
  }, [liveExclusiveLockActive, forceResetIntroDuckLock]);

  useEffect(() => {
    listVoiceClipsFromDb()
      .then((items) => setVoiceClips(items))
      .catch(() => {});
    loadAllLocalTrackObjectUrls()
      .then((urlMap) => {
        if (urlMap.size === 0) return;
        setPlaylists((prev) =>
          prev.map((pl) => ({
            ...pl,
            tracks: pl.tracks.map((t) => {
              if (t.sourceType !== 'local' || t.localUrl) return t;
              const restored = urlMap.get(t.uid);
              return restored ? { ...t, localUrl: restored, url: restored } : t;
            }),
          }))
        );
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ANONS_KEY, JSON.stringify(anons));
    } catch {
      // ignore storage quota errors
    }
  }, [anons]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(listenerMessages.slice(0, 50)));
    } catch {
      // ignore storage quota errors
    }
  }, [listenerMessages]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SCORES_KEY, JSON.stringify(scoreboard));
    } catch {
      // ignore
    }
  }, [scoreboard]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LISTENER_PROFILES_KEY, JSON.stringify(listenerProfiles));
    } catch {
      // ignore
    }
  }, [listenerProfiles]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MUTED_USERS_KEY, JSON.stringify(mutedUsers));
    } catch {
      // ignore
    }
  }, [mutedUsers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_AUTO_SCHEDULE_KEY, JSON.stringify(autoSchedule));
    } catch {
      // ignore
    }
  }, [autoSchedule]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_REQUEST_FILTER_KEY, JSON.stringify(requestFilter));
    } catch {
      // ignore
    }
  }, [requestFilter]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_REQUEST_HISTORY_KEY, JSON.stringify(requestHistory.slice(0, 150)));
    } catch {
      // ignore
    }
  }, [requestHistory]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SCHEDULED_TEMPLATES_KEY, JSON.stringify(scheduledTemplates));
    } catch {
      // ignore
    }
  }, [scheduledTemplates]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HEALTH_STATE_KEY, JSON.stringify(healthState));
    } catch {
      // ignore
    }
  }, [healthState]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_WEEKLY_ARCHIVES_KEY, JSON.stringify(weeklyArchives.slice(0, 30)));
    } catch {
      // ignore
    }
  }, [weeklyArchives]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SPOTIFY_PLAYLISTS_KEY, JSON.stringify(spotifyPlaylists.slice(0, 40)));
    } catch {
      // ignore
    }
  }, [spotifyPlaylists]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SPOTIFY_ACTIVE_ID_KEY, activeSpotifyPlaylistId);
    } catch {
      // ignore
    }
  }, [activeSpotifyPlaylistId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SPOTIFY_CONFIG_KEY, JSON.stringify(spotifyConfig));
    } catch {
      // ignore
    }
  }, [spotifyConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TIMED_BROADCAST_KEY, JSON.stringify(timedBroadcast));
    } catch {
      // ignore
    }
  }, [timedBroadcast]);

  useEffect(() => {
    try {
      // Strip ephemeral blob: URLs before writing playlists to localStorage
      const serializable = playlists.map((pl) => ({
        ...pl,
        tracks: pl.tracks.map((t) =>
          t.sourceType === 'local' ? { ...t, localUrl: undefined, url: '' } : t
        ),
      }));
      localStorage.setItem(STORAGE_PLAYLISTS_KEY, JSON.stringify(serializable));
    } catch {
      // ignore storage quota errors
    }
  }, [playlists]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PLAYLIST_CURSORS_KEY, JSON.stringify(playlistCursors));
    } catch {
      // ignore storage quota errors
    }
  }, [playlistCursors]);

  const setPlaylistCursor = useCallback((playlistId: string, nextIndex: number) => {
    const safeIdx = Math.max(0, Math.floor(nextIndex || 0));
    playlistCursorRef.current.set(playlistId, safeIdx);
    setPlaylistCursors((prev) =>
      prev[playlistId] === safeIdx ? prev : { ...prev, [playlistId]: safeIdx }
    );
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BROADCAST_KEY, JSON.stringify(broadcastConfig));
    } catch {
      // ignore storage quota errors
    }
  }, [broadcastConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PODCAST_KEY, JSON.stringify(podcastConfig));
    } catch {
      // ignore storage quota errors
    }
  }, [podcastConfig]);

  const appendLog = useCallback((level: LogLevel, message: string, sender?: string) => {
    setLogs((prev) => [
      ...prev.slice(-199),
      {
        id: makeId(),
        timestamp: nowTimeStr(),
        level,
        message,
        sender,
      },
    ]);
  }, []);

  const updateSettings = useCallback((patch: Partial<BotSettings>) => {
    if (patch.activePlaylistId !== undefined || patch.playlistShuffle !== undefined) {
      prefetchedNextRef.current = null;
    }
    setSettings((prev) => {
      const next: BotSettings = {
        ...prev,
        ...patch,
        ...(patch.autoLobbyAiEnabled === true && patch.chatPausedByPatron === undefined
          ? { chatPausedByPatron: false }
          : {}),
      };
      settingsRef.current = next;
      return next;
    });
  }, []);

  // Sync Program Mute & Client Bed Music settings immediately
  useEffect(() => {
    const muted = Boolean(settings.programMuted);
    setProgramAudioMuted(muted);
    setSoundboardMuted(muted);
  }, [settings.programMuted]);

  useEffect(() => {
    const bedUrl = settings.announcementBedUrl || '';
    const isHttpBed = /^https?:\/\//i.test(bedUrl);
    const serverHasBed = Boolean(broadcastStatus?.bed?.hasAudio);
    const bedRevision = encodeURIComponent(
      broadcastStatus?.bed?.activeId || broadcastStatus?.bed?.label || 'active'
    );
    const resolvedClientBedUrl = serverHasBed
      ? `/api/broadcast/bed/audio?v=${bedRevision}`
      : isHttpBed
      ? bedUrl
      : '';
    setClientBedAudioConfig({
      enabled: Boolean(settings.announcementBedEnabled),
      url: resolvedClientBedUrl,
      volume: settings.announcementBedVolume ?? 28,
      mode: settings.announcementBedMode || 'long_loop',
      introDelaySec: settings.announcementBedIntroDelaySec ?? 2,
    });
  }, [
    broadcastStatus?.bed?.activeId,
    broadcastStatus?.bed?.hasAudio,
    broadcastStatus?.bed?.label,
    settings.announcementBedEnabled,
    settings.announcementBedIntroDelaySec,
    settings.announcementBedMode,
    settings.announcementBedUrl,
    settings.announcementBedVolume,
  ]);

  useEffect(() => {
    const bedUrl = settings.announcementBedUrl || '';
    const isHttpBed = /^https?:\/\//i.test(bedUrl);
    if (
      settings.announcementBedEnabled ||
      isHttpBed ||
      settings.announcementBedUrl === '' ||
      typeof settings.announcementBedIntroDelaySec === 'number'
    ) {
      apiFetch('/api/broadcast/bed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enabled: Boolean(settings.announcementBedEnabled),
          ...(isHttpBed ? { url: bedUrl, label: settings.announcementBedName || 'URL Fon Müziği' } : {}),
          volume: settings.announcementBedVolume ?? 28,
          mode: settings.announcementBedMode || 'long_loop',
          introDelaySec: settings.announcementBedIntroDelaySec ?? 2,
          rotateOnEach: Boolean(settings.announcementBedRotate),
          ...(settings.announcementBedActiveId ? { activeId: settings.announcementBedActiveId } : {}),
        }),
      })
        .then((r) => r.json().catch(() => null))
        .then((d) => {
          if (d?.status) setBroadcastStatus(d.status as BroadcastStatusSnapshot);
        })
        .catch(() => {});
    }
  }, [
    settings.announcementBedActiveId,
    settings.announcementBedEnabled,
    settings.announcementBedIntroDelaySec,
    settings.announcementBedMode,
    settings.announcementBedName,
    settings.announcementBedRotate,
    settings.announcementBedUrl,
    settings.announcementBedVolume,
  ]);

  const updateAnons = useCallback((key: AnonsKey, value: string) => {
    setAnons((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetAnons = useCallback(() => {
    setAnons(DEFAULT_ANONS);
    appendLog('BİLGİ', 'Anons metinleri varsayılan şablonlara sıfırlandı.');
  }, [appendLog]);

  const fetchPoolStatus = useCallback(async () => {
    setIsPoolLoading(true);
    try {
      const res = await apiFetch('/api/pool/status');
      if (res.ok) {
        const snapshot = (await res.json()) as PoolStatusSnapshot;
        setPoolStatus(snapshot);
      }
    } catch {
      // ignore transient poll failures
    } finally {
      setIsPoolLoading(false);
    }
  }, []);

  const handleResetPoolCooldowns = useCallback(async () => {
    setIsPoolLoading(true);
    try {
      const res = await apiFetch('/api/pool/reset', { method: 'POST' });
      if (res.ok) {
        const snapshot = (await res.json()) as PoolStatusSnapshot;
        setPoolStatus(snapshot);
        appendLog('BAŞARILI', 'API havuzundaki bekleyen slotlar yeniden hazır duruma getirildi.');
      }
    } catch {
      appendLog('HATA', 'API havuzu sıfırlanamadı.');
    } finally {
      setIsPoolLoading(false);
    }
  }, [appendLog]);

  useEffect(() => {
    fetchPoolStatus();
  }, [fetchPoolStatus]);

  const refreshMetarenStatus = useCallback(async (siteId?: string) => {
    try {
      const targetId = siteId || activeMetarenSiteIdRef.current;
      const [statusRes, sitesRes] = await Promise.all([
        apiFetch(`/api/metaren/status${targetId ? `?siteId=${encodeURIComponent(targetId)}` : ''}`),
        apiFetch('/api/metaren/sites'),
      ]);
      if (sitesRes.ok) {
        const multi = (await sitesRes.json()) as MetarenMultiSiteState;
        setMetarenMultiSite(multi);
        if (multi.activeSiteId) activeMetarenSiteIdRef.current = multi.activeSiteId;
      }
      if (statusRes.ok) {
        const snap = (await statusRes.json()) as MetarenStatusSnapshot;
        setMetarenStatus(snap);
      }
    } catch {
      // ignore transient error
    }
  }, []);

  const handleSelectMetarenSite = useCallback(async (siteId: string) => {
    try {
      const res = await apiFetch('/api/metaren/sites/select', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ siteId }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        activeMetarenSiteIdRef.current = siteId;
        if (data.status) setMetarenStatus(data.status as MetarenStatusSnapshot);
        if (data.multiSite) setMetarenMultiSite(data.multiSite as MetarenMultiSiteState);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleAddMetarenSite = useCallback(
    async (input?: { label?: string; wssUrl?: string; botNick?: string }) => {
      try {
        const res = await apiFetch('/api/metaren/sites/add', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input || {}),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          appendLog('HATA', data?.error || 'Yeni site slotu eklenemedi.');
          return false;
        }
        if (data.siteId) activeMetarenSiteIdRef.current = data.siteId;
        if (data.status) setMetarenStatus(data.status as MetarenStatusSnapshot);
        if (data.state) setMetarenMultiSite(data.state as MetarenMultiSiteState);
        appendLog('BAŞARILI', `Yeni Metaren site slotu eklendi: ${data.status?.siteLabel || data.siteId}`);
        return true;
      } catch {
        return false;
      }
    },
    [appendLog]
  );

  const handleCloneMetarenSite = useCallback(
    async (sourceSiteId?: string, label?: string) => {
      try {
        const res = await apiFetch('/api/metaren/sites/clone', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sourceSiteId: sourceSiteId || activeMetarenSiteIdRef.current,
            label,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          appendLog('HATA', data?.error || 'Site slotu çoğaltılamadı.');
          return false;
        }
        if (data.siteId) activeMetarenSiteIdRef.current = data.siteId;
        if (data.status) setMetarenStatus(data.status as MetarenStatusSnapshot);
        if (data.state) setMetarenMultiSite(data.state as MetarenMultiSiteState);
        appendLog('BAŞARILI', `Site slotu çoğaltıldı: ${data.status?.siteLabel || data.siteId}`);
        return true;
      } catch {
        return false;
      }
    },
    [appendLog]
  );

  const handleRemoveMetarenSite = useCallback(
    async (siteId: string) => {
      try {
        const res = await apiFetch('/api/metaren/sites/remove', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ siteId }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          appendLog('HATA', data?.error || 'Site slotu silinemedi.');
          return false;
        }
        if (data.activeSiteId) activeMetarenSiteIdRef.current = data.activeSiteId;
        if (data.status) setMetarenStatus(data.status as MetarenStatusSnapshot);
        if (data.state) setMetarenMultiSite(data.state as MetarenMultiSiteState);
        appendLog('BİLGİ', 'Metaren site slotu kaldırıldı.');
        return true;
      } catch {
        return false;
      }
    },
    [appendLog]
  );

  const handleUpdateMetarenSiteMeta = useCallback(
    async (
      siteId: string,
      patch: { label?: string; syncOutbound?: boolean; wssUrl?: string; botNick?: string }
    ) => {
      try {
        const res = await apiFetch('/api/metaren/sites/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ siteId, ...patch }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          appendLog('HATA', data?.error || 'Site ayarları güncellenemedi.');
          return false;
        }
        if (data.status && (!siteId || siteId === activeMetarenSiteIdRef.current)) {
          setMetarenStatus(data.status as MetarenStatusSnapshot);
        }
        if (data.state) setMetarenMultiSite(data.state as MetarenMultiSiteState);
        return true;
      } catch {
        return false;
      }
    },
    [appendLog]
  );

  useEffect(() => {
    void refreshMetarenStatus();
  }, [refreshMetarenStatus]);

  const refreshBroadcastStatus = useCallback(async () => {
    try {
      const res = await apiFetch('/api/broadcast/status');
      if (res.ok) {
        const snap = (await res.json()) as BroadcastStatusSnapshot;
        setBroadcastStatus(snap);
        if (
          snap.state === 'live' &&
          snap.audioSourceStatus === 'silence' &&
          currentTrackRef.current &&
          isPlayingRef.current &&
          !isAnnouncingRef.current &&
          broadcastConfigRef.current.autoSyncStudio
        ) {
          const now = Date.now();
          if (now - lastSilenceResyncAtRef.current > 12_000) {
            lastSilenceResyncAtRef.current = now;
            const t = currentTrackRef.current;
            apiFetch('/api/broadcast/track', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                query: t.sorgu,
                artist: t.sanatci,
                song: t.sarkiAdi,
                title: `${t.sanatci} - ${t.sarkiAdi}`.trim(),
                directAudioUrl: t.directAudioUrl,
                audioPreviewUrl: t.audioPreviewUrl,
                liveStreamUrl: t.isLiveStream ? t.url : undefined,
              }),
            }).catch(() => {});
          }
        }
      }
    } catch {
      // ignore transient status poll error
    }
  }, []);

  useEffect(() => {
    refreshBroadcastStatus();
    const intervalMs =
      broadcastStatus?.state === 'reconnecting' || activeTab === 'broadcaster'
        ? 2000
        : broadcastStatus?.state === 'live'
        ? 5000
        : 20000;
    const timer = window.setInterval(refreshBroadcastStatus, intervalMs);
    return () => window.clearInterval(timer);
  }, [activeTab, broadcastStatus?.state, refreshBroadcastStatus]);

  const recordHealthIncident = useCallback(
    (kind: HealthIncidentKind, severity: 'info' | 'warn' | 'error', message: string) => {
      setHealthState((prev) => appendHealthIncident(prev, kind, severity, message, nowTimeStr()));
    },
    []
  );

  // Track transmitter drop & recovery transitions automatically
  useEffect(() => {
    const nextState = broadcastStatus?.state || 'idle';
    const prevState = prevBroadcastStateRef.current;
    if (prevState !== nextState) {
      if (nextState === 'reconnecting' || (prevState === 'live' && nextState === 'error')) {
        recordHealthIncident(
          'drop',
          'error',
          `Canlı verici bağlantısı koptu (${prevState} → ${nextState}). Otomatik yeniden bağlanılıyor.`
        );
      } else if (
        (prevState === 'reconnecting' || prevState === 'error') &&
        nextState === 'live'
      ) {
        recordHealthIncident('recovery', 'info', 'Canlı verici bağlantısı otomatik toparlandı ve tekrar yayında.');
      }
      prevBroadcastStateRef.current = nextState;
    }
  }, [broadcastStatus?.state, recordHealthIncident]);

  const updateBroadcastConfig = useCallback((patch: Partial<BroadcastConfigStored>) => {
    setBroadcastConfig((prev) => {
      const next = { ...prev, ...patch };
      if (patch.dspProfile !== undefined || patch.bitrate !== undefined) {
        apiFetch('/api/broadcast/config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(next),
        })
          .then((r) => r.json().catch(() => null))
          .then((data) => {
            if (data?.status) setBroadcastStatus(data.status as BroadcastStatusSnapshot);
          })
          .catch(() => {});
      }
      return next;
    });
  }, []);

  const updateBackupBroadcastConfig = useCallback(
    (patch: Partial<BackupServerConfigStored>) => {
      setBroadcastConfig((prev) => ({
        ...prev,
        backup: { ...prev.backup, ...patch },
      }));
    },
    []
  );

  const buildBroadcastPayload = useCallback(() => {
    const cfg = broadcastConfigRef.current;
    return {
      ...cfg,
      ...(sourcePassword ? { sourcePassword } : {}),
      ...(adminPassword ? { adminPassword } : {}),
      ...(sonicApiKey ? { sonicApiKey } : {}),
      backup: {
        ...cfg.backup,
        ...(backupSourcePassword ? { sourcePassword: backupSourcePassword } : {}),
        ...(backupAdminPassword ? { adminPassword: backupAdminPassword } : {}),
      },
    };
  }, [adminPassword, backupAdminPassword, backupSourcePassword, sonicApiKey, sourcePassword]);

  const pushTrackToBroadcaster = useCallback(
    async (track: TrackItem) => {
      const title = `${track.sanatci} - ${track.sarkiAdi}`.trim();
      try {
        if (track.sourceType === 'local' && track.localUrl) {
          try {
            const fileRes = await fetch(track.localUrl);
            if (fileRes.ok) {
              const blob = await fileRes.blob();
              if (blob.size > 0 && blob.size <= 24 * 1024 * 1024) {
                const nameLower = (track.fileName || '').toLowerCase();
                const extMatch = nameLower.match(/\.(mp3|wav|ogg|m4a|webm|aac|flac)$/);
                const formatHint = extMatch ? extMatch[1] : 'mp3';
                const res = await apiFetch('/api/broadcast/push-audio', {
                  method: 'POST',
                  headers: {
                    'Content-Type': blob.type || 'application/octet-stream',
                    'x-audio-kind': 'music',
                    'x-audio-format': formatHint,
                    'x-track-title': encodeURIComponent(title),
                  },
                  body: blob,
                });
                const data = await res.json().catch(() => ({}));
                if (data?.status) setBroadcastStatus(data.status as BroadcastStatusSnapshot);
                if (!res.ok || data?.ok === false) {
                  appendLog('UYARI', data?.error || 'Yerel şarkı canlı vericiye gönderilemedi.');
                }
                return;
              }
            }
          } catch {
            // Fall through to metadata update if local blob fetch fails
          }
          await apiFetch('/api/broadcast/metadata', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ songTitle: title }),
          }).catch(() => {});
          return;
        }

        const res = await apiFetch('/api/broadcast/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: track.sorgu,
            artist: track.sanatci,
            song: track.sarkiAdi,
            title,
            directAudioUrl: track.directAudioUrl,
            audioPreviewUrl: track.audioPreviewUrl,
            liveStreamUrl: track.isLiveStream ? track.url : undefined,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (data?.status) {
          setBroadcastStatus(data.status as BroadcastStatusSnapshot);
        }
        if (!res.ok || data?.ok === false) {
          appendLog('UYARI', data?.error || 'Şarkı canlı vericiye gönderilemedi.');
        }
      } catch {
        // ignore network hiccup
      }
    },
    [appendLog]
  );

  const holdStudioAudioForAnnouncement = useCallback(() => {
    // Keep broadcast status active ("on air") across between-song announcements & bed loop
    isAnnouncingRef.current = true;
    setIsAnnouncing(true);
    isPlayingRef.current = false;
    setIsPlaying(false);
    try {
      localAudioRef.current?.pause();
    } catch {
      // ignore
    }
    try {
      playerRef.current?.pauseVideo?.();
    } catch {
      // ignore
    }
    if (settingsRef.current.announcementBedEnabled) {
      preStartClientBedLoop();
    }
    if (broadcastLiveRef.current) {
      apiFetch('/api/broadcast/hold-music', { method: 'POST' }).catch(() => {});
    }
  }, []);

  const handleUploadBedFile = useCallback(
    async (file: File) => {
      const extMatch = file.name.toLowerCase().match(/\.(mp3|wav|ogg|m4a|webm|aac|flac)$/);
      const formatHint = extMatch ? extMatch[1] : 'auto';
      const buf = await file.arrayBuffer();
      const res = await apiFetch('/api/broadcast/bed/upload', {
        method: 'POST',
        headers: {
          'Content-Type': file.type || 'application/octet-stream',
          'x-audio-format': formatHint,
          'x-bed-label': encodeURIComponent(file.name.replace(/\.[^.]+$/, '').slice(0, 60)),
        },
        body: buf,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        appendLog('HATA', data?.error || 'Fon müziği yüklenemedi.');
        return false;
      }
      if (data?.status) setBroadcastStatus(data.status as BroadcastStatusSnapshot);
      const bed = data?.bed;
      updateSettings({
        announcementBedEnabled: true,
        announcementBedName: bed?.label || file.name,
        announcementBedActiveId: bed?.activeId || '',
        announcementBedUrl: '',
      });
      appendLog('BAŞARILI', `Fon müziği kütüphaneye eklendi ve aktif edildi: ${bed?.label || file.name}`);
      return true;
    },
    [appendLog, updateSettings]
  );

  const handleSelectBedTrack = useCallback(
    async (bedId: string) => {
      if (!bedId) return false;
      const res = await apiFetch('/api/broadcast/bed/select', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: bedId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        appendLog('HATA', data?.error || 'Fon müziği seçilemedi.');
        return false;
      }
      if (data?.status) setBroadcastStatus(data.status as BroadcastStatusSnapshot);
      const bed = data?.bed;
      updateSettings({
        announcementBedActiveId: bed?.activeId || bedId,
        announcementBedName: bed?.label || 'Fon Müziği',
        announcementBedUrl: bed?.sourceUrl || '',
      });
      appendLog('BİLGİ', `Aktif anons fon müziği değiştirildi: ${bed?.label || bedId}`);
      return true;
    },
    [appendLog, updateSettings]
  );

  const handleDeleteBedTrack = useCallback(
    async (bedId: string) => {
      const res = await apiFetch(`/api/broadcast/bed/${encodeURIComponent(bedId)}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return false;
      if (data?.status) setBroadcastStatus(data.status as BroadcastStatusSnapshot);
      const bed = data?.bed;
      updateSettings({
        announcementBedActiveId: bed?.activeId || '',
        announcementBedName: bed?.label || 'Fon Müziği Seçilmedi',
        announcementBedUrl: bed?.sourceUrl || '',
        announcementBedEnabled: Boolean(bed?.enabled),
      });
      return true;
    },
    [updateSettings]
  );

  const handleStartBroadcast = useCallback(async () => {
    if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
      appendLog('UYARI', '[Sohbet Modu] Yayın vericisi Sohbet Modunda başlatılamaz.');
      return;
    }
    setIsBroadcastBusy(true);
    setBroadcastTestMsg(null);
    setSuggestedBroadcastPort(null);
    try {
      const res = await apiFetch('/api/broadcast/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildBroadcastPayload()),
      });
      const data = await res.json().catch(() => ({}));
      if (data?.status) {
        const snap = data.status as BroadcastStatusSnapshot;
        setBroadcastStatus(snap);
        broadcastLiveRef.current =
          snap.state === 'live' || snap.state === 'connecting' || snap.state === 'reconnecting';
      }
      if (!res.ok) {
        const errMsg = data?.error || 'Canlı verici bağlantısı başlatılamadı.';
        setBroadcastTestMsg({ ok: false, text: errMsg });
        appendLog('HATA', errMsg);
        return;
      }
      setBroadcastTestMsg({ ok: true, text: 'Canlı radyo vericisi sunucuya başarıyla bağlandı.' });
      appendLog('BAŞARILI', 'Shoutcast/Icecast canlı yayın vericisi aktif.');
      if (currentTrackRef.current && broadcastConfigRef.current.autoSyncStudio) {
        await pushTrackToBroadcaster(currentTrackRef.current);
      }
    } catch {
      setBroadcastTestMsg({ ok: false, text: 'Verici isteği sırasında bağlantı hatası.' });
    } finally {
      setIsBroadcastBusy(false);
    }
  }, [appendLog, buildBroadcastPayload, pushTrackToBroadcaster]);

  const handleStopBroadcast = useCallback(async () => {
    setIsBroadcastBusy(true);
    try {
      const res = await apiFetch('/api/broadcast/stop', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (data?.status) setBroadcastStatus(data.status as BroadcastStatusSnapshot);
      setBroadcastTestMsg({ ok: true, text: 'Canlı yayın vericisi durduruldu.' });
      appendLog('BİLGİ', 'Canlı radyo vericisi bağlantısı kesildi.');
    } finally {
      setIsBroadcastBusy(false);
    }
  }, [appendLog]);

  const handleTestBroadcast = useCallback(async () => {
    setIsBroadcastTesting(true);
    setBroadcastTestMsg(null);
    setSuggestedBroadcastPort(null);
    try {
      const res = await apiFetch('/api/broadcast/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...buildBroadcastPayload(), target: 'primary' }),
      });
      const data = await res.json().catch(() => ({}));
      if (data?.status) setBroadcastStatus(data.status as BroadcastStatusSnapshot);
      if (!res.ok) {
        setBroadcastTestMsg({ ok: false, text: data?.error || 'Bağlantı testi başarısız.' });
        return;
      }
      if (typeof data.suggestedSourcePort === 'number' && data.suggestedSourcePort > 0) {
        setSuggestedBroadcastPort(data.suggestedSourcePort);
      }
      setBroadcastTestMsg({
        ok: Boolean(data.tcpReachable && data.authAccepted !== false),
        text: data.message || 'Test tamamlandı.',
      });
    } catch {
      setBroadcastTestMsg({ ok: false, text: 'Test isteği sunucuya ulaşamadı.' });
    } finally {
      setIsBroadcastTesting(false);
    }
  }, [buildBroadcastPayload]);

  const handleApplySuggestedPort = useCallback(
    (suggestedPort: number) => {
      updateBroadcastConfig({ sourcePort: suggestedPort });
      setSuggestedBroadcastPort(null);
      setBroadcastTestMsg({
        ok: true,
        text: `Kaynak yayıncı portu ${suggestedPort} olarak ayarlandı. Şimdi "Canlı Yayını Başlat" butonuna basabilirsiniz.`,
      });
      appendLog('BAŞARILI', `Shoutcast yayıncı kaynak portu ${suggestedPort} olarak güncellendi.`);
    },
    [appendLog, updateBroadcastConfig]
  );

  const handlePushBroadcastMetadata = useCallback(
    async (songTitle: string) => {
      const clean = songTitle.trim();
      if (!clean) return;
      try {
        const res = await apiFetch('/api/broadcast/metadata', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ songTitle: clean }),
        });
        const data = await res.json().catch(() => ({}));
        if (data?.status) setBroadcastStatus(data.status as BroadcastStatusSnapshot);
        if (!res.ok) {
          setBroadcastTestMsg({ ok: false, text: data?.error || 'Başlık güncellenemedi.' });
          return;
        }
        setBroadcastTestMsg({ ok: true, text: `Canlı yayın başlığı güncellendi: ${clean}` });
        appendLog('BAŞARILI', `Canlı ICY başlığı güncellendi: ${clean}`);
      } catch {
        setBroadcastTestMsg({ ok: false, text: 'Başlık güncelleme isteği başarısız oldu.' });
      }
    },
    [appendLog]
  );

  const handlePushBroadcastAudioBlob = useCallback(
    async (blob: Blob, kind: 'music' | 'voice', formatHint: string, title: string) => {
      try {
        const res = await apiFetch('/api/broadcast/push-audio', {
          method: 'POST',
          headers: {
            'Content-Type': blob.type || 'application/octet-stream',
            'x-audio-kind': kind,
            'x-audio-format': formatHint || 'webm',
            'x-track-title': encodeURIComponent(title || 'Canlı Ses'),
          },
          body: blob,
        });
        const data = await res.json().catch(() => ({}));
        if (data?.status) setBroadcastStatus(data.status as BroadcastStatusSnapshot);
        if (!res.ok) {
          setBroadcastTestMsg({ ok: false, text: data?.error || 'Ses vericiye gönderilemedi.' });
          return;
        }
        setBroadcastTestMsg({
          ok: true,
          text:
            kind === 'voice'
              ? `Canlı konuşma vericiye aktarıldı: ${title}`
              : `Ses dosyası verici kuyruğuna eklendi: ${title}`,
        });
        appendLog('BAŞARILI', `Vericiye ses aktarıldı: ${title}`);
      } catch {
        setBroadcastTestMsg({ ok: false, text: 'Ses aktarımı sırasında bağlantı hatası oluştu.' });
      }
    },
    [appendLog]
  );

  const handleTriggerBroadcastEffect = useCallback(
    async (effect: 'jingle' | 'applause' | 'chime' | 'dedication' | 'drum' | 'laugh') => {
      if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) return;
      const localEffect: SoundEffectType = effect === 'chime' ? 'timeSignal' : effect;
      playSoundEffect(localEffect, settingsRef.current.anonsVolume);
      try {
        const res = await apiFetch('/api/broadcast/effect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ effect }),
        });
        const data = await res.json().catch(() => ({}));
        if (data?.status) setBroadcastStatus(data.status as BroadcastStatusSnapshot);
        if (!res.ok) {
          setBroadcastTestMsg({ ok: false, text: data?.error || 'Efekt vericiye gönderilemedi.' });
          return;
        }
        appendLog('BİLGİ', `Canlı yayına radyo efekti gönderildi: ${effect}`);
      } catch {
        setBroadcastTestMsg({ ok: false, text: 'Efekt gönderiminde hata oluştu.' });
      }
    },
    [appendLog]
  );

  const handleTriggerSoundEffect = useCallback(
    (effect: SoundEffectType) => {
      if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) return;
      playSoundEffect(effect, settingsRef.current.anonsVolume);
      if (broadcastLiveRef.current) {
        const remoteEffect = effect === 'timeSignal' ? 'chime' : effect;
        apiFetch('/api/broadcast/effect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ effect: remoteEffect }),
        })
          .then((r) => r.json().catch(() => null))
          .then((data) => {
            if (data?.status) setBroadcastStatus(data.status as BroadcastStatusSnapshot);
          })
          .catch(() => {});
      }
    },
    []
  );

  const handleSwitchTrackSource = useCallback(async () => {
    const active = currentTrackRef.current;
    if (!active || active.sourceType === 'local') return;

    const excludedDirect = failedDirectTrackIdsRef.current.get(active.uid) || new Set<string>();
    if (active.directAudioUrl) {
      try {
        const parsed = new URL(active.directAudioUrl, 'http://localhost');
        const currentTid = parsed.searchParams.get('trackId');
        if (currentTid) excludedDirect.add(currentTid);
      } catch {
        // ignore URL parse failure
      }
    }
    failedDirectTrackIdsRef.current.set(active.uid, excludedDirect);

    if (!showVideoRef.current && settingsRef.current.audioEngine !== 'youtube' && active.sorgu) {
      try {
        const res = await apiFetch('/api/audio/direct', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: active.sorgu,
            artist: active.sanatci,
            song: active.sarkiAdi,
            excludeTrackIds: Array.from(excludedDirect),
            excludePreviews: Boolean(active.videoId),
          }),
        });
        if (res.ok) {
          const data = await res.json();
          const isShortPreview =
            data?.source === 'deezer' || (Number(data?.durationSec) > 0 && Number(data?.durationSec) < 60);
          if (data?.streamUrl && data.streamUrl !== active.directAudioUrl && !(active.videoId && isShortPreview)) {
            const nextSec =
              Number(data.durationSec) >= 60 ? Number(data.durationSec) : active.saniye || 0;
            const nextSure =
              Number(data.durationSec) >= 60 && data.durationLabel ? data.durationLabel : active.sure;
            const updated: TrackItem = {
              ...active,
              sourceType: 'direct',
              directAudioUrl: data.streamUrl,
              directAudioSource: data.source,
              localUrl: undefined,
              saniye: nextSec,
              sure: nextSure,
            };
            setElapsedSeconds(0);
            if (nextSec > 0) setTotalSeconds(nextSec);
            setAudioPlaybackState('loading');
            currentTrackRef.current = updated;
            setCurrentTrack(updated);
            isPlayingRef.current = true;
            setIsPlaying(true);
            if (broadcastLiveRef.current) {
              void pushTrackToBroadcaster(updated);
            }
            appendLog(
              'BAŞARILI',
              `Alternatif ses kaynağına geçildi (${data.source}): ${data.title || active.sarkiAdi}`
            );
            return;
          }
        }
      } catch {
        // fall through to YouTube switch
      }
    }

    const failedVideos = failedVideoIdsRef.current.get(active.uid) || new Set<string>();
    const currentlyUsingDirect = Boolean(
      active.directAudioUrl &&
        (active.sourceType === 'direct' ||
          (!showVideoRef.current && settingsRef.current.audioEngine !== 'youtube'))
    );

    if (currentlyUsingDirect && active.videoId && !failedVideos.has(active.videoId)) {
      const updated: TrackItem = {
        ...active,
        sourceType: 'youtube',
        directAudioUrl: undefined,
        localUrl: undefined,
      };
      setElapsedSeconds(0);
      setAudioPlaybackState('loading');
      currentTrackRef.current = updated;
      setCurrentTrack(updated);
      isPlayingRef.current = true;
      setIsPlaying(true);
      if (broadcastLiveRef.current) {
        void pushTrackToBroadcaster(updated);
      }
      appendLog('BAŞARILI', `YouTube ses kaynağına geçildi: ${active.baslik}`);
      return;
    }

    if (active.videoId) failedVideos.add(active.videoId);
    failedVideoIdsRef.current.set(active.uid, failedVideos);

    const nextAlt = (active.altVideoIds || []).find((id) => id && !failedVideos.has(id));
    if (nextAlt) {
      failedVideos.add(nextAlt);
      const updated: TrackItem = {
        ...active,
        sourceType: 'youtube',
        videoId: nextAlt,
        directAudioUrl: undefined,
        localUrl: undefined,
        url: `https://www.youtube.com/watch?v=${nextAlt}`,
      };
      setElapsedSeconds(0);
      setAudioPlaybackState('loading');
      currentTrackRef.current = updated;
      setCurrentTrack(updated);
      isPlayingRef.current = true;
      setIsPlaying(true);
      if (broadcastLiveRef.current) {
        void pushTrackToBroadcaster(updated);
      }
      appendLog('BAŞARILI', `Alternatif YouTube kaydına geçildi: ${active.baslik}`);
      return;
    }

    if (active.sorgu) {
      try {
        const res = await apiFetch('/api/search/fallback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: active.sorgu,
            excludeVideoIds: Array.from(failedVideos),
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.videoId && !failedVideos.has(data.videoId)) {
            failedVideos.add(data.videoId);
            const updated: TrackItem = {
              ...active,
              sourceType: 'youtube',
              videoId: data.videoId,
              altVideoIds: data.altVideoIds || active.altVideoIds,
              directAudioUrl: undefined,
              localUrl: undefined,
              url: data.url,
            };
            setElapsedSeconds(0);
            setAudioPlaybackState('loading');
            currentTrackRef.current = updated;
            setCurrentTrack(updated);
            isPlayingRef.current = true;
            setIsPlaying(true);
            if (broadcastLiveRef.current) {
              void pushTrackToBroadcaster(updated);
            }
            appendLog('BAŞARILI', `Yeni YouTube kaydı bulundu ve çalınıyor: ${active.baslik}`);
            return;
          }
        }
      } catch {
        // ignore search error
      }
    }

    appendLog('UYARI', 'Bu parça için başka temiz alternatif kaynak bulunamadı.');
  }, [appendLog, pushTrackToBroadcaster]);

  const handleTestBackupBroadcast = useCallback(async () => {
    setIsBackupTesting(true);
    setBackupTestMsg(null);
    try {
      const res = await apiFetch('/api/broadcast/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...buildBroadcastPayload(), target: 'backup' }),
      });
      const data = await res.json().catch(() => ({}));
      if (data?.status) setBroadcastStatus(data.status as BroadcastStatusSnapshot);
      if (!res.ok) {
        setBackupTestMsg({ ok: false, text: data?.error || 'Yedek sunucu testi başarısız.' });
        return;
      }
      setBackupTestMsg({
        ok: Boolean(data.tcpReachable),
        text: data.message || 'Yedek sunucu testi tamamlandı.',
      });
    } catch {
      setBackupTestMsg({ ok: false, text: 'Yedek sunucu test isteği sunucuya ulaşamadı.' });
    } finally {
      setIsBackupTesting(false);
    }
  }, [buildBroadcastPayload]);

  const handleSwitchBroadcastTarget = useCallback(
    async (target: 'primary' | 'backup') => {
      setIsBroadcastBusy(true);
      setBackupTestMsg(null);
      try {
        const res = await apiFetch('/api/broadcast/switch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...buildBroadcastPayload(), target }),
        });
        const data = await res.json().catch(() => ({}));
        if (data?.status) setBroadcastStatus(data.status as BroadcastStatusSnapshot);
        if (!res.ok) {
          const errMsg = data?.error || 'Yayın hedef sunucusuna geçiş yapılamadı.';
          setBackupTestMsg({ ok: false, text: errMsg });
          appendLog('HATA', errMsg);
          return;
        }
        const okMsg =
          target === 'backup'
            ? 'Canlı yayın manuel olarak yedek sunucuya aktarıldı.'
            : 'Canlı yayın ana sunucuya geri döndürüldü.';
        setBackupTestMsg({ ok: true, text: okMsg });
        appendLog('BAŞARILI', okMsg);
      } catch {
        setBackupTestMsg({ ok: false, text: 'Hedef sunucu değiştirme isteği başarısız oldu.' });
      } finally {
        setIsBroadcastBusy(false);
      }
    },
    [appendLog, buildBroadcastPayload]
  );

  const handleControlSonicAutoDj = useCallback(
    async (command: 'stop' | 'start' | 'next') => {
      try {
        const res = await apiFetch('/api/broadcast/autodj', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            command,
            sonicApiUrl: broadcastConfigRef.current.sonicApiUrl,
            sonicApiKey,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (data?.status) setBroadcastStatus(data.status as BroadcastStatusSnapshot);
        if (!res.ok) {
          setBroadcastTestMsg({ ok: false, text: data?.error || 'RadioSonic komutu başarısız.' });
          return;
        }
        setBroadcastTestMsg({ ok: true, text: data.message || 'RadioSonic AutoDJ güncellendi.' });
        appendLog('BAŞARILI', data.message || 'RadioSonic AutoDJ komutu işlendi.');
      } catch {
        setBroadcastTestMsg({ ok: false, text: 'RadioSonic API isteği başarısız.' });
      }
    },
    [appendLog, sonicApiKey]
  );

  const handleSendDirectBroadcastAnnouncement = useCallback(
    async (
      text: string,
      options?: {
        engine?: VoiceEngine;
        voiceName?: GeminiVoiceName;
        edgeVoice?: EdgeNeuralVoiceId;
        edgeRate?: number;
        edgePitch?: number;
        style?: string;
        withJingle?: boolean;
      }
    ): Promise<boolean> => {
      if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
        appendLog('BİLGİ', '[Sohbet Modu] Canlı sesli anons modülü kapalı olduğu için gönderilmedi.');
        return false;
      }
      if (liveExclusiveLockActiveRef.current) {
        return false;
      }
      const clean = text.trim();
      if (!clean) return false;
      setActiveAnonsText(clean);
      appendLog('ANONS', clean);
      try {
        const selectedEngine =
          options?.engine ||
          (settingsRef.current.voiceEngine === 'edge_neural' ? 'edge_neural' : 'gemini');
        const res = await apiFetch('/api/broadcast/announce', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: clean,
            engine: selectedEngine,
            edgeVoice: options?.edgeVoice || settingsRef.current.edgeVoice || 'tr-TR-EmelNeural',
            edgeRate: options?.edgeRate ?? settingsRef.current.edgeRate ?? 4,
            edgePitch: options?.edgePitch ?? settingsRef.current.edgePitch ?? 0,
            voiceName: options?.voiceName || settingsRef.current.geminiVoice,
            style: options?.style || settingsRef.current.djStyle,
            withJingle: options?.withJingle ?? settingsRef.current.jingleEnabled,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setBroadcastTestMsg({ ok: false, text: data?.error || 'Sesli anons gönderilemedi.' });
          return false;
        }
        setBroadcastTestMsg({ ok: true, text: 'DJ sesli anonsu canlı yayın akışına gönderildi.' });
        return true;
      } catch {
        setBroadcastTestMsg({ ok: false, text: 'Anons gönderiminde hata oluştu.' });
        return false;
      }
    },
    [appendLog]
  );

  const speakAnnouncement = useCallback(
    async (
      text: string,
      withDelay = false,
      isDedication = false,
      customStyle?: string,
      overrideVoice?: GeminiVoiceName,
      overrideJingle?: boolean
    ) => {
      const cleanSpokenText = sanitizeRespectfulTurkish(text);
      if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
        if (speechActiveCountRef.current === 0) {
          setIsAnnouncing(false);
        }
        return;
      }
      if (liveExclusiveLockActiveRef.current) {
        setActiveAnonsText(cleanSpokenText);
        if (speechActiveCountRef.current === 0) {
          setIsAnnouncing(false);
        }
        return;
      }
      if (!settings.sesAnonsDurumu) {
        setActiveAnonsText(cleanSpokenText);
        appendLog('ANONS', cleanSpokenText);
        if (speechActiveCountRef.current === 0) {
          setIsAnnouncing(false);
        }
        return;
      }

      const enqueuedGen = speakGenerationRef.current;

      const queuedTask = speechChainRef.current.then(async () => {
        if (speakGenerationRef.current !== enqueuedGen) return;
        setActiveAnonsText(cleanSpokenText);
        appendLog('ANONS', cleanSpokenText);
        speechActiveCountRef.current += 1;
        isAnnouncingRef.current = true;
        setIsAnnouncing(true);
        const synthStartedAt = Date.now();
        try {
          if (isDedication && settings.jingleEnabled) {
            playSoundEffect('dedication', settings.anonsVolume);
          }

          await playVoiceAnnouncement({
            text: cleanSpokenText,
            engine: settings.voiceEngine,
            ttsModel: settings.ttsModel,
            geminiVoice: overrideVoice || settings.geminiVoice,
            edgeVoice: settings.edgeVoice || 'tr-TR-EmelNeural',
            edgeRate: settings.edgeRate ?? 4,
            edgePitch: settings.edgePitch ?? 0,
            djStyle: customStyle || settings.djStyle,
            volume: settings.anonsVolume,
            withJingle:
              typeof overrideJingle === 'boolean'
                ? overrideJingle
                : !isDedication && settings.jingleEnabled,
            forwardToBroadcaster: broadcastLiveRef.current,
            onEngineNotice: (notice) => appendLog('UYARI', notice),
          });
          const elapsedMs = Math.max(0, Date.now() - synthStartedAt);
          setHealthState((prev) => {
            const count = prev.anonsCount + 1;
            const avg = Math.round(((prev.avgAnonsLatencyMs * prev.anonsCount) + elapsedMs) / count);
            const delayed = elapsedMs > 18000;
            return {
              ...prev,
              anonsCount: count,
              lastAnonsLatencyMs: elapsedMs,
              avgAnonsLatencyMs: avg,
              anonsDelayEvents: prev.anonsDelayEvents + (delayed ? 1 : 0),
              ...(delayed
                ? {
                    lastIncidentAt: nowTimeStr(),
                    incidents: [
                      {
                        id: `h-dly-${Date.now()}`,
                        timestamp: nowTimeStr(),
                        kind: 'anons_delay' as const,
                        severity: 'warn' as const,
                        message: `Anons gecikti (${(elapsedMs / 1000).toFixed(1)} sn): "${cleanSpokenText.slice(0, 48)}..."`,
                      },
                      ...prev.incidents,
                    ].slice(0, 60),
                  }
                : {}),
            };
          });
        } finally {
          speechActiveCountRef.current = Math.max(0, speechActiveCountRef.current - 1);
          if (speechActiveCountRef.current === 0) {
            isAnnouncingRef.current = false;
            setIsAnnouncing(false);
          }
          if (settings.voiceEngine === 'gemini') {
            fetchPoolStatus();
          }
        }
      });

      speechChainRef.current = queuedTask.catch(() => undefined);

      if (
        withDelay &&
        settings.anonsSuresi > 0 &&
        !settingsRef.current.announcementBedEnabled
      ) {
        await Promise.race([
          queuedTask,
          new Promise<void>((res) => window.setTimeout(res, settings.anonsSuresi * 1000)),
        ]);
      } else {
        await queuedTask;
      }
    },
    [
      appendLog,
      fetchPoolStatus,
      settings.anonsSuresi,
      settings.anonsVolume,
      settings.djStyle,
      settings.edgePitch,
      settings.edgeRate,
      settings.edgeVoice,
      settings.geminiVoice,
      settings.jingleEnabled,
      settings.sesAnonsDurumu,
      settings.ttsModel,
      settings.voiceEngine,
    ]
  );

  const touchListenerProfile = useCallback(
    (
      rawName: string,
      updates: {
        chatDelta?: number;
        requestDelta?: number;
        dedicationDelta?: number;
        pointsDelta?: number;
        songAdded?: string;
        topicAdded?: string;
        aiNote?: string;
        tableTag?: string;
        interactedWithAdded?: string;
        recentReplyAdded?: string;
        rememberedFactsAdded?: string[];
        favoriteGenresAdded?: string[];
        moodHint?: 'positive' | 'negative' | 'neutral';
        personalitySummary?: string;
        speechStyle?: string;
        visitDelta?: number;
      } = {}
    ): ListenerProfile | null => {
      const cleanName = cleanLobbyNickname(rawName, '');
      const lower = normalizeTurkishLower(cleanName);
      if (
        !cleanName ||
        lower === 'lobi' ||
        lower === 'lobimisafiri' ||
        lower === 'misafir' ||
        lower === 'otomatik dj' ||
        lower === 'gem ai'
      ) {
        return null;
      }
      const nowIso = new Date().toISOString();
      const prevMap = listenerProfilesRef.current;
      const existing: ListenerProfile = prevMap[lower] || {
        name: cleanName,
        normalizedKey: lower,
        firstSeenAt: nowIso,
        lastSeenAt: nowIso,
        chatCount: 0,
        requestCount: 0,
        dedicationCount: 0,
        points: 0,
        recentSongs: [],
        recentTopics: [],
        interactedWith: {},
        recentReplies: [],
        rememberedFacts: [],
        favoriteGenres: [],
        visitCount: 1,
      };
      const updatedSongs = updates.songAdded
        ? [updates.songAdded, ...existing.recentSongs.filter((s) => s !== updates.songAdded)].slice(
            0,
            6
          )
        : existing.recentSongs;
      const updatedTopics = updates.topicAdded
        ? [
            updates.topicAdded.slice(0, 80),
            ...existing.recentTopics.filter((t) => t !== updates.topicAdded),
          ].slice(0, 5)
        : existing.recentTopics;
      const cleanPartner = updates.interactedWithAdded
        ? cleanLobbyNickname(updates.interactedWithAdded, '')
        : '';
      const prevPartners = existing.interactedWith || {};
      const updatedPartners: Record<string, number> =
        cleanPartner && normalizeTurkishLower(cleanPartner) !== lower
          ? {
              ...prevPartners,
              [cleanPartner]: (prevPartners[cleanPartner] || 0) + 1,
            }
          : prevPartners;
      const updatedReplies = updates.recentReplyAdded
        ? [updates.recentReplyAdded.slice(0, 140), ...(existing.recentReplies || [])].slice(0, 4)
        : existing.recentReplies || [];
      const updatedFacts =
        updates.rememberedFactsAdded && updates.rememberedFactsAdded.length > 0
          ? Array.from(
              new Set([...updates.rememberedFactsAdded, ...(existing.rememberedFacts || [])])
            ).slice(0, 6)
          : existing.rememberedFacts || [];
      const updatedGenres =
        updates.favoriteGenresAdded && updates.favoriteGenresAdded.length > 0
          ? Array.from(
              new Set([...updates.favoriteGenresAdded, ...(existing.favoriteGenres || [])])
            ).slice(0, 4)
          : existing.favoriteGenres || [];
      const nextProfile: ListenerProfile = {
        ...existing,
        name: cleanName,
        lastSeenAt: nowIso,
        chatCount: existing.chatCount + (updates.chatDelta || 0),
        requestCount: existing.requestCount + (updates.requestDelta || 0),
        dedicationCount: existing.dedicationCount + (updates.dedicationDelta || 0),
        points: existing.points + (updates.pointsDelta || 0),
        recentSongs: updatedSongs,
        recentTopics: updatedTopics,
        aiNote: updates.aiNote || existing.aiNote,
        tableTag: updates.tableTag || existing.tableTag,
        interactedWith: updatedPartners,
        recentReplies: updatedReplies,
        rememberedFacts: updatedFacts,
        favoriteGenres: updatedGenres,
        lastMood: updates.moodHint || existing.lastMood,
        personalitySummary: updates.personalitySummary || existing.personalitySummary,
        speechStyle: updates.speechStyle || existing.speechStyle,
        visitCount: (existing.visitCount || 1) + (updates.visitDelta || 0),
      };
      const nextMap = { ...prevMap, [lower]: nextProfile };
      listenerProfilesRef.current = nextMap;
      setListenerProfiles(nextMap);
      return nextProfile;
    },
    []
  );

  const analyzeLobbyInteraction = useCallback(
    (sender: string, rawMsg: string): { tableTag?: string; partner?: string } => {
      const cleanSender = cleanLobbyNickname(sender, '');
      const senderKey = normalizeTurkishLower(cleanSender);
      const tableMatch = rawMsg.match(/(?:\bmasa\s*#?\s*(\d{1,4})|\b(\d{1,4})\s*\.?\s*masa\b)/i);
      const tableTag = tableMatch ? `Masa ${tableMatch[1] || tableMatch[2]}` : undefined;

      let partner: string | undefined;
      const tagMatches = Array.from(rawMsg.matchAll(/@([A-Za-zÇĞIİÖŞÜçğıiöşü0-9_.\-]{2,24})/g));
      for (const m of tagMatches) {
        const candidate = cleanLobbyNickname(m[1], '');
        const candKey = normalizeTurkishLower(candidate);
        if (!candidate || candKey === senderKey) continue;
        const activeBotName = resolveEffectiveBotName(
          settingsRef.current.lobbyBotName,
          bridgeHeartbeatRef.current.activeNick
        );
        const botNorm = activeBotName
          ? normalizeTurkishLower(activeBotName).replace(/\s+/g, '')
          : '';
        const radNorm = normalizeTurkishLower(settingsRef.current.radyoAdi || 'imaj fm').replace(/\s+/g, '');
        const candCompact = candKey.replace(/\s+/g, '');
        if ((botNorm && candCompact === botNorm) || candCompact === radNorm || candCompact === 'imajfm' || candCompact === 'bot') {
          continue;
        }
        partner = candidate;
        break;
      }

      if (!partner && lastSpeakerRef.current) {
        const prev = lastSpeakerRef.current;
        if (normalizeTurkishLower(prev.user) !== senderKey && Date.now() - prev.at < 90_000) {
          partner = prev.user;
        }
      }

      if (cleanSender && senderKey !== 'lobi' && senderKey !== 'misafir') {
        lastSpeakerRef.current = { user: cleanSender, at: Date.now() };
      }

      return { tableTag, partner };
    },
    []
  );

  const lobbyReplyChainRef = useRef<Promise<void>>(Promise.resolve());

  const cleanLobbySongLabel = useCallback((artist?: string, song?: string): string => {
    return cleanArtistAndSongTitle(artist, song);
  }, []);

  const sendLobbyReply = useCallback(
    async (
      text: string,
      targetUser?: string,
      kind = 'studio_reply',
      isManual = false,
      options?: { skipReactionDelay?: boolean }
    ) => {
      const cleanTargetNick = cleanLobbyNickname(targetUser || '', '');
      const isFakeTarget =
        !cleanTargetNick ||
        ['lobi', 'misafir', 'lobimisafiri'].includes(normalizeTurkishLower(cleanTargetNick));
      const safeTargetUser = isFakeTarget ? undefined : cleanTargetNick;
      const compactLimit = kind === 'ai_chat' || kind === 'studio_reply' ? 240 : 380;
      let rawClean = sanitizeRespectfulTurkish(text.trim().slice(0, compactLimit));
      rawClean = rawClean.replace(/^@(?:lobi|misafir|lobimisafiri)\b\s*/i, '').trim();
      if (!rawClean) return;
      if (kind === 'lobby_anons' && !isManual) {
        return;
      }
      const opModeNow = resolveOperationMode(settingsRef.current.operationMode);
      if (opModeNow === 'yayin') {
        const yayinRequestFeedbackKinds = new Set([
          'request_queued',
          'request_now',
          'request_preempt',
          'request_cooldown',
          'request_not_found',
          'request_invalid',
          'request_duplicate',
          'request_queue_full',
          'now_playing',
          'now_playing_info',
          'queue_list',
          'queue_empty',
        ]);
        const allowFeedback =
          yayinRequestFeedbackKinds.has(kind) &&
          settingsRef.current.yayinModuIstekBildirimi !== false;
        if (!allowFeedback && !isManual) {
          appendLog(
            'BİLGİ',
            `[Yayın Modu · Sohbet Kapalı] Lobiye mesaj gönderilmedi (${kind}): "${rawClean.slice(0, 60)}"`
          );
          return;
        }
      } else if (!isLobbyChatModuleEnabled(opModeNow)) {
        appendLog(
          'BİLGİ',
          `[Yayın Modu · Yazı Kapalı] Lobiye mesaj gönderilmedi (${kind}): "${rawClean.slice(0, 60)}"`
        );
        return;
      }
      if (!isManual && !settingsRef.current.lobbyBridgeEnabled) {
        appendLog(
          'UYARI',
          `[Lobi Yanıt Atlandı] Lobi köprüsü kapalı (${kind}) — mesaj gönderilmedi: "${rawClean.slice(0, 70)}"`
        );
        return;
      }
      if (!isManual && settingsRef.current.autoPostLobbyReplies === false) {
        appendLog(
          'UYARI',
          `[Lobi Yanıt Atlandı] Oto-Yazma kapalı (${kind}) — "${rawClean.slice(0, 70)}"`
        );
        return;
      }

      // Guard against duplicate simultaneous or repeated answers (both target+body and body-only fingerprint)
      const nowTs = Date.now();
      const bodyFp = normalizeTurkishLower(rawClean)
        .replace(/^\[[^\]]{2,34}\]\s*/g, '')
        .replace(/^@\S+\s*/g, '')
        .replace(/[^\p{L}\p{N}\s]/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 120);
      const dedupKey = `${(safeTargetUser || '').trim().toLowerCase()}::${bodyFp}`;
      const bodyOnlyKey = `body::${bodyFp}`;
      const dedupWindowMs = isManual ? 3500 : 15000;
      const prevSentAt = Math.max(
        lastSentSignatureMapRef.current.get(dedupKey) || 0,
        lastSentSignatureMapRef.current.get(bodyOnlyKey) || 0
      );
      if (bodyFp && nowTs - prevSentAt < dedupWindowMs) {
        appendLog('BİLGİ', `[Tekrar Koruması] Aynı lobi mesajı atlandı (${kind}).`);
        return;
      }
      lastSentSignatureMapRef.current.set(dedupKey, nowTs);
      if (bodyFp) lastSentSignatureMapRef.current.set(bodyOnlyKey, nowTs);
      if (lastSentSignatureMapRef.current.size > 50) {
        for (const [k, t] of lastSentSignatureMapRef.current.entries()) {
          if (nowTs - t > 60_000) lastSentSignatureMapRef.current.delete(k);
        }
      }

      const activeBotLabel = resolveEffectiveBotName(
        settingsRef.current.lobbyBotName,
        bridgeHeartbeatRef.current.activeNick
      );
      const botLabel = activeBotLabel.trim();
      const stationName = (settingsRef.current.radyoAdi || 'İmaj FM').trim();
      const useFormatted = settingsRef.current.formattedLobbyMessages !== false;
      const cleanText = useFormatted
        ? formatLobbyMessage({
            kind,
            text: rawClean,
            botLabel,
            stationName,
            targetUser: safeTargetUser,
            useBotPrefix: settingsRef.current.lobbyUseBotPrefix !== false && Boolean(botLabel),
            orderedAnnouncements: settingsRef.current.lobbyOrderedAnnouncements !== false,
          }).slice(0, 415)
        : settingsRef.current.lobbyUseBotPrefix !== false &&
          kind !== 'global_announce' &&
          botLabel &&
          !rawClean.startsWith('[')
        ? `[${botLabel}] ${rawClean}`.slice(0, 360)
        : rawClean.slice(0, 360);

      if (kind !== 'quick_global' && kind !== 'command_hint') {
        recentBotRepliesRef.current = [rawClean, ...recentBotRepliesRef.current].slice(0, 18);
      }

      const task = lobbyReplyChainRef.current.then(async () => {
        // User-controlled reply delay (1-30s) acts both as human reaction pacing & anti-flood gap
        const sNow = settingsRef.current;
        const delaySec =
          typeof sNow.lobbyReplyDelaySec === 'number' && Number.isFinite(sNow.lobbyReplyDelaySec)
            ? Math.max(1, Math.min(30, sNow.lobbyReplyDelaySec))
            : sNow.lobbyReplySpeed === 'hizli'
            ? 1
            : sNow.lobbyReplySpeed === 'yavas'
            ? 5
            : 3;
        const autoGapMs = delaySec * 1000;
        const elapsedSinceLast = Date.now() - lastLobbyPostAtRef.current;
        const waitForGapMs = isManual
          ? Math.max(0, 350 - elapsedSinceLast)
          : !options?.skipReactionDelay && elapsedSinceLast >= autoGapMs
          ? autoGapMs
          : Math.max(0, autoGapMs - elapsedSinceLast);

        if (waitForGapMs > 0) {
          await new Promise<void>((resolve) => window.setTimeout(resolve, waitForGapMs));
        }

        const startedAt = Date.now();
        try {
          const res = await apiFetch('/api/lobby/reply', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: cleanText, targetUser: safeTargetUser, kind }),
          });
          lastLobbyPostAtRef.current = Date.now();
          const elapsedMs = Date.now() - startedAt;
          if (!res.ok) {
            const errBody = await res.json().catch(() => ({}));
            appendLog(
              'HATA',
              `[Lobi Yanıt Hatası · ${elapsedMs}ms] HTTP ${res.status} (${kind}): ${
                errBody?.error || 'Yanıt kuyruğuna eklenemedi.'
              }`
            );
            return;
          }
          const data = await res.json().catch(() => ({}));
          const rep: LobbyReplyEntry = data?.reply || {
            id: makeId(),
            targetUser,
            text: cleanText,
            kind,
            timestamp: new Date().toISOString(),
          };
          setLobbyReplies((prev) => [rep, ...prev].slice(0, 29));

          const hb = bridgeHeartbeatRef.current;
          if (!hb.connected) {
            appendLog(
              'UYARI',
              `[Lobi Teslimat · ${elapsedMs}ms] Kuyruğa eklendi ancak ne Sunucu WebSocket (Mtr697) ne de Tampermonkey köprüsü bağlı.`
            );
          } else if (hb.mode !== 'metaren_ws' && !hb.hasInput) {
            appendLog(
              'UYARI',
              `[Lobi Teslimat · ${elapsedMs}ms] Köprü v${hb.version || '3.4'} bağlı fakat Okeysin sohbet kutusu kilitli değil — Okeysin sağ altta "Kutu Seç"e basın.`
            );
          } else if (hb.lastDeliveryOk === false && hb.lastDeliveryError) {
            appendLog(
              'UYARI',
              `[Lobi Teslimat Uyarı] Önceki mesaj Okeysin kutusuna yazılamadı: ${hb.lastDeliveryError}`
            );
          }

          appendLog(
            'BAŞARILI',
            `[Lobi Yanıt · ${elapsedMs}ms] ${cleanText.replace(/\s*\n+\s*/g, ' │ ')}`
          );
        } catch (err) {
          const elapsedMs = Date.now() - startedAt;
          appendLog(
            'HATA',
            `[Lobi Yanıt Ağ Hatası · ${elapsedMs}ms] (${kind}): ${
              err instanceof Error ? err.message : 'Bağlantı kesildi.'
            }`
          );
        }
      });
      lobbyReplyChainRef.current = task.catch(() => undefined);
      await task;
    },
    [appendLog]
  );

  const pushServerModeration = useCallback(
    async (payload: {
      user: string;
      action: 'delete_message' | 'mute_user' | 'unmute_user';
      messageSnippet?: string;
      reason?: string;
      expiresAt?: number | null;
    }) => {
      try {
        await apiFetch('/api/lobby/moderation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } catch {
        // ignore transient network failure
      }
    },
    []
  );

  const handleMuteUser = useCallback(
    (
      rawName: string,
      reason: 'profanity' | 'spam' | 'manual' = 'manual',
      lastMessage?: string,
      overrideMinutes?: number
    ) => {
      const cleanName = cleanLobbyNickname(rawName, '');
      if (!cleanName) return;
      const key = cleanName.toLowerCase();
      const mins =
        overrideMinutes !== undefined
          ? overrideMinutes
          : settingsRef.current.muteDurationMinutes ?? 10;
      const expiresAt = mins > 0 ? Date.now() + mins * 60000 : null;
      const prevEntry = mutedUsersRef.current[key];
      const nextEntry: MutedUserEntry = {
        normalizedKey: key,
        name: cleanName,
        reason,
        mutedAt: nowTimeStr(),
        expiresAt,
        offenseCount: (prevEntry?.offenseCount || 0) + 1,
        lastMessage: lastMessage?.slice(0, 120) || prevEntry?.lastMessage,
      };
      const nextMap = { ...mutedUsersRef.current, [key]: nextEntry };
      mutedUsersRef.current = nextMap;
      setMutedUsers(nextMap);

      const modItem: ModerationEventEntry = {
        id: makeId(),
        user: cleanName,
        reason,
        action: 'muted',
        detail:
          reason === 'profanity'
            ? 'Kötü söz algılandı'
            : reason === 'spam'
            ? 'Spam/Flood algılandı'
            : 'Manuel sessize alma',
        messageSnippet: (lastMessage || '').slice(0, 90),
        timestamp: nowTimeStr(),
      };
      setModerationLog((prev) => [modItem, ...prev].slice(0, 39));
      appendLog(
        'UYARI',
        `[MODERASYON] @${cleanName} sessize alındı (${mins > 0 ? `${mins} dk` : 'Kalıcı'} · ${modItem.detail}). Yayın kesintisiz sürüyor.`
      );
      void pushServerModeration({
        user: cleanName,
        action: 'mute_user',
        messageSnippet: lastMessage?.slice(0, 100),
        reason: modItem.detail,
        expiresAt,
      });
    },
    [appendLog, pushServerModeration]
  );

  const handleUnmuteUser = useCallback(
    (userKeyOrName: string) => {
      const key = cleanLobbyNickname(userKeyOrName, userKeyOrName).toLowerCase();
      const target = mutedUsersRef.current[key] || mutedUsersRef.current[userKeyOrName.toLowerCase()];
      if (!target) return;
      const nextMap = { ...mutedUsersRef.current };
      delete nextMap[target.normalizedKey];
      mutedUsersRef.current = nextMap;
      setMutedUsers(nextMap);
      appendLog('BİLGİ', `[MODERASYON] @${target.name} kullanıcısının sessizliği kaldırıldı.`);
      void pushServerModeration({
        user: target.name,
        action: 'unmute_user',
      });
    },
    [appendLog, pushServerModeration]
  );

  const handleDeleteLobbyMessage = useCallback(
    (entry: LobbyChatEntry, alsoMute = false) => {
      setLobbyChatFeed((prev) => prev.filter((item) => item.id !== entry.id));
      const modItem: ModerationEventEntry = {
        id: makeId(),
        user: entry.user,
        reason: 'manual',
        action: alsoMute ? 'deleted_and_muted' : 'deleted',
        detail: alsoMute ? 'Mesaj silindi + sessize alındı' : 'Mesaj silindi',
        messageSnippet: entry.text.slice(0, 90),
        timestamp: nowTimeStr(),
      };
      setModerationLog((prev) => [modItem, ...prev].slice(0, 39));
      appendLog('UYARI', `[MODERASYON] ${entry.user} mesajı gizlendi/silindi.`);
      void pushServerModeration({
        user: entry.user,
        action: 'delete_message',
        messageSnippet: entry.text.slice(0, 100),
        reason: 'Stüdyo moderasyonu',
      });
      if (alsoMute) {
        handleMuteUser(entry.user, 'manual', entry.text);
      }
    },
    [appendLog, handleMuteUser, pushServerModeration]
  );

  const moderateIncomingLobbyEvent = useCallback(
    (rawUser: string, message: string): boolean => {
      if (isLikelySystemLine(rawUser, message)) {
        return true;
      }
      const cleanUser = cleanLobbyNickname(rawUser, 'Lobi');
      const userKey = cleanUser.toLowerCase();

      // Patron is exempt from auto-mute/moderation
      if (isPatronUser(cleanUser, settingsRef.current.patronUsername || 'K3N4N')) {
        return false;
      }

      // Check active mute (auto-expire if past expiresAt)
      const existingMute = mutedUsersRef.current[userKey];
      if (existingMute) {
        const activeMute = isUserCurrentlyMuted(mutedUsersRef.current, cleanUser);
        if (activeMute) {
          return true;
        }
        const nextMap = { ...mutedUsersRef.current };
        delete nextMap[userKey];
        mutedUsersRef.current = nextMap;
        setMutedUsers(nextMap);
      }

      if (settingsRef.current.moderationEnabled === false) {
        return false;
      }

      const badWord = detectProfanity(message, settingsRef.current.profanityWords || []);
      const spamDetail = !badWord
        ? detectSpam(userKey, message, spamTrackerRef.current, {
            windowSec: settingsRef.current.spamWindowSec,
            maxMessages: settingsRef.current.spamMaxMessages,
          })
        : null;

      // If user explicitly tags the bot with NSFW/provocative bait (and no link/flood spam), let witty deflection handle it!
      if (
        !spamDetail &&
        detectProvocativeOrNsfwBait(message) &&
        matchBotMention(
          message,
          settingsRef.current.lobbyBotName,
          settingsRef.current.radyoAdi,
          bridgeHeartbeatRef.current.activeNick
        ).matched
      ) {
        return false;
      }

      if (!badWord && !spamDetail) {
        return false;
      }

      const reason: 'profanity' | 'spam' = badWord ? 'profanity' : 'spam';
      const detail = badWord ? `Kötü söz filtresi (${badWord})` : spamDetail || 'Spam/Flood';
      const autoDel = settingsRef.current.autoDeleteBadMessages !== false;
      const autoMute = settingsRef.current.autoMuteOnOffense !== false;

      if (autoDel) {
        const normSnippet = message.toLowerCase().trim();
        setLobbyChatFeed((prev) =>
          prev.filter(
            (item) =>
              !(
                item.user.toLowerCase() === userKey &&
                item.text.toLowerCase().trim() === normSnippet
              )
          )
        );
        void pushServerModeration({
          user: cleanUser,
          action: 'delete_message',
          messageSnippet: message.slice(0, 100),
          reason: detail,
        });
      }

      if (autoMute) {
        handleMuteUser(cleanUser, reason, message);
      } else {
        const modItem: ModerationEventEntry = {
          id: makeId(),
          user: cleanUser,
          reason,
          action: 'deleted',
          detail,
          messageSnippet: message.slice(0, 90),
          timestamp: nowTimeStr(),
        };
        setModerationLog((prev) => [modItem, ...prev].slice(0, 39));
        appendLog(
          'UYARI',
          `[MODERASYON] @${cleanUser} mesajı engellendi (${detail}). Yayın kesintisiz devam ediyor.`
        );
      }

      return true;
    },
    [appendLog, handleMuteUser, pushServerModeration]
  );

  const resolveBroadcastAwareness = useCallback((): {
    broadcastPhase: BroadcastAwarenessPhase;
    liveDjName?: string;
    broadcasterOnAir: boolean;
  } => {
    const s = settingsRef.current;
    if (!isBroadcastModuleEnabled(s.operationMode)) {
      return {
        broadcastPhase: 'chat_only',
        liveDjName: undefined,
        broadcasterOnAir: false,
      };
    }
    const snap = broadcastStatusRef.current;
    const stats = snap?.stats;
    const isLiveHumanFromApi = Boolean(stats?.online && stats?.autodjActive === false);
    const isLiveDj = Boolean(s.liveDjMode || isLiveHumanFromApi);
    const isStreamOrMusicActive = Boolean(
      isPlayingRef.current || broadcastLiveRef.current || stats?.online
    );
    const broadcastPhase: BroadcastAwarenessPhase = isLiveDj
      ? 'live_dj'
      : isStreamOrMusicActive
      ? 'auto_music'
      : 'chat_only';

    const manualDj = s.liveDjName?.trim();
    const apiServerTitle = stats?.serverTitle?.trim();
    const apiSong = stats?.currentSong?.trim();
    const stationLower = (s.radyoAdi || '').trim().toLocaleLowerCase('tr-TR');
    const cleanApiTitle =
      apiServerTitle &&
      apiServerTitle.toLocaleLowerCase('tr-TR') !== stationLower &&
      !/offline|kapalı|bekleniyor/i.test(apiServerTitle)
        ? apiServerTitle
        : undefined;
    const liveDjName =
      manualDj ||
      cleanApiTitle ||
      (isLiveHumanFromApi && apiSong && !apiSong.includes(' - ') ? apiSong : undefined);

    return {
      broadcastPhase,
      liveDjName,
      broadcasterOnAir: isLiveDj,
    };
  }, []);

  const handleAiReplyToLobby = useCallback(
    async (params: {
      targetUser: string;
      message: string;
      speakOnAir?: boolean;
      mode?: 'chat_reply' | 'welcome_back' | 'manual_shoutout' | 'topic_starter';
      isExplicitMention?: boolean;
    }): Promise<boolean> => {
      if (!isLobbyChatModuleEnabled(settingsRef.current.operationMode)) {
        return false;
      }
      if (lobbyAiInFlightRef.current) {
        appendLog(
          'BİLGİ',
          `[Lobi AI Gecikme] Önceki AI yanıtı sürüyor; @${cleanLobbyNickname(params.targetUser, 'Misafir')} isteği beklemeye alındı.`
        );
        return false;
      }
      lobbyAiInFlightRef.current = true;
      setIsLobbyAiReplying(true);
      const startedAt = Date.now();
      try {
        const rawTargetClean = cleanLobbyNickname(params.targetUser, '');
        const isFakeTarget =
          !rawTargetClean ||
          ['lobi', 'misafir', 'lobimisafiri'].includes(normalizeTurkishLower(rawTargetClean));
        const cleanUser = isFakeTarget ? '' : rawTargetClean;
        const safeTagForLog = cleanUser ? `@${cleanUser}` : 'Lobi';

        if (params.mode !== 'topic_starter' && detectProvocativeOrNsfwBait(params.message)) {
          const wittyReply = buildWittyDeflectionReply(cleanUser, recentBotRepliesRef.current);
          await sendLobbyReply(
            wittyReply,
            cleanUser || undefined,
            'ai_chat',
            false
          );
          lastLobbyAiReplyAtRef.current = Date.now();
          appendLog(
            'BAŞARILI',
            `[Hazırcevap Savunma] ${safeTagForLog} tahrik/uygunsuz mesajı espriyle savuşturuldu.`
          );
          return true;
        }

        const profile = cleanUser
          ? listenerProfilesRef.current[normalizeTurkishLower(cleanUser)] || null
          : null;
        const activeGem = gemsRef.current.find((g) => g.id === activeGemIdRef.current) || gemsRef.current[0];
        const activeTrack = currentTrackRef.current;
        const awareness = resolveBroadcastAwareness();
        const broadcasterOnAir = awareness.broadcasterOnAir;

        // Build active pair interaction summary from profiles
        const pairList: string[] = [];
        const allProfs = Object.values(listenerProfilesRef.current);
        for (const p of allProfs) {
          const topPartner = p.interactedWith
            ? Object.entries(p.interactedWith).sort((a, b) => b[1] - a[1])[0]
            : undefined;
          if (topPartner) {
            pairList.push(`${p.name} ↔ ${topPartner[0]} (${topPartner[1]}x)${p.tableTag ? ` · ${p.tableTag}` : ''}`);
          }
          if (pairList.length >= 6) break;
        }

        const memoryRecognitionHint = buildMemoryRecognitionHint(
          profile,
          listenerProfilesRef.current,
          awareness.broadcastPhase === 'chat_only',
          params.message
        );

        const res = await apiFetch('/api/gem/lobby-reply', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            stationName: settingsRef.current.radyoAdi,
            botName: resolveEffectiveBotName(
              settingsRef.current.lobbyBotName,
              bridgeHeartbeatRef.current.activeNick
            ),
            patronUsername: settingsRef.current.patronUsername || 'K3N4N',
            humorEnabled: settingsRef.current.lobbyAiHumorEnabled !== false,
            personalityMode: settingsRef.current.lobbyPersonalityMode || 'otomatik',
            aiProvider: settingsRef.current.lobbyAiProvider || 'auto',
            isExplicitMention: Boolean(params.isExplicitMention),
            broadcasterOnAir,
            broadcastPhase: awareness.broadcastPhase,
            liveDjName: awareness.liveDjName,
            lobbySentiment: lobbySentimentRef.current,
            gemName: activeGem?.name,
            gemRole: activeGem?.role,
            systemInstruction: activeGem?.systemInstruction,
            triggerUser: cleanUser || 'Misafir',
            triggerMessage: params.message,
            mode: params.mode || 'chat_reply',
            tableTag: profile?.tableTag,
            pairInteractions: pairList,
            recentBotReplies: recentBotRepliesRef.current,
            listenerProfile: profile,
            memoryRecognitionHint,
            recentLobbyChat: lobbyChatFeedRef.current.slice(0, 14).reverse(),
            currentTrackTitle:
              awareness.broadcastPhase === 'chat_only'
                ? 'Sohbet Modu'
                : activeTrack
                ? `${activeTrack.sanatci} - ${activeTrack.sarkiAdi}`
                : awareness.liveDjName
                ? `${awareness.liveDjName} Canlı Yayını`
                : 'Otomatik Yayın',
            queueLength: queueRef.current.length,
            upcomingTitles:
              awareness.broadcastPhase === 'chat_only'
                ? []
                : queueRef.current
                    .slice(0, 3)
                    .map((q) => `${q.sanatci} - ${q.sarkiAdi}`),
          }),
        });

        const elapsedMs = Date.now() - startedAt;
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.lobbyChatReply) {
          appendLog(
            'HATA',
            `[Lobi AI Hatası · ${elapsedMs}ms] HTTP ${res.status} (${safeTagForLog}): ${
              data?.error || 'Yanıt üretilemedi.'
            }`
          );
          return false;
        }

        if (data.engineSource === 'free-fallback' && data.fallbackReason) {
          appendLog(
            'UYARI',
            `[Ücretsiz Sohbet · ${elapsedMs}ms · ${data.appliedPersonality || 'otomatik'}] ${safeTagForLog} yanıtlandı (${data.fallbackReason}).`
          );
        } else {
          appendLog(
            'BAŞARILI',
            `[Lobi AI · ${elapsedMs}ms · ${data.engineSource || 'gemini'}${
              data.appliedPersonality ? `/${data.appliedPersonality}` : ''
            }] ${safeTagForLog} için yanıt üretildi.`
          );
        }

        let replyText = String(data.lobbyChatReply)
          .replace(/^@(?:lobi|misafir|lobimisafiri)\b\s*/i, '')
          .trim();
        let spokenScript = typeof data.broadcastScript === 'string' ? data.broadcastScript : '';
        if (isTooSimilarReply(replyText, recentBotRepliesRef.current)) {
          const freshTopic = buildSmartLobbyTopic({
            stationName: settingsRef.current.radyoAdi,
            currentTrackTitle:
              awareness.broadcastPhase === 'chat_only'
                ? 'Okeysin Sohbet'
                : activeTrack
                ? `${activeTrack.sanatci} - ${activeTrack.sarkiAdi}`
                : 'Canlı Yayın',
            broadcasterOnAir,
            profiles: listenerProfilesRef.current,
            recentChat: lobbyChatFeedRef.current,
            recentBotReplies: recentBotRepliesRef.current,
            personality: settingsRef.current.lobbyPersonalityMode,
          });
          replyText =
            params.mode === 'topic_starter' || !cleanUser
              ? freshTopic
              : `@${cleanUser} ${freshTopic.replace(/^@\S+\s*/, '')}`;
          if (awareness.broadcastPhase === 'chat_only' || broadcasterOnAir) {
            replyText = replyText
              .replace(/!çal\s*[^\s.,!]*/gi, 'sohbet')
              .replace(/otomatik\s*yay[ıi]nday[ıi]z|oto\s*yay[ıi]nday[ıi]z|otomatik\s*yay[ıi]n/gi, broadcasterOnAir ? 'canlı yayıncı yayında' : 'sohbet modundayız')
              .replace(/şark[ıi]\s*iste(?:yebilirsin(?:iz)?)?/gi, broadcasterOnAir ? 'yayının tadını çıkar' : 'sohbete katıl');
          }
          spokenScript = replyText.replace(/@/g, '').trim();
        }

        if (detectProvocativeOrNsfwBait(replyText)) {
          replyText = buildWittyDeflectionReply(cleanUser, recentBotRepliesRef.current);
          spokenScript = '';
        }

        if (broadcasterOnAir) {
          replyText = replyText
            .replace(/!çal\s*[^\s.,!]*/gi, 'canlı yayın')
            .replace(/istek\s*(?:iste(?:yebilirsin(?:iz)?)?|gönder|yaz)/gi, 'sohbete katıl');
        }

        if (cleanUser) {
          touchListenerProfile(cleanUser, {
            ...(data.listenerMemoryNote ? { aiNote: String(data.listenerMemoryNote) } : {}),
            recentReplyAdded: replyText,
          });
        }

        await sendLobbyReply(
          replyText,
          cleanUser || undefined,
          params.mode === 'topic_starter' ? 'topic_starter' : 'ai_chat',
          params.mode === 'topic_starter' || params.mode === 'manual_shoutout',
          { skipReactionDelay: true }
        );
        lastLobbyAiReplyAtRef.current = Date.now();

        if (params.mode === 'topic_starter' || params.isExplicitMention) {
          const cleanTopicNote = replyText.replace(/@\S+/g, '').replace(/\[[^\]]+\]/g, '').trim();
          if (cleanTopicNote) {
            pendingLobbyTopicHintRef.current = cleanTopicNote.slice(0, 140);
          }
        }

        const voiceLobbyEnabled = settingsRef.current.lobbyVoiceInteractionEnabled !== false;
        // In yayin_sohbet mode, keep routine lobby chat silent on TTS so it blends into ONE unified song announcement
        const shouldSpeak =
          awareness.broadcastPhase !== 'chat_only' &&
          params.speakOnAir === true;
        if (
          shouldSpeak &&
          voiceLobbyEnabled &&
          spokenScript &&
          settingsRef.current.sesAnonsDurumu
        ) {
          const effectCue = typeof data.effectCue === 'string' ? data.effectCue : 'none';
          if (effectCue !== 'none') {
            const localFx = effectCue === 'chime' ? 'timeSignal' : effectCue;
            if (
              localFx === 'jingle' ||
              localFx === 'applause' ||
              localFx === 'timeSignal' ||
              localFx === 'dedication'
            ) {
              handleTriggerSoundEffect(localFx);
            }
          }
          await speakAnnouncement(
            spokenScript,
            false,
            false,
            undefined,
            undefined,
            false
          );
        }
        return true;
      } catch (err) {
        const elapsedMs = Date.now() - startedAt;
        appendLog(
          'HATA',
          `[Lobi AI Bağlantı Hatası · ${elapsedMs}ms] (${params.targetUser}): ${
            err instanceof Error ? err.message : 'Bilinmeyen hata'
          }`
        );
        return false;
      } finally {
        lobbyAiInFlightRef.current = false;
        setIsLobbyAiReplying(false);
        const now = Date.now();
        if (settingsRef.current.chatPausedByPatron) {
          mentionQueueRef.current = [];
        }
        while (mentionQueueRef.current.length > 0 && !settingsRef.current.chatPausedByPatron) {
          const nextItem = mentionQueueRef.current.shift();
          if (nextItem && now - nextItem.at < 45_000) {
            const sNow = settingsRef.current;
            const delaySec =
              typeof sNow.lobbyReplyDelaySec === 'number' && Number.isFinite(sNow.lobbyReplyDelaySec)
                ? Math.max(1, Math.min(30, sNow.lobbyReplyDelaySec))
                : sNow.lobbyReplySpeed === 'hizli'
                ? 1
                : sNow.lobbyReplySpeed === 'yavas'
                ? 5
                : 3;
            const targetDelayMs = delaySec * 1000;
            const sinceLastReply = Math.max(
              0,
              now - Math.max(lastLobbyAiReplyAtRef.current, lastLobbyPostAtRef.current)
            );
            const paceDelay = Math.max(450, targetDelayMs - sinceLastReply);
            lastMentionTimerRef.current = window.setTimeout(() => {
              lastMentionTimerRef.current = null;
              if (settingsRef.current.chatPausedByPatron) return;
              void handleAiReplyToLobby({
                targetUser: nextItem.sender,
                message: nextItem.message,
                mode: 'chat_reply',
                isExplicitMention: true,
              });
            }, paceDelay);
            break;
          }
        }
      }
    },
    [appendLog, handleTriggerSoundEffect, resolveBroadcastAwareness, sendLobbyReply, speakAnnouncement, touchListenerProfile]
  );

  const handleStartLobbyGame = useCallback(
    async (
      mode: 'word_chain' | 'word_builder' | 'would_you_rather' | 'truth' | 'dare' | 'truth_or_dare'
    ) => {
      let nextState: LobbyGameState;
      let announcement: string;
      let target: string | undefined;

      if (mode === 'word_chain') {
        const res = startWordChainGame(lobbyGameRef.current?.currentWord);
        nextState = res.state;
        announcement = res.announcement;
      } else if (mode === 'word_builder') {
        const res = startWordBuilderGame(
          lobbyGameRef.current?.mode === 'word_builder'
            ? lobbyGameRef.current.availableLetters?.join('')
            : undefined,
          lobbyGameRef.current?.mode === 'word_builder' ? (lobbyGameRef.current.round || 0) + 1 : 1,
          lobbyGameRef.current?.mode === 'word_builder' ? lobbyGameRef.current.sessionScores : undefined
        );
        nextState = res.state;
        announcement = res.announcement;
      } else if (mode === 'would_you_rather') {
        const res = startWouldYouRatherGame();
        nextState = res.state;
        announcement = res.announcement;
      } else {
        const todKind = mode === 'truth' ? 'truth' : mode === 'dare' ? 'dare' : 'mixed';
        const res = createTruthOrDarePrompt(todKind, listenerProfilesRef.current);
        nextState = res.state;
        announcement = res.announcement;
        target = res.targetUser;
      }

      if ((mode === 'word_chain' || mode === 'word_builder') && settingsRef.current.wordGameEnabled === false) {
        updateSettings({ wordGameEnabled: true });
      }
      lastWordGameNudgeAtRef.current = Date.now();
      lobbyGameRef.current = nextState;
      setLobbyGame(nextState);
      appendLog('BAŞARILI', `[Lobi Eğlence] ${nextState.title} başlatıldı.`);
      await sendLobbyReply(announcement, target, 'game_round', true);
    },
    [appendLog, sendLobbyReply, updateSettings]
  );

  const handleCloseLobbyGame = useCallback(
    (announceSummary = true) => {
      const closing = lobbyGameRef.current;
      lobbyGameRef.current = null;
      setLobbyGame(null);
      appendLog('BİLGİ', '[Lobi Eğlence] Aktif lobi oyunu kapatıldı.');
      if (announceSummary && closing) {
        const summary = formatWordGameStopSummary(closing);
        if (summary) {
          void sendLobbyReply(summary, undefined, 'game_round', true);
        }
      }
    },
    [appendLog, sendLobbyReply]
  );

  const handleTriggerTopicStarter = useCallback(
    async (isManual = true, customPromptHint?: string) => {
      if (!isLobbyChatModuleEnabled(settingsRef.current.operationMode)) return;
      lastTopicStarterAtRef.current = Date.now();
      const sentAi = await handleAiReplyToLobby({
        targetUser: 'Lobi',
        message:
          customPromptHint ||
          'Lobideki sohbet hafızasını ve oyuncuları kullanarak tüm masayı sohbete çekecek eğlenceli, zeki ve yeni bir sohbet konusu aç!',
        mode: 'topic_starter',
        speakOnAir: false,
      });
      if (!sentAi) {
        const activeTrack = currentTrackRef.current;
        const awareness = resolveBroadcastAwareness();
        let topic = buildSmartLobbyTopic({
          stationName: settingsRef.current.radyoAdi,
          currentTrackTitle:
            awareness.broadcastPhase === 'chat_only'
              ? 'Okeysin Sohbet'
              : activeTrack
              ? `${activeTrack.sanatci} - ${activeTrack.sarkiAdi}`
              : awareness.liveDjName || 'Canlı Yayın',
          broadcasterOnAir: awareness.broadcasterOnAir,
          profiles: listenerProfilesRef.current,
          recentChat: lobbyChatFeedRef.current,
          recentBotReplies: recentBotRepliesRef.current,
          personality: settingsRef.current.lobbyPersonalityMode,
        });
        if (awareness.broadcastPhase === 'chat_only') {
          topic = topic
            .replace(/!çal\s*[^\s.,!]*/gi, 'sohbet')
            .replace(/otomatik\s*yay[ıi]nday[ıi]z|oto\s*yay[ıi]nday[ıi]z|yay[ıi]nday[ıi]z|otomatik\s*yay[ıi]n/gi, 'sohbet modundayız')
            .replace(/şark[ıi]\s*iste(?:yebilirsin(?:iz)?)?/gi, 'sohbete katıl');
        }
        await sendLobbyReply(topic, undefined, 'topic_starter', isManual);
      }
    },
    [handleAiReplyToLobby, resolveBroadcastAwareness, sendLobbyReply]
  );

  const handleStartQuizRef = useRef<
    (categoryOrOptions?: string | { category?: string; isSurpriseEvent?: boolean }) => Promise<void>
  >(async () => {});

  const handleTriggerSilenceReengagement = useCallback(
    async (analysisInput?: LobbySilenceAnalysis, isManual = false) => {
      if (!isLobbyChatModuleEnabled(settingsRef.current.operationMode)) return;
      if (silenceReengageInFlightRef.current) return;
      silenceReengageInFlightRef.current = true;
      try {
        const activeTrack = currentTrackRef.current;
        const currentTitle = activeTrack
          ? `${activeTrack.sanatci} - ${activeTrack.sarkiAdi}`
          : 'Canlı Yayın';
        const analysis =
          analysisInput ||
          scanLobbySilence(lobbyChatFeedRef.current, {
            fallbackLastActivityMs: lastLobbyIncomingChatAtRef.current,
            hasActiveQuiz: Boolean(activeQuizRef.current && !activeQuizRef.current.isSolved),
            lastEventKind: lastSilenceEventKindRef.current,
            stationName: settingsRef.current.radyoAdi,
            currentTrackTitle: currentTitle,
          });

        lastTopicStarterAtRef.current = Date.now();
        appendLog(
          'BİLGİ',
          `[Lobi Sessizlik Modülü] ${
            isManual ? 'Manuel tetikleme' : `${analysis.silentDurationLabel} sessizlik tespit edildi`
          } — Doğal sohbet konusu başlatılıyor (oyun moduna otomatik geçilmez).`
        );

        await handleTriggerTopicStarter(isManual, analysis.topicPromptHint);
      } finally {
        silenceReengageInFlightRef.current = false;
      }
    },
    [appendLog, handleTriggerTopicStarter]
  );

  const matchesBotMention = useCallback((rawMessage: string): { matched: boolean; stripped: string } => {
    return matchBotMention(
      rawMessage,
      settingsRef.current.lobbyBotName,
      settingsRef.current.radyoAdi,
      bridgeHeartbeatRef.current.activeNick
    );
  }, []);

  const maybeTriggerAiLobbyReply = useCallback(
    (sender: string, msg: string) => {
      if (!isLobbyChatModuleEnabled(settingsRef.current.operationMode)) {
        return;
      }
      if (settingsRef.current.chatPausedByPatron) {
        return;
      }
      const mention = matchesBotMention(msg);
      if (!settingsRef.current.autoLobbyAiEnabled && !mention.matched) {
        appendLog(
          'BİLGİ',
          `[Lobi AI Atlandı] Oto-Sohbet kapalı ve @etiket yok (${sender}).`
        );
        return;
      }

      const lower = normalizeTurkishLower(msg);
      lobbyChatCounterRef.current += 1;

      const sNow = settingsRef.current;
      const delaySec =
        typeof sNow.lobbyReplyDelaySec === 'number' && Number.isFinite(sNow.lobbyReplyDelaySec)
          ? Math.max(1, Math.min(30, sNow.lobbyReplyDelaySec))
          : sNow.lobbyReplySpeed === 'hizli'
          ? 1
          : sNow.lobbyReplySpeed === 'yavas'
          ? 5
          : 3;
      const pacingMs = delaySec * 1000;
      const baseCooldown = Math.max(5, sNow.autoLobbyCooldownSec ?? 12);
      const cooldownMs = Math.max(pacingMs, baseCooldown * 1000);
      const elapsed = Date.now() - Math.max(lastLobbyAiReplyAtRef.current, lastLobbyPostAtRef.current);

      const isQuestionOrTopic =
        /\b(dj|radyo|imaj|bot|yayın|yayin|anons|şarkı|sarki|nasılsın|nasilsin|naber|kimsin|ne|neden|niye|sence)\b/i.test(
          lower
        ) || lower.includes('?');
      const tagsAnotherUser = /@[A-Za-zÇĞIİÖŞÜçğıiöşü0-9_.\-]{2,}/.test(msg) && !mention.matched;
      const isGreeting =
        /\b(selam|slm|merhaba|mrb|günaydın|gunaydin|iyi akşamlar|iyi aksamlar|iyi geceler|hoş bulduk|hosbulduk|keyifler)\b/i.test(
          lower
        );
      const isConversationalBody = msg.trim().length >= 12 || lobbyChatCounterRef.current >= 2;

      if (!mention.matched && !isQuestionOrTopic && !isGreeting && !tagsAnotherUser && !isConversationalBody) {
        return;
      }

      if (mention.matched) {
        // Serialized FIFO mention queue respecting configured reply delay seconds
        const cleanSender = cleanLobbyNickname(sender, '');
        if (lobbyAiInFlightRef.current || lastMentionTimerRef.current !== null) {
          const existingIdx = mentionQueueRef.current.findIndex(
            (q) => normalizeTurkishLower(q.sender) === normalizeTurkishLower(cleanSender)
          );
          const item = { sender: cleanSender || sender, message: mention.stripped || msg, at: Date.now() };
          if (existingIdx !== -1) {
            mentionQueueRef.current[existingIdx] = item;
          } else {
            mentionQueueRef.current = [...mentionQueueRef.current.slice(-5), item];
          }
          appendLog(
            'BİLGİ',
            `[Lobi AI Sıra · ${mentionQueueRef.current.length}] Önceki yanıt ve ${delaySec}sn bekleme sonrası ${cleanSender || 'etiket'} yanıtlanacak.`
          );
          return;
        }
        const waitMs = elapsed >= pacingMs ? pacingMs : Math.max(pacingMs, pacingMs - elapsed);
        appendLog(
          'BİLGİ',
          `[Lobi Bekleme · ${(waitMs / 1000).toFixed(0)}sn] ${cleanSender || sender} yanıtı hazırlanıyor...`
        );
        lastMentionTimerRef.current = window.setTimeout(() => {
          lastMentionTimerRef.current = null;
          lobbyChatCounterRef.current = 0;
          void handleAiReplyToLobby({
            targetUser: cleanSender || sender,
            message: mention.stripped || msg,
            mode: 'chat_reply',
            isExplicitMention: true,
          });
        }, waitMs);
        return;
      }

      // Unmentioned chat blending: join conversation while strictly enforcing reply delay & cooldown
      if (elapsed < cooldownMs) {
        appendLog(
          'BİLGİ',
          `[Lobi AI Bekleme] ${sender} mesajı (${Math.ceil((cooldownMs - elapsed) / 1000)}sn bekleme kaldı).`
        );
        return;
      }

      if (lobbyAiInFlightRef.current || lastMentionTimerRef.current !== null) {
        appendLog(
          'BİLGİ',
          `[Lobi AI Gecikme] Önceki yanıt sürdüğü için ${sender} beklemeye alındı.`
        );
        return;
      }

      lobbyChatCounterRef.current = 0;
      lastMentionTimerRef.current = window.setTimeout(() => {
        lastMentionTimerRef.current = null;
        void handleAiReplyToLobby({
          targetUser: sender,
          message: msg,
          mode: 'chat_reply',
          isExplicitMention: false,
        });
      }, pacingMs);
    },
    [appendLog, handleAiReplyToLobby, matchesBotMention]
  );

  const triggerAutoWelcome = useCallback(
    async (sender: string, prevProfile: ListenerProfile | undefined, forceTest = false): Promise<boolean> => {
      // Talimat gereği lobiye giriş yapan, ilk kez yazan veya aralıkla yazan kişilere otomatik hoş geldin yazılmaz.
      if (!forceTest) return false;
      const lower = normalizeTurkishLower(sender);
      if (
        !forceTest &&
        (!sender ||
          !hasRealNicknameLetters(sender) ||
          isLikelySystemLine(sender, '') ||
          lower === 'lobiskor' ||
          lower === 'lobi' ||
          lower === 'lobimisafiri' ||
          lower === 'misafir' ||
          lower === 'lobitest')
      ) {
        return false;
      }

      const returnMinutes = Math.max(5, settingsRef.current.autoWelcomeReturnMinutes ?? 60);
      const returnThresholdMs = returnMinutes * 60_000;
      const prevSeenMs = prevProfile?.lastSeenAt ? Date.parse(prevProfile.lastSeenAt) : 0;
      const isFirstVisit = !prevProfile;
      const isLongReturn = Boolean(prevProfile && prevSeenMs > 0 && Date.now() - prevSeenMs >= returnThresholdMs);

      if (!forceTest && !isFirstVisit && !isLongReturn) return false;

      const lastWelcomedAt = welcomeCooldownRef.current.get(lower) || 0;
      if (!forceTest && Date.now() - lastWelcomedAt < 10 * 60_000) return false;
      welcomeCooldownRef.current.set(lower, Date.now());

      const awareness = resolveBroadcastAwareness();
      const track = currentTrackRef.current;
      const songTitle =
        awareness.broadcastPhase === 'chat_only'
          ? undefined
          : track
          ? cleanLobbySongLabel(track.sanatci, track.sarkiAdi)
          : undefined;

      // Pick a dynamic, non-repetitive welcome message aligned with broadcast phase & lobby mood
      const rawCustom = (settingsRef.current.autoWelcomeTemplate || '').trim();
      const isCustomSafe =
        Boolean(rawCustom) &&
        !(
          awareness.broadcastPhase === 'chat_only' &&
          /(yayındayız|oto yayın|otomatik yayın|!çal|şarkı iste|komut)/i.test(rawCustom)
        ) &&
        !(
          awareness.broadcastPhase === 'live_dj' &&
          /(!çal|şarkı iste|oto yayın|otomatik yayın|komut)/i.test(rawCustom)
        );

      let formattedBody = buildDynamicWelcomeMessage({
        sender,
        stationName: settingsRef.current.radyoAdi || 'İmaj FM',
        broadcastPhase: awareness.broadcastPhase,
        liveDjName: awareness.liveDjName,
        songTitle,
        isLongReturn,
        favoriteSong: prevProfile?.recentSongs?.[0],
        sentimentMood: lobbySentimentRef.current.mood,
        recentBotReplies: recentBotRepliesRef.current,
      });

      if (isCustomSafe && Math.random() < 0.3) {
        const customBuilt = rawCustom
          .replace(/\{kullanici\}/gi, sender)
          .replace(/\{radyo\}/gi, settingsRef.current.radyoAdi || 'İmaj FM')
          .replace(/\{sarki\}/gi, songTitle || 'Sohbet');
        if (!isTooSimilarReply(customBuilt, recentBotRepliesRef.current)) {
          formattedBody = customBuilt;
        }
      }

      const ordered = settingsRef.current.lobbyOrderedAnnouncements !== false;
      const finalWelcome =
        ordered && !formattedBody.startsWith('[') && !formattedBody.startsWith('👋')
          ? `👋 [HOŞ GELDİNİZ] ${formattedBody}`
          : formattedBody;

      await sendLobbyReply(finalWelcome, sender, 'auto_welcome', forceTest);
      touchListenerProfile(sender, { visitDelta: 1 });
      lastLobbyAiReplyAtRef.current = Date.now();
      appendLog(
        'BAŞARILI',
        `[Otomatik Karşılama · ${awareness.broadcastPhase}] @${sender} (${
          forceTest ? 'Test' : isFirstVisit ? 'İlk bağlantı' : 'Uzun aradan sonra dönüş'
        }${awareness.liveDjName ? ` · DJ: ${awareness.liveDjName}` : ''}) lobiye karşılandı.`
      );
      return true;
    },
    [appendLog, cleanLobbySongLabel, resolveBroadcastAwareness, sendLobbyReply, touchListenerProfile]
  );

  const appendLogRef = useRef(appendLog);
  appendLogRef.current = appendLog;
  const moderateIncomingLobbyEventRef = useRef(moderateIncomingLobbyEvent);
  moderateIncomingLobbyEventRef.current = moderateIncomingLobbyEvent;
  const touchListenerProfileRef = useRef(touchListenerProfile);
  touchListenerProfileRef.current = touchListenerProfile;
  const triggerAutoWelcomeRef = useRef(triggerAutoWelcome);
  triggerAutoWelcomeRef.current = triggerAutoWelcome;
  const sendLobbyReplyRef = useRef(sendLobbyReply);
  sendLobbyReplyRef.current = sendLobbyReply;
  const maybeTriggerAiLobbyReplyRef = useRef(maybeTriggerAiLobbyReply);
  maybeTriggerAiLobbyReplyRef.current = maybeTriggerAiLobbyReply;
  const matchesBotMentionRef = useRef(matchesBotMention);
  matchesBotMentionRef.current = matchesBotMention;
  const analyzeLobbyInteractionRef = useRef(analyzeLobbyInteraction);
  analyzeLobbyInteractionRef.current = analyzeLobbyInteraction;
  const lobbyBotCommandRef = useRef<(sender: string, msg: string) => Promise<boolean>>(async () => false);
  const handleExecutePatronDirectiveRef = useRef<
    (sender: string, rawMessage: string, options?: { isPrivate?: boolean; siteId?: string }) => Promise<boolean>
  >(async () => false);

  const handleRecordTournamentOutcome = useCallback(
    (params: { winner: string; loser?: string; tableTag?: string; scoreSummary?: string }) => {
      const outcome = buildTournamentOutcomeInteraction({
        winner: params.winner,
        loser: params.loser,
        tableTag: params.tableTag,
        scoreSummary: params.scoreSummary,
        recentBotReplies: recentBotRepliesRef.current,
      });
      setTournamentEvents((prev) => [outcome.event, ...prev].slice(0, 15));
      setScoreboard((prev) => applyTournamentOutcomeToScoreboard(prev, outcome.scoreboardDelta));
      if (outcome.event.winner) {
        touchListenerProfileRef.current(outcome.event.winner, {
          pointsDelta: outcome.scoreboardDelta[outcome.event.winner] ?? 5,
          ...(outcome.event.loser ? { interactedWithAdded: outcome.event.loser } : {}),
        });
      }
      if (outcome.event.loser) {
        touchListenerProfileRef.current(outcome.event.loser, {
          pointsDelta: outcome.scoreboardDelta[outcome.event.loser] ?? 1,
          ...(outcome.event.winner ? { interactedWithAdded: outcome.event.winner } : {}),
        });
      }
      appendLogRef.current(
        'BAŞARILI',
        `[Turnuva & Skor] Kazanan: @${outcome.event.winner} (+${
          outcome.scoreboardDelta[outcome.event.winner || ''] ?? 5
        }p)${
          outcome.event.loser
            ? ` · Teselli: @${outcome.event.loser} (+${
                outcome.scoreboardDelta[outcome.event.loser] ?? 1
              }p)`
            : ''
        }${outcome.event.scoreSummary ? ` (${outcome.event.scoreSummary})` : ''}`
      );
      void sendLobbyReplyRef.current(
        outcome.combinedLobbyMessage,
        outcome.event.winner,
        'tournament_win',
        true
      );
      return outcome;
    },
    []
  );
  const handleRecordTournamentOutcomeRef = useRef(handleRecordTournamentOutcome);
  handleRecordTournamentOutcomeRef.current = handleRecordTournamentOutcome;

  // SSE Lobby Bridge Connection (authenticated via short-lived stream ticket; zero-drop exponential auto-reconnect + health watchdog)
  useEffect(() => {
    if (!settings.lobbyBridgeEnabled) {
      setLobbyConnected(false);
      setBridgeHeartbeat({ connected: false });
      return;
    }

    let cancelled = false;
    let es: EventSource | null = null;
    let reconnectTimer: number | null = null;
    let retryAttempt = 0;
    let lastSseTrafficAt = Date.now();
    let isConnecting = false;

    const clearReconnectTimer = () => {
      if (reconnectTimer !== null) {
        window.clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
    };

    const scheduleReconnect = (delayOverrideMs?: number) => {
      if (cancelled) return;
      clearReconnectTimer();
      const delayMs =
        typeof delayOverrideMs === 'number'
          ? delayOverrideMs
          : Math.min(15000, Math.round(1500 * Math.pow(1.65, retryAttempt)));
      retryAttempt = Math.min(retryAttempt + 1, 6);
      reconnectTimer = window.setTimeout(() => {
        reconnectTimer = null;
        if (!cancelled) {
          void connectStream(false);
        }
      }, delayMs);
    };

    const syncStatusSnapshot = async (): Promise<boolean> => {
      try {
        const stRes = await apiFetch('/api/lobby/status');
        if (!stRes.ok || cancelled) return false;
        const st = (await stRes.json().catch(() => ({}))) as {
          activeToken?: string;
          heartbeat?: BridgeHeartbeatStatus;
          metaren?: MetarenStatusSnapshot;
          metarenMultiSite?: MetarenMultiSiteState;
        };
        if (cancelled) return false;
        if (st.heartbeat) {
          setBridgeHeartbeat(st.heartbeat);
        }
        if (st.metarenMultiSite) {
          setMetarenMultiSite(st.metarenMultiSite);
          if (st.metarenMultiSite.activeSiteId) {
            activeMetarenSiteIdRef.current = st.metarenMultiSite.activeSiteId;
          }
        }
        if (
          st.metaren &&
          (!st.metaren.siteId || st.metaren.siteId === activeMetarenSiteIdRef.current)
        ) {
          setMetarenStatus(st.metaren);
        }
        const localToken = settingsRef.current.lobbyToken;
        if (
          localToken &&
          localToken !== 'okeysin-dj-2026' &&
          st.activeToken &&
          st.activeToken !== localToken
        ) {
          void apiFetch('/api/lobby/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: localToken }),
          }).catch(() => {});
        } else if (
          st.activeToken &&
          localToken === 'okeysin-dj-2026' &&
          st.activeToken !== 'okeysin-dj-2026'
        ) {
          setSettings((prev) =>
            prev.lobbyToken === 'okeysin-dj-2026'
              ? { ...prev, lobbyToken: st.activeToken as string }
              : prev
          );
        }
        return true;
      } catch {
        return false;
      }
    };

    const connectStream = async (forceImmediate = false) => {
      if (cancelled || (isConnecting && !forceImmediate)) return;
      isConnecting = true;
      clearReconnectTimer();
      try {
        if (es) {
          try {
            es.close();
          } catch {
            // ignore
          }
          es = null;
        }

        const res = await apiFetch('/api/auth/stream-ticket', { method: 'POST' });
        if (!res.ok || cancelled) {
          if (!cancelled) {
            setLobbyConnected(false);
            scheduleReconnect();
          }
          return;
        }
        const data = (await res.json().catch(() => ({}))) as { ticket?: string };
        if (!data.ticket || cancelled) {
          if (!cancelled) {
            setLobbyConnected(false);
            scheduleReconnect();
          }
          return;
        }

        es = new EventSource(`/api/lobby/stream?ticket=${encodeURIComponent(data.ticket)}`);
        es.onopen = () => {
          if (cancelled) return;
          retryAttempt = 0;
          lastSseTrafficAt = Date.now();
          setLobbyConnected(true);
        };
        es.onmessage = (event) => {
          lastSseTrafficAt = Date.now();
          try {
            const payload = JSON.parse(event.data) as {
              type?: string;
              user?: string;
              message?: string;
              source?: string;
              timestamp?: string;
              activeToken?: string;
              heartbeat?: BridgeHeartbeatStatus;
              metaren?: MetarenStatusSnapshot;
              metarenMultiSite?: MetarenMultiSiteState;
            };
            if (payload.type === 'ping') {
              setLobbyConnected(true);
              return;
            }
            if (payload.type === 'connected') {
              retryAttempt = 0;
              setLobbyConnected(true);
              if (payload.heartbeat) setBridgeHeartbeat(payload.heartbeat);
              if (payload.metarenMultiSite) {
                setMetarenMultiSite(payload.metarenMultiSite);
                if (payload.metarenMultiSite.activeSiteId) {
                  activeMetarenSiteIdRef.current = payload.metarenMultiSite.activeSiteId;
                }
              }
              if (
                payload.metaren &&
                (!payload.metaren.siteId || payload.metaren.siteId === activeMetarenSiteIdRef.current)
              ) {
                setMetarenStatus(payload.metaren);
              }
              const localToken = settingsRef.current.lobbyToken;
              if (
                localToken &&
                localToken !== 'okeysin-dj-2026' &&
                payload.activeToken &&
                payload.activeToken !== localToken
              ) {
                void apiFetch('/api/lobby/token', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ token: localToken }),
                }).catch(() => {});
              } else if (
                payload.activeToken &&
                localToken === 'okeysin-dj-2026' &&
                payload.activeToken !== 'okeysin-dj-2026'
              ) {
                setSettings((prev) =>
                  prev.lobbyToken === 'okeysin-dj-2026'
                    ? { ...prev, lobbyToken: payload.activeToken as string }
                    : prev
                );
              }
            } else if (payload.type === 'bridge_heartbeat' && payload.heartbeat) {
              setBridgeHeartbeat(payload.heartbeat);
            } else if (payload.type === 'metaren_status') {
              if (payload.metarenMultiSite) {
                setMetarenMultiSite(payload.metarenMultiSite);
              }
              if (
                payload.metaren &&
                (!payload.metaren.siteId || payload.metaren.siteId === activeMetarenSiteIdRef.current)
              ) {
                setMetarenStatus(payload.metaren);
              }
            } else if (payload.type === 'lobby_private' && payload.message) {
              const privMsg = String(payload.message || '').trim();
              const rawSender = payload.user || '';
              const sender = cleanLobbyNickname(rawSender, rawSender);
              const privSiteId = (payload as { siteId?: string }).siteId;
              if (
                sender &&
                privMsg &&
                isPatronUser(sender, settingsRef.current.patronUsername || 'K3N4N')
              ) {
                appendLogRef.current('BİLGİ', `[Patron Özel Mesaj · @${sender}] ${privMsg}`);
                void (async () => {
                  const handled = await handleExecutePatronDirectiveRef.current(sender, privMsg, {
                    isPrivate: true,
                    siteId: privSiteId,
                  });
                  if (!handled) {
                    const lowerPriv = privMsg.toLocaleLowerCase('tr-TR');
                    const isCmd =
                      lowerPriv.startsWith('!') ||
                      lowerPriv.startsWith('.') ||
                      lowerPriv.startsWith('/') ||
                      lowerPriv.startsWith('çal ') ||
                      lowerPriv.startsWith('cal ') ||
                      lowerPriv.startsWith('armağan ') ||
                      lowerPriv.startsWith('armagan ');
                    if (isCmd) {
                      const handledBotCmd = await lobbyBotCommandRef.current(sender, privMsg);
                      if (handledBotCmd) return;
                    }
                    await apiFetch('/api/metaren/pm-reply', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        ...(privSiteId ? { siteId: privSiteId } : {}),
                        to: rawSender || sender,
                        message: privMsg,
                      }),
                    }).catch(() => {});
                  }
                })();
              }
            } else if (payload.type === 'lobby_command' && payload.message) {
              const cmdMsg = payload.message;
              const rawSender = payload.user || 'Lobi';
              if (moderateIncomingLobbyEventRef.current(rawSender, cmdMsg)) return;
              const sender = cleanLobbyNickname(rawSender, 'Lobi');
              const senderKey = normalizeTurkishLower(sender);
              const intel = analyzeLobbyInteractionRef.current(sender, cmdMsg);
              const extractedMem = extractMemorableFactsFromChat(cmdMsg);
              const personality = analyzeListenerPersonality(
                cmdMsg,
                listenerProfilesRef.current[senderKey]
              );
              touchListenerProfileRef.current(sender, {
                chatDelta: 1,
                pointsDelta: 1,
                topicAdded: cmdMsg,
                tableTag: intel.tableTag,
                interactedWithAdded: intel.partner,
                rememberedFactsAdded: extractedMem.facts,
                favoriteGenresAdded: extractedMem.genreHints,
                moodHint: extractedMem.moodHint,
                personalitySummary: personality.personalitySummary,
                speechStyle: personality.speechStyle,
              });
              if (intel.partner) {
                touchListenerProfileRef.current(intel.partner, {
                  interactedWithAdded: sender,
                });
              }
              appendLogRef.current('BİLGİ', `[${payload.source || 'Lobi'}] ${sender} > ${cmdMsg}`);
              void (async () => {
                const handledBotCmd = await lobbyBotCommandRef.current(sender, cmdMsg);
                if (!handledBotCmd) {
                  await chatHandlerRef.current(`${sender} > ${cmdMsg}`);
                }
              })();
            } else if (payload.type === 'lobby_chat' && payload.message) {
              const lobbyMsg = payload.message;
              const rawSender = payload.user || 'Lobi';

              // Otomatik turnuva eşleşmesi kapalıdır; LobiSkor sistem satırları sohbet AI'ına gönderilmez.
              if (rawSender.toLowerCase() === 'lobiskor') return;

              if (moderateIncomingLobbyEventRef.current(rawSender, lobbyMsg)) return;
              lastLobbyIncomingChatAtRef.current = Date.now();
              const sender = cleanLobbyNickname(rawSender, 'Lobi');
              if (!hasRealNicknameLetters(sender)) return;
              const intel = analyzeLobbyInteractionRef.current(sender, lobbyMsg);
              const extractedMem = extractMemorableFactsFromChat(lobbyMsg);
              const personality = analyzeListenerPersonality(
                lobbyMsg,
                listenerProfilesRef.current[normalizeTurkishLower(sender)]
              );
              const chatEntry: LobbyChatEntry = {
                id: makeId(),
                user: sender,
                text: lobbyMsg,
                timestamp: nowTimeStr(),
                createdAtMs: Date.now(),
                source: payload.source || 'Okeysin Lobi',
              };
              setLobbyChatFeed((prev) => [chatEntry, ...prev].slice(0, 40));
              touchListenerProfileRef.current(sender, {
                chatDelta: 1,
                pointsDelta: 1,
                topicAdded: lobbyMsg,
                tableTag: intel.tableTag,
                interactedWithAdded: intel.partner,
                rememberedFactsAdded: extractedMem.facts,
                favoriteGenresAdded: extractedMem.genreHints,
                moodHint: extractedMem.moodHint,
                personalitySummary: personality.personalitySummary,
                speechStyle: personality.speechStyle,
              });
              if (intel.partner) {
                touchListenerProfileRef.current(intel.partner, {
                  interactedWithAdded: sender,
                });
              }
              appendLogRef.current('SOHBET', `[Lobi] ${sender}: ${lobbyMsg}`);
              const isExplicitBotTag = matchesBotMentionRef.current(lobbyMsg).matched;
              void (async () => {
                const handledBotCmd = await lobbyBotCommandRef.current(sender, lobbyMsg);
                if (handledBotCmd) return;

                if (!isLobbyChatModuleEnabled(settingsRef.current.operationMode)) {
                  return;
                }

                // Evaluate active lobby entertainment mini-games (Kelime Zinciri / Kelime Üretme / İkili Tercih)
                const activeGame = lobbyGameRef.current;
                if (activeGame && !isExplicitBotTag) {
                  if (activeGame.mode === 'word_chain') {
                    const wcRes = evaluateWordChainInput(sender, lobbyMsg, activeGame);
                    if (wcRes.accepted && wcRes.nextState && wcRes.replyText) {
                      lobbyGameRef.current = wcRes.nextState;
                      setLobbyGame(wcRes.nextState);
                      touchListenerProfileRef.current(sender, { pointsDelta: wcRes.pointsAwarded || 5 });
                      setScoreboard((prev) => ({
                        ...prev,
                        [sender]: (prev[sender] || 0) + (wcRes.pointsAwarded || 5),
                      }));
                      void sendLobbyReply(wcRes.replyText, sender, 'game_win');
                      return;
                    }
                    if (wcRes.reason === 'duplicate_word' && wcRes.replyText) {
                      void sendLobbyReply(wcRes.replyText, sender, 'game_win');
                      return;
                    }
                  } else if (activeGame.mode === 'word_builder') {
                    const wbRes = evaluateWordBuilderInput(sender, lobbyMsg, activeGame);
                    if (wbRes.accepted && wbRes.nextState && wbRes.replyText) {
                      lobbyGameRef.current = wbRes.nextState;
                      setLobbyGame(wbRes.nextState);
                      touchListenerProfileRef.current(sender, { pointsDelta: wbRes.pointsAwarded || 5 });
                      setScoreboard((prev) => ({
                        ...prev,
                        [sender]: (prev[sender] || 0) + (wbRes.pointsAwarded || 5),
                      }));
                      void sendLobbyReply(wbRes.replyText, sender, 'game_win');
                      if (wbRes.nextRoundAnnouncement) {
                        void sendLobbyReply(wbRes.nextRoundAnnouncement, undefined, 'game_round');
                      }
                      return;
                    }
                    if (wbRes.reason === 'duplicate_word' && wbRes.replyText) {
                      void sendLobbyReply(wbRes.replyText, sender, 'game_win');
                      return;
                    }
                  } else if (activeGame.mode === 'would_you_rather') {
                    const wyrRes = evaluateWouldYouRatherVote(sender, lobbyMsg, activeGame);
                    if (wyrRes.voted && wyrRes.nextState && wyrRes.replyText) {
                      lobbyGameRef.current = wyrRes.nextState;
                      setLobbyGame(wyrRes.nextState);
                      touchListenerProfileRef.current(sender, { pointsDelta: 2 });
                      void sendLobbyReply(wyrRes.replyText, sender, 'game_win');
                      return;
                    }
                  }
                }

                maybeTriggerAiLobbyReplyRef.current(sender, lobbyMsg);
              })();
            }
          } catch {
            // ignore malformed sse frame
          }
        };
        es.onerror = () => {
          if (cancelled) return;
          setLobbyConnected(false);
          // Close potentially stuck EventSource and cleanly re-issue ticket + reconnect
          if (es && es.readyState === EventSource.CLOSED) {
            try {
              es.close();
            } catch {
              // ignore
            }
            es = null;
            scheduleReconnect();
          } else if (es) {
            try {
              es.close();
            } catch {
              // ignore
            }
            es = null;
            scheduleReconnect();
          }
        };
      } catch {
        if (!cancelled) {
          setLobbyConnected(false);
          scheduleReconnect();
        }
      } finally {
        isConnecting = false;
      }
    };

    const watchdogTimer = window.setInterval(() => {
      if (cancelled) return;
      void syncStatusSnapshot();
      setBridgeHeartbeat((prev) => {
        if (!prev.connected || !prev.lastSeenAt) return prev;
        if (Date.now() - Date.parse(prev.lastSeenAt) > 185000) {
          return { ...prev, connected: false };
        }
        return prev;
      });
      const streamSilentMs = Date.now() - lastSseTrafficAt;
      if (!es || es.readyState === EventSource.CLOSED || streamSilentMs > 65000) {
        if (!reconnectTimer && !isConnecting) {
          void connectStream(true);
        }
      }
    }, 15000);

    const handleOnlineOrWake = () => {
      if (cancelled) return;
      if (document.visibilityState === 'hidden') return;
      void syncStatusSnapshot();
      if (!es || es.readyState !== EventSource.OPEN || Date.now() - lastSseTrafficAt > 30000) {
        retryAttempt = 0;
        void connectStream(true);
      }
    };

    window.addEventListener('online', handleOnlineOrWake);
    window.addEventListener('focus', handleOnlineOrWake);
    document.addEventListener('visibilitychange', handleOnlineOrWake);

    void syncStatusSnapshot();
    void connectStream(true);

    return () => {
      cancelled = true;
      clearReconnectTimer();
      window.clearInterval(watchdogTimer);
      window.removeEventListener('online', handleOnlineOrWake);
      window.removeEventListener('focus', handleOnlineOrWake);
      document.removeEventListener('visibilitychange', handleOnlineOrWake);
      es?.close();
      setLobbyConnected(false);
    };
  }, [settings.lobbyBridgeEnabled, bridgeReconnectNonce]);

  // Dedicated Lobby Sentiment & Silence Scanner (> 3 minutes silence -> Smart Topic + Surprise Event)
  useEffect(() => {
    const runScan = () => {
      const sentiment = analyzeLobbySentiment(lobbyChatFeedRef.current);
      setLobbySentiment(sentiment);

      const awareness = resolveBroadcastAwareness();
      const activeTrack = currentTrackRef.current;
      const analysis = scanLobbySilence(lobbyChatFeedRef.current, {
        fallbackLastActivityMs: lastLobbyIncomingChatAtRef.current,
        hasActiveQuiz: Boolean(activeQuizRef.current && !activeQuizRef.current.isSolved),
        lastEventKind: lastSilenceEventKindRef.current,
        stationName: settingsRef.current.radyoAdi,
        currentTrackTitle:
          awareness.broadcastPhase === 'chat_only'
            ? 'Okeysin Lobi Sohbeti'
            : activeTrack
            ? `${activeTrack.sanatci} - ${activeTrack.sarkiAdi}`
            : awareness.liveDjName || 'Canlı Yayın',
      });
      setLobbySilenceAnalysis(analysis);

      if (
        !isLobbyChatModuleEnabled(settingsRef.current.operationMode) ||
        !settingsRef.current.lobbyBridgeEnabled ||
        settingsRef.current.chatPausedByPatron ||
        !settingsRef.current.autoLobbyAiEnabled ||
        settingsRef.current.autoTopicStarterEnabled === false
      ) {
        return;
      }

      const lastActivityMs = analysis.lastInteractionAtMs || 0;
      const sinceTopicMs = Date.now() - lastTopicStarterAtRef.current;

      // Keep continuous Word Games alive until explicitly stopped, if lobby had recent participants
      const activeContinuousGame = lobbyGameRef.current;
      if (
        settingsRef.current.wordGameEnabled !== false &&
        activeContinuousGame &&
        activeContinuousGame.continuousUntilClosed &&
        (activeContinuousGame.mode === 'word_chain' || activeContinuousGame.mode === 'word_builder') &&
        lastActivityMs > 0 &&
        Date.now() - lastActivityMs < 600_000
      ) {
        const gameIdleMs = Date.now() - (activeContinuousGame.lastRoundActivityAt || activeContinuousGame.startedAt);
        if (gameIdleMs >= 150_000 && Date.now() - lastWordGameNudgeAtRef.current >= 150_000) {
          lastWordGameNudgeAtRef.current = Date.now();
          if (activeContinuousGame.mode === 'word_builder') {
            const refreshed = startWordBuilderGame(
              activeContinuousGame.availableLetters?.join(''),
              (activeContinuousGame.round || 1) + 1,
              activeContinuousGame.sessionScores
            );
            lobbyGameRef.current = refreshed.state;
            setLobbyGame(refreshed.state);
            void sendLobbyReplyRef.current(refreshed.announcement, undefined, 'game_round', false);
            return;
          }
          if (activeContinuousGame.mode === 'word_chain') {
            const refreshed = startWordChainGame(activeContinuousGame.currentWord);
            refreshed.state.round = (activeContinuousGame.round || 1) + 1;
            refreshed.state.sessionScores = activeContinuousGame.sessionScores;
            lobbyGameRef.current = refreshed.state;
            setLobbyGame(refreshed.state);
            void sendLobbyReplyRef.current(refreshed.announcement, undefined, 'game_round', false);
            return;
          }
        }
      }

      if (
        analysis.isSilent &&
        lastActivityMs > 0 &&
        lastActivityMs > lastTopicStarterAtRef.current &&
        sinceTopicMs >= 240_000 &&
        !lobbyAiInFlightRef.current &&
        !silenceReengageInFlightRef.current
      ) {
        void handleTriggerSilenceReengagement(analysis, false);
      }
    };

    runScan();
    const stop = createBackgroundInterval(runScan, 15_000);
    return stop;
  }, [
    handleTriggerSilenceReengagement,
    lobbyChatFeed,
    resolveBroadcastAwareness,
    settings.autoLobbyAiEnabled,
    settings.autoTopicStarterEnabled,
    settings.lobbyBridgeEnabled,
  ]);

  // Sync saved lobby token to server on boot / update
  const handleSyncLobbyToken = useCallback(
    async (token: string): Promise<boolean> => {
      try {
        const res = await apiFetch('/api/lobby/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          appendLog('HATA', err?.error || 'Token güncellenemedi.');
          return false;
        }
        appendLog('BAŞARILI', 'Lobi köprü güvenlik tokenı sunucuyla senkronize edildi.');
        return true;
      } catch {
        return false;
      }
    },
    [appendLog]
  );

  const handleReconnectLobbyBridge = useCallback(async () => {
    const localToken = settingsRef.current.lobbyToken;
    if (localToken && localToken !== 'okeysin-dj-2026') {
      await handleSyncLobbyToken(localToken);
    }
    try {
      const res = await apiFetch('/api/lobby/status');
      if (res.ok) {
        const st = (await res.json().catch(() => ({}))) as {
          heartbeat?: BridgeHeartbeatStatus;
        };
        if (st.heartbeat) setBridgeHeartbeat(st.heartbeat);
      }
    } catch {
      // ignore status error
    }
    setBridgeReconnectNonce((n) => n + 1);
    appendLog('BİLGİ', 'Stüdyo lobi köprü bağlantısı yenilendi.');
  }, [appendLog, handleSyncLobbyToken]);

  const handleSendLobbyTest = useCallback(async () => {
    try {
      const res = await apiFetch('/api/lobby/command', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-lobby-token': settings.lobbyToken,
        },
        body: JSON.stringify({
          user: 'LobiTest',
          message: '!sıra',
          token: settings.lobbyToken,
          source: 'Lobi Webhook Testi',
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        appendLog('HATA', err?.error || 'Lobi test komutu gönderilemedi.');
      }
    } catch {
      appendLog('HATA', 'Lobi köprüsü test isteği başarısız oldu.');
    }
  }, [appendLog, settings.lobbyToken]);

  // Broadcast live sanitized studio state & written logs to embedded listener frames/popups
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const publicLogs = logs
        .filter((l) => l.level === 'ANONS' || l.level === 'BAŞARILI' || l.level === 'UYARI' || l.level === 'SOHBET' || l.level === 'HATA')
        .slice(-30);

      const activePl = playlists.find((p) => p.id === settings.activePlaylistId);
      const activeGenreMeta = GENRE_OPTIONS.find((g) => g.id === settings.activeGenre);
      const resolvedPublicDj =
        settings.liveDjName?.trim() ||
        (broadcastStatus?.stats?.serverTitle &&
        broadcastStatus.stats.serverTitle.trim().toLocaleLowerCase('tr-TR') !==
          (settings.radyoAdi || '').trim().toLocaleLowerCase('tr-TR') &&
        !/offline|kapalı|bekleniyor/i.test(broadcastStatus.stats.serverTitle)
          ? broadcastStatus.stats.serverTitle.trim()
          : '') ||
        metarenStatus?.botNick?.trim() ||
        '';

      apiFetch('/api/studio/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-lobby-token': settings.lobbyToken,
        },
        body: JSON.stringify({
          stationName: settings.radyoAdi,
          liveDjName: resolvedPublicDj,
          liveDjMode: Boolean(settings.liveDjMode),
          isPlaying,
          isAnnouncing,
          activePlaylistName: activePl?.name || '',
          activeGenreLabel: activeGenreMeta?.label || '',
          currentTrack: currentTrack
            ? {
                baslik: currentTrack.baslik,
                sanatci: currentTrack.sanatci,
                sarkiAdi: currentTrack.sarkiAdi,
                kullanici: currentTrack.kullanici,
                sure: currentTrack.sure,
                thumbnail: currentTrack.thumbnail,
                isAutoDj: currentTrack.isAutoDj,
                isPlaylistTrack: currentTrack.isPlaylistTrack,
                playlistName: currentTrack.playlistName,
                sourceType: currentTrack.sourceType,
                armagan: currentTrack.armagan,
              }
            : null,
          queue: queue.slice(0, 10).map((q) => ({
            baslik: q.baslik,
            sanatci: q.sanatci,
            sarkiAdi: q.sarkiAdi,
            kullanici: q.kullanici,
            sure: q.sure,
            thumbnail: q.thumbnail,
            isAutoDj: q.isAutoDj,
            isPlaylistTrack: q.isPlaylistTrack,
            playlistName: q.playlistName,
            sourceType: q.sourceType,
            armagan: q.armagan,
          })),
          activeAnonsText,
          activeQuiz: activeQuiz
            ? {
                id: activeQuiz.id,
                question: activeQuiz.question,
                options: activeQuiz.options,
                isSolved: activeQuiz.isSolved,
                winner: activeQuiz.winner,
              }
            : null,
          poll,
          publicLogs,
          patronUsername: settings.patronUsername || 'K3N4N',
          replyDelaySec:
            typeof settings.lobbyReplyDelaySec === 'number' && Number.isFinite(settings.lobbyReplyDelaySec)
              ? Math.max(1, Math.min(30, settings.lobbyReplyDelaySec))
              : settings.lobbyReplySpeed === 'hizli'
              ? 1
              : settings.lobbyReplySpeed === 'yavas'
              ? 5
              : 3,
        }),
      }).catch(() => {
        // ignore transient sync network errors
      });
    }, 250);

    return () => window.clearTimeout(timer);
  }, [
    activeAnonsText,
    activeQuiz,
    broadcastStatus?.stats?.serverTitle,
    currentTrack,
    isAnnouncing,
    isPlaying,
    logs,
    metarenStatus?.botNick,
    playlists,
    poll,
    queue,
    settings.activeGenre,
    settings.activePlaylistId,
    settings.liveDjMode,
    settings.liveDjName,
    settings.lobbyReplyDelaySec,
    settings.lobbyReplySpeed,
    settings.lobbyToken,
    settings.patronUsername,
    settings.radyoAdi,
  ]);

  // Hourly Broadcast Chime (:00) + Optional Hourly Agenda Readout
  useEffect(() => {
    if (!settings.hourlyChimeEnabled && !settings.hourlyAgendaEnabled) return;
    const stop = createBackgroundInterval(() => {
      if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) return;
      const now = new Date();
      if (now.getMinutes() === 0 && lastAnnouncedHourRef.current !== now.getHours()) {
        lastAnnouncedHourRef.current = now.getHours();
        const hourStr = String(now.getHours()).padStart(2, '0');
        playSoundEffect('timeSignal', settings.anonsVolume);
        if (settings.hourlyAgendaEnabled) {
          void handleRequestAgendaRef.current('genel', '', true);
        } else {
          speakAnnouncement(
            `Saat başı! Saat tam ${hourStr}:00. ${settings.radyoAdi} ile keyifli dinlemeler ve iyi oyunlar dileriz!`,
            false
          );
        }
      }
    }, 15_000);
    return stop;
  }, [
    settings.anonsVolume,
    settings.hourlyAgendaEnabled,
    settings.hourlyChimeEnabled,
    settings.radyoAdi,
    speakAnnouncement,
  ]);

  // Periodic Station Reminder Scheduler
  useEffect(() => {
    if (!settings.periodicReminderMinutes || settings.periodicReminderMinutes <= 0) return;
    const intervalMs = settings.periodicReminderMinutes * 60 * 1000;
    const stop = createBackgroundInterval(() => {
      if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) return;
      const broadcasterOnAir = Boolean(settingsRef.current.liveDjMode || broadcastLiveRef.current);
      const welcomeText = broadcasterOnAir
        ? `${settingsRef.current.radyoAdi} canlı yayını tüm hızıyla devam ediyor! Keyifli dinlemeler ve iyi oyunlar dileriz.`
        : formatAnons(anons.hosgeldiniz, {});
      speakAnnouncement(welcomeText, false);
    }, intervalMs);
    return stop;
  }, [anons.hosgeldiniz, settings.periodicReminderMinutes, speakAnnouncement]);

  // Helper callbacks for Automatic Schedule, Templates, Health & Weekly Archive
  const handleUpdateAutoSchedule = useCallback((patch: Partial<BroadcastAutoScheduleConfig>) => {
    setAutoSchedule((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSaveScheduleSlot = useCallback(
    (slot: BroadcastScheduleSlot) => {
      setAutoSchedule((prev) => {
        const exists = prev.slots.some((s) => s.id === slot.id);
        const slots = exists
          ? prev.slots.map((s) => (s.id === slot.id ? slot : s))
          : [...prev.slots, slot];
        return { ...prev, slots };
      });
      appendLog('BAŞARILI', `Yayın kuşağı kaydedildi: ${slot.label} (${slot.startTime}–${slot.endTime})`);
    },
    [appendLog]
  );

  const handleDeleteScheduleSlot = useCallback((slotId: string) => {
    setAutoSchedule((prev) => ({
      ...prev,
      slots: prev.slots.filter((s) => s.id !== slotId),
    }));
  }, []);

  const handleApplyScheduleSlot = useCallback(
    (slot: BroadcastScheduleSlot, announce = true) => {
      const targetPl =
        playlistsRef.current.find((p) => p.id === slot.playlistId) ||
        playlistsRef.current.find((p) => p.genre === slot.genre);
      if (targetPl && !targetPl.tracks.every((t) => t.isLiveStream)) {
        lastNonStreamPlaylistIdRef.current = targetPl.id;
      }
      prefetchedNextRef.current = null;
      const nextSettings: BotSettings = {
        ...settingsRef.current,
        activeGenre: slot.genre,
        ...(targetPl ? { activePlaylistId: targetPl.id } : {}),
        geminiVoice: slot.voiceName,
        ...(slot.edgeVoice ? { edgeVoice: slot.edgeVoice } : {}),
        djStyle: slot.djStyle,
        otomatikDevam: true,
      };
      settingsRef.current = nextSettings;
      setSettings(nextSettings);
      if (slot.gemId && gemsRef.current.some((g) => g.id === slot.gemId)) {
        setActiveGemId(slot.gemId);
      }
      lastAppliedSlotIdRef.current = slot.id;
      appendLog(
        'BAŞARILI',
        `Otomatik kuşak aktif: ${slot.label} (${slot.startTime}–${slot.endTime}) · Ses: ${slot.voiceName}`
      );
      recordHealthIncident('schedule', 'info', `Yayın kuşağı geçişi: ${slot.label} (${slot.startTime}–${slot.endTime})`);
      if (announce && slot.announceTransition && isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
        const msg = formatScheduleTemplate(
          slot.openingScript ||
            `{radyo} ile {kusak} kuşağı başlıyor! Keyifli dinlemeler ve iyi oyunlar dileriz.`,
          { radyo: settingsRef.current.radyoAdi, kusak: slot.label }
        );
        void speakAnnouncement(msg, false, false, slot.djStyle, slot.voiceName, true);
        if (autoScheduleRef.current.announceInLobby) {
          scheduleLobbyReplyRef.current(`📻 ${msg}`, 'schedule_slot');
        }
      }
    },
    [appendLog, recordHealthIncident, speakAnnouncement]
  );

  const handleTriggerScheduleOpening = useCallback(async () => {
    const cfg = autoScheduleRef.current;
    const msg = formatScheduleTemplate(cfg.openingAnnouncement, {
      radyo: settingsRef.current.radyoAdi,
    });
    appendLog('ANONS', `[Yayın Açılışı] ${msg}`);
    recordHealthIncident('schedule', 'info', 'Otomatik günlük yayın açılışı başlatıldı.');
    if (cfg.announceInLobby) {
      scheduleLobbyReplyRef.current(`🟢 ${msg}`, 'schedule_open');
    }
    await speakAnnouncement(msg, false, false, undefined, undefined, true);
    if (cfg.autoStartBroadcast && !isPlayingRef.current) {
      await scheduleResumeRef.current();
    }
  }, [appendLog, recordHealthIncident, speakAnnouncement]);

  const handleTriggerScheduleClosingWarning = useCallback(async () => {
    const cfg = autoScheduleRef.current;
    const msg = formatScheduleTemplate(cfg.closingWarningAnnouncement, {
      radyo: settingsRef.current.radyoAdi,
      dakika: Math.max(1, cfg.closingWarningMinutes),
    });
    appendLog('ANONS', `[Kapanış Uyarısı] ${msg}`);
    recordHealthIncident('schedule', 'info', `Kapanış uyarısı yayınlandı (${cfg.closingWarningMinutes} dk).`);
    if (cfg.announceInLobby) {
      scheduleLobbyReplyRef.current(`⏰ ${msg}`, 'schedule_warning');
    }
    await speakAnnouncement(msg, false, false, undefined, undefined, true);
  }, [appendLog, recordHealthIncident, speakAnnouncement]);

  const handleTriggerScheduleClosingAndStop = useCallback(async () => {
    const cfg = autoScheduleRef.current;
    const msg = formatScheduleTemplate(cfg.closingAnnouncement, {
      radyo: settingsRef.current.radyoAdi,
    });
    appendLog('ANONS', `[Yayın Kapanışı] ${msg}`);
    recordHealthIncident('schedule', 'info', 'Kapanış veda anonsu yapıldı ve yayın sonlandırıldı.');
    if (cfg.announceInLobby) {
      scheduleLobbyReplyRef.current(`🌙 ${msg}`, 'schedule_close');
    }
    await speakAnnouncement(msg, false, false, undefined, undefined, true);
    if (cfg.autoStopAtEnd) {
      window.setTimeout(() => scheduleStopRef.current(), 800);
    }
  }, [appendLog, recordHealthIncident, speakAnnouncement]);

  const handleSaveScheduledTemplate = useCallback(
    (tpl: ScheduledAnnouncementTemplate) => {
      setScheduledTemplates((prev) => {
        const exists = prev.some((t) => t.id === tpl.id);
        return exists ? prev.map((t) => (t.id === tpl.id ? tpl : t)) : [...prev, tpl];
      });
      appendLog('BAŞARILI', `Anons şablonu kaydedildi: ${tpl.title}`);
    },
    [appendLog]
  );

  const handleDeleteScheduledTemplate = useCallback((id: string) => {
    setScheduledTemplates((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handlePlayScheduledTemplate = useCallback(
    async (tpl: ScheduledAnnouncementTemplate) => {
      const msg = formatScheduleTemplate(tpl.text, { radyo: settingsRef.current.radyoAdi });
      const nowMs = Date.now();
      const timeLabel = nowTimeStr();
      setScheduledTemplates((prev) =>
        prev.map((item) =>
          item.id === tpl.id
            ? { ...item, playCount: item.playCount + 1, lastPlayedAt: timeLabel, lastPlayedAtMs: nowMs }
            : item
        )
      );
      appendLog('ANONS', `[Şablon: ${tpl.title}] ${msg}`);
      if (tpl.sendToLobby) {
        scheduleLobbyReplyRef.current(`📢 ${msg}`, 'template_anons');
      }
      await speakAnnouncement(msg, false, false, undefined, undefined, tpl.playJingle);
    },
    [appendLog, speakAnnouncement]
  );

  const handleUpdateRequestFilter = useCallback((patch: Partial<RequestFilterConfig>) => {
    setRequestFilter((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleClearRequestHistory = useCallback(() => {
    setRequestHistory([]);
    appendLog('BİLGİ', 'İstek geçmişi temizlendi.');
  }, [appendLog]);

  const handleUpdateHealthSettings = useCallback((patch: Partial<BroadcastHealthState>) => {
    setHealthState((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetHealthStats = useCallback(() => {
    setHealthState((prev) => ({
      ...DEFAULT_HEALTH_STATE,
      autoRecoveryEnabled: prev.autoRecoveryEnabled,
      silenceThresholdSec: prev.silenceThresholdSec,
    }));
    appendLog('BİLGİ', 'Yayın sağlık sayaçları sıfırlandı.');
  }, [appendLog]);

  const handleArchiveCurrentWeek = useCallback(
    (resetLiveScores: boolean) => {
      const arch = buildWeeklyArchiveFromScoreboard(scoreboard);
      setWeeklyArchives((prev) => [arch, ...prev].slice(0, 30));
      appendLog('BAŞARILI', `Haftalık skor arşivi kaydedildi (${arch.weekLabel}).`);
      if (resetLiveScores) {
        setScoreboard({});
        appendLog('BİLGİ', 'Canlı lobi skor tablosu yeni hafta için sıfırlandı.');
      }
    },
    [appendLog, scoreboard]
  );

  const handleAnnounceWeeklyChampions = useCallback(
    (archive?: WeeklyScoreArchive) => {
      const winners = archive
        ? archive.topWinners
        : Object.entries(scoreboard)
            .filter(([, p]) => p > 0)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([name, points]) => ({ name, points }));
      const announcement = formatWeeklyChampionsAnnouncement(
        winners,
        settingsRef.current.radyoAdi,
        archive?.weekLabel
      );
      scheduleLobbyReplyRef.current(`🏆 ${announcement}`, 'weekly_champions');
      if (isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
        void speakAnnouncement(announcement, false, false, undefined, undefined, true);
      }
      if (archive) {
        setWeeklyArchives((prev) =>
          prev.map((a) => (a.id === archive.id ? { ...a, announced: true } : a))
        );
      }
    },
    [scoreboard, speakAnnouncement]
  );

  const handleDeleteWeeklyArchive = useCallback((id: string) => {
    setWeeklyArchives((prev) => prev.filter((a) => a.id !== id));
  }, []);

  // Automatic Broadcast Schedule, Timed Templates & Silence Watchdog Engine (every 15s)
  useEffect(() => {
    const stop = createBackgroundInterval(() => {
      const now = new Date();
      const dateKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const cfg = autoScheduleRef.current;

      // 1. Automatic broadcast window (start, closing warning, closing & stop) + hourly slots
      if (cfg.enabled && isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
        if (cfg.mode === 'daily_window') {
          const inWindow = isWithinDailyBroadcastWindow(cfg, now);
          const minsToEnd = minutesUntilTime(cfg.endTime, now);

          if (hhmm === cfg.startTime && lastDailyOpenKeyRef.current !== `${dateKey}-${cfg.startTime}`) {
            lastDailyOpenKeyRef.current = `${dateKey}-${cfg.startTime}`;
            void handleTriggerScheduleOpening();
          }

          if (
            inWindow &&
            cfg.closingWarningMinutes > 0 &&
            minsToEnd === cfg.closingWarningMinutes &&
            lastDailyWarnKeyRef.current !== `${dateKey}-${hhmm}`
          ) {
            lastDailyWarnKeyRef.current = `${dateKey}-${hhmm}`;
            void handleTriggerScheduleClosingWarning();
          }

          if (hhmm === cfg.endTime && lastDailyCloseKeyRef.current !== `${dateKey}-${cfg.endTime}`) {
            lastDailyCloseKeyRef.current = `${dateKey}-${cfg.endTime}`;
            void handleTriggerScheduleClosingAndStop();
          }
        }

        const shouldSwitchSlots =
          cfg.mode === '24_7_slots' || isWithinDailyBroadcastWindow(cfg, now);
        if (shouldSwitchSlots) {
          const activeSlot = getActiveScheduleSlot(cfg, now);
          if (activeSlot && lastAppliedSlotIdRef.current !== activeSlot.id) {
            const isFirstCheck = lastAppliedSlotIdRef.current === null;
            handleApplyScheduleSlot(activeSlot, !isFirstCheck);
          }
        }
      }

      // 2. Scheduled announcement templates (exact HH:MM or repeatEveryMinutes)
      if (isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
        const nowMs = Date.now();
        for (const tpl of scheduledTemplatesRef.current) {
          if (!tpl.enabled) continue;
          const timeKey = `${dateKey}-${hhmm}`;
          if (tpl.triggerTime && tpl.triggerTime === hhmm) {
            if (lastTemplateMinuteKeyRef.current[tpl.id] !== timeKey) {
              lastTemplateMinuteKeyRef.current[tpl.id] = timeKey;
              void handlePlayScheduledTemplate(tpl);
              continue;
            }
          }
          if (tpl.repeatEveryMinutes > 0 && (isPlayingRef.current || broadcastLiveRef.current)) {
            const lastMs = tpl.lastPlayedAtMs || 0;
            if (nowMs - lastMs >= tpl.repeatEveryMinutes * 60_000) {
              if (lastMs === 0) {
                // Arm timer on first run instead of spamming immediately on page load
                setScheduledTemplates((prev) =>
                  prev.map((item) => (item.id === tpl.id ? { ...item, lastPlayedAtMs: nowMs } : item))
                );
              } else {
                void handlePlayScheduledTemplate(tpl);
              }
            }
          }
        }
      }

      // 3. Silence / stall health monitor & auto-recovery
      const hs = healthStateRef.current;
      const curTrack = currentTrackRef.current;
      if (
        isPlayingRef.current &&
        !isAnnouncingRef.current &&
        !isIntroBedActiveRef.current &&
        !isPodcastPlayingOnAirRef.current &&
        curTrack &&
        !curTrack.isLiveStream
      ) {
        const elapsedNow = elapsedSecondsRef.current;
        const prev = lastSilenceCheckElapsedRef.current;
        if (prev.uid !== curTrack.uid || Math.abs(elapsedNow - prev.sec) > 0.4) {
          lastSilenceCheckElapsedRef.current = { sec: elapsedNow, atMs: Date.now(), uid: curTrack.uid };
        } else {
          const stalledSec = (Date.now() - prev.atMs) / 1000;
          if (stalledSec >= Math.max(15, hs.silenceThresholdSec)) {
            lastSilenceCheckElapsedRef.current = { sec: elapsedNow, atMs: Date.now(), uid: curTrack.uid };
            recordHealthIncident(
              'silence',
              'warn',
              `"${curTrack.sarkiAdi}" parçasında ${Math.round(stalledSec)} sn sessizlik/duraksama algılandı.`
            );
            if (hs.autoRecoveryEnabled) {
              recordHealthIncident('recovery', 'info', 'Otomatik kurtarma: sıradaki parçaya geçiliyor.');
              scheduleAdvanceRef.current();
            }
          }
        }
      } else {
        lastSilenceCheckElapsedRef.current = {
          sec: elapsedSecondsRef.current,
          atMs: Date.now(),
          uid: curTrack?.uid || '',
        };
      }
    }, 15_000);
    return stop;
  }, [
    handleApplyScheduleSlot,
    handlePlayScheduledTemplate,
    handleTriggerScheduleClosingAndStop,
    handleTriggerScheduleClosingWarning,
    handleTriggerScheduleOpening,
    recordHealthIncident,
  ]);

  const showVideoRef = useRef<boolean>(showVideo);
  showVideoRef.current = showVideo;

  const handleUnlockAudio = useCallback(() => {
    unlockAudioPlayback();
    setAudioUnlockTick((t) => t + 1);
    try {
      if (localAudioRef.current && localAudioRef.current.src) {
        localAudioRef.current.play().catch(() => {});
      }
      if (playerRef.current) {
        playerRef.current.unMute?.();
        playerRef.current.playVideo();
      }
    } catch {
      // ignore
    }
  }, []);

  const fadeOutCurrentPlayback = useCallback(async (durationMs = 750) => {
    const audioEl = localAudioRef.current;
    const ytPlayer = playerRef.current;
    const steps = 10;
    const stepMs = Math.max(30, Math.round(durationMs / steps));

    const startAudioVol = audioEl && !audioEl.paused ? audioEl.volume : 0;
    const startYtVol = settingsRef.current.musicVolume || 85;
    if (startAudioVol <= 0.02 && !ytPlayer) return;

    for (let i = 1; i <= steps; i += 1) {
      const ratio = 1 - i / steps;
      try {
        if (audioEl && !audioEl.paused) {
          audioEl.volume = Math.max(0.01, startAudioVol * ratio);
        }
        if (ytPlayer) {
          ytPlayer.setVolume(Math.max(4, Math.round(startYtVol * ratio)));
        }
      } catch {
        // ignore transient player error
      }
      await new Promise<void>((res) => window.setTimeout(res, stepMs));
    }
  }, []);

  const normalizeArtistRepeatKey = useCallback((artist?: string): string => {
    const raw = normalizeTurkishLower(artist || '')
      .replace(/\s+(?:feat|ft|x|&|,)\s+.*/i, '')
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (
      !raw ||
      raw === 'otomatik dj' ||
      raw === 'bilinmeyen' ||
      raw === 'imaj fm' ||
      raw === 'canli yayin'
    ) {
      return '';
    }
    return raw;
  }, []);

  const normalizeSongRepeatKey = useCallback(
    (artist?: string, song?: string): string => normalizeStrictSongKey(artist, song),
    []
  );

  const canPlayWithinRepeatRules = useCallback(
    (artist?: string, song?: string, checkConsecutiveArtist = true): { allowed: boolean; reason?: string } => {
      const songKey = normalizeSongRepeatKey(artist, song);
      const artistKey = normalizeArtistRepeatKey(artist);

      // Within the same broadcast session, auto-playlist / Auto-DJ never replays the exact same song
      if (songKey) {
        const songCount = sessionSongPlayCountRef.current.get(songKey) || 0;
        if (songCount >= 1) {
          return {
            allowed: false,
            reason: `Bu şarkı bu yayında zaten çalındı (aynı yayında tekrarlanmaz).`,
          };
        }
      }
      if (artistKey) {
        if (checkConsecutiveArtist && lastPlayedArtistKeyRef.current === artistKey) {
          return {
            allowed: false,
            reason: `Aynı sanatçı (${artist}) arka arkaya çalınmıyor; arada farklı bir sanatçı çalmalı.`,
          };
        }
        const artistCount = sessionArtistPlayCountRef.current.get(artistKey) || 0;
        if (artistCount >= 2) {
          return {
            allowed: false,
            reason: `${artist} bu yayında zaten ${artistCount} kez çalındı (sanatçı başı en fazla 2 şarkı sınırı).`,
          };
        }
      }
      return { allowed: true };
    },
    [normalizeArtistRepeatKey, normalizeSongRepeatKey]
  );

  const startTrackPlayback = useCallback(
    async (initialTrack: TrackItem) => {
      const liveSettings = settingsRef.current;
      if (!isBroadcastModuleEnabled(liveSettings.operationMode)) {
        appendLog(
          'BİLGİ',
          `[Sohbet Modu] Şarkı çalma engellendi: "${initialTrack.baslik}". Yayın başlatmak için Yayın veya Yayın + Sohbet moduna geçin.`
        );
        return;
      }
      const sessionId = ++playSessionRef.current;
      let track = initialTrack;
      lastEndedTrackUidRef.current = '';

      if (!track.resumeAtSeconds && !track.isLiveStream) {
        const sKey = normalizeSongRepeatKey(track.sanatci, track.sarkiAdi || track.baslik);
        const aKey = normalizeArtistRepeatKey(track.sanatci);
        if (sKey) {
          if (sessionSongPlayCountRef.current.size > 1000) {
            const oldest = sessionSongPlayCountRef.current.keys().next().value;
            if (oldest) sessionSongPlayCountRef.current.delete(oldest);
          }
          sessionSongPlayCountRef.current.set(sKey, (sessionSongPlayCountRef.current.get(sKey) || 0) + 1);
        }
        if (aKey) {
          if (sessionArtistPlayCountRef.current.size > 600) {
            const oldestArtist = sessionArtistPlayCountRef.current.keys().next().value;
            if (oldestArtist) sessionArtistPlayCountRef.current.delete(oldestArtist);
          }
          sessionArtistPlayCountRef.current.set(aKey, (sessionArtistPlayCountRef.current.get(aKey) || 0) + 1);
          lastPlayedArtistKeyRef.current = aKey;
        }
      }

      // Drop stale cached 30-second Deezer previews whenever a full YouTube videoId is available
      if (
        track.videoId &&
        (track.directAudioSource === 'deezer' ||
          (track.directAudioUrl && track.directAudioUrl.includes('trackId=dz')))
      ) {
        track = {
          ...track,
          directAudioUrl: undefined,
          directAudioSource: undefined,
        };
      }

      isStoppedRef.current = false;
      setIsStopped(false);
      const initialResumeSec = track.isLiveStream ? 0 : Math.max(0, track.resumeAtSeconds || 0);
      elapsedSecondsRef.current = initialResumeSec;
      setElapsedSeconds(initialResumeSec);
      setTotalSeconds(track.saniye || 0);
      setAudioPlaybackState('loading');

      const preferDirectForMobileOrHidden =
        Boolean(liveSettings.mobileBackgroundAudioMode) ||
        (typeof document !== 'undefined' && document.hidden);

      const isAudioOnlyLocked =
        track.sourceType === 'direct' ||
        track.directAudioSource === 'spotify' ||
        (!track.videoId && Boolean(track.sorgu));

      // Only search Direct Audio when track has no exact YouTube videoId, or user explicitly chose Direct Audio / Mobile Background mode
      if (
        track.sourceType !== 'local' &&
        !track.directAudioUrl &&
        !track.localUrl &&
        (isAudioOnlyLocked ||
          preferDirectForMobileOrHidden ||
          liveSettings.audioEngine === 'direct_audio') &&
        track.sorgu
      ) {
        const directAbort = new AbortController();
        const directTimer = window.setTimeout(() => directAbort.abort(), 3500);
        try {
          const directRes = await apiFetch('/api/audio/direct', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: directAbort.signal,
            body: JSON.stringify({
              query: track.sorgu,
              artist: track.sanatci,
              song: track.sarkiAdi,
              excludePreviews: Boolean(track.videoId),
            }),
          });
          if (playSessionRef.current !== sessionId) return;
          if (directRes.ok) {
            const directData = await directRes.json();
            const isShortPreview =
              directData?.source === 'deezer' ||
              (Number(directData?.durationSec) > 0 && Number(directData?.durationSec) < 60);
            if (directData?.streamUrl && !(track.videoId && isShortPreview)) {
              const resolvedSec =
                Number(directData.durationSec) >= 60
                  ? Number(directData.durationSec)
                  : track.saniye || directData.durationSec || 0;
              const resolvedSure =
                Number(directData.durationSec) >= 60 && directData.durationLabel
                  ? directData.durationLabel
                  : track.sure && track.sure !== '—'
                  ? track.sure
                  : directData.durationLabel || '—';
              track = {
                ...track,
                directAudioUrl: directData.streamUrl,
                directAudioSource: directData.source,
                thumbnail: track.thumbnail || directData.thumbnail || '',
                saniye: resolvedSec,
                sure: resolvedSure,
              };
              if (resolvedSec > 0) setTotalSeconds(resolvedSec);
            }
          }
        } catch {
          // continue cleanly to YouTube fallback if direct audio lookup failed or timed out
        } finally {
          window.clearTimeout(directTimer);
        }
      }

      if (playSessionRef.current !== sessionId) return;

      const alreadySpokeAfter = justSpokeAfterRef.current;
      justSpokeAfterRef.current = false;

      const isFirst = !hasPlayedFirstRef.current;
      hasPlayedFirstRef.current = true;
      const bedModeActive = Boolean(liveSettings.announcementBedEnabled);
      const rawTimingMode = liveSettings.anonsTimingMode || 'before';
      const effectiveTimingMode = bedModeActive
        ? rawTimingMode === 'after' || rawTimingMode === 'both'
          ? rawTimingMode
          : 'before'
        : rawTimingMode;
      // Hold between tracks ONLY when Fon Müziği is active; when Fon Müziği is OFF, next track starts immediately with zero silence
      const mustHoldBeforeMusic = bedModeActive;

      // First track upon starting broadcast ALWAYS starts silently without upfront announcement (across Normal, Gem, and Podcast modes)
      const skipBecauseAfter = effectiveTimingMode === 'after' && alreadySpokeAfter && !track.armagan;
      const skipAnons = Boolean(track.skipAnnouncement) || skipBecauseAfter || isFirst;

      const minGapSeconds = Math.max(0, liveSettings.anonsMinGapSeconds || 0);
      const timeGapBlocked =
        minGapSeconds > 0 &&
        !isFirst &&
        !track.armagan &&
        lastVoicePresentationAtRef.current > 0 &&
        Date.now() - lastVoicePresentationAtRef.current < minGapSeconds * 1000;

      const strictPodcastFormat = Boolean(liveSettings.podcastOnDeskEnabled);
      const deskPodcastInterval = strictPodcastFormat
        ? Math.max(1, liveSettings.podcastAnnounceEveryNSongs || 1)
        : 0;
      const autoPodcastInterval =
        deskPodcastInterval > 0 ? deskPodcastInterval : podcastConfigRef.current.autoPodcastEveryNSongs || 0;
      const isBackgroundPlaylist = Boolean(
        (track.isPlaylistTrack || track.isAutoDj) && !track.armagan
      );
      let triggeredAutoPodcast = false;
      if (!skipAnons && autoPodcastInterval > 0 && liveSettings.sesAnonsDurumu) {
        if (strictPodcastFormat) {
          const interval = Math.max(1, liveSettings.podcastAnnounceEveryNSongs || 1);
          if (interval === 1) {
            triggeredAutoPodcast = true;
          } else {
            podcastTrackCountRef.current += 1;
            if (podcastTrackCountRef.current >= interval) {
              podcastTrackCountRef.current = 0;
              triggeredAutoPodcast = true;
            }
          }
        } else {
          podcastTrackCountRef.current += 1;
          if (podcastTrackCountRef.current >= autoPodcastInterval) {
            podcastTrackCountRef.current = 0;
            triggeredAutoPodcast = true;
          }
        }
      }

      // In Podcast Broadcast Mode, external DJ/Gem voices MUST NEVER intervene
      let shouldSpeak = strictPodcastFormat ? false : !skipAnons && !timeGapBlocked;
      if (!strictPodcastFormat && shouldSpeak && isBackgroundPlaylist && !triggeredAutoPodcast) {
        autoPlaylistPlayCountRef.current += 1;
        const interval = Math.max(1, liveSettings.playlistAnonsInterval || 1);
        if ((autoPlaylistPlayCountRef.current - 1) % interval !== 0) {
          shouldSpeak = false;
        }
      }

      const isGemAllMode = !strictPodcastFormat && liveSettings.anonsEngineMode === 'gem_all';
      const autoGemInterval = strictPodcastFormat ? 0 : autoGemEveryNSongsRef.current || 0;
      let triggeredAutoGem = false;
      if (
        !strictPodcastFormat &&
        !skipAnons &&
        !triggeredAutoPodcast &&
        !timeGapBlocked &&
        liveSettings.sesAnonsDurumu
      ) {
        if (isGemAllMode) {
          if (!isBackgroundPlaylist || shouldSpeak || autoGemInterval === 1) {
            triggeredAutoGem = true;
          }
        } else if (autoGemInterval === 1) {
          triggeredAutoGem = true;
        } else if (autoGemInterval > 1) {
          gemTrackCountRef.current += 1;
          if (gemTrackCountRef.current >= autoGemInterval) {
            gemTrackCountRef.current = 0;
            triggeredAutoGem = true;
          }
        }
      }

      currentTrackRef.current = track;
      setCurrentTrack(track);

      if (
        !track.isAutoDj &&
        !track.isPlaylistTrack &&
        !track.immediateStartNotified &&
        !skipAnons
      ) {
        const requesterName = cleanLobbyNickname(
          track.armagan?.gonderen || track.kullanici || '',
          ''
        );
        const cleanTitle = cleanLobbySongLabel(track.sanatci, track.sarkiAdi);
        if (requesterName && requesterName.toLowerCase() !== 'misafir') {
          void sendLobbyReply(
            `@${requesterName} "${cleanTitle}" isteğiniz şimdi yayında!`,
            requesterName,
            'now_playing'
          );
        }
      }

      const scheduleBackgroundPrepForCurrent = () => {
        if (preprepareTimerRef.current) {
          window.clearTimeout(preprepareTimerRef.current);
          preprepareTimerRef.current = null;
        }
        preprepareEpochRef.current += 1;
        prepreparedTransitionRef.current = null;
        prefetchedAutoDjRef.current = null;
        if (
          !track.isLiveStream &&
          settingsRef.current.sesAnonsDurumu &&
          !liveExclusiveLockActiveRef.current
        ) {
          preprepareTimerRef.current = window.setTimeout(() => {
            preprepareTimerRef.current = null;
            void preprepareTransitionRef.current(track, sessionId);
          }, 350);
        }
      };

      const liveLockOwnsAir = liveExclusiveLockActiveRef.current;

      if (triggeredAutoPodcast && !liveLockOwnsAir) {
        lastVoicePresentationAtRef.current = Date.now();
        if (mustHoldBeforeMusic) {
          holdStudioAudioForAnnouncement();
          await runAutoPodcastForTrackRef.current(track, {
            isOutro: false,
            timingMode: effectiveTimingMode,
            holdAndResumeCurrent: false,
          });
          if (playSessionRef.current !== sessionId || isStoppedRef.current) return;
        }
        unlockAudioPlayback();
        isPlayingRef.current = true;
        setIsPlaying(true);
        if (speechActiveCountRef.current === 0) {
          isAnnouncingRef.current = false;
          setIsAnnouncing(false);
        }
        if (broadcastLiveRef.current && broadcastConfigRef.current.autoSyncStudio) {
          pushTrackToBroadcaster(track);
        }
        appendLog('BAŞARILI', `Podcast eşliğinde çalıyor: ${track.baslik}`);
        if (!mustHoldBeforeMusic) {
          void runAutoPodcastForTrackRef.current(track, {
            isOutro: false,
            timingMode: effectiveTimingMode,
            holdAndResumeCurrent: false,
          });
        }
        scheduleBackgroundPrepForCurrent();
        return;
      }

      if (triggeredAutoGem && !liveLockOwnsAir) {
        lastVoicePresentationAtRef.current = Date.now();
        if (mustHoldBeforeMusic) {
          holdStudioAudioForAnnouncement();
          await runAutoGemForTrackRef.current(track, {
            upcomingTrack: track,
            timingMode: effectiveTimingMode,
            holdAndResumeCurrent: false,
          });
          if (playSessionRef.current !== sessionId || isStoppedRef.current) return;
        }
        unlockAudioPlayback();
        isPlayingRef.current = true;
        setIsPlaying(true);
        if (speechActiveCountRef.current === 0) {
          isAnnouncingRef.current = false;
          setIsAnnouncing(false);
        }
        if (broadcastLiveRef.current && broadcastConfigRef.current.autoSyncStudio) {
          pushTrackToBroadcaster(track);
        }
        appendLog(
          'BAŞARILI',
          `${isGemAllMode ? 'Tam Gem Modu' : 'Oto-Gem'} eşliğinde çalıyor: ${track.baslik}`
        );
        if (!mustHoldBeforeMusic) {
          void runAutoGemForTrackRef.current(track, {
            upcomingTrack: track,
            timingMode: effectiveTimingMode,
            holdAndResumeCurrent: false,
          });
        }
        scheduleBackgroundPrepForCurrent();
        return;
      }

      const useOverlayVoiceover = liveLockOwnsAir || !mustHoldBeforeMusic;
      const effectiveSkipAnons = skipAnons || liveLockOwnsAir;
      let queuedVoiceIntro = effectiveSkipAnons ? null : pendingVoiceIntroRef.current;
      if (!effectiveSkipAnons) {
        if (queuedVoiceIntro) {
          pendingVoiceIntroRef.current = null;
          setPendingVoiceIntro(null);
        } else if (
          !track.armagan &&
          liveSettings.sesAnonsDurumu &&
          (liveSettings.autoJingleEveryNSongs || 0) > 0
        ) {
          const jinglePool = voiceClipsRef.current.filter(
            (c) => c.category === 'jingle' || c.category === 'spot'
          );
          if (jinglePool.length > 0) {
            jingleTrackCountRef.current += 1;
            if (jingleTrackCountRef.current >= (liveSettings.autoJingleEveryNSongs || 0)) {
              jingleTrackCountRef.current = 0;
              const picked = jinglePool[jingleRotationCursorRef.current % jinglePool.length];
              jingleRotationCursorRef.current += 1;
              queuedVoiceIntro = {
                clipId: picked.id,
                name: picked.name,
                queuedAt: nowTimeStr(),
              };
            }
          }
        }
      }

      const awarenessNow = resolveBroadcastAwareness();
      const recentChatFeed = lobbyChatFeedRef.current.slice(0, 6);
      const recentLobbyUsers = Array.from(
        new Set(
          recentChatFeed
            .map((m) => cleanLobbyNickname(m.user, ''))
            .filter((u) => Boolean(u) && u.toLowerCase() !== 'lobi' && u.toLowerCase() !== 'misafir')
        )
      ).slice(0, 4);
      const recentChatSnippet = recentChatFeed
        .slice(0, 3)
        .map((m) => `${cleanLobbyNickname(m.user, 'Üye')}: ${m.text.slice(0, 50)}`)
        .join(' | ');

      const recentLobbyChatPairs = recentChatFeed
        .slice(0, 5)
        .map((m) => ({
          user: cleanLobbyNickname(m.user, 'Üye'),
          text: m.text.slice(0, 90),
        }))
        .filter((m) => Boolean(m.user) && Boolean(m.text));

      const pushAnnouncementHistory = (script: string) => {
        const clean = script.trim();
        if (!clean) return;
        recentAnnouncementsRef.current = [clean, ...recentAnnouncementsRef.current].slice(0, 12);
      };

      if (useOverlayVoiceover || effectiveSkipAnons) {
        // Start music IMMEDIATELY and run TTS/clip voiceover asynchronously on serialized single voice engine
        if (broadcastLiveRef.current && broadcastConfigRef.current.autoSyncStudio) {
          pushTrackToBroadcaster(track);
        }
        isPlayingRef.current = true;
        setIsPlaying(true);
        if (speechActiveCountRef.current === 0) {
          isAnnouncingRef.current = false;
          setIsAnnouncing(false);
        }

        appendLog(
          'BAŞARILI',
          effectiveSkipAnons
            ? initialResumeSec > 0
              ? `▶️ Kaldığı yerden (${initialResumeSec} sn) sessiz devam ediyor: ${cleanLobbySongLabel(track.sanatci, track.sarkiAdi)}`
              : liveLockOwnsAir
              ? `🎙️ Canlı Stüdyo yayında: ${cleanLobbySongLabel(track.sanatci, track.sarkiAdi)}`
              : isFirst
              ? `▶️ Yayın ilk şarkı ile başlıyor: ${cleanLobbySongLabel(track.sanatci, track.sarkiAdi)}`
              : `▶️ Sıradaki parça yayında: ${cleanLobbySongLabel(track.sanatci, track.sarkiAdi)}`
            : track.armagan
            ? `Armağan çalıyor: ${track.baslik} (${track.armagan.gonderen} → ${track.armagan.alici} · ${track.sure})`
            : track.sourceType === 'local'
            ? `Yerel ses çalıyor: ${track.baslik} (${track.sure})`
            : track.isPlaylistTrack
            ? `Oto-Playlist (${track.playlistName || 'Akış'}): ${track.baslik} (${track.sure})`
            : `Şarkı çalıyor: ${track.baslik} (İsteyen: ${track.kullanici} · ${track.sure})`
        );

        if (effectiveSkipAnons) {
          setActiveAnonsText(
            initialResumeSec > 0
              ? `▶️ Kaldığı yerden devam ediyor: ${cleanLobbySongLabel(track.sanatci, track.sarkiAdi)}`
              : liveLockOwnsAir
              ? `🎙️ Canlı Stüdyo yayında: ${cleanLobbySongLabel(track.sanatci, track.sarkiAdi)}`
              : `▶️ Yayında: ${cleanLobbySongLabel(track.sanatci, track.sarkiAdi)}`
          );
        } else {
          void (async () => {
            const useUnifiedOverlayDuck =
              !liveExclusiveLockActiveRef.current &&
              Boolean(shouldSpeak || queuedVoiceIntro) &&
              liveSettings.introBedRewindEnabled !== false &&
              !liveSettings.announcementBedEnabled &&
              !track.isLiveStream &&
              !(track.saniye > 0 && track.saniye <= 35);
            if (useUnifiedOverlayDuck) {
              acquireIntroDuckLock();
            }
            let spokeAnyOverlay = false;
            try {
              let handledVoiceIntro = false;
              if (queuedVoiceIntro) {
                const clipBlob = await getVoiceClipBlob(queuedVoiceIntro.clipId);
                if (playSessionRef.current !== sessionId) return;
                if (clipBlob) {
                  handledVoiceIntro = true;
                  spokeAnyOverlay = true;
                  const introClipMeta = voiceClipsRef.current.find(
                    (c) => c.id === queuedVoiceIntro?.clipId
                  );
                  const isRawJingleOrSfx =
                    introClipMeta?.category === 'jingle' || introClipMeta?.category === 'efekt';
                  const introNotice = `🎙️ Şarkı Başı Sesli Anons: ${queuedVoiceIntro.name} (${track.baslik})`;
                  setActiveAnonsText(introNotice);
                  appendLog('ANONS', introNotice);
                  speechActiveCountRef.current += 1;
                  isAnnouncingRef.current = true;
                  setIsAnnouncing(true);
                  try {
                    await playAudioBlobAnnouncement({
                      blob: clipBlob,
                      title: queuedVoiceIntro.name,
                      volume: liveSettings.anonsVolume,
                      withJingle: isRawJingleOrSfx ? false : liveSettings.jingleEnabled,
                      forwardToBroadcaster: broadcastLiveRef.current,
                    });
                  } finally {
                    speechActiveCountRef.current = Math.max(0, speechActiveCountRef.current - 1);
                    if (speechActiveCountRef.current === 0 && introDuckLockCountRef.current === 0) {
                      isAnnouncingRef.current = false;
                      setIsAnnouncing(false);
                    }
                  }
                }
              }

              if (playSessionRef.current === sessionId) {
                const consumedTopicHint = pendingLobbyTopicHintRef.current;
                if (consumedTopicHint) pendingLobbyTopicHintRef.current = '';
                const activeGemForAnons =
                  gemsRef.current.find((g) => g.id === activeGemIdRef.current) || gemsRef.current[0];
                const presentation = await composeRichSongPresentation({
                  track,
                  anons,
                  isFirst,
                  smartEnabled: liveSettings.smartSongAnnouncement,
                  aiSongAnonsEnabled: handledVoiceIntro ? false : liveSettings.aiSongAnonsEnabled,
                  stationName: liveSettings.radyoAdi || 'İmaj FM',
                  humorEnabled: liveSettings.lobbyAiHumorEnabled !== false,
                  recentLobbyUsers,
                  recentChatSnippet,
                  recentLobbyChat: recentLobbyChatPairs,
                  recentAnnouncements: recentAnnouncementsRef.current,
                  activeTopic: consumedTopicHint,
                  broadcasterOnAir: awarenessNow.broadcasterOnAir,
                  isPlaylistTransition: isBackgroundPlaylist,
                  gemName: activeGemForAnons?.name,
                  gemRole: activeGemForAnons?.role,
                  emotionTone: activeGemForAnons?.emotionTone,
                  dialectStyle: activeGemForAnons?.dialectStyle,
                  fastMode: liveSettings.voiceEngine === 'edge_neural',
                });

                if (playSessionRef.current !== sessionId) return;
                pushAnnouncementHistory(presentation.script);

                if (!handledVoiceIntro) {
                  if (shouldSpeak) {
                    spokeAnyOverlay = true;
                    lastVoicePresentationAtRef.current = Date.now();
                    const dynamicStyle = liveSettings.smartSongAnnouncement
                      ? getGenreDjStyle(track, liveSettings.djStyle)
                      : liveSettings.djStyle;
                    await speakAnnouncement(
                      presentation.script,
                      false,
                      Boolean(track.armagan),
                      dynamicStyle
                    );
                  } else {
                    setActiveAnonsText(presentation.script);
                  }
                }
              }
            } catch {
              // keep music running cleanly even if TTS fails
            } finally {
              if (useUnifiedOverlayDuck) {
                releaseIntroDuckLockAndRewind(
                  spokeAnyOverlay && playSessionRef.current === sessionId
                );
              }
            }
          })();
        }
      } else {
        // Clean between-song hold mode (zero song overlap — announcement & bed music finish BEFORE next song begins)
        holdStudioAudioForAnnouncement();

        let handledVoiceIntro = false;
        if (queuedVoiceIntro) {
          const clipBlob = await getVoiceClipBlob(queuedVoiceIntro.clipId);
          if (playSessionRef.current !== sessionId) return;
          if (clipBlob) {
            handledVoiceIntro = true;
            const introClipMeta = voiceClipsRef.current.find(
              (c) => c.id === queuedVoiceIntro?.clipId
            );
            const isRawJingleOrSfx =
              introClipMeta?.category === 'jingle' || introClipMeta?.category === 'efekt';
            const introNotice = `🎙️ Şarkı Başı Sesli Anons: ${queuedVoiceIntro.name}`;
            setActiveAnonsText(introNotice);
            appendLog('ANONS', introNotice);
            speechActiveCountRef.current += 1;
            isAnnouncingRef.current = true;
            setIsAnnouncing(true);
            try {
              await playAudioBlobAnnouncement({
                blob: clipBlob,
                title: queuedVoiceIntro.name,
                volume: liveSettings.anonsVolume,
                withJingle: isRawJingleOrSfx ? false : liveSettings.jingleEnabled,
                forwardToBroadcaster: broadcastLiveRef.current,
              });
            } finally {
              speechActiveCountRef.current = Math.max(0, speechActiveCountRef.current - 1);
              if (speechActiveCountRef.current === 0) {
                isAnnouncingRef.current = false;
                setIsAnnouncing(false);
              }
            }
          }
        }

        const consumedTopicHint = pendingLobbyTopicHintRef.current;
        if (consumedTopicHint) pendingLobbyTopicHintRef.current = '';
        const activeGemForAnons =
          gemsRef.current.find((g) => g.id === activeGemIdRef.current) || gemsRef.current[0];
        const presentation = await composeRichSongPresentation({
          track,
          anons,
          isFirst,
          smartEnabled: liveSettings.smartSongAnnouncement,
          aiSongAnonsEnabled: handledVoiceIntro ? false : liveSettings.aiSongAnonsEnabled,
          stationName: liveSettings.radyoAdi || 'İmaj FM',
          humorEnabled: liveSettings.lobbyAiHumorEnabled !== false,
          recentLobbyUsers,
          recentChatSnippet,
          recentLobbyChat: recentLobbyChatPairs,
          recentAnnouncements: recentAnnouncementsRef.current,
          activeTopic: consumedTopicHint,
          broadcasterOnAir: awarenessNow.broadcasterOnAir,
          isPlaylistTransition: isBackgroundPlaylist,
          gemName: activeGemForAnons?.name,
          gemRole: activeGemForAnons?.role,
          emotionTone: activeGemForAnons?.emotionTone,
          dialectStyle: activeGemForAnons?.dialectStyle,
          fastMode: liveSettings.voiceEngine === 'edge_neural',
        });

        if (playSessionRef.current !== sessionId) return;
        pushAnnouncementHistory(presentation.script);

        if (!handledVoiceIntro) {
          if (shouldSpeak) {
            lastVoicePresentationAtRef.current = Date.now();
            const dynamicStyle = liveSettings.smartSongAnnouncement
              ? getGenreDjStyle(track, liveSettings.djStyle)
              : liveSettings.djStyle;
            // Full announcement + bed fade-out completes BEFORE next song starts (no early truncation)
            await speakAnnouncement(presentation.script, false, Boolean(track.armagan), dynamicStyle);
          } else {
            setActiveAnonsText(presentation.script);
          }
        }

        if (playSessionRef.current !== sessionId || isStoppedRef.current) return;

        // Re-unlock browser audio, start song playback, AND push track to Shoutcast/Icecast AFTER bed fade-out
        unlockAudioPlayback();
        isPlayingRef.current = true;
        setIsPlaying(true);
        if (speechActiveCountRef.current === 0) {
          isAnnouncingRef.current = false;
          setIsAnnouncing(false);
        }
        if (broadcastLiveRef.current && broadcastConfigRef.current.autoSyncStudio) {
          pushTrackToBroadcaster(track);
        }
        appendLog(
          'BAŞARILI',
          track.armagan
            ? `Armağan çalıyor: ${track.baslik} (${track.armagan.gonderen} → ${track.armagan.alici} · ${track.sure})`
            : track.sourceType === 'local'
            ? `Yerel ses çalıyor: ${track.baslik} (${track.sure})`
            : track.isPlaylistTrack
            ? `Oto-Playlist (${track.playlistName || 'Akış'}): ${track.baslik} (${track.sure})`
            : `Şarkı başlıyor: ${track.baslik} (İsteyen: ${track.kullanici} · ${track.sure})`
        );
      }

      scheduleBackgroundPrepForCurrent();

      // Post-start silent-stall safety check: verify playback actually progresses after announcement
      window.setTimeout(() => {
        const curUid = currentTrackRef.current?.uid || '';
        const justRewound =
          Boolean(curUid) &&
          lastIntroRewindRef.current.uid === curUid &&
          Date.now() - lastIntroRewindRef.current.atMs < 10_000;
        if (
          playSessionRef.current === sessionId &&
          isPlayingRef.current &&
          !isStoppedRef.current &&
          !isAnnouncingRef.current &&
          !isIntroBedActiveRef.current &&
          !isPodcastPlayingOnAirRef.current &&
          !justRewound &&
          audioPlaybackStateRef.current !== 'playing' &&
          elapsedSecondsRef.current < 0.25
        ) {
          unlockAudioPlayback();
          setAudioUnlockTick((t) => t + 1);
          try {
            if (localAudioRef.current && localAudioRef.current.src && localAudioRef.current.paused) {
              localAudioRef.current.play().catch(() => {});
            }
            if (playerRef.current) {
              const st = playerRef.current.getPlayerState?.();
              if (st === -1 || st === 5 || st === 2) {
                if (currentTrackRef.current?.videoId) {
                  const sec = Math.floor(currentTrackRef.current.resumeAtSeconds || 0);
                  playerRef.current.loadVideoById(
                    sec > 1
                      ? { videoId: currentTrackRef.current.videoId, startSeconds: sec }
                      : currentTrackRef.current.videoId
                  );
                } else {
                  playerRef.current.playVideo?.();
                }
              }
            }
          } catch {
            // ignore
          }
        }
      }, 3600);
    },
    [anons, appendLog, cleanLobbySongLabel, holdStudioAudioForAnnouncement, pushTrackToBroadcaster, resolveBroadcastAwareness, sendLobbyReply, speakAnnouncement]
  );

  // Playlist management helpers
  const handleSelectGenreChannel = useCallback(
    (genre: PlaylistGenre) => {
      const matched = playlistsRef.current.find(
        (p) => p.genre === genre && !p.tracks.every((t) => t.isLiveStream)
      ) || playlistsRef.current.find((p) => p.genre === genre);
      if (matched && !matched.tracks.every((t) => t.isLiveStream)) {
        lastNonStreamPlaylistIdRef.current = matched.id;
      }
      prefetchedNextRef.current = null;
      updateSettings({
        activeGenre: genre,
        ...(matched ? { activePlaylistId: matched.id } : {}),
      });
      const label = GENRE_OPTIONS.find((g) => g.id === genre)?.label || genre;
      appendLog(
        'BİLGİ',
        `Yayın tarzı "${label}" olarak güncellendi.${
          matched
            ? ` Aktif liste: ${matched.name}${
                currentTrackRef.current ? ' (çalan şarkı bitince geçilecek)' : ''
              }`
            : ''
        }`
      );
    },
    [appendLog, updateSettings]
  );

  const handleSetActivePlaylist = useCallback(
    (playlistId: string) => {
      const target = playlistsRef.current.find((p) => p.id === playlistId);
      if (!target) return;
      if (!target.tracks.every((t) => t.isLiveStream)) {
        lastNonStreamPlaylistIdRef.current = target.id;
      }
      prefetchedNextRef.current = null;
      const nextSettings = {
        ...settingsRef.current,
        activePlaylistId: target.id,
        activeGenre: target.genre,
        otomatikDevam: true,
      };
      settingsRef.current = nextSettings;
      setSettings(nextSettings);
      appendLog(
        'BAŞARILI',
        currentTrackRef.current
          ? `Çalan liste değiştirildi: "${target.name}" (mevcut şarkı yarım kesilmeden bitince geçilecek).`
          : `Aktif Oto-Yayın listesi değiştirildi ve kesintisiz akış açıldı: ${target.name}`
      );
    },
    [appendLog]
  );

  const handleApplyShowPreset = useCallback(
    (preset: BroadcastShowPreset) => {
      const targetPlaylist =
        playlistsRef.current.find((p) => p.id === preset.playlistId) ||
        playlistsRef.current.find((p) => p.genre === preset.genre);
      if (targetPlaylist && !targetPlaylist.tracks.every((t) => t.isLiveStream)) {
        lastNonStreamPlaylistIdRef.current = targetPlaylist.id;
      }
      prefetchedNextRef.current = null;
      const nextSettings: BotSettings = {
        ...settingsRef.current,
        activeGenre: preset.genre,
        ...(targetPlaylist ? { activePlaylistId: targetPlaylist.id } : {}),
        geminiVoice: preset.voiceName,
        djStyle: preset.djStyle,
        otomatikDevam: true,
      };
      settingsRef.current = nextSettings;
      setSettings(nextSettings);
      if (gemsRef.current.some((g) => g.id === preset.gemId)) {
        setActiveGemId(preset.gemId);
      }
      appendLog(
        'BAŞARILI',
        `Yayın Kuşağı aktif: ${preset.label} (${preset.hoursLabel}) · Ses: ${preset.voiceName}`
      );
    },
    [appendLog]
  );

  const handleCreatePlaylist = useCallback(
    (name: string, genre: PlaylistGenre): string => {
      const id = `pl-custom-${Date.now()}`;
      const newList: RadioPlaylist = {
        id,
        name,
        genre,
        description: 'Özel kullanıcı çalma listesi',
        isSystem: false,
        tracks: [],
      };
      setPlaylists((prev) => [...prev, newList]);
      appendLog('BAŞARILI', `Yeni çalma listesi oluşturuldu: ${name}`);
      return id;
    },
    [appendLog]
  );

  const handleDeletePlaylist = useCallback(
    (playlistId: string) => {
      const remaining = playlistsRef.current.filter((p) => p.id !== playlistId || p.isSystem);
      setPlaylists(remaining);
      if (prefetchedNextRef.current?.playlistId === playlistId) {
        prefetchedNextRef.current = null;
      }
      if (settingsRef.current.activePlaylistId === playlistId) {
        const fallback =
          remaining.find((p) => p.id === lastNonStreamPlaylistIdRef.current) ||
          remaining.find((p) => p.tracks.length > 0 && !p.tracks.every((t) => t.isLiveStream)) ||
          remaining[0];
        if (fallback) {
          updateSettings({ activePlaylistId: fallback.id, activeGenre: fallback.genre });
        }
      }
    },
    [updateSettings]
  );

  const handleAddTracksToPlaylist = useCallback(
    (playlistId: string, entries: PlaylistEntry[]) => {
      if (entries.length === 0) return;
      let addedCount = 0;
      setPlaylists((prev) =>
        prev.map((p) => {
          if (p.id !== playlistId) return p;
          const merged = dedupePlaylistEntries([...(p.tracks || []), ...entries]);
          addedCount = Math.max(0, merged.length - p.tracks.length);
          return { ...p, tracks: merged };
        })
      );
      appendLog(
        'BAŞARILI',
        addedCount < entries.length
          ? `Listeye ${addedCount} yeni parça eklendi (${entries.length - addedCount} tekrar engellendi).`
          : `Listeye ${entries.length} parça eklendi.`
      );
    },
    [appendLog]
  );

  const handleDeduplicatePlaylist = useCallback(
    (playlistId: string) => {
      let removed = 0;
      setPlaylists((prev) =>
        prev.map((p) => {
          if (p.id !== playlistId) return p;
          const deduped = dedupePlaylistEntries(p.tracks || []);
          removed = Math.max(0, p.tracks.length - deduped.length);
          return { ...p, tracks: deduped };
        })
      );
      if (prefetchedNextRef.current?.playlistId === playlistId) {
        prefetchedNextRef.current = null;
      }
      appendLog(
        removed > 0 ? 'BAŞARILI' : 'BİLGİ',
        removed > 0
          ? `Listedeki ${removed} tekrar eden şarkı temizlendi.`
          : 'Bu listede tekrar eden şarkı bulunamadı.'
      );
    },
    [appendLog]
  );

  const handleShufflePlaylistNow = useCallback(
    (playlistId: string) => {
      setPlaylists((prev) =>
        prev.map((p) => {
          if (p.id !== playlistId) return p;
          const copy = dedupePlaylistEntries([...(p.tracks || [])]);
          for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
          }
          return { ...p, tracks: copy };
        })
      );
      setPlaylistCursor(playlistId, 0);
      if (prefetchedNextRef.current?.playlistId === playlistId) {
        prefetchedNextRef.current = null;
      }
      appendLog('BAŞARILI', 'Çalma listesi karıştırıldı ve tekrarlar temizlendi.');
    },
    [appendLog, setPlaylistCursor]
  );

  const handleRemoveTrackFromPlaylist = useCallback((playlistId: string, trackUid: string) => {
    void deleteLocalTrackBlob(trackUid);
    if (prefetchedNextRef.current?.entryUid === trackUid) {
      prefetchedNextRef.current = null;
    }
    setPlaylists((prev) =>
      prev.map((p) =>
        p.id === playlistId
          ? { ...p, tracks: p.tracks.filter((t) => t.uid !== trackUid) }
          : p
      )
    );
  }, []);

  const handleMoveTrackInPlaylist = useCallback(
    (playlistId: string, index: number, direction: -1 | 1) => {
      setPlaylists((prev) =>
        prev.map((p) => {
          if (p.id !== playlistId) return p;
          const targetIdx = index + direction;
          if (targetIdx < 0 || targetIdx >= p.tracks.length) return p;
          const copy = [...p.tracks];
          const [moved] = copy.splice(index, 1);
          copy.splice(targetIdx, 0, moved);
          return { ...p, tracks: copy };
        })
      );
    },
    []
  );

  const handleClearPlaylistTracks = useCallback(
    (playlistId: string) => {
      const target = playlistsRef.current.find((p) => p.id === playlistId);
      if (target) {
        for (const t of target.tracks) {
          if (t.sourceType === 'local') {
            void deleteLocalTrackBlob(t.uid);
          }
        }
      }
      if (prefetchedNextRef.current?.playlistId === playlistId) {
        prefetchedNextRef.current = null;
      }
      setPlaylists((prev) =>
        prev.map((p) => (p.id === playlistId ? { ...p, tracks: [] } : p))
      );
      setPlaylistCursor(playlistId, 0);
    },
    [setPlaylistCursor]
  );

  const handleResetPlaylistCursor = useCallback(
    (playlistId: string) => {
      setPlaylistCursor(playlistId, 0);
      appendLog('BİLGİ', 'Çalma listesi sırası başa (1. parça) alındı.');
    },
    [appendLog, setPlaylistCursor]
  );

  const handleImportLocalFiles = useCallback(
    async (files: FileList | File[], targetPlaylistId: string) => {
      const entries = await buildEntriesFromLocalFiles(files, 'local');
      if (entries.length === 0) {
        appendLog('UYARI', 'Seçilen dosyalar arasında desteklenen ses dosyası (.mp3/.wav/.m4a) bulunamadı.');
        return;
      }
      handleAddTracksToPlaylist(targetPlaylistId, entries);
      appendLog('BAŞARILI', `${entries.length} yerel ses dosyası stüdyoya yüklendi.`);
    },
    [appendLog, handleAddTracksToPlaylist]
  );

  const handleGenerateGenrePlaylist = useCallback(
    async (genre: PlaylistGenre, topic: string, targetPlaylistId?: string) => {
      if (isPlaylistGenerating) return;
      setIsPlaylistGenerating(true);
      const genreLabel = GENRE_OPTIONS.find((g) => g.id === genre)?.label || genre;
      appendLog('BİLGİ', `${genreLabel} tarzında YouTube şarkı listesi oluşturuluyor...`);

      try {
        const res = await apiFetch('/api/playlist/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ genre, topic, count: 8 }),
        });
        const data = await res.json();
        fetchPoolStatus();
        if (!res.ok) {
          appendLog('HATA', data?.error || 'Liste oluşturulamadı.');
          return;
        }
        const tracks = Array.isArray(data.tracks) ? data.tracks : [];
        if (tracks.length === 0) {
          appendLog('UYARI', 'Bu tarz için YouTube şarkısı bulunamadı.');
          return;
        }
        const entries: PlaylistEntry[] = tracks.map(
          (t: {
            videoId: string;
            sorgu: string;
            baslik: string;
            sanatci: string;
            sarkiAdi: string;
            url: string;
            thumbnail: string;
            sure: string;
            saniye: number;
          }) => ({
            uid: `gen-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            sourceType: 'youtube',
            videoId: t.videoId,
            sorgu: t.sorgu,
            baslik: t.baslik,
            sanatci: t.sanatci,
            sarkiAdi: t.sarkiAdi,
            url: t.url,
            thumbnail: t.thumbnail,
            sure: t.sure,
            saniye: t.saniye || 0,
            genre,
          })
        );

        const destId =
          targetPlaylistId ||
          playlists.find((p) => p.genre === genre)?.id ||
          settings.activePlaylistId;

        handleAddTracksToPlaylist(destId, entries);
        updateSettings({ activePlaylistId: destId, activeGenre: genre });
        appendLog(
          'BAŞARILI',
          `${genreLabel} listesine ${entries.length} parça eklendi ve aktif yayın listesi yapıldı.`
        );
      } catch {
        appendLog('HATA', 'Liste oluşturulurken sunucu bağlantı hatası oluştu.');
      } finally {
        setIsPlaylistGenerating(false);
      }
    },
    [
      appendLog,
      fetchPoolStatus,
      handleAddTracksToPlaylist,
      isPlaylistGenerating,
      playlists,
      settings.activePlaylistId,
      updateSettings,
    ]
  );

  const resolveEntryToTrack = useCallback(
    async (
      entry: PlaylistEntry,
      playlist: RadioPlaylist
    ): Promise<TrackItem | null> => {
      if (entry.sourceType === 'local') {
        if (!entry.localUrl) return null;
        return {
          uid: makeId(),
          sourceType: 'local',
          videoId: '',
          localUrl: entry.localUrl,
          fileName: entry.fileName,
          sorgu: entry.sorgu,
          baslik: entry.baslik,
          sanatci: entry.sanatci,
          sarkiAdi: entry.sarkiAdi,
          url: entry.localUrl,
          thumbnail: '',
          sure: entry.sure,
          saniye: entry.saniye || 0,
          kullanici: `Oto-Playlist (${playlist.name})`,
          addedAt: nowTimeStr(),
          isAutoDj: true,
          isPlaylistTrack: true,
          playlistId: playlist.id,
          playlistEntryUid: entry.uid,
          playlistName: playlist.name,
          genre: entry.genre || playlist.genre,
          likes: 0,
        };
      }

      if (entry.videoId || entry.directAudioUrl) {
        const isCachedDeezerPreview = Boolean(
          entry.videoId &&
            (entry.directAudioSource === 'deezer' ||
              (entry.directAudioUrl && entry.directAudioUrl.includes('trackId=dz')))
        );
        let directAudioUrl = isCachedDeezerPreview ? undefined : entry.directAudioUrl;
        let directAudioSource = isCachedDeezerPreview ? undefined : entry.directAudioSource;
        let resolvedSaniye = entry.saniye || 0;
        let resolvedSure = entry.sure;

        if (
          !directAudioUrl &&
          (!entry.videoId || settingsRef.current.audioEngine === 'direct_audio')
        ) {
          try {
            const directRes = await apiFetch('/api/audio/direct', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                query: entry.sorgu,
                artist: entry.sanatci,
                song: entry.sarkiAdi,
                excludePreviews: Boolean(entry.videoId),
              }),
            });
            if (directRes.ok) {
              const directData = await directRes.json();
              const isShortPreview =
                directData?.source === 'deezer' ||
                (Number(directData?.durationSec) > 0 && Number(directData?.durationSec) < 60);
              if (directData?.streamUrl && !(entry.videoId && isShortPreview)) {
                directAudioUrl = directData.streamUrl;
                directAudioSource = directData.source;
                if (Number(directData.durationSec) >= 60) {
                  resolvedSaniye = Number(directData.durationSec);
                  if (directData.durationLabel) resolvedSure = directData.durationLabel;
                }
                setPlaylists((prev) =>
                  prev.map((p) =>
                    p.id !== playlist.id
                      ? p
                      : {
                          ...p,
                          tracks: p.tracks.map((t) =>
                            t.uid === entry.uid
                              ? {
                                  ...t,
                                  directAudioUrl,
                                  directAudioSource,
                                  saniye: resolvedSaniye || t.saniye,
                                  sure: resolvedSure || t.sure,
                                }
                              : t
                          ),
                        }
                  )
                );
              }
            }
          } catch {
            // proceed with YouTube videoId
          }
        }

        return {
          uid: makeId(),
          sourceType: entry.isLiveStream ? 'direct' : entry.videoId ? 'youtube' : 'direct',
          videoId: entry.videoId || '',
          altVideoIds: entry.altVideoIds,
          audioPreviewUrl: entry.audioPreviewUrl,
          directAudioUrl,
          directAudioSource,
          isLiveStream: entry.isLiveStream,
          sorgu: entry.sorgu,
          baslik: entry.baslik,
          sanatci: entry.sanatci,
          sarkiAdi: entry.sarkiAdi,
          url: entry.url,
          thumbnail: entry.thumbnail,
          sure: resolvedSure,
          saniye: resolvedSaniye,
          kullanici: `Oto-Playlist (${playlist.name})`,
          addedAt: nowTimeStr(),
          isAutoDj: true,
          isPlaylistTrack: true,
          playlistId: playlist.id,
          playlistEntryUid: entry.uid,
          playlistName: playlist.name,
          genre: entry.genre || playlist.genre,
          likes: 0,
        };
      }

      // Lazy resolve seeded track's YouTube videoId + Direct Audio stream and cache back into the playlist
      try {
        const res = await apiFetch('/api/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: entry.sorgu }),
        });
        if (!res.ok) return null;
        const data = await res.json();
        setPlaylists((prev) =>
          prev.map((p) =>
            p.id !== playlist.id
              ? p
              : {
                  ...p,
                  tracks: p.tracks.map((t) =>
                    t.uid === entry.uid
                      ? {
                          ...t,
                          videoId: data.videoId,
                          altVideoIds: data.altVideoIds,
                          audioPreviewUrl: data.audioPreviewUrl,
                          directAudioUrl: data.directAudioUrl,
                          directAudioSource: data.directAudioSource,
                          baslik: entry.baslik || data.baslik,
                          sanatci: entry.sanatci || data.sanatci,
                          sarkiAdi: entry.sarkiAdi || data.sarkiAdi,
                          url: data.url,
                          thumbnail: entry.thumbnail || data.thumbnail,
                          sure: data.sure,
                          saniye: data.saniye || 0,
                        }
                      : t
                  ),
                }
          )
        );
        return {
          uid: makeId(),
          sourceType: data.videoId ? 'youtube' : data.directAudioUrl ? 'direct' : data.audioPreviewUrl ? 'local' : 'youtube',
          videoId: data.videoId || '',
          altVideoIds: data.altVideoIds,
          audioPreviewUrl: data.audioPreviewUrl,
          directAudioUrl: data.directAudioUrl,
          directAudioSource: data.directAudioSource,
          localUrl: !data.videoId && !data.directAudioUrl && data.audioPreviewUrl ? data.audioPreviewUrl : undefined,
          sorgu: entry.sorgu || data.sorgu,
          baslik: entry.baslik || data.baslik,
          sanatci: entry.sanatci || data.sanatci,
          sarkiAdi: entry.sarkiAdi || data.sarkiAdi,
          url: data.url,
          thumbnail: entry.thumbnail || data.thumbnail,
          sure: data.sure,
          saniye: data.saniye || 0,
          kullanici: `Oto-Playlist (${playlist.name})`,
          addedAt: nowTimeStr(),
          isAutoDj: true,
          isPlaylistTrack: true,
          playlistId: playlist.id,
          playlistEntryUid: entry.uid,
          playlistName: playlist.name,
          genre: entry.genre || playlist.genre,
          likes: 0,
        };
      } catch {
        return null;
      }
    },
    []
  );

  const prefetchNextPlaylistEntry = useCallback(async () => {
    const liveSettings = settingsRef.current;
    if (!liveSettings.otomatikDevam) return;
    const activePl = playlistsRef.current.find((p) => p.id === liveSettings.activePlaylistId);
    if (!activePl || activePl.tracks.length < 2) return;
    const liveCurrent = currentTrackRef.current;
    const playable = activePl.tracks.filter(
      (t) =>
        (t.sourceType !== 'local' || Boolean(t.localUrl)) &&
        t.uid !== liveCurrent?.playlistEntryUid
    );
    if (playable.length < 1) return;

    const currentKey = liveCurrent
      ? liveCurrent.videoId || liveCurrent.localUrl || liveCurrent.sorgu
      : '';

    let nextEntry: PlaylistEntry | undefined;
    if (liveSettings.playlistShuffle) {
      if (
        prefetchedNextRef.current?.playlistId === activePl.id &&
        prefetchedNextRef.current.entryUid !== liveCurrent?.playlistEntryUid &&
        prefetchedNextRef.current.track.sorgu !== currentKey
      ) {
        return;
      }
      const recentKeys = new Set([
        ...(currentKey ? [currentKey] : []),
        ...historyRef.current
          .slice(0, Math.min(6, Math.max(1, playable.length - 1)))
          .map((h) => h.videoId || h.localUrl || h.sorgu),
      ]);
      const fresh = playable.filter((t) => !recentKeys.has(t.videoId || t.localUrl || t.sorgu));
      const pool = fresh.length > 0 ? fresh : playable;
      nextEntry = pool[Math.floor(Math.random() * pool.length)];
    } else {
      const cursor = playlistCursorRef.current.get(activePl.id) ?? 0;
      const nextIdx = ((cursor % playable.length) + playable.length) % playable.length;
      nextEntry = playable[nextIdx];
    }

    if (!nextEntry || (nextEntry.sourceType === 'local' && !nextEntry.localUrl)) return;
    if (
      prefetchedNextRef.current?.playlistId === activePl.id &&
      prefetchedNextRef.current?.entryUid === nextEntry.uid
    ) {
      return;
    }
    if (prefetchInFlightUidRef.current === nextEntry.uid) return;
    prefetchInFlightUidRef.current = nextEntry.uid;
    try {
      const resolved = await resolveEntryToTrack(nextEntry, activePl);
      if (resolved && !isStoppedRef.current) {
        prefetchedNextRef.current = {
          playlistId: activePl.id,
          entryUid: nextEntry.uid,
          track: resolved,
        };
      }
    } catch {
      // ignore prefetch errors
    } finally {
      if (prefetchInFlightUidRef.current === nextEntry.uid) {
        prefetchInFlightUidRef.current = '';
      }
    }
  }, [resolveEntryToTrack]);

  const resolveAutoNextTrack = useCallback(
    async (isAutomaticTransition = false): Promise<TrackItem | null> => {
      if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
        return null;
      }
      if (autoDjLockRef.current) {
        const waitStart = Date.now();
        while (autoDjLockRef.current && Date.now() - waitStart < 4500) {
          await new Promise<void>((r) => window.setTimeout(r, 100));
        }
        if (autoDjLockRef.current) return null;
      }
      autoDjLockRef.current = true;
      setIsAutoDjLoading(true);

      try {
        const liveSettings = settingsRef.current;
        const livePlaylists = playlistsRef.current;
        const liveCurrent = currentTrackRef.current;
        const liveQueue = queueRef.current;
        const liveHistory = historyRef.current;

        if (isAutomaticTransition && prefetchedAutoDjRef.current) {
          const cachedAuto = prefetchedAutoDjRef.current;
          prefetchedAutoDjRef.current = null;
          if (!liveCurrent || cachedAuto.forUid === liveCurrent.uid) {
            return { ...cachedAuto.track, uid: makeId(), addedAt: nowTimeStr() };
          }
        }

        const stayLockedInList = liveSettings.stayInActivePlaylist !== false;

        // 1. Try playing from the active Auto-Playlist first (YouTube, Spotify-imported, or Local MP3)
        const activePl = livePlaylists.find((p) => p.id === liveSettings.activePlaylistId);
        let skipSingleTrackRepeat = false;
        let hasActivePlayableList = false;
        if (activePl && activePl.tracks.length > 0) {
          const playable = activePl.tracks.filter(
            (t) => t.sourceType !== 'local' || Boolean(t.localUrl)
          );

          if (playable.length > 0) {
            hasActivePlayableList = true;
            const currentKey = liveCurrent
              ? liveCurrent.videoId || liveCurrent.localUrl || liveCurrent.sorgu
              : '';
            const onlyEntryKey =
              playable[0].videoId || playable[0].localUrl || playable[0].sorgu;

            if (
              playable.length === 1 &&
              isAutomaticTransition &&
              currentKey &&
              onlyEntryKey === currentKey
            ) {
              if (!stayLockedInList) {
                skipSingleTrackRepeat = true;
                appendLog(
                  'BİLGİ',
                  `"${activePl.name}" listesinde 1 parça tamamlandı; aynı şarkı tekrarlamak yerine benzer Oto-DJ akışıyla devam ediliyor...`
                );
              } else {
                appendLog(
                  'BİLGİ',
                  `"${activePl.name}" listesinde Liste Kilidi açık — aynı liste içinde kesintisiz devam ediliyor.`
                );
              }
            }

            if (!skipSingleTrackRepeat) {
              const recentKeys = new Set([
                ...(currentKey ? [currentKey] : []),
                ...liveHistory.slice(0, Math.min(6, Math.max(1, playable.length - 1))).map(
                  (h) => h.videoId || h.localUrl || h.sorgu
                ),
              ]);

              const maxAttempts = stayLockedInList
                ? Math.min(playable.length, 40)
                : Math.min(playable.length, 8);
              let cursor = playlistCursorRef.current.get(activePl.id) ?? 0;

              for (let attempt = 0; attempt < maxAttempts; attempt++) {
                let chosen: PlaylistEntry;
                let chosenIdx = 0;

                if (liveSettings.playlistShuffle) {
                  const prefetched = prefetchedNextRef.current;
                  const prefetchedEntry =
                    attempt === 0 &&
                    prefetched &&
                    prefetched.playlistId === activePl.id
                      ? playable.find((p) => p.uid === prefetched.entryUid)
                      : undefined;
                  if (prefetchedEntry && !recentKeys.has(prefetchedEntry.videoId || prefetchedEntry.localUrl || prefetchedEntry.sorgu)) {
                    const pfArtist =
                      prefetchedEntry.sanatci ||
                      (prefetchedEntry.baslik.includes('-') ? prefetchedEntry.baslik.split('-')[0].trim() : '');
                    const pfSong =
                      prefetchedEntry.sarkiAdi ||
                      (prefetchedEntry.baslik.includes('-')
                        ? prefetchedEntry.baslik.split('-').slice(1).join('-').trim()
                        : prefetchedEntry.baslik);
                    const pfSongKey = normalizeStrictSongKey(pfArtist, pfSong);
                    const pfAlreadyPlayed = pfSongKey
                      ? (sessionSongPlayCountRef.current.get(pfSongKey) || 0) >= 1
                      : false;
                    if (!pfAlreadyPlayed) {
                      chosen = prefetchedEntry;
                    } else {
                      const fallbackUnplayed = playable.filter((t) => {
                        const a = t.sanatci || (t.baslik.includes('-') ? t.baslik.split('-')[0].trim() : '');
                        const s = t.sarkiAdi || (t.baslik.includes('-') ? t.baslik.split('-').slice(1).join('-').trim() : t.baslik);
                        const k = normalizeStrictSongKey(a, s);
                        return !k || (sessionSongPlayCountRef.current.get(k) || 0) < 1;
                      });
                      const pool = fallbackUnplayed.length > 0 ? fallbackUnplayed : playable;
                      chosen = pool[Math.floor(Math.random() * pool.length)];
                    }
                  } else {
                    const ruleFresh = playable.filter((t) => {
                      const key = t.videoId || t.localUrl || t.sorgu;
                      const artistGuess = t.sanatci || (t.baslik.includes('-') ? t.baslik.split('-')[0].trim() : '');
                      const songGuess = t.sarkiAdi || (t.baslik.includes('-') ? t.baslik.split('-').slice(1).join('-').trim() : t.baslik);
                      return !recentKeys.has(key) && canPlayWithinRepeatRules(artistGuess, songGuess, true).allowed;
                    });
                    const unplayedThisBroadcast =
                      ruleFresh.length > 0
                        ? ruleFresh
                        : playable.filter((t) => {
                            const key = t.videoId || t.localUrl || t.sorgu;
                            const artistGuess = t.sanatci || (t.baslik.includes('-') ? t.baslik.split('-')[0].trim() : '');
                            const songGuess = t.sarkiAdi || (t.baslik.includes('-') ? t.baslik.split('-').slice(1).join('-').trim() : t.baslik);
                            const sKey = normalizeStrictSongKey(artistGuess, songGuess);
                            return !recentKeys.has(key) && (!sKey || (sessionSongPlayCountRef.current.get(sKey) || 0) < 1);
                          });
                    const fresh =
                      unplayedThisBroadcast.length > 0
                        ? unplayedThisBroadcast
                        : playable.filter((t) => !recentKeys.has(t.videoId || t.localUrl || t.sorgu));
                    if (unplayedThisBroadcast.length === 0 && playable.length > 1) {
                      appendLog(
                        'BİLGİ',
                        `"${activePl.name}" listesindeki tüm şarkılar bu yayında çalındı; yayın kesilmesin diye liste döngüsü yenileniyor.`
                      );
                    }
                    const pool = fresh.length > 0 ? fresh : playable;
                    chosen = pool[Math.floor(Math.random() * pool.length)];
                  }
                  chosenIdx = playable.findIndex((p) => p.uid === chosen.uid);
                  if (chosenIdx < 0) chosenIdx = 0;
                  setPlaylistCursor(activePl.id, (chosenIdx + 1) % playable.length);
                } else {
                  // Sequential mode: preserve playlist order while skipping songs already played in THIS broadcast (including listener requests)
                  let pickedIdx = -1;
                  for (let offset = 0; offset < playable.length; offset += 1) {
                    const testIdx = (((cursor + offset) % playable.length) + playable.length) % playable.length;
                    const testEntry = playable[testIdx];
                    const candKey = testEntry.videoId || testEntry.localUrl || testEntry.sorgu;
                    if (playable.length > 1 && candKey === currentKey) continue;
                    const tArtist = testEntry.sanatci || (testEntry.baslik.includes('-') ? testEntry.baslik.split('-')[0].trim() : '');
                    const tSong = testEntry.sarkiAdi || (testEntry.baslik.includes('-') ? testEntry.baslik.split('-').slice(1).join('-').trim() : testEntry.baslik);
                    const sKey = normalizeStrictSongKey(tArtist, tSong);
                    if (sKey && (sessionSongPlayCountRef.current.get(sKey) || 0) >= 1) continue;
                    pickedIdx = testIdx;
                    break;
                  }
                  if (pickedIdx < 0) {
                    pickedIdx = ((cursor % playable.length) + playable.length) % playable.length;
                    if (playable.length > 1) {
                      const testEntry = playable[pickedIdx];
                      if ((testEntry.videoId || testEntry.localUrl || testEntry.sorgu) === currentKey) {
                        pickedIdx = (pickedIdx + 1) % playable.length;
                      }
                    }
                  }
                  chosenIdx = pickedIdx;
                  chosen = playable[chosenIdx];
                  const nextIdx = (chosenIdx + 1) % playable.length;
                  cursor = nextIdx;
                  setPlaylistCursor(activePl.id, nextIdx);
                  if (nextIdx === 0) {
                    if (stayLockedInList) {
                      // Reset per-list broadcast repeat tracker so the locked list loops forever with zero external drift
                      for (const entry of playable) {
                        const tA = entry.sanatci || (entry.baslik.includes('-') ? entry.baslik.split('-')[0].trim() : '');
                        const tS = entry.sarkiAdi || (entry.baslik.includes('-') ? entry.baslik.split('-').slice(1).join('-').trim() : entry.baslik);
                        const k = normalizeStrictSongKey(tA, tS);
                        if (k) sessionSongPlayCountRef.current.delete(k);
                      }
                      appendLog(
                        'BİLGİ',
                        `"${activePl.name}" listesi tamamlandı; Liste Kilidi açık olduğu için liste dışına çıkmadan başa dönülüp kesintisiz devam ediliyor.`
                      );
                    } else if (livePlaylists.length > 1) {
                      const nonStreamPls = livePlaylists.filter(
                        (p) => p.tracks.length > 0 && !p.tracks.every((t) => t.isLiveStream)
                      );
                      if (nonStreamPls.length > 1) {
                        const curNonStreamIdx = nonStreamPls.findIndex((p) => p.id === activePl.id);
                        const nextPl =
                          nonStreamPls[(curNonStreamIdx >= 0 ? curNonStreamIdx + 1 : 0) % nonStreamPls.length];
                        if (nextPl && nextPl.id !== activePl.id) {
                          prefetchedNextRef.current = null;
                          const rotatedSettings: BotSettings = {
                            ...settingsRef.current,
                            activePlaylistId: nextPl.id,
                            activeGenre: nextPl.genre,
                          };
                          settingsRef.current = rotatedSettings;
                          setSettings(rotatedSettings);
                          setPlaylistCursor(nextPl.id, 0);
                          appendLog(
                            'BAŞARILI',
                            `"${activePl.name}" listesi sırayla tamamlandı; sıradaki "${nextPl.name}" listesine geçiliyor.`
                          );
                        }
                      }
                    }
                  }
                }

                let resolvedTrack: TrackItem | null = null;
                const prefetched = prefetchedNextRef.current;
                if (
                  prefetched &&
                  prefetched.playlistId === activePl.id &&
                  prefetched.entryUid === chosen.uid
                ) {
                  resolvedTrack = { ...prefetched.track, uid: makeId(), addedAt: nowTimeStr() };
                  prefetchedNextRef.current = null;
                } else {
                  appendLog(
                    'BİLGİ',
                    `Oto-Playlist (${activePl.name} · ${chosenIdx + 1}/${playable.length}) sıradaki parçayı hazırlıyor: ${chosen.baslik}`
                  );
                  try {
                    resolvedTrack = await resolveEntryToTrack(chosen, activePl);
                  } catch {
                    resolvedTrack = null;
                  }
                }

                if (resolvedTrack) {
                  return resolvedTrack;
                }
              }
            }
          } else if (activePl.genre === 'local') {
            appendLog(
              'UYARI',
              'Yerel MP3 listesinde aktif dosya bulunamadı (sayfa yenilendiyse dosyaları tekrar seçin). Çevrimiçi Oto-DJ devrede...'
            );
          }
        }

        // Strict playlist lock: never drift to random external Auto-DJ tracks when an active playlist has songs
        if (stayLockedInList && hasActivePlayableList) {
          appendLog(
            'UYARI',
            `"${activePl?.name || 'Aktif liste'}" parçaları geçici olarak çözümlenemedi; Liste Kilidi açık olduğu için liste dışına çıkılmadı.`
          );
          return null;
        }

        // 2. Fall back to Gemini/Offline genre-aware Auto-DJ
        if (isAutomaticTransition && Date.now() < autoDjCooldownUntilRef.current) {
          appendLog(
            'UYARI',
            'Otomatik DJ kota koruması aktif; yeni şarkı için manuel istek ekleyebilirsiniz.'
          );
          return null;
        }

        appendLog('BİLGİ', 'Otomatik DJ tarza göre sıradaki şarkıyı seçiyor...');

        const recent = [
          ...(liveCurrent ? [liveCurrent.sorgu] : []),
          ...liveQueue.map((q) => q.sorgu),
          ...liveHistory.slice(0, 10).map((h) => h.sorgu),
        ];

        const res = await apiFetch('/api/autodj', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            recentTracks: recent,
            fallbackPool: liveSettings.offlineAutoDjPool,
            genre: liveSettings.activeGenre === 'local' ? 'karma' : liveSettings.activeGenre,
          }),
        });

        const data = await res.json();
        fetchPoolStatus();
        if (!res.ok) {
          if (res.status === 429 || data?.isQuota) {
            autoDjCooldownUntilRef.current = Date.now() + 60_000;
          }
          appendLog('HATA', data?.error || 'Otomatik DJ şarkı seçemedi.');
          return null;
        }

        if (data.isFallbackPool) {
          appendLog(
            'UYARI',
            'API havuzu kotası dolu — çevrimdışı rotasyon havuzundan şarkı seçildi.'
          );
        }

        return {
          uid: makeId(),
          sourceType: data.videoId ? 'youtube' : 'direct',
          videoId: data.videoId || '',
          altVideoIds: data.altVideoIds,
          directAudioUrl: data.directAudioUrl,
          directAudioSource: data.directAudioSource,
          sorgu: data.sorgu,
          baslik: data.baslik,
          sanatci: data.sanatci,
          sarkiAdi: data.sarkiAdi,
          url: data.url,
          thumbnail: data.thumbnail,
          sure: data.sure,
          saniye: data.saniye || 0,
          kullanici: 'Otomatik DJ',
          addedAt: nowTimeStr(),
          isAutoDj: true,
          genre: liveSettings.activeGenre,
          likes: 0,
        };
      } catch (err) {
        appendLog(
          'HATA',
          err instanceof Error ? err.message : 'Otomatik DJ bağlantı hatası.'
        );
        return null;
      } finally {
        autoDjLockRef.current = false;
        setIsAutoDjLoading(false);
      }
    },
    [appendLog, canPlayWithinRepeatRules, fetchPoolStatus, resolveEntryToTrack, setPlaylistCursor, updateSettings]
  );

  const triggerAutoDj = useCallback(
    async (autoPlayIfIdle = true, isAutomaticTransition = false): Promise<boolean> => {
      const resolvedTrack = await resolveAutoNextTrack(isAutomaticTransition);
      if (!resolvedTrack) return false;
      if (
        autoPlayIfIdle &&
        !isStoppedRef.current &&
        (isAutomaticTransition || !currentTrackRef.current)
      ) {
        await startTrackPlayback(resolvedTrack);
        void prefetchNextPlaylistEntry();
      } else {
        const nextQ = [...queueRef.current, resolvedTrack];
        queueRef.current = nextQ;
        setQueue(nextQ);
        appendLog('BAŞARILI', `Oto-DJ sıraya ekledi: ${resolvedTrack.baslik}`);
      }
      return true;
    },
    [appendLog, prefetchNextPlaylistEntry, resolveAutoNextTrack, startTrackPlayback]
  );

  const handlePlayPlaylistEntryNow = useCallback(
    async (entry: PlaylistEntry, playlistName: string, entryIndex?: number) => {
      if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
        appendLog('UYARI', '[Sohbet Modu] Parça çalınmadı. Yayın için Yayın veya Yayın + Sohbet moduna geçin.');
        return;
      }
      const livePlaylists = playlistsRef.current;
      const liveSettings = settingsRef.current;
      const playlist =
        livePlaylists.find((p) => p.name === playlistName) ||
        livePlaylists.find((p) => p.id === liveSettings.activePlaylistId) || {
          id: 'temp',
          name: playlistName,
          genre: liveSettings.activeGenre,
          tracks: [],
        };
      const track = await resolveEntryToTrack(entry, playlist);
      if (!track) {
        appendLog('UYARI', 'Bu parça çalınamadı (yerel dosya bağlantısını yenileyin).');
        return;
      }
      unlockAudioPlayback();
      prefetchedNextRef.current = null;
      if (playlist.id !== 'temp' && playlist.tracks.length > 0) {
        const idx =
          typeof entryIndex === 'number'
            ? entryIndex
            : playlist.tracks.findIndex((t) => t.uid === entry.uid);
        if (idx >= 0) {
          setPlaylistCursor(playlist.id, (idx + 1) % playlist.tracks.length);
        }
        const nextSettings = {
          ...settingsRef.current,
          activePlaylistId: playlist.id,
          activeGenre: playlist.genre,
          otomatikDevam: true,
        };
        settingsRef.current = nextSettings;
        setSettings(nextSettings);
      } else if (!settingsRef.current.otomatikDevam) {
        const nextSettings = { ...settingsRef.current, otomatikDevam: true };
        settingsRef.current = nextSettings;
        setSettings(nextSettings);
      }
      if (currentTrackRef.current) {
        const prev = currentTrackRef.current;
        setHistory((h) => [{ ...prev, addedAt: nowTimeStr() }, ...h.slice(0, 49)]);
      }
      await startTrackPlayback(track);
      void prefetchNextPlaylistEntry();
    },
    [appendLog, prefetchNextPlaylistEntry, resolveEntryToTrack, setPlaylistCursor, startTrackPlayback]
  );

  const handleQueuePlaylistEntry = useCallback(
    async (entry: PlaylistEntry, playlistName: string) => {
      if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
        appendLog('UYARI', '[Sohbet Modu] Parça sıraya eklenmedi. Yayın modunu açın.');
        return;
      }
      const livePlaylists = playlistsRef.current;
      const liveSettings = settingsRef.current;
      const playlist =
        livePlaylists.find((p) => p.name === playlistName) ||
        livePlaylists.find((p) => p.id === liveSettings.activePlaylistId) || {
          id: 'temp',
          name: playlistName,
          genre: liveSettings.activeGenre,
          tracks: [],
        };
      const track = await resolveEntryToTrack(entry, playlist);
      if (!track) {
        appendLog('UYARI', 'Bu parça sıraya eklenemedi.');
        return;
      }
      if (!currentTrackRef.current && !isStoppedRef.current) {
        await startTrackPlayback(track);
      } else {
        setQueue((prev) => {
          const next = [...prev, track];
          queueRef.current = next;
          return next;
        });
        appendLog('BAŞARILI', `Listeden sıraya eklendi: ${track.baslik}`);
      }
    },
    [appendLog, resolveEntryToTrack, startTrackPlayback]
  );

  const handleStartAutoPlaylist = useCallback(
    async (playlistId?: string, startIndex?: number, graceful = false) => {
      if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
        appendLog('UYARI', '[Sohbet Modu] Otomatik liste yayını başlatılmadı.');
        return;
      }
      unlockAudioPlayback();
      isSpotifySessionActiveRef.current = false;
      setIsSpotifySessionActive(false);
      isStoppedRef.current = false;
      setIsStopped(false);
      prefetchedNextRef.current = null;

      let chosenPlaylist = playlistsRef.current.find(
        (p) => p.id === (playlistId || settingsRef.current.activePlaylistId)
      );

      if (playlistId) {
        const target = playlistsRef.current.find((p) => p.id === playlistId);
        if (target) {
          chosenPlaylist = target;
          if (!target.tracks.every((t) => t.isLiveStream)) {
            lastNonStreamPlaylistIdRef.current = target.id;
          }
          if (typeof startIndex === 'number' && target.tracks.length > 0) {
            setPlaylistCursor(target.id, Math.max(0, startIndex % target.tracks.length));
          }
          const nextSettings = {
            ...settingsRef.current,
            activePlaylistId: target.id,
            activeGenre: target.genre,
            otomatikDevam: true,
          };
          settingsRef.current = nextSettings;
          setSettings(nextSettings);
        }
      } else if (!settingsRef.current.otomatikDevam) {
        const nextSettings = {
          ...settingsRef.current,
          otomatikDevam: true,
        };
        settingsRef.current = nextSettings;
        setSettings(nextSettings);
      }

      const activeNow = currentTrackRef.current;
      const isActivelyPlayingNow = Boolean(activeNow && isPlayingRef.current && !isStoppedRef.current);
      const isListenerRequestPlaying = Boolean(
        isActivelyPlayingNow && activeNow && (!activeNow.isAutoDj || Boolean(activeNow.armagan))
      );

      if (isActivelyPlayingNow && (graceful || isListenerRequestPlaying)) {
        appendLog(
          'BAŞARILI',
          isListenerRequestPlaying
            ? `Dinleyici isteği yarıda kesilmedi — "${activeNow!.baslik}" bitince "${
                chosenPlaylist?.name || 'Seçilen Liste'
              }" listesine geçilecek.`
            : `Kesintisiz geçiş ayarlandı — "${activeNow!.baslik}" bitince "${
                chosenPlaylist?.name || 'Seçilen Liste'
              }" başlayacak.`
        );
        void prefetchNextPlaylistEntry();
        return;
      }

      if (activeNow) {
        setHistory((h) => [{ ...activeNow, addedAt: nowTimeStr() }, ...h.slice(0, 49)]);
        currentTrackRef.current = null;
        setCurrentTrack(null);
      }
      appendLog(
        'BAŞARILI',
        `Kesintisiz liste yayını başlatılıyor: ${chosenPlaylist?.name || 'Oto-Liste'}`
      );
      await triggerAutoDj(true, false);
    },
    [appendLog, prefetchNextPlaylistEntry, setPlaylistCursor, triggerAutoDj]
  );

  const handleCancelLiveStream = useCallback(async () => {
    const activeNow = currentTrackRef.current;
    const currentPl = playlistsRef.current.find(
      (p) => p.id === settingsRef.current.activePlaylistId
    );
    const isStreamPlaylist = Boolean(
      currentPl && currentPl.tracks.length > 0 && currentPl.tracks.every((t) => t.isLiveStream)
    );
    const hadInterruptedStream = Boolean(interruptedStreamRef.current?.track.isLiveStream);

    if (hadInterruptedStream) {
      interruptedStreamRef.current = null;
    }
    prefetchedNextRef.current = null;

    const fallbackPlaylist =
      playlistsRef.current.find(
        (p) =>
          p.id === lastNonStreamPlaylistIdRef.current &&
          !p.tracks.every((t) => t.isLiveStream)
      ) ||
      playlistsRef.current.find(
        (p) => p.tracks.length > 0 && !p.tracks.every((t) => t.isLiveStream)
      ) ||
      playlistsRef.current.find((p) => !p.tracks.every((t) => t.isLiveStream));

    if (fallbackPlaylist) {
      const nextSettings = {
        ...settingsRef.current,
        activePlaylistId: fallbackPlaylist.id,
        activeGenre: fallbackPlaylist.genre,
        otomatikDevam: true,
      };
      settingsRef.current = nextSettings;
      setSettings(nextSettings);
    }

    if (activeNow?.isLiveStream) {
      stopActiveAnnouncement();
      setIsAnnouncing(false);
      isStoppedRef.current = false;
      setIsStopped(false);
      setHistory((h) => [{ ...activeNow, addedAt: nowTimeStr() }, ...h.slice(0, 49)]);
      currentTrackRef.current = null;
      setCurrentTrack(null);
      try {
        localAudioRef.current?.pause();
      } catch {
        // ignore
      }
      appendLog(
        'BAŞARILI',
        `Canlı URL akışı (${activeNow.baslik}) iptal edildi — "${
          fallbackPlaylist?.name || 'Normal Liste'
        }" yayınına dönülüyor.`
      );
      if (queueRef.current.length > 0) {
        const [next, ...rest] = queueRef.current;
        queueRef.current = rest;
        setQueue(rest);
        await startTrackPlayback(next);
      } else {
        await triggerAutoDj(true, false);
      }
      return;
    }

    if (isStreamPlaylist || hadInterruptedStream) {
      appendLog(
        'BAŞARILI',
        `Canlı URL akışı iptal edildi — aktif liste "${
          fallbackPlaylist?.name || 'Normal Liste'
        }" olarak geri yüklendi.`
      );
      void prefetchNextPlaylistEntry();
    } else {
      appendLog('BİLGİ', 'Şu an aktif veya bekleyen bir canlı URL akışı yok.');
    }
  }, [appendLog, prefetchNextPlaylistEntry, startTrackPlayback, triggerAutoDj]);

  const handleImportPlaylistFromInput = useCallback(
    async (params: {
      input: string;
      customName?: string;
      mode: 'create_and_play' | 'append_to_selected';
      targetPlaylistId?: string;
      switchTiming?: 'after_current' | 'immediate';
    }): Promise<{ ok: boolean; message: string; playlistId?: string }> => {
      const cleanInput = params.input.trim();
      if (!cleanInput) {
        return { ok: false, message: 'Lütfen bir YouTube/Spotify linki veya şarkı listesi girin.' };
      }
      setIsPlaylistGenerating(true);
      try {
        const res = await apiFetch('/api/playlist/import-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ input: cleanInput, limit: 300 }),
        });
        const data = await res.json();
        if (!res.ok || !Array.isArray(data.tracks) || data.tracks.length === 0) {
          const errMsg = data?.error || 'Bağlantıdan şarkı listesi alınamadı.';
          appendLog('HATA', errMsg);
          return { ok: false, message: errMsg };
        }

        const genre: PlaylistGenre = settingsRef.current.activeGenre === 'local'
          ? 'karma'
          : settingsRef.current.activeGenre;

        const entries: PlaylistEntry[] = data.tracks.map(
          (t: {
            videoId?: string;
            altVideoIds?: string[];
            audioPreviewUrl?: string;
            directAudioUrl?: string;
            directAudioSource?: 'soundcloud' | 'deezer' | 'spotify';
            isLiveStream?: boolean;
            sorgu: string;
            baslik: string;
            sanatci: string;
            sarkiAdi: string;
            url?: string;
            thumbnail?: string;
            sure?: string;
            saniye?: number;
          }) => ({
            uid: `imp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            sourceType: t.isLiveStream || (!t.videoId && t.directAudioUrl) ? 'direct' : 'youtube',
            videoId: t.videoId || '',
            altVideoIds: t.altVideoIds || [],
            audioPreviewUrl: t.audioPreviewUrl,
            directAudioUrl: t.directAudioUrl,
            directAudioSource: t.directAudioSource,
            isLiveStream: Boolean(t.isLiveStream),
            sorgu: t.sorgu,
            baslik: t.baslik,
            sanatci: t.sanatci,
            sarkiAdi: t.sarkiAdi,
            url: t.url || '',
            thumbnail: t.thumbnail || '',
            sure: t.sure || (t.isLiveStream ? 'Canlı Yayın' : '—'),
            saniye: t.saniye || 0,
            genre,
          })
        );

        if (params.mode === 'append_to_selected' && params.targetPlaylistId) {
          handleAddTracksToPlaylist(params.targetPlaylistId, entries);
          const msg = `${entries.length} şarkı mevcut listeye eklendi.`;
          appendLog('BAŞARILI', msg);
          return { ok: true, message: msg, playlistId: params.targetPlaylistId };
        }

        const currentActivePl = playlistsRef.current.find(
          (p) => p.id === settingsRef.current.activePlaylistId
        );
        if (currentActivePl && !currentActivePl.tracks.every((t) => t.isLiveStream)) {
          lastNonStreamPlaylistIdRef.current = currentActivePl.id;
        }

        const cleanEntries = dedupePlaylistEntries(entries);
        const title =
          params.customName?.trim() ||
          (typeof data.playlistTitle === 'string' && data.playlistTitle.trim()) ||
          'Yeni Çalma Listem';
        const newId = `pl-custom-${Date.now()}`;
        const newList: RadioPlaylist = {
          id: newId,
          name: title,
          genre,
          description: `Link / Liste içe aktarımı (${cleanEntries.length} parça)`,
          isSystem: false,
          tracks: cleanEntries,
        };
        const nextPlaylists = [...playlistsRef.current, newList];
        playlistsRef.current = nextPlaylists;
        setPlaylists(nextPlaylists);
        setPlaylistCursor(newId, 0);

        if (!cleanEntries.every((e) => e.isLiveStream)) {
          lastNonStreamPlaylistIdRef.current = newId;
        }

        const nextSettings = {
          ...settingsRef.current,
          activePlaylistId: newId,
          activeGenre: genre,
          otomatikDevam: true,
        };
        settingsRef.current = nextSettings;
        setSettings(nextSettings);
        prefetchedNextRef.current = null;

        unlockAudioPlayback();
        isStoppedRef.current = false;
        setIsStopped(false);

        const activeNow = currentTrackRef.current;
        const isListenerSongProtected = Boolean(
          activeNow && (!activeNow.isAutoDj || Boolean(activeNow.armagan))
        );
        const waitAfterSong =
          Boolean(activeNow) &&
          (params.switchTiming === 'after_current' || isListenerSongProtected);

        if (waitAfterSong && activeNow) {
          void prefetchNextPlaylistEntry();
          const waitMsg = isListenerSongProtected
            ? `"${title}" (${entries.length} parça) oluşturuldu; dinleyici isteği yarıda kesilmeden mevcut şarkı bitince yayına alınacak!`
            : `"${title}" (${entries.length} parça) oluşturuldu; mevcut parça bitince kesintisiz başlayacak!`;
          appendLog('BAŞARILI', waitMsg);
          return {
            ok: true,
            message: waitMsg,
            playlistId: newId,
          };
        }

        if (activeNow) {
          setHistory((h) => [{ ...activeNow, addedAt: nowTimeStr() }, ...h.slice(0, 49)]);
          currentTrackRef.current = null;
          setCurrentTrack(null);
        }

        appendLog('BAŞARILI', `"${title}" (${entries.length} parça) oluşturuldu ve kesintisiz yayına alındı.`);
        await triggerAutoDj(true, false);
        return {
          ok: true,
          message: `"${title}" oluşturuldu (${entries.length} parça) ve kesintisiz yayına başlandı!`,
          playlistId: newId,
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Liste içe aktarımında hata oluştu.';
        appendLog('HATA', msg);
        return { ok: false, message: msg };
      } finally {
        setIsPlaylistGenerating(false);
      }
    },
    [appendLog, handleAddTracksToPlaylist, prefetchNextPlaylistEntry, setPlaylistCursor, triggerAutoDj]
  );

  const formatCooldownRemaining = (totalSec: number): string => {
    const safe = Math.max(1, Math.ceil(totalSec));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    if (mins > 0 && secs > 0) return `${mins} dk ${secs} sn`;
    if (mins > 0) return `${mins} dk`;
    return `${secs} sn`;
  };

  const enqueueRequest = useCallback(
    async (user: string, query: string, dedication?: DedicationInfo) => {
      if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
        appendLog(
          'BİLGİ',
          `[Sohbet Modu] İstek şarkı komutu yok sayıldı ("${query}" aranmadı ve çalınmadı).`
        );
        return;
      }
      const cleanRequester = cleanLobbyNickname(
        dedication?.gonderen || user || settingsRef.current.varsayilanKullanici,
        'Misafir'
      );
      const hasRealRequester = cleanRequester.toLowerCase() !== 'misafir';
      const requesterTag = hasRealRequester ? `@${cleanRequester} ` : '';
      const normalizedUser = cleanRequester.toLowerCase();
      const trimmedQuery = query.trim();
      const normalizedQuery = trimmedQuery.toLowerCase();

      if (trimmedQuery.length < 2 || !/[\p{L}\p{N}]{2,}/u.test(trimmedQuery)) {
        const hintMsg = `${requesterTag}isteğiniz eksik veya anlaşılmadı; lütfen "!çal Sanatçı - Şarkı Adı" şeklinde yazın.`;
        appendLog('UYARI', hintMsg);
        void sendLobbyReply(
          hintMsg,
          hasRealRequester ? cleanRequester : undefined,
          'request_invalid',
          false,
          { skipReactionDelay: true }
        );
        return;
      }

      // Blacklist filter check
      const blacklistHit = checkRequestBlacklist(
        trimmedQuery,
        requestFilterRef.current.blacklistTerms
      );
      if (blacklistHit.blocked) {
        const blkMsg = `${requesterTag}"${trimmedQuery}" kara liste filtresi nedeniyle kabul edilmedi (${blacklistHit.matchedTerm}).`;
        appendLog('UYARI', blkMsg);
        setRequestHistory((prev) => [
          {
            id: makeId(),
            query: trimmedQuery,
            title: trimmedQuery,
            artist: '',
            song: trimmedQuery,
            requester: cleanRequester,
            timestamp: nowTimeStr(),
            createdAtMs: Date.now(),
            hasDedication: Boolean(dedication),
            status: 'blocked' as const,
            reason: `Kara liste: ${blacklistHit.matchedTerm}`,
          },
          ...prev,
        ].slice(0, 150));
        void sendLobbyReply(
          blkMsg,
          hasRealRequester ? cleanRequester : undefined,
          'request_blocked',
          false,
          { skipReactionDelay: true }
        );
        return;
      }

      // Per-user hourly request limit check
      const hourlyLimit = requestFilterRef.current.maxRequestsPerUserPerHour || 0;
      if (hourlyLimit > 0 && normalizedUser !== 'otomatik dj' && normalizedUser !== 'misafir') {
        const oneHourAgo = Date.now() - 3_600_000;
        const recentCount = requestHistoryRef.current.filter(
          (r) =>
            r.status === 'accepted' &&
            r.createdAtMs >= oneHourAgo &&
            r.requester.toLowerCase() === normalizedUser
        ).length;
        if (recentCount >= hourlyLimit) {
          const limMsg = `${requesterTag}saatlik istek limitine (${hourlyLimit}) ulaştınız; lütfen biraz sonra tekrar deneyin.`;
          appendLog('UYARI', limMsg);
          void sendLobbyReply(
            limMsg,
            hasRealRequester ? cleanRequester : undefined,
            'request_cooldown',
            false,
            { skipReactionDelay: true }
          );
          return;
        }
      }

      // Song repeat cooldown check (strict normalized match, only when explicitly configured > 0)
      const songCooldownMin = requestFilterRef.current.songRepeatCooldownMinutes || 0;
      if (songCooldownMin > 0) {
        const sinceMs = Date.now() - songCooldownMin * 60_000;
        const qStrict = normalizeStrictQueryKey(trimmedQuery);
        const recentlyRequested = requestHistoryRef.current.find(
          (r) =>
            r.status === 'accepted' &&
            r.createdAtMs >= sinceMs &&
            qStrict &&
            (normalizeStrictQueryKey(r.query) === qStrict ||
              normalizeStrictSongKey(r.artist, r.song) === qStrict)
        );
        if (recentlyRequested) {
          const repMsg = `${requesterTag}"${trimmedQuery}" son ${songCooldownMin} dakika içinde zaten istendi; farklı bir şarkı seçebilirsiniz.`;
          appendLog('UYARI', repMsg);
          setRequestHistory((prev) => [
            {
              id: makeId(),
              query: trimmedQuery,
              title: trimmedQuery,
              artist: '',
              song: trimmedQuery,
              requester: cleanRequester,
              timestamp: nowTimeStr(),
              createdAtMs: Date.now(),
              hasDedication: Boolean(dedication),
              status: 'blocked' as const,
              reason: `Tekrar (${songCooldownMin} dk)`,
            },
            ...prev,
          ].slice(0, 150));
          void sendLobbyReply(
            repMsg,
            hasRealRequester ? cleanRequester : undefined,
            'request_duplicate',
            false,
            { skipReactionDelay: true }
          );
          return;
        }
      }

      if (queueRef.current.length >= settingsRef.current.maxQueueSize) {
        const fullMsg = `${requesterTag}istek sırası şu an dolu (${settingsRef.current.maxQueueSize} parça); kısa süre sonra tekrar deneyin.`;
        appendLog('UYARI', fullMsg);
        void sendLobbyReply(
          fullMsg,
          hasRealRequester ? cleanRequester : undefined,
          'request_queue_full',
          false,
          { skipReactionDelay: true }
        );
        return;
      }

      // Duplicate check applies STRICTLY to the active listener request flow (queue requests + currently playing request).
      // Songs that only exist in or are playing from auto-playlists are NEVER blocked as duplicates!
      if (settingsRef.current.blockDuplicateSongs) {
        const dupKind = findDuplicateRequestInFlow(
          { query: trimmedQuery },
          currentTrackRef.current,
          queueRef.current
        );
        if (dupKind) {
          const dupMsg = `${requesterTag}"${trimmedQuery}" zaten istek listesinde var; lütfen başka bir istek yapınız.`;
          appendLog('UYARI', dupMsg);
          void sendLobbyReply(
            dupMsg,
            hasRealRequester ? cleanRequester : undefined,
            'request_duplicate',
            false,
            { skipReactionDelay: true }
          );
          return;
        }
      }

      const cooldownMinutes = settingsRef.current.requestCooldownMinutes;
      const cooldownLimit =
        typeof cooldownMinutes === 'number' && Number.isFinite(cooldownMinutes)
          ? Math.max(0, Math.round(cooldownMinutes * 60))
          : settingsRef.current.requestCooldownSeconds || 0;
      if (cooldownLimit > 0 && normalizedUser !== 'otomatik dj' && normalizedUser !== 'misafir') {
        const lastAt = lastUserRequestRef.current.get(normalizedUser) || 0;
        const elapsedSec = (Date.now() - lastAt) / 1000;
        if (lastAt > 0 && elapsedSec < cooldownLimit) {
          const waitSec = Math.ceil(cooldownLimit - elapsedSec);
          const waitText = formatCooldownRemaining(waitSec);
          const cooldownMsg = `${requesterTag}ard arda istek koruması aktif; bir sonraki isteğiniz için ${waitText} bekleyin.`;
          appendLog('UYARI', cooldownMsg);
          const prevNoticeAt = cooldownNoticeMapRef.current.get(normalizedUser) || 0;
          if (Date.now() - prevNoticeAt >= 8000) {
            cooldownNoticeMapRef.current.set(normalizedUser, Date.now());
            void sendLobbyReply(
              cooldownMsg,
              hasRealRequester ? cleanRequester : undefined,
              'request_cooldown',
              false,
              { skipReactionDelay: true }
            );
          }
          return;
        }
      }

      appendLog(
        'BİLGİ',
        dedication
          ? `${dedication.gonderen} → ${dedication.alici} armağanı için '${trimmedQuery}' aranıyor...`
          : `${cleanRequester}: '${trimmedQuery}' aranıyor...`
      );
      setIsSearching(true);

      try {
        const res = await apiFetch('/api/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: trimmedQuery }),
        });

        const data = await res.json();
        if (!res.ok) {
          const notFoundText = formatAnons(anons.sarki_bulunamadi, {});
          appendLog('HATA', notFoundText);
          setActiveAnonsText(notFoundText);
          void sendLobbyReply(
            `${requesterTag}"${trimmedQuery}" bulunamadı; sanatçı ve şarkı adını kontrol edip değiştirerek tekrar isteyin. Örnek: !çal Sezen Aksu - Gülümse`,
            hasRealRequester ? cleanRequester : undefined,
            'request_not_found',
            false,
            { skipReactionDelay: true }
          );
          return;
        }

        // Re-check strictly against active listener request flow after resolving exact artist/song/videoId.
        // Auto-playlist tracks are excluded, and session repeat limits do NOT block listener requests!
        if (settingsRef.current.blockDuplicateSongs) {
          const dupResolved = findDuplicateRequestInFlow(
            {
              videoId: data.videoId,
              artist: data.sanatci,
              song: data.sarkiAdi,
              query: trimmedQuery,
            },
            currentTrackRef.current,
            queueRef.current
          );
          if (dupResolved) {
            const dupMsg = `${requesterTag}"${data.sanatci ? `${data.sanatci} - ${data.sarkiAdi}` : data.baslik || trimmedQuery}" zaten istek listesinde var; lütfen başka bir istek yapınız.`;
            appendLog('UYARI', dupMsg);
            void sendLobbyReply(
              dupMsg,
              hasRealRequester ? cleanRequester : undefined,
              'request_duplicate',
              false,
              { skipReactionDelay: true }
            );
            return;
          }
        }

        lastUserRequestRef.current.set(normalizedUser, Date.now());
        setRequestHistory((prev) => [
          {
            id: makeId(),
            query: trimmedQuery,
            title: `${data.sanatci} - ${data.sarkiAdi}`.trim(),
            artist: data.sanatci || '',
            song: data.sarkiAdi || trimmedQuery,
            requester: cleanRequester,
            timestamp: nowTimeStr(),
            createdAtMs: Date.now(),
            hasDedication: Boolean(dedication),
            status: 'accepted' as const,
          },
          ...prev,
        ].slice(0, 150));

        touchListenerProfile(cleanRequester, {
          requestDelta: 1,
          dedicationDelta: dedication ? 1 : 0,
          pointsDelta: dedication ? 8 : 5,
          songAdded: `${data.sanatci} - ${data.sarkiAdi}`,
          favoriteGenresAdded: inferGenresFromSongTitle(`${data.sanatci} ${data.sarkiAdi}`),
        });

        const item: TrackItem = {
          uid: makeId(),
          sourceType: data.videoId ? 'youtube' : data.directAudioUrl ? 'direct' : data.audioPreviewUrl ? 'local' : 'youtube',
          videoId: data.videoId || '',
          altVideoIds: data.altVideoIds,
          audioPreviewUrl: data.audioPreviewUrl,
          directAudioUrl: data.directAudioUrl,
          directAudioSource: data.directAudioSource,
          localUrl: !data.videoId && !data.directAudioUrl && data.audioPreviewUrl ? data.audioPreviewUrl : undefined,
          sorgu: data.sorgu,
          baslik: data.baslik,
          sanatci: data.sanatci,
          sarkiAdi: data.sarkiAdi,
          url: data.url,
          thumbnail: data.thumbnail,
          sure: data.sure,
          saniye: data.saniye || 0,
          kullanici: dedication ? `${dedication.gonderen} → ${dedication.alici}` : cleanRequester,
          addedAt: nowTimeStr(),
          likes: 0,
          armagan: dedication,
        };

        const activeNow = currentTrackRef.current;
        const podcastLocked = Boolean(
          settingsRef.current.podcastOnDeskEnabled ||
            isPodcastPlayingOnAirRef.current ||
            isPodcastBusyRef.current
        );
        // ONLY Auto-DJ, Auto-Playlist, or external Live URL stream may be preempted — NEVER cut another listener's requested song OR an active Podcast song!
        const isBackgroundAutoPlaying = Boolean(
          !podcastLocked &&
            activeNow &&
            !activeNow.armagan &&
            (activeNow.isAutoDj || activeNow.isPlaylistTrack || activeNow.isLiveStream)
        );
        const cleanSongTitle = cleanLobbySongLabel(item.sanatci, item.sarkiAdi);

        if (!activeNow && !isStoppedRef.current) {
          const notifyText = formatAnons(anons.sira_bildirimi, {
            kullanici: cleanRequester,
            sarki: cleanSongTitle,
            sira: 1,
          });
          appendLog('ANONS', notifyText);
          void sendLobbyReply(
            `${requesterTag}"${cleanSongTitle}" isteğiniz alındı, şimdi yayında!`,
            hasRealRequester ? cleanRequester : undefined,
            'request_now',
            false,
            { skipReactionDelay: true }
          );
          await startTrackPlayback({ ...item, immediateStartNotified: true });
        } else if (
          !podcastLocked &&
          (settingsRef.current.preemptAutoPlayOnRequest || Boolean(activeNow?.isLiveStream)) &&
          isBackgroundAutoPlaying &&
          activeNow &&
          !isStoppedRef.current
        ) {
          const savedSecond = activeNow.isLiveStream ? 0 : Math.max(0, Math.floor(elapsedSecondsRef.current));
          const hasMeaningfulRemainder =
            activeNow.isLiveStream ||
            !activeNow.saniye ||
            activeNow.saniye <= 30 ||
            savedSecond < activeNow.saniye - 15;
          if (hasMeaningfulRemainder) {
            interruptedStreamRef.current = {
              track: activeNow,
              resumeAtSeconds: savedSecond,
            };
          } else {
            interruptedStreamRef.current = null;
          }
          setHistory((prev) => [{ ...activeNow, addedAt: nowTimeStr() }, ...prev.slice(0, 49)]);
          appendLog(
            'BİLGİ',
            activeNow.isLiveStream
              ? `İstek önceliği: Canlı URL akışı (${activeNow.baslik}) yumuşak geçişle durduruldu; "${item.baslik}" bitince otomatik devam edecek.`
              : hasMeaningfulRemainder
              ? `İstek önceliği: "${activeNow.baslik}" sesi soldurulup ${savedSecond}. saniyede bekletildi; "${item.baslik}" yayına alınıyor.`
              : `İstek önceliği: "${activeNow.baslik}" tamamlanmak üzereydi, "${item.baslik}" yayına alınıyor.`
          );
          await fadeOutCurrentPlayback(750);
          void sendLobbyReply(
            `${requesterTag}"${cleanSongTitle}" isteğiniz alındı, şimdi yayında!`,
            hasRealRequester ? cleanRequester : undefined,
            'request_preempt',
            false,
            { skipReactionDelay: true }
          );
          await startTrackPlayback({ ...item, immediateStartNotified: true });
        } else {
          // Another listener's requested song is playing: queue cleanly with a concise @User message and save voice for ONE unified announcement when it starts
          const prevQueue = queueRef.current;
          const firstAutoIdx = prevQueue.findIndex((q) => q.isAutoDj || q.isPlaylistTrack);
          const nextQueue = [...prevQueue];
          const insertAt = firstAutoIdx === -1 ? nextQueue.length : firstAutoIdx;
          nextQueue.splice(insertAt, 0, item);
          queueRef.current = nextQueue;
          setQueue(nextQueue);
          if (insertAt === 0 && activeNow && !activeNow.isLiveStream) {
            preprepareEpochRef.current += 1;
            prepreparedTransitionRef.current = null;
            void preprepareTransitionRef.current(activeNow, playSessionRef.current, true);
          }

          const queuePos = insertAt + 1;
          appendLog(
            'BİLGİ',
            `Dinleyici isteği yarıda kesilmedi: "${item.baslik}" ${queuePos}. sıraya alındı.`
          );
          const notifyText = formatAnons(anons.sira_bildirimi, {
            kullanici: cleanRequester,
            sarki: cleanSongTitle,
            sira: queuePos,
          });
          appendLog('ANONS', notifyText);

          void sendLobbyReply(
            `${requesterTag}"${cleanSongTitle}" isteğiniz sıraya alındı (Sıra: #${queuePos}).`,
            hasRealRequester ? cleanRequester : undefined,
            'request_queued',
            false,
            { skipReactionDelay: true }
          );
        }
      } catch (err) {
        appendLog(
          'HATA',
          err instanceof Error ? err.message : 'Şarkı arama isteği başarısız oldu.'
        );
        void sendLobbyReply(
          `${requesterTag}"${trimmedQuery}" aramasında sorun oluştu; sanatçı veya şarkı adını düzenleyip tekrar deneyin.`,
          hasRealRequester ? cleanRequester : undefined,
          'request_not_found',
          false,
          { skipReactionDelay: true }
        );
      } finally {
        setIsSearching(false);
      }
    },
    [
      anons.sarki_bulunamadi,
      anons.sira_bildirimi,
      appendLog,
      cleanLobbySongLabel,
      currentTrack,
      fadeOutCurrentPlayback,
      queue,
      sendLobbyReply,
      settings.blockDuplicateSongs,
      settings.maxQueueSize,
      settings.requestCooldownSeconds,
      settings.varsayilanKullanici,
      speakAnnouncement,
      startTrackPlayback,
      touchListenerProfile,
    ]
  );

  const handleSendListenerMessage = useCallback(
    async (from: string, to: string, message: string, readOnAir: boolean) => {
      const entry: ListenerMessage = {
        id: makeId(),
        from,
        to,
        message,
        timestamp: nowTimeStr(),
        likes: 0,
        readOnAir,
      };
      setListenerMessages((prev) => [entry, ...prev.slice(0, 49)]);
      appendLog('SOHBET', `${from} → ${to}: ${message}`);

      if (readOnAir) {
        const text = formatAnons(anons.dinleyici_mesaji, {
          kimden: from,
          kime: to,
          mesaj: message,
        });
        await speakAnnouncement(text, false);
      }
    },
    [anons.dinleyici_mesaji, appendLog, speakAnnouncement]
  );

  const handleSpeakListenerMessage = useCallback(
    async (msg: ListenerMessage) => {
      setListenerMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, readOnAir: true } : m))
      );
      const text = formatAnons(anons.dinleyici_mesaji, {
        kimden: msg.from,
        kime: msg.to,
        mesaj: msg.message,
      });
      await speakAnnouncement(text, false);
    },
    [anons.dinleyici_mesaji, speakAnnouncement]
  );

  const handleLikeListenerMessage = useCallback((id: string) => {
    setListenerMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, likes: m.likes + 1 } : m))
    );
  }, []);

  const handleDeleteListenerMessage = useCallback((id: string) => {
    setListenerMessages((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const handleLikeCurrentTrack = useCallback(() => {
    if (!currentTrack) return;
    setCurrentTrack((prev) => (prev ? { ...prev, likes: (prev.likes || 0) + 1 } : prev));
    playSoundEffect('applause', settings.anonsVolume);
    appendLog('BAŞARILI', `Dinleyicilerden alkış: ${currentTrack.baslik}`);
  }, [appendLog, currentTrack, settings.anonsVolume]);

  const handleRequestHoroscope = useCallback(
    async (user: string, sign?: string) => {
      if (isHoroscopeLoading) return;
      setIsHoroscopeLoading(true);
      appendLog(
        'BİLGİ',
        `${user} için ${sign ? `${sign} burcu` : 'rastgele günün'} burç yorumu hazırlanıyor...`
      );

      try {
        const res = await apiFetch('/api/horoscope', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sign: sign || '' }),
        });

        const data = await res.json();
        if (!res.ok) {
          appendLog('HATA', data?.error || 'Burç yorumu oluşturulamadı.');
          return;
        }

        const result = data as HoroscopeResult;
        setLatestHoroscope(result);

        const cleanActor = cleanLobbyNickname(user, 'Lobi');
        const actorPrefix =
          cleanActor && !['lobi', 'misafir'].includes(normalizeTurkishLower(cleanActor))
            ? `@${cleanActor} `
            : '';
        const lobbyText = `${actorPrefix}♈ ${result.sign} Burcu: ${result.broadcastScript} (Şanslı Sayı: ${result.luckyNumber} · Renk: ${result.luckyColor}${result.recommendedSong ? ` · Şarkı: ${result.recommendedSong}` : ''})`;
        if (isLobbyChatModuleEnabled(settingsRef.current.operationMode)) {
          await sendLobbyReply(lobbyText, user, 'horoscope', true, { skipReactionDelay: true });
        }

        if (isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
          const formattedText = formatAnons(anons.burc_yorumu, {
            burc: result.sign,
            kullanici: user,
            yorum: result.broadcastScript,
            sayi: result.luckyNumber,
            renk: result.luckyColor,
            oneri: result.recommendedSong,
          });
          await speakAnnouncement(formattedText, false);
        }
      } catch (err) {
        appendLog(
          'HATA',
          err instanceof Error ? err.message : 'Burç yorumu alınırken hata oluştu.'
        );
      } finally {
        setIsHoroscopeLoading(false);
        fetchPoolStatus();
      }
    },
    [anons.burc_yorumu, appendLog, fetchPoolStatus, isHoroscopeLoading, sendLobbyReply, speakAnnouncement]
  );

  const handleRequestFortune = useCallback(
    async (user: string, type: FortuneType) => {
      if (isFortuneLoading) return;
      setIsFortuneLoading(true);
      appendLog('BİLGİ', `${user} için ${type} yorumu hazırlanıyor...`);

      try {
        const res = await apiFetch('/api/fortune', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user, type }),
        });

        const data = await res.json();
        if (!res.ok) {
          appendLog('HATA', data?.error || 'Fal yorumu oluşturulamadı.');
          return;
        }

        const result = data as FortuneResult;
        setLatestFortune(result);

        const cleanActor = cleanLobbyNickname(result.user || user, 'Lobi');
        const actorPrefix =
          cleanActor && !['lobi', 'misafir'].includes(normalizeTurkishLower(cleanActor))
            ? `@${cleanActor} `
            : '';
        const lobbyText = `${actorPrefix}☕ ${result.title}: ${result.broadcastScript}${result.advice ? ` · Tavsiye: ${result.advice}` : ''}`;
        if (isLobbyChatModuleEnabled(settingsRef.current.operationMode)) {
          await sendLobbyReply(lobbyText, user, 'fortune', true, { skipReactionDelay: true });
        }

        if (isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
          const formattedText = formatAnons(anons.fal_yorumu, {
            baslik: result.title,
            kullanici: result.user,
            yorum: result.broadcastScript,
            tavsiye: result.advice,
          });
          await speakAnnouncement(formattedText, false);
        }
      } catch (err) {
        appendLog(
          'HATA',
          err instanceof Error ? err.message : 'Fal yorumu alınırken hata oluştu.'
        );
      } finally {
        setIsFortuneLoading(false);
        fetchPoolStatus();
      }
    },
    [anons.fal_yorumu, appendLog, fetchPoolStatus, isFortuneLoading, sendLobbyReply, speakAnnouncement]
  );

  const handleTriggerDjTalk = useCallback(async () => {
    if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
      appendLog('BİLGİ', '[Sohbet Modu] Sesli DJ anonsu devre dışı.');
      return;
    }
    if (isDjTalkLoading) return;
    setIsDjTalkLoading(true);
    appendLog('BİLGİ', 'DJ sohbet konusu hazırlanıyor...');

    try {
      const res = await apiFetch('/api/dj-talk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stationName: settings.radyoAdi,
          currentSong: currentTrack?.baslik || '',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        appendLog('HATA', data?.error || 'Sohbet konusu üretilemedi.');
        return;
      }

      const talk = data as DjTalkResult;
      const text = `🎙️ ${talk.topic}\n${talk.broadcastScript}\n💬 Dinleyici Sorusu: ${talk.question}`;
      await speakAnnouncement(text, false);
    } catch (err) {
      appendLog(
        'HATA',
        err instanceof Error ? err.message : 'DJ sohbet konusu alınırken hata oluştu.'
      );
    } finally {
      setIsDjTalkLoading(false);
      fetchPoolStatus();
    }
  }, [appendLog, currentTrack?.baslik, fetchPoolStatus, isDjTalkLoading, settings.radyoAdi, speakAnnouncement]);

  // ==================== GÜNDEM & CANLI SESLİ ANONS HANDLERS ====================

  const handleRequestAgenda = useCallback(
    async (category: AgendaCategory, customNote = '', speakNow = true) => {
      if (!isBroadcastModuleEnabled(settingsRef.current.operationMode) && speakNow) {
        appendLog('BİLGİ', '[Sohbet Modu] Sesli gündem bülteni devre dışı.');
        return;
      }
      if (isAgendaLoading) return;
      setIsAgendaLoading(true);
      appendLog('BİLGİ', `Canlı gündem bülteni hazırlanıyor (${category})...`);

      try {
        const res = await apiFetch('/api/agenda', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            category,
            stationName: settingsRef.current.radyoAdi,
            customNote,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          appendLog('HATA', data?.error || 'Gündem bülteni alınamadı.');
          return;
        }
        const result = data as AgendaResult;
        setLatestAgenda(result);
        appendLog(
          'BAŞARILI',
          `${result.categoryLabel} hazır (${result.headlines.length} başlık).`
        );
        if (speakNow && result.broadcastScript) {
          playSoundEffect('timeSignal', settingsRef.current.anonsVolume);
          await speakAnnouncement(result.broadcastScript, false);
        }
      } catch (err) {
        appendLog(
          'HATA',
          err instanceof Error ? err.message : 'Gündem bülteni hazırlanırken hata oluştu.'
        );
      } finally {
        setIsAgendaLoading(false);
        fetchPoolStatus();
      }
    },
    [appendLog, fetchPoolStatus, isAgendaLoading, speakAnnouncement]
  );

  handleRequestAgendaRef.current = handleRequestAgenda;

  const handleSaveVoiceClip = useCallback(
    async (params: {
      blob: Blob;
      name: string;
      category: VoiceClipCategory;
      source: 'recording' | 'upload';
    }): Promise<VoiceClipItem | null> => {
      try {
        const { durationSec, durationLabel } = await probeAudioBlobDuration(params.blob);
        const item: VoiceClipItem = {
          id: `clip-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: params.name,
          category: params.category,
          mimeType: params.blob.type || 'audio/webm',
          durationSec,
          durationLabel,
          source: params.source,
          createdAt: new Date().toISOString(),
          playCount: 0,
        };
        await saveVoiceClipToDb(item, params.blob);
        setVoiceClips((prev) => [item, ...prev]);
        appendLog('BAŞARILI', `Sesli anons kaydedildi: ${item.name} (${item.durationLabel})`);
        return item;
      } catch {
        appendLog('HATA', 'Ses kaydı veya dosyası tarayıcı deposuna kaydedilemedi.');
        return null;
      }
    },
    [appendLog]
  );

  const handlePlayVoiceClipNow = useCallback(
    async (clip: VoiceClipItem) => {
      if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
        appendLog('BİLGİ', '[Sohbet Modu] Sesli anons klibi çalınmadı.');
        return;
      }
      if (liveExclusiveLockActiveRef.current) {
        appendLog('BİLGİ', '[Canlı Stüdyo Tek Ses Kilidi] Sesli anons klibi çakışmaması için atlandı.');
        return;
      }
      const blob = await getVoiceClipBlob(clip.id);
      if (!blob) {
        appendLog('UYARI', `"${clip.name}" ses dosyası bulunamadı.`);
        return;
      }
      const notice = `🎙️ Canlı Sesli Anons: ${clip.name} (${clip.durationLabel})`;
      setActiveAnonsText(notice);
      appendLog('ANONS', notice);
      setIsAnnouncing(true);
      try {
        const skipSyntheticChime = clip.category === 'efekt' || clip.category === 'jingle';
        await playAudioBlobAnnouncement({
          blob,
          title: clip.name,
          volume: settingsRef.current.anonsVolume,
          withJingle: skipSyntheticChime ? false : settingsRef.current.jingleEnabled,
          forwardToBroadcaster: broadcastLiveRef.current,
        });
        const updated: VoiceClipItem = { ...clip, playCount: (clip.playCount || 0) + 1 };
        await saveVoiceClipToDb(updated, blob);
        setVoiceClips((prev) => prev.map((c) => (c.id === clip.id ? updated : c)));
      } finally {
        setIsAnnouncing(false);
      }
    },
    [appendLog]
  );

  const handleQueueVoiceClipForStart = useCallback(
    (clip: VoiceClipItem) => {
      const nextPending: PendingVoiceIntro = {
        clipId: clip.id,
        name: clip.name,
        queuedAt: new Date().toISOString(),
      };
      pendingVoiceIntroRef.current = nextPending;
      setPendingVoiceIntro(nextPending);
      appendLog('BİLGİ', `"${clip.name}" sıradaki şarkı başında otomatik çalınacak.`);
    },
    [appendLog]
  );

  const handleCancelPendingVoiceIntro = useCallback(() => {
    pendingVoiceIntroRef.current = null;
    setPendingVoiceIntro(null);
    appendLog('BİLGİ', 'Sıradaki şarkı başı özel sesli anons iptal edildi.');
  }, [appendLog]);

  const handleDeleteVoiceClip = useCallback(
    async (id: string) => {
      await deleteVoiceClipFromDb(id);
      setVoiceClips((prev) => prev.filter((c) => c.id !== id));
      if (pendingVoiceIntroRef.current?.clipId === id) {
        pendingVoiceIntroRef.current = null;
        setPendingVoiceIntro(null);
      }
      appendLog('BİLGİ', 'Kayıtlı ses anonsu kütüphaneden silindi.');
    },
    [appendLog]
  );

  // ==================== GEMINI GEM AI YAYIN YÖNETMENİ & SESLİ TALİMAT ====================

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_GEMS_KEY, JSON.stringify(gems));
    } catch {
      // ignore quota
    }
  }, [gems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTIVE_GEM_KEY, activeGemId);
    } catch {
      // ignore
    }
  }, [activeGemId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_AUTO_GEM_INTERVAL_KEY, String(autoGemEveryNSongs));
    } catch {
      // ignore
    }
  }, [autoGemEveryNSongs]);

  const handleSaveGem = useCallback((gem: GemPreset) => {
    setGems((prev) => {
      const idx = prev.findIndex((g) => g.id === gem.id);
      if (idx >= 0) {
        return prev.map((g) => (g.id === gem.id ? gem : g));
      }
      return [gem, ...prev];
    });
  }, []);

  const handleDeleteGem = useCallback(
    (id: string) => {
      setGems((prev) => {
        const filtered = prev.filter((g) => g.id !== id || g.isBuiltin);
        if (activeGemIdRef.current === id && filtered[0]) {
          setActiveGemId(filtered[0].id);
        }
        return filtered;
      });
    },
    []
  );

  const handleSpeakGemScript = useCallback(
    async (
      text: string,
      gem: GemPreset,
      effectCue: GemEffectCue = 'none',
      withJingleIntro?: boolean,
      holdAndResumeCurrent = true
    ) => {
      if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
        appendLog('BİLGİ', '[Sohbet Modu] Gem sesli anonsu okunmadı.');
        return;
      }
      if (liveExclusiveLockActiveRef.current) {
        return;
      }
      const clean = text.trim();
      if (!clean) return;
      if (effectCue !== 'none') {
        const localEffect: SoundEffectType =
          effectCue === 'dedication'
            ? 'dedication'
            : effectCue === 'applause'
            ? 'applause'
            : effectCue === 'chime'
            ? 'timeSignal'
            : 'jingle';
        const remoteEffect =
          effectCue === 'dedication'
            ? 'dedication'
            : effectCue === 'applause'
            ? 'applause'
            : effectCue === 'chime'
            ? 'chime'
            : 'jingle';
        playSoundEffect(localEffect, settingsRef.current.anonsVolume);
        if (broadcastLiveRef.current) {
          apiFetch('/api/broadcast/effect', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ effect: remoteEffect }),
          }).catch(() => {});
        }
      }
      const jingleOverride =
        typeof withJingleIntro === 'boolean'
          ? withJingleIntro && effectCue === 'none'
          : effectCue === 'none'
          ? undefined
          : false;
      const lockSingleVoice = settingsRef.current.lockSingleBroadcastVoice !== false;
      const wasPlayingForBed =
        holdAndResumeCurrent &&
        Boolean(settingsRef.current.announcementBedEnabled) &&
        isPlayingRef.current;
      const useUnifiedGemDuck =
        !wasPlayingForBed &&
        !settingsRef.current.announcementBedEnabled &&
        settingsRef.current.introBedRewindEnabled !== false &&
        Boolean(currentTrackRef.current && !currentTrackRef.current.isLiveStream);
      if (wasPlayingForBed) {
        holdStudioAudioForAnnouncement();
      } else if (useUnifiedGemDuck) {
        acquireIntroDuckLock();
      }
      try {
        await speakAnnouncement(
          clean,
          false,
          false,
          gem.ttsStyle,
          lockSingleVoice ? undefined : gem.voiceName,
          jingleOverride
        );
      } finally {
        if (useUnifiedGemDuck) {
          releaseIntroDuckLockAndRewind(true);
        }
        if (wasPlayingForBed && !isStoppedRef.current && currentTrackRef.current) {
          unlockAudioPlayback();
          isPlayingRef.current = true;
          setIsPlaying(true);
          if (broadcastLiveRef.current && broadcastConfigRef.current.autoSyncStudio) {
            void pushTrackToBroadcaster(currentTrackRef.current);
          }
        }
      }
    },
    [
      acquireIntroDuckLock,
      appendLog,
      holdStudioAudioForAnnouncement,
      pushTrackToBroadcaster,
      releaseIntroDuckLockAndRewind,
      speakAnnouncement,
    ]
  );

  const handleRunGem = useCallback(
    async (params: {
      gem: GemPreset;
      instruction: string;
      speakOnAir: boolean;
      queueRecommendedSong: boolean;
      durationMode?: GemDurationMode;
      withJingleIntro?: boolean;
    }): Promise<GemInteractionResponse | null> => {
      if (isGemLoading) return null;
      setIsGemLoading(true);
      try {
        const activeCurrent = currentTrackRef.current;
        const queuedNext = queueRef.current[0] || null;
        const localTimeLabel = new Date().toLocaleTimeString('tr-TR', {
          hour: '2-digit',
          minute: '2-digit',
        });
        const res = await apiFetch('/api/gem/interact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            gemName: params.gem.name,
            gemRole: params.gem.role,
            programName: params.gem.programName,
            speakerLabel: params.gem.speakerLabel,
            systemInstruction: params.gem.systemInstruction,
            userInstruction: params.instruction,
            stationName: settingsRef.current.radyoAdi,
            durationMode: params.durationMode || params.gem.defaultDurationMode || 'medium',
            localTimeLabel,
            currentTrack: activeCurrent
              ? {
                  title: activeCurrent.baslik,
                  artist: activeCurrent.sanatci,
                  songName: activeCurrent.sarkiAdi,
                  requester: activeCurrent.kullanici,
                }
              : null,
            nextTrack: queuedNext
              ? {
                  title: queuedNext.baslik,
                  artist: queuedNext.sanatci,
                  songName: queuedNext.sarkiAdi,
                  requester: queuedNext.kullanici,
                  dedication: queuedNext.armagan,
                }
              : null,
            listenerMessages: listenerMessagesRef.current.slice(0, 4).map((m) => ({
              from: m.from,
              to: m.to,
              message: m.message,
            })),
            recentTurns: gemHistoryRef.current
              .filter((h) => h.gemId === params.gem.id)
              .slice(0, 4)
              .map((h) => ({
                instruction: h.instruction,
                script: h.result.broadcastScript,
              })),
            allowSongRecommendation: params.gem.allowSongRecommendation,
            allowAudioDirectorTags: Boolean(params.gem.allowAudioDirectorTags),
            allowedAudioTags: params.gem.allowedAudioTags,
            disableListenerMessagesByDefault: Boolean(params.gem.disableListenerMessagesByDefault),
            chainedTopics: Boolean(params.gem.chainedTopics),
            includeSystemRulesHeader: Boolean(params.gem.includeSystemRulesHeader),
            lockVoiceProfile: Boolean(params.gem.lockVoiceProfile),
            emotionTone: params.gem.emotionTone,
            dialectStyle: params.gem.dialectStyle,
            lobbySentiment: lobbySentimentRef.current,
          }),
        });

        const data = (await res.json().catch(() => ({}))) as Partial<GemInteractionResponse> & {
          error?: string;
        };
        if (!res.ok || !data.broadcastScript) {
          appendLog('HATA', data?.error || 'Gem AI anonsu üretilemedi.');
          return null;
        }

        const result: GemInteractionResponse = {
          broadcastScript: data.broadcastScript,
          spokenTone: data.spokenTone || params.gem.ttsStyle,
          directorNote: data.directorNote || 'Gem anonsu üretildi',
          recommendedSongQuery: data.recommendedSongQuery || '',
          effectCue: data.effectCue || 'none',
          generatedAt: data.generatedAt || new Date().toISOString(),
          fullDirectorOutput: data.fullDirectorOutput,
          wordCount: data.wordCount,
          estimatedDurationSec: data.estimatedDurationSec,
          chainedTopicNote: data.chainedTopicNote,
        };

        const entry: GemHistoryEntry = {
          id: makeId(),
          gemId: params.gem.id,
          gemName: params.gem.name,
          instruction: params.instruction,
          result,
          spokenOnAir: params.speakOnAir,
          queuedSong:
            params.queueRecommendedSong && result.recommendedSongQuery
              ? result.recommendedSongQuery
              : undefined,
        };
        setGemHistory((prev) => [entry, ...prev].slice(0, 20));
        appendLog('BAŞARILI', `[Gem: ${params.gem.name}] ${result.directorNote}`);

        const broadcastActive = isBroadcastModuleEnabled(settingsRef.current.operationMode);
        if (params.speakOnAir && broadcastActive) {
          await handleSpeakGemScript(
            result.broadcastScript,
            params.gem,
            result.effectCue,
            params.withJingleIntro
          );
        }

        if (params.queueRecommendedSong && result.recommendedSongQuery && broadcastActive) {
          chatHandlerRef.current(`Gem AI > çal ${result.recommendedSongQuery}`);
        }

        return result;
      } catch {
        appendLog('HATA', 'Gem AI sunucusuyla iletişim kurulamadı.');
        return null;
      } finally {
        setIsGemLoading(false);
        fetchPoolStatus();
      }
    },
    [appendLog, fetchPoolStatus, handleSpeakGemScript, isGemLoading]
  );

  const handleTranscribeVoiceBlob = useCallback(
    async (blob: Blob): Promise<string | null> => {
      if (!blob || blob.size === 0 || isGemTranscribing) return null;
      setIsGemTranscribing(true);
      try {
        const audioBase64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const out = typeof reader.result === 'string' ? reader.result : '';
            resolve(out.replace(/^data:[^;]+;base64,/, ''));
          };
          reader.onerror = () => reject(new Error('Okuma hatası'));
          reader.readAsDataURL(blob);
        });
        const res = await apiFetch('/api/gem/voice-command', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioBase64,
            mimeType: blob.type || 'audio/webm',
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          transcript?: string;
          error?: string;
        };
        if (!res.ok || !data.transcript) {
          appendLog('UYARI', data?.error || 'Sesli talimat çözümlenemedi.');
          return null;
        }
        appendLog('BİLGİ', `Sesli Gem Talimatı Algılandı: "${data.transcript}"`);
        return data.transcript;
      } catch {
        appendLog('HATA', 'Ses kaydı Gem AI sunucusuna iletilemedi.');
        return null;
      } finally {
        setIsGemTranscribing(false);
        fetchPoolStatus();
      }
    },
    [appendLog, fetchPoolStatus, isGemTranscribing]
  );

  const handleTranscribeFromVoiceDeckToGem = useCallback(
    async (blob: Blob) => {
      const text = await handleTranscribeVoiceBlob(blob);
      if (!text) return;
      setExternalGemTranscript(text);
      setActiveTab('gem');
    },
    [handleTranscribeVoiceBlob]
  );

  runAutoGemForTrackRef.current = async (track: TrackItem, options) => {
    if (liveExclusiveLockActiveRef.current) return;
    const activeGem =
      gemsRef.current.find((g) => g.id === activeGemIdRef.current) || gemsRef.current[0];
    if (!activeGem) return;

    const endedTrack = options?.endedTrack || null;
    const upcomingTrack = options?.upcomingTrack ?? track;
    const timingMode = options?.timingMode || 'before';
    const endedLabel = endedTrack ? cleanLobbySongLabel(endedTrack.sanatci, endedTrack.sarkiAdi) : '';
    const cleanLabel = upcomingTrack
      ? cleanLobbySongLabel(upcomingTrack.sanatci, upcomingTrack.sarkiAdi)
      : cleanLobbySongLabel(track.sanatci, track.sarkiAdi);
    const recentChatLine = lobbyChatFeedRef.current
      .slice(0, 3)
      .map((m) => `${cleanLobbyNickname(m.user, 'Üye')}: ${m.text.slice(0, 45)}`)
      .join(' | ');
    const stationLabel = settingsRef.current.radyoAdi || 'İmaj FM';

    let instruction = '';
    if (endedTrack && !upcomingTrack) {
      instruction = `Az önce çalan "${endedLabel}" eseri tamamlandı ve geride kaldı; şu an sırada parça yok. ${stationLabel} radyo logosu eşliğinde biten şarkıyı değerlendirip lobideki dinleyicilerle (${recentChatLine || 'günün keyfi ve sohbetiyle'}) samimi sohbet ederek yeni istekleri davet et.`;
    } else if (endedTrack && upcomingTrack) {
      const timingDirective =
        timingMode === 'after'
          ? `Önce az önce biten "${endedLabel}" şarkısını değerlendir ve lobi sohbetini harmanla, ardından ${stationLabel} logosuyla sıradaki "${cleanLabel}" eserine bağlan.`
          : timingMode === 'both'
          ? `İki bölümlü tam geçiş anonsu yap: Önce biten "${endedLabel}" şarkısını yorumlayıp lobi sohbetiyle bağla, sonra ${stationLabel} logosu eşliğinde sıradaki "${cleanLabel}" parçasını sun.`
          : `Az önce "${endedLabel}" çaldı; ${stationLabel} logosu ve lobi sohbetiyle sıradaki "${cleanLabel}" eserini coşkuyla sun.`;
      instruction = `${timingDirective}${upcomingTrack.armagan ? ` (${upcomingTrack.armagan.gonderen}, sevgili ${upcomingTrack.armagan.alici} için armağan etti${upcomingTrack.armagan.mesaj ? ` · "${upcomingTrack.armagan.mesaj}"` : ''}.)` : ''}${recentChatLine ? ` Lobi sohbeti: ${recentChatLine}.` : ''} Saygılı ve akıcı 4-5 cümlelik tam radyo sunumu yap.`;
    } else if (track.armagan) {
      instruction = `${track.armagan.gonderen}, sevgili ${track.armagan.alici} için "${cleanLabel}" eserini armağan etti${track.armagan.mesaj ? ` (notu: "${track.armagan.mesaj}")` : ''}. Sadece şarkı adını söyleyip geçme; 4-5 cümlelik akıcı, duygusal ve tekrarsız bir FM radyo sohbetiyle sunumu yap.${recentChatLine ? ` Lobide dönen sohbeti de (${recentChatLine}) kibarca harmanla.` : ''} Dinleyicilere karşı daima saygılı ol, asla argo veya kırıcı sıfat kullanma.`;
    } else if (!track.isAutoDj && !track.isPlaylistTrack) {
      instruction = `Dinleyicimiz ${track.kullanici} tarafından istenen "${cleanLabel}" eseri şimdi başlıyor.${recentChatLine ? ` Lobi muhabbetinden (${recentChatLine}) sıcak ve esprili bir detay yakalayıp şarkı hikayesiyle harmanla.` : ' Dinleyicilerle günün enerjisi veya bu şarkının ruhu üzerine samimi bir FM radyo sohbeti aç.'} Sadece adını söyleyip kısa kesme; önceki sunumlarından farklı, akıcı ve saygılı (argo/hakaret içermeyen) 4-5 cümlelik sunum yap.`;
    } else {
      instruction = `Yayın akışında şimdi "${cleanLabel}" başlıyor.${recentChatLine ? ` Lobideki muhabbete (${recentChatLine}) kibarca dokunup gülümset ve şarkıyı sohbete bağla.` : ' Lobide sessizlik olsa bile tecrübeli bir radyocu gibi şarkının hissinden, günün havasından veya dinleyicilere sıcak bir sorudan bahsederek dolu dolu sohbet aç.'} Klişe kısa cümle kurma; tamamen saygılı, akıcı ve her şarkıda özgün 4-5 cümlelik sunum yap.`;
    }

    const result = await handleRunGem({
      gem: activeGem,
      instruction,
      speakOnAir: false,
      queueRecommendedSong: false,
      durationMode: activeGem.defaultDurationMode === 'narrative' ? 'medium' : activeGem.defaultDurationMode || 'medium',
    });
    if (result?.broadcastScript) {
      await handleSpeakGemScript(
        result.broadcastScript,
        activeGem,
        result.effectCue,
        undefined,
        options?.holdAndResumeCurrent ?? false
      );
    }
  };

  const handleGreetVipListener = useCallback(
    async (listenerName: string, requestCount: number) => {
      const vipGem =
        gemsRef.current.find((g) => g.id === 'gem-vip-karsilama') ||
        gemsRef.current.find((g) => g.id === activeGemIdRef.current) ||
        gemsRef.current[0];
      if (!vipGem) return;
      await handleRunGem({
        gem: vipGem,
        instruction: `VIP dinleyicimiz "${listenerName}" bugüne kadar ${requestCount} kez istek, armağan veya mesajla yayına renk kattı. Kendisine ismiyle hitap ederek sıcak, samimi ve coşkulu bir canlı radyo teşekkürü ve selamı sun.`,
        speakOnAir: true,
        queueRecommendedSong: false,
      });
    },
    [handleRunGem]
  );

  // ==================== PODCAST & İKİLİ / TEKLİ YAYIN HANDLERS ====================

  const updatePodcastConfig = useCallback((patch: Partial<PodcastHostConfig>) => {
    setPodcastConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const buildPodcastContext = useCallback(
    (params: {
      selectedMessageIds?: string[];
      manualNextSong?: string;
      manualRequester?: string;
      customNotes?: string;
      overrideNextTrack?: TrackItem | null;
    }) => {
      const cfg = podcastConfigRef.current;
      const queuedNext =
        params.overrideNextTrack !== undefined
          ? params.overrideNextTrack
          : cfg.autoBlendQueue
          ? queueRef.current[0] || null
          : null;

      let nextTrackPayload: {
        title: string;
        artist: string;
        songName: string;
        requester: string;
        isRequest?: boolean;
        dedication?: DedicationInfo;
      } | null = null;

      if (queuedNext) {
        nextTrackPayload = {
          title: queuedNext.baslik,
          artist: queuedNext.sanatci,
          songName: queuedNext.sarkiAdi,
          requester: queuedNext.kullanici,
          isRequest: !queuedNext.isAutoDj && !queuedNext.isPlaylistTrack,
          dedication: queuedNext.armagan,
        };
      } else if (params.manualNextSong && params.manualNextSong.trim()) {
        const raw = params.manualNextSong.trim();
        const dashIdx = raw.indexOf('-');
        const artist = dashIdx > 0 ? raw.slice(0, dashIdx).trim() : '';
        const songName = dashIdx > 0 ? raw.slice(dashIdx + 1).trim() : raw;
        nextTrackPayload = {
          title: raw,
          artist: artist || raw,
          songName,
          requester: params.manualRequester?.trim() || settingsRef.current.varsayilanKullanici,
          isRequest: true,
        };
      }

      const activeCurrent = currentTrackRef.current;
      const currentTrackPayload = activeCurrent
        ? {
            title: activeCurrent.baslik,
            artist: activeCurrent.sanatci,
            songName: activeCurrent.sarkiAdi,
            requester: activeCurrent.kullanici,
          }
        : null;

      const allMsgs = listenerMessagesRef.current;
      const chosenMsgs =
        params.selectedMessageIds && params.selectedMessageIds.length > 0
          ? allMsgs.filter((m) => params.selectedMessageIds!.includes(m.id))
          : cfg.autoBlendQueue
          ? allMsgs.slice(0, 3)
          : [];

      const upcomingTracks =
        settingsRef.current.podcastAnnounceNextSongs !== false
          ? queueRef.current.slice(0, 2).map((q) => ({
              title: q.baslik,
              artist: q.sanatci,
              songName: q.sarkiAdi,
              requester: q.kullanici,
            }))
          : [];
      const recentLobbyChat = lobbyChatFeedRef.current
        .slice(0, 8)
        .reverse()
        .map((c) => ({ user: c.user, text: c.text }));

      return {
        nextTrack: nextTrackPayload,
        upcomingTracks,
        currentTrack: currentTrackPayload,
        listenerMessages: chosenMsgs.map((m) => ({
          from: m.from,
          to: m.to,
          message: m.message,
        })),
        recentLobbyChat,
        customNotes: params.customNotes?.trim() || undefined,
      };
    },
    []
  );

  const handleUpdatePodcastScriptText = useCallback((newScript: string) => {
    setLatestPodcastGen((prev) =>
      prev
        ? { ...prev, scriptText: newScript }
        : {
            mode: podcastConfigRef.current.mode,
            scriptText: newScript,
            lines: [],
            validation: {
              valid: true,
              lineCount: newScript.split(/\r?\n/).filter((l) => l.trim()).length,
              wordCount: newScript.split(/\s+/).filter(Boolean).length,
              estimatedSeconds: 0,
              invalidTags: [],
              commaAfterBracketCount: 0,
              monologueWarnings: 0,
              issues: [],
            },
            usedTopic: 'Manuel Metin',
            blendedMessagesCount: 0,
            generatedAt: new Date().toISOString(),
          }
    );
  }, []);

  const handleValidatePodcastScript = useCallback(
    async (rawScript: string): Promise<{
      scriptText: string;
      validation: PodcastValidationResult;
    } | null> => {
      const cfg = podcastConfigRef.current;
      try {
        const res = await apiFetch('/api/podcast/validate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scriptText: rawScript,
            mode: cfg.mode,
            host1Name: cfg.host1Name,
            host2Name: cfg.host2Name,
            soloSpeakerTarget: cfg.soloSpeakerTarget,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setPodcastStatusBanner({ ok: false, text: data?.error || 'Format doğrulama başarısız.' });
          return null;
        }
        setLatestPodcastGen((prev) =>
          prev
            ? {
                ...prev,
                scriptText: data.scriptText,
                lines: data.lines || prev.lines,
                validation: data.validation,
              }
            : null
        );
        setPodcastStatusBanner({
          ok: true,
          text: data.validation?.valid
            ? `Metin Gemini TTS ile %100 uyumlu (${data.validation.lineCount} satır).`
            : `Metin otomatik düzeltildi (${data.validation?.lineCount ?? 0} satır).`,
        });
        return { scriptText: data.scriptText, validation: data.validation };
      } catch {
        setPodcastStatusBanner({ ok: false, text: 'Doğrulama servisine erişilemedi.' });
        return null;
      }
    },
    []
  );

  const handleGeneratePodcastScript = useCallback(
    async (params: {
      topic: string;
      customNotes: string;
      selectedMessageIds: string[];
      manualNextSong?: string;
      manualRequester?: string;
      overrideMode?: PodcastBroadcastMode;
      overrideNextTrack?: TrackItem | null;
      overrideLength?: PodcastHostConfig['lengthPreset'];
    }): Promise<PodcastGenerationResult | null> => {
      if (isPodcastBusyRef.current) return null;
      isPodcastBusyRef.current = true;
      setIsPodcastGenerating(true);
      setPodcastStatusBanner(null);

      const cfg = podcastConfigRef.current;
      const effectiveMode = params.overrideMode || cfg.mode;
      const studioContext = buildPodcastContext({
        selectedMessageIds: params.selectedMessageIds,
        manualNextSong: params.manualNextSong,
        manualRequester: params.manualRequester,
        customNotes: params.customNotes,
        overrideNextTrack: params.overrideNextTrack,
      });

      appendLog(
        'BİLGİ',
        effectiveMode === 'duo'
          ? `${cfg.host1Name} & ${cfg.host2Name} ikili podcast yayın metni hazırlanıyor...`
          : `Tekli yayıncı podcast yayın metni hazırlanıyor...`
      );

      try {
        const res = await apiFetch('/api/podcast/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: effectiveMode,
            stationLabel: cfg.stationLabel || settingsRef.current.radyoAdi,
            host1Name: cfg.host1Name,
            host1Persona: cfg.host1Persona,
            host2Name: cfg.host2Name,
            host2Persona: cfg.host2Persona,
            soloSpeakerTarget: cfg.soloSpeakerTarget,
            segmentType: cfg.segmentType,
            lengthPreset: params.overrideLength || cfg.lengthPreset,
            topic: params.topic,
            studioContext,
            fastMode: settingsRef.current.voiceEngine === 'edge_neural',
          }),
        });

        const data = await res.json();
        fetchPoolStatus();
        if (!res.ok) {
          const errMsg = data?.error || 'Podcast metni üretilemedi.';
          setPodcastStatusBanner({ ok: false, text: errMsg });
          appendLog('HATA', errMsg);
          return null;
        }

        const result = data as PodcastGenerationResult;
        latestPodcastSfxCueRef.current = result.sfxCue || 'none';
        setLatestPodcastGen(result);
        setLatestPodcastAudio(null);
        setPodcastStatusBanner({
          ok: true,
          text: `${result.validation.lineCount} satırlık diyalog hazır (~${result.validation.estimatedSeconds} sn).${
            result.blendedTrackTitle ? ` Sıradaki parça harmanlandı: ${result.blendedTrackTitle}` : ''
          }`,
        });
        appendLog(
          'BAŞARILI',
          `Podcast metni üretildi (${result.validation.lineCount} satır${
            result.blendedTrackTitle ? ` · ${result.blendedTrackTitle}` : ''
          }).`
        );
        return result;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Podcast oluşturma bağlantısı başarısız.';
        setPodcastStatusBanner({ ok: false, text: msg });
        appendLog('HATA', msg);
        return null;
      } finally {
        isPodcastBusyRef.current = false;
        setIsPodcastGenerating(false);
      }
    },
    [appendLog, buildPodcastContext, fetchPoolStatus]
  );

  const handleSynthesizePodcastAudio = useCallback(
    async (
      scriptText: string,
      playInStudio: boolean,
      overrideMode?: PodcastBroadcastMode,
      options?: { holdAndResumeCurrent?: boolean }
    ) => {
      if (!scriptText.trim()) return;
      if (isPodcastSynthesizingRef.current) {
        const waitStart = Date.now();
        while (isPodcastSynthesizingRef.current && Date.now() - waitStart < 6000) {
          await new Promise<void>((r) => window.setTimeout(r, 120));
        }
        if (isPodcastSynthesizingRef.current) return;
      }
      if (liveExclusiveLockActiveRef.current && playInStudio) {
        appendLog('BİLGİ', '[Canlı Stüdyo Kilidi] Live sunucu yayında olduğu için normal Podcast TTS susturuldu.');
        return;
      }

      isPodcastSynthesizingRef.current = true;
      setIsPodcastSynthesizing(true);
      setPodcastStatusBanner(null);
      const cfg = podcastConfigRef.current;
      const effectiveMode = overrideMode || cfg.mode;
      const holdAndResumeCurrent = options?.holdAndResumeCurrent !== false;
      const useUnifiedPodcastDuck =
        playInStudio &&
        !settingsRef.current.announcementBedEnabled &&
        (settingsRef.current.introBedRewindEnabled !== false || cfg.duckStudioMusic);
      let didPlayPodcastOnAir = false;
      if (useUnifiedPodcastDuck) {
        // Lock ducking IMMEDIATELY (before solo/duo TTS synthesis) so music stays flat at 13% through the whole dialogue
        acquireIntroDuckLock();
      }

      if (playInStudio && settingsRef.current.announcementBedEnabled) {
        preStartClientBedLoop();
      }

      const activeEngine = settingsRef.current.voiceEngine;
      const engineLabel = activeEngine === 'edge_neural' ? 'Edge Neural' : 'Gemini TTS';

      appendLog(
        'BİLGİ',
        effectiveMode === 'duo'
          ? `${cfg.host1Name} & ${cfg.host2Name} diyalogu ${engineLabel} ile seslendiriliyor...`
          : `Tekli yayıncı podcasti ${engineLabel} ile seslendiriliyor...`
      );

      try {
        const res = await apiFetch('/api/podcast/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scriptText,
            mode: effectiveMode,
            host1Name: cfg.host1Name,
            host1Voice: cfg.host1Voice,
            host1Persona: cfg.host1Persona,
            host2Name: cfg.host2Name,
            host2Voice: cfg.host2Voice,
            host2Persona: cfg.host2Persona,
            soloSpeakerTarget: cfg.soloSpeakerTarget,
            ttsModel: cfg.ttsModel,
            voiceEngine: activeEngine,
            forwardToTransmitter: false,
          }),
        });

        const data = await res.json();
        fetchPoolStatus();
        if (!res.ok || !data?.audioBase64) {
          const errMsg = data?.error || 'Gemini TTS ses üretimi başarısız.';
          setPodcastStatusBanner({ ok: false, text: errMsg });
          appendLog('HATA', errMsg);
          return;
        }

        const mimeType = data.mimeType || 'audio/wav';
        setLatestPodcastAudio({ audioBase64: data.audioBase64, mimeType });
        setPodcastStatusBanner({
          ok: true,
          text: playInStudio
            ? `Podcast yayında! (${data.lineCount} satır${
                cfg.forwardToTransmitter && broadcastLiveRef.current ? ' · Canlı vericiye aktarıldı' : ''
              })`
            : `Ses önizlemesi hazır (${data.lineCount} satır, ${data.batchCount ?? 1} bölüm).`,
        });

        if (playInStudio) {
          didPlayPodcastOnAir = true;
          const wasPlayingForBed =
            holdAndResumeCurrent &&
            Boolean(settingsRef.current.announcementBedEnabled) &&
            isPlayingRef.current;
          if (wasPlayingForBed) {
            holdStudioAudioForAnnouncement();
          }
          setActiveAnonsText(scriptText);
          appendLog(
            'ANONS',
            `${effectiveMode === 'duo' ? `${cfg.host1Name} & ${cfg.host2Name}` : cfg.host1Name} Canlı Podcast Yayını (${data.lineCount} satır)`
          );
          if (cfg.duckStudioMusic || wasPlayingForBed || useUnifiedPodcastDuck) {
            isAnnouncingRef.current = true;
            setIsAnnouncing(true);
            clampAudioToDuckedNow();
          }
          setIsPodcastPlayingOnAir(true);
          try {
            const cue = latestPodcastSfxCueRef.current;
            latestPodcastSfxCueRef.current = 'none';
            if (cue !== 'none' && settingsRef.current.autoSfxInBroadcast !== false) {
              handleTriggerSoundEffect(cue as SoundEffectType);
            }
            await playPreSynthesizedAudio({
              audioBase64: data.audioBase64,
              mimeType,
              volume: settingsRef.current.anonsVolume,
              withJingle: settingsRef.current.jingleEnabled,
              forwardToBroadcaster: Boolean(cfg.forwardToTransmitter && broadcastLiveRef.current),
            });
          } finally {
            setIsPodcastPlayingOnAir(false);
            if (
              !useUnifiedPodcastDuck &&
              speechActiveCountRef.current === 0 &&
              introDuckLockCountRef.current === 0
            ) {
              isAnnouncingRef.current = false;
              setIsAnnouncing(false);
            }
            if (wasPlayingForBed && !isStoppedRef.current && currentTrackRef.current) {
              unlockAudioPlayback();
              isPlayingRef.current = true;
              setIsPlaying(true);
              if (broadcastLiveRef.current && broadcastConfigRef.current.autoSyncStudio) {
                void pushTrackToBroadcaster(currentTrackRef.current);
              }
            }
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Gemini TTS seslendirme hatası.';
        setPodcastStatusBanner({ ok: false, text: msg });
        appendLog('HATA', msg);
      } finally {
        if (useUnifiedPodcastDuck) {
          releaseIntroDuckLockAndRewind(didPlayPodcastOnAir);
        }
        isPodcastSynthesizingRef.current = false;
        setIsPodcastSynthesizing(false);
      }
    },
    [
      acquireIntroDuckLock,
      appendLog,
      clampAudioToDuckedNow,
      fetchPoolStatus,
      handleTriggerSoundEffect,
      holdStudioAudioForAnnouncement,
      pushTrackToBroadcaster,
      releaseIntroDuckLockAndRewind,
    ]
  );

  const handleStopPodcastOnAir = useCallback(() => {
    stopActiveAnnouncement();
    setIsPodcastPlayingOnAir(false);
    forceResetIntroDuckLock();
    appendLog('BİLGİ', 'Podcast canlı ses yayını durduruldu.');
  }, [appendLog, forceResetIntroDuckLock]);

  const runChatPodcastCommand = useCallback(
    async (mode: PodcastBroadcastMode, topicArg: string) => {
      const gen = await handleGeneratePodcastScript({
        topic: topicArg,
        customNotes: '',
        selectedMessageIds: listenerMessagesRef.current.slice(0, 3).map((m) => m.id),
        overrideMode: mode,
      });
      if (gen?.scriptText) {
        await handleSynthesizePodcastAudio(gen.scriptText, true, mode);
      }
    },
    [handleGeneratePodcastScript, handleSynthesizePodcastAudio]
  );

  const buildPodcastFallbackScript = useCallback(
    (track: TrackItem, isOutro = false, upcomingTrack?: TrackItem | null): string => {
      const cfg = podcastConfigRef.current;
      const toPrefix = (raw: string, fb: string) =>
        (raw || fb)
          .trim()
          .toLocaleLowerCase('tr-TR')
          .replace(/ç/g, 'c')
          .replace(/ğ/g, 'g')
          .replace(/ı/g, 'i')
          .replace(/ö/g, 'o')
          .replace(/ş/g, 's')
          .replace(/ü/g, 'u')
          .replace(/[^a-z0-9_]+/g, '') || fb;
      const h1 = toPrefix(cfg.host1Name, 'dilay');
      const h2Raw = toPrefix(cfg.host2Name, 'mert');
      const h2 = h2Raw === h1 ? `${h2Raw}_2` : h2Raw;
      const soloTarget = cfg.soloSpeakerTarget === 'host2' ? h2 : h1;

      const cleanNow = cleanLobbySongLabel(track.sanatci, track.sarkiAdi);
      const upcomingLabel = upcomingTrack
        ? cleanLobbySongLabel(upcomingTrack.sanatci, upcomingTrack.sarkiAdi)
        : '';
      const lobbyNames = lobbyChatFeedRef.current
        .slice(0, 2)
        .map((m) => cleanLobbyNickname(m.user, ''))
        .filter(Boolean);
      const lobbyRef =
        lobbyNames.length > 0
          ? `${lobbyNames.join(' ve ')} başta olmak üzere lobideki tüm dostlarımız`
          : 'lobide bizimle sohbet eden tüm güzel dostlarımız';

      const targetSong = isOutro && upcomingLabel ? upcomingLabel : cleanNow;
      const stationLabel = cfg.stationLabel || settingsRef.current.radyoAdi || 'İmaj FM';
      const reqUser =
        track.kullanici && track.kullanici !== 'Misafir' && track.kullanici !== 'Otomatik DJ'
          ? track.kullanici
          : '';
      const introBody = isOutro
        ? `Az önce ${cleanNow} eserinin keyfini çıkardık; ${lobbyRef} bu parça hakkında fikirlerinizi lobiden yazın.`
        : track.armagan
        ? `${track.armagan.gonderen} dostumuz sevgili ${track.armagan.alici} için harika bir armağan seçmiş.`
        : reqUser
        ? `${reqUser} dostumuzdan gelen özel istekle stüdyomuz şenlendi, ${lobbyRef} siz de sohbetten eşlik edin.`
        : `${stationLabel} yayın akışımızda ${lobbyRef} için harika bir seçkiyle devam ediyoruz.`;

      if (cfg.mode === 'solo') {
        return [
          `[${soloTarget}] [sicak]: ${introBody}`,
          upcomingLabel || !isOutro
            ? `[${soloTarget}] [neseli]: Düşüncelerinizi lobiden yazmayı unutmayın; şimdi ${stationLabel} frekansında ${targetSong} geliyor, keyifli dinlemeler.`
            : `[${soloTarget}] [neseli]: ${stationLabel} yayın masası yeni şarkı isteklerinizi ve mesajlarınızı lobiden bekliyor.`,
        ].join('\n');
      }
      return [
        `[${h1}] [enerjik]: ${introBody} Hanımlar tarafı bu seçime bayıldı, erkekler ne diyor bakalım?`,
        `[${h2}] [esprili]: Biz beyler her zaman olduğu gibi zevkimizle iddialıyız güzelim, lobiden yazsınlar görelim.`,
        upcomingLabel || !isOutro
          ? `[${h1}] [neseli]: Harikasın! ${stationLabel} farkıyla şimdi ${targetSong} parçasını sizlerle buluşturuyoruz, keyifli dinlemeler.`
          : `[${h1}] [neseli]: Harikasın! ${stationLabel} stüdyosundan herkese sevgiler, yeni isteklerinizi lobiden bekliyoruz.`,
      ].join('\n');
    },
    [cleanLobbySongLabel]
  );

  const runAutoPodcastForTrackRef = useRef<
    (
      track: TrackItem,
      options?: {
        isOutro?: boolean;
        upcomingTrack?: TrackItem | null;
        timingMode?: string;
        holdAndResumeCurrent?: boolean;
      }
    ) => Promise<void>
  >(async () => {});
  runAutoPodcastForTrackRef.current = async (track, options) => {
    if (liveExclusiveLockActiveRef.current) return;
    const waitStart = Date.now();
    while ((isPodcastBusyRef.current || isPodcastSynthesizingRef.current) && Date.now() - waitStart < 6000) {
      await new Promise<void>((r) => window.setTimeout(r, 120));
    }

    const cfg = podcastConfigRef.current;
    const isOutro = Boolean(options?.isOutro);
    const upcomingTrack = options?.upcomingTrack || null;
    const timingMode = options?.timingMode || 'before';
    const cleanNow = cleanLobbySongLabel(track.sanatci, track.sarkiAdi);
    const upcomingClean = upcomingTrack
      ? cleanLobbySongLabel(upcomingTrack.sanatci, upcomingTrack.sarkiAdi)
      : '';
    const stationLabel = cfg.stationLabel || settingsRef.current.radyoAdi || 'İmaj FM';

    const topicText =
      isOutro && upcomingClean
        ? timingMode === 'after'
          ? `Az önce biten "${cleanNow}" parçasının değerlendirmesi, lobi sohbeti ve ${stationLabel} logosuyla "${upcomingClean}" geçişi`
          : timingMode === 'both'
          ? `İki bölümlü tam geçiş: önce biten "${cleanNow}" yorumu ve lobi sohbeti, ardından ${stationLabel} logosuyla sıradaki "${upcomingClean}" sunumu`
          : `${stationLabel} logosu ve lobi sohbetiyle "${cleanNow}" ardından sıradaki "${upcomingClean}" sunumu`
        : isOutro
        ? `Az önce biten "${cleanNow}" parçası sonrası ${stationLabel} logosuyla lobi sohbeti ve yeni istek daveti`
        : `${cleanNow} parçasına özel Podcast sunumu ve lobi sohbeti`;

    const gen = await handleGeneratePodcastScript({
      topic: topicText,
      customNotes: isOutro
        ? `Az önce "${cleanNow}" çaldı.${upcomingClean ? ` Son satırda sıradaki parça olarak "${upcomingClean}" anons edilip müziğe geçilsin.` : ` Şu an sırada başka şarkı yok, ${stationLabel} logosu ve lobi sohbetiyle yayını kapatıp istek davet et.`}`
        : '',
      selectedMessageIds: listenerMessagesRef.current.slice(0, 3).map((m) => m.id),
      overrideMode: cfg.mode,
      overrideNextTrack: isOutro ? upcomingTrack || null : track,
    });

    const scriptToSpeak = gen?.scriptText?.trim()
      ? gen.scriptText
      : buildPodcastFallbackScript(track, isOutro, upcomingTrack);

    await handleSynthesizePodcastAudio(scriptToSpeak, true, cfg.mode, {
      holdAndResumeCurrent: options?.holdAndResumeCurrent ?? false,
    });
  };

  preprepareTransitionRef.current = async (
    endedTrack: TrackItem,
    sessionId: number,
    forceRestart = false
  ) => {
    const liveSettings = settingsRef.current;
    if (
      !isBroadcastModuleEnabled(liveSettings.operationMode) ||
      !liveSettings.sesAnonsDurumu ||
      liveExclusiveLockActiveRef.current ||
      isStoppedRef.current ||
      playSessionRef.current !== sessionId ||
      endedTrack.isLiveStream
    ) {
      return;
    }
    if (
      !forceRestart &&
      preprepareInFlightUidRef.current === endedTrack.uid &&
      prepreparePromiseRef.current?.uid === endedTrack.uid
    ) {
      return prepreparePromiseRef.current.promise;
    }

    const myPrepEpoch = ++preprepareEpochRef.current;
    preprepareInFlightUidRef.current = endedTrack.uid;

    const runPromise = (async () => {
      try {
        if (queueRef.current.length === 0 && liveSettings.otomatikDevam) {
          await prefetchNextPlaylistEntry();
          if (
            playSessionRef.current !== sessionId ||
            isStoppedRef.current ||
            preprepareEpochRef.current !== myPrepEpoch
          ) {
            return;
          }
          // If active playlist has < 2 tracks or Auto-DJ mode is active, pre-resolve Song #2 now
          if (
            queueRef.current.length === 0 &&
            (!prefetchedNextRef.current?.track ||
              prefetchedNextRef.current.entryUid === endedTrack.playlistEntryUid) &&
            (!prefetchedAutoDjRef.current || prefetchedAutoDjRef.current.forUid !== endedTrack.uid)
          ) {
            const preResolvedAuto = await resolveAutoNextTrack(true);
            if (
              preResolvedAuto &&
              playSessionRef.current === sessionId &&
              !isStoppedRef.current &&
              preprepareEpochRef.current === myPrepEpoch
            ) {
              prefetchedAutoDjRef.current = { forUid: endedTrack.uid, track: preResolvedAuto };
            }
          }
        }
        if (
          playSessionRef.current !== sessionId ||
          isStoppedRef.current ||
          preprepareEpochRef.current !== myPrepEpoch
        ) {
          return;
        }

        const upcomingCandidate =
          queueRef.current[0] ||
          (prefetchedNextRef.current &&
          prefetchedNextRef.current.entryUid !== endedTrack.playlistEntryUid
            ? prefetchedNextRef.current.track
            : null) ||
          (prefetchedAutoDjRef.current?.forUid === endedTrack.uid
            ? prefetchedAutoDjRef.current.track
            : null);

        const nextTrackKey = upcomingCandidate
          ? (
              upcomingCandidate.videoId ||
              upcomingCandidate.localUrl ||
              upcomingCandidate.directAudioUrl ||
              upcomingCandidate.sorgu ||
              upcomingCandidate.baslik ||
              ''
            ).toLowerCase()
          : '__none__';

        const timingMode = liveSettings.anonsTimingMode || 'before';
        const strictPodcastFormat = Boolean(liveSettings.podcastOnDeskEnabled);
        const fastModeEnabled = liveSettings.voiceEngine === 'edge_neural';
        const endedClean = cleanLobbySongLabel(endedTrack.sanatci, endedTrack.sarkiAdi);
        const upcomingClean = upcomingCandidate
          ? cleanLobbySongLabel(upcomingCandidate.sanatci, upcomingCandidate.sarkiAdi)
          : '';

        if (strictPodcastFormat) {
          const interval = Math.max(1, liveSettings.podcastAnnounceEveryNSongs || 1);
          const willSpeakPodcast =
            interval === 1 ||
            Boolean(upcomingCandidate?.armagan) ||
            Boolean(
              upcomingCandidate && !upcomingCandidate.isAutoDj && !upcomingCandidate.isPlaylistTrack
            ) ||
            podcastTrackCountRef.current + 1 >= interval;
          if (!willSpeakPodcast || isPodcastBusyRef.current || isPodcastSynthesizingRef.current) {
            return;
          }

          const cfg = podcastConfigRef.current;
          const stationLabel = cfg.stationLabel || liveSettings.radyoAdi || 'İmaj FM';
          const topicText = upcomingClean
            ? timingMode === 'after'
              ? `Az önce biten "${endedClean}" parçasının değerlendirmesi, lobi sohbeti ve ${stationLabel} logosuyla "${upcomingClean}" geçişi`
              : timingMode === 'both'
              ? `İki bölümlü tam geçiş: önce biten "${endedClean}" yorumu ve lobi sohbeti, ardından ${stationLabel} logosuyla sıradaki "${upcomingClean}" sunumu`
              : `${stationLabel} logosu ve lobi sohbetiyle "${endedClean}" ardından sıradaki "${upcomingClean}" sunumu`
            : `Az önce biten "${endedClean}" parçası sonrası ${stationLabel} logosuyla lobi sohbeti`;

          const studioContext = buildPodcastContext({
            selectedMessageIds: listenerMessagesRef.current.slice(0, 3).map((m) => m.id),
            customNotes: `Az önce "${endedClean}" çaldı.${upcomingClean ? ` Son satırda sıradaki parça olarak "${upcomingClean}" anons edilip müziğe geçilsin.` : ''}`,
            overrideNextTrack: upcomingCandidate,
          });
          const genRes = await apiFetch('/api/podcast/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              mode: cfg.mode,
              stationLabel,
              host1Name: cfg.host1Name,
              host1Persona: cfg.host1Persona,
              host2Name: cfg.host2Name,
              host2Persona: cfg.host2Persona,
              soloSpeakerTarget: cfg.soloSpeakerTarget,
              segmentType: cfg.segmentType,
              lengthPreset: cfg.lengthPreset,
              topic: topicText,
              studioContext,
              fastMode: fastModeEnabled,
            }),
          });
          if (
            !genRes.ok ||
            playSessionRef.current !== sessionId ||
            isStoppedRef.current ||
            preprepareEpochRef.current !== myPrepEpoch
          ) {
            return;
          }
          const genData = (await genRes.json()) as PodcastGenerationResult;
          const scriptText = genData?.scriptText?.trim()
            ? genData.scriptText
            : buildPodcastFallbackScript(endedTrack, true, upcomingCandidate);

          const ttsRes = await apiFetch('/api/podcast/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              scriptText,
              mode: cfg.mode,
              host1Name: cfg.host1Name,
              host1Voice: cfg.host1Voice,
              host1Persona: cfg.host1Persona,
              host2Name: cfg.host2Name,
              host2Voice: cfg.host2Voice,
              host2Persona: cfg.host2Persona,
              soloSpeakerTarget: cfg.soloSpeakerTarget,
              ttsModel: cfg.ttsModel,
              voiceEngine: liveSettings.voiceEngine,
              forwardToTransmitter: false,
            }),
          });
          if (
            !ttsRes.ok ||
            playSessionRef.current !== sessionId ||
            isStoppedRef.current ||
            preprepareEpochRef.current !== myPrepEpoch
          ) {
            return;
          }
          const ttsData = (await ttsRes.json()) as { audioBase64?: string; mimeType?: string };
          if (!ttsData?.audioBase64) return;

          prepreparedTransitionRef.current = {
            endedTrackUid: endedTrack.uid,
            nextTrackKey,
            engineKind: 'podcast',
            timingMode,
            scriptText,
            sfxCue: genData?.sfxCue || 'none',
            audioBase64: ttsData.audioBase64,
            mimeType: ttsData.mimeType || 'audio/wav',
            usedPodcastKey: `${cfg.mode}:${cfg.host1Voice}:${cfg.host2Voice}:${cfg.soloSpeakerTarget}`,
          };
          return;
        }

        const activeGem =
          gemsRef.current.find((g) => g.id === activeGemIdRef.current) || gemsRef.current[0];
        const useGemVoice =
          Boolean(activeGem) &&
          (liveSettings.anonsEngineMode === 'gem_all' ||
            autoGemEveryNSongsRef.current === 1 ||
            (autoGemEveryNSongsRef.current > 1 &&
              gemTrackCountRef.current + 1 >= autoGemEveryNSongsRef.current));

        const recentFeed = lobbyChatFeedRef.current.slice(0, 5);
        const chatUsers = Array.from(
          new Set(
            recentFeed
              .map((m) => cleanLobbyNickname(m.user, ''))
              .filter(
                (u) => Boolean(u) && u.toLowerCase() !== 'lobi' && u.toLowerCase() !== 'misafir'
              )
          )
        ).slice(0, 4);
        const awarenessNow = resolveBroadcastAwareness();
        const targetTrack = upcomingCandidate || endedTrack;

        const presentation = await composeRichSongPresentation({
          track: targetTrack,
          anons,
          isFirst: false,
          smartEnabled: liveSettings.smartSongAnnouncement,
          aiSongAnonsEnabled: liveSettings.aiSongAnonsEnabled,
          stationName: liveSettings.radyoAdi || 'İmaj FM',
          humorEnabled: liveSettings.lobbyAiHumorEnabled !== false,
          recentLobbyUsers: chatUsers,
          recentChatSnippet: recentFeed
            .slice(0, 3)
            .map((m) => `${cleanLobbyNickname(m.user, 'Üye')}: ${m.text.slice(0, 50)}`)
            .join(' | '),
          recentLobbyChat: recentFeed.map((m) => ({
            user: cleanLobbyNickname(m.user, 'Üye'),
            text: m.text.slice(0, 90),
          })),
          recentAnnouncements: recentAnnouncementsRef.current,
          endedTrackTitle: endedClean,
          timingMode,
          isSoloEnding: !upcomingCandidate,
          broadcasterOnAir: awarenessNow.broadcasterOnAir,
          isPlaylistTransition: Boolean(targetTrack.isPlaylistTrack || targetTrack.isAutoDj),
          gemName: useGemVoice ? activeGem?.name : undefined,
          gemRole: useGemVoice ? activeGem?.role : undefined,
          emotionTone: useGemVoice ? activeGem?.emotionTone : undefined,
          dialectStyle: useGemVoice ? activeGem?.dialectStyle : undefined,
          fastMode: fastModeEnabled,
        });

        if (
          playSessionRef.current !== sessionId ||
          isStoppedRef.current ||
          preprepareEpochRef.current !== myPrepEpoch
        ) {
          return;
        }

        const lockSingleVoice = liveSettings.lockSingleBroadcastVoice !== false;
        const effectiveVoice =
          useGemVoice && !lockSingleVoice && activeGem?.voiceName
            ? activeGem.voiceName
            : liveSettings.geminiVoice;
        const effectiveStyle =
          useGemVoice && activeGem?.emotionTone
            ? `${activeGem.emotionTone}, ${activeGem.dialectStyle || 'istanbul'} Türkçe üslup`
            : liveSettings.smartSongAnnouncement
            ? getGenreDjStyle(targetTrack, liveSettings.djStyle)
            : liveSettings.djStyle;

        // Timeout guard so a hanging TTS provider never freezes pre-preparation or delays transitions
        const synth = await Promise.race([
          synthesizeSpeechAudio({
            text: presentation.script,
            engine: liveSettings.voiceEngine,
            ttsModel: liveSettings.ttsModel,
            geminiVoice: effectiveVoice,
            edgeVoice: liveSettings.edgeVoice || 'tr-TR-EmelNeural',
            edgeRate: liveSettings.edgeRate ?? 4,
            edgePitch: liveSettings.edgePitch ?? 0,
            djStyle: effectiveStyle,
          }),
          new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 18_000)),
        ]);

        if (
          playSessionRef.current !== sessionId ||
          isStoppedRef.current ||
          preprepareEpochRef.current !== myPrepEpoch
        ) {
          return;
        }

        prepreparedTransitionRef.current = {
          endedTrackUid: endedTrack.uid,
          nextTrackKey,
          engineKind: useGemVoice ? 'gem' : 'dj',
          timingMode,
          scriptText: presentation.script,
          audioBase64: synth?.audioBase64,
          mimeType: synth?.mimeType,
          djStyle: effectiveStyle,
          voiceName: effectiveVoice,
          isDedication: Boolean(upcomingCandidate?.armagan),
        };
      } catch {
        // ignore background pre-preparation failures; live path falls back cleanly
      } finally {
        if (prepreparePromiseRef.current?.epoch === myPrepEpoch) {
          prepreparePromiseRef.current = null;
        }
        if (
          preprepareInFlightUidRef.current === endedTrack.uid &&
          preprepareEpochRef.current === myPrepEpoch
        ) {
          preprepareInFlightUidRef.current = '';
        }
      }
    })();

    prepreparePromiseRef.current = { uid: endedTrack.uid, epoch: myPrepEpoch, promise: runPromise };
    return runPromise;
  };

  // Quiz handlers
  const handleStartQuiz = useCallback(
    async (categoryOrOptions?: string | { category?: string; isSurpriseEvent?: boolean }) => {
      if (isQuizLoading) return;
      const category =
        typeof categoryOrOptions === 'string'
          ? categoryOrOptions
          : categoryOrOptions?.category;
      const isSurpriseEvent =
        typeof categoryOrOptions === 'object' && Boolean(categoryOrOptions?.isSurpriseEvent);
      setIsQuizLoading(true);
      appendLog(
        'BİLGİ',
        isSurpriseEvent
          ? `Sürpriz lobi bilgi yarışması hazırlanıyor (${category || 'Genel'})...`
          : 'Canlı radyo bilgi yarışması sorusu hazırlanıyor...'
      );

      try {
        const res = await apiFetch('/api/quiz', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ category }),
        });
        const data = await res.json();
        if (!res.ok) {
          appendLog('HATA', data?.error || 'Yarışma sorusu oluşturulamadı.');
          return;
        }
        if (data?.fallbackReason) {
          appendLog('UYARI', `[Yarışma Offline Havuz] ${data.fallbackReason}`);
        }
        const quiz = data as QuizQuestion;
        activeQuizRef.current = quiz;
        setActiveQuiz(quiz);

        if (isSurpriseEvent) {
          await sendLobbyReply(
            `Sessizliği bozma vakti! Sürpriz bilgi yarışması başlıyor — doğru bilene +10 puan!`,
            undefined,
            'surprise_event',
            true
          );
        }

        const optsInline = quiz.options
          .map((o, idx) => `${['A', 'B', 'C', 'D'][idx]}) ${o}`)
          .join(' · ');
        void sendLobbyReply(
          `🏆 [${isSurpriseEvent ? 'SÜRPRİZ YARIŞMA' : 'CANLI YARIŞMA'}] ${quiz.question} | ${optsInline} — Cevap için "!cevap A" veya sadece "A" yazın!`,
          undefined,
          'quiz_question',
          true
        );

        await speakAnnouncement(
          `${isSurpriseEvent ? '🎁 SÜRPRİZ LOBİ YARIŞMASI BAŞLADI!' : '🏆 CANLI YARIŞMA BAŞLADI!'} Cevaplamak için "!cevap A" yazın.\n${quiz.broadcastScript}`,
          false
        );
      } catch (err) {
        appendLog(
          'HATA',
          err instanceof Error ? err.message : 'Yarışma başlatılırken hata oluştu.'
        );
      } finally {
        setIsQuizLoading(false);
        fetchPoolStatus();
      }
    },
    [appendLog, fetchPoolStatus, isQuizLoading, sendLobbyReply, speakAnnouncement]
  );
  handleStartQuizRef.current = handleStartQuiz;

  const handleSubmitQuizGuess = useCallback(
    async (user: string, rawGuess: string) => {
      const liveQuiz = activeQuizRef.current;
      if (!liveQuiz || liveQuiz.isSolved) {
        appendLog('UYARI', 'Şu an aktif çözülmeyi bekleyen bir yarışma sorusu yok.');
        return;
      }
      const cleanUser = cleanLobbyNickname(user, 'Lobi');
      const guess = normalizeTurkishLower(rawGuess.trim());
      const letters = ['a', 'b', 'c', 'd'];
      const correctLetter = letters[liveQuiz.correctIndex] || 'a';
      const correctOptionText = normalizeTurkishLower(liveQuiz.options[liveQuiz.correctIndex] || '');
      const correctAnswerText = normalizeTurkishLower(liveQuiz.answerText);

      const isHit =
        guess === correctLetter ||
        guess === `${correctLetter})` ||
        guess === correctOptionText ||
        (correctAnswerText.length > 2 && guess.includes(correctAnswerText));

      if (isHit) {
        const solvedQuiz = { ...liveQuiz, isSolved: true, winner: cleanUser };
        activeQuizRef.current = solvedQuiz;
        setActiveQuiz(solvedQuiz);
        setScoreboard((prev) => ({ ...prev, [cleanUser]: (prev[cleanUser] || 0) + 10 }));
        touchListenerProfile(cleanUser, { pointsDelta: 10 });
        playSoundEffect('applause', settings.anonsVolume);
        void sendLobbyReply(
          `🎉 [YARIŞMA KAZANANI] Tebrikler @${cleanUser}! Doğru cevap: ${liveQuiz.answerText} (+10 puan) · ${liveQuiz.explanation}`,
          cleanUser,
          'quiz_winner',
          true
        );
        await speakAnnouncement(
          `Tebrikler ${cleanUser}! Doğru cevap ${liveQuiz.answerText}. 10 puan kazandınız! ${liveQuiz.explanation}`,
          false
        );
      } else {
        appendLog('BİLGİ', `${cleanUser} yanıtı ("${rawGuess}") doğru değil.`);
      }
    },
    [appendLog, sendLobbyReply, settings.anonsVolume, speakAnnouncement, touchListenerProfile]
  );

  const handleRevealQuizAnswer = useCallback(async () => {
    const liveQuiz = activeQuizRef.current;
    if (!liveQuiz || liveQuiz.isSolved) return;
    const revealed = { ...liveQuiz, isSolved: true };
    activeQuizRef.current = revealed;
    setActiveQuiz(revealed);
    void sendLobbyReply(
      `⏱️ [YARIŞMA SONUCU] Doğru cevap: ${liveQuiz.answerText} · ${liveQuiz.explanation}`,
      undefined,
      'quiz_reveal',
      true
    );
    await speakAnnouncement(
      `Yarışma süresi doldu! Doğru cevap ${liveQuiz.answerText}. ${liveQuiz.explanation}`,
      false
    );
  }, [sendLobbyReply, speakAnnouncement]);

  // Poll handlers
  const handleVotePoll = useCallback(
    (optionId: string, voter = 'Dinleyici') => {
      setPoll((prev) => {
        const matched = prev.options.find((o) => o.id === optionId.trim());
        if (!matched) return prev;
        appendLog('BAŞARILI', `${voter} oy verdi: ${matched.label}`);
        return {
          ...prev,
          options: prev.options.map((o) =>
            o.id === optionId.trim() ? { ...o, votes: o.votes + 1 } : o
          ),
        };
      });
    },
    [appendLog]
  );

  const handleUpdatePollQuestion = useCallback(
    (question: string, optionLabels: string[]) => {
      setPoll({
        id: makeId(),
        question,
        isActive: true,
        options: optionLabels.map((label, idx) => ({
          id: String(idx + 1),
          label,
          votes: 0,
        })),
      });
      appendLog('BİLGİ', `Yeni anket başlatıldı: ${question}`);
    },
    [appendLog]
  );

  const handleAnnouncePollWinner = useCallback(async () => {
    const sorted = [...poll.options].sort((a, b) => b.votes - a.votes);
    const top = sorted[0];
    if (!top) return;
    await speakAnnouncement(
      `Anket sonuçlandı! "${poll.question}" anketinde ${top.votes} oyla kazanan seçenek: ${top.label}!`,
      false
    );
  }, [poll.options, poll.question, speakAnnouncement]);

  const handleResetPoll = useCallback(() => {
    setPoll((prev) => ({
      ...prev,
      options: prev.options.map((o) => ({ ...o, votes: 0 })),
    }));
  }, []);

  const handleDrawLuckyWinner = useCallback(
    async (list: string[]) => {
      const pool = list.filter(Boolean);
      if (pool.length === 0) return;
      const winner = pool[Math.floor(Math.random() * pool.length)];
      setLastLuckyWinner(winner);
      playSoundEffect('drum', settings.anonsVolume);
      await speakAnnouncement(
        `Şanslı dinleyici çekilişi yapıldı! Bugünün şanslı ismi: ${winner}! Tebrikler, istediğiniz bir şarkıyı armağan olarak isteyebilirsiniz!`,
        false
      );
    },
    [settings.anonsVolume, speakAnnouncement]
  );

  const advanceToNext = useCallback(
    async (recordHistory: boolean) => {
      if (advancingLockRef.current) return;
      advancingLockRef.current = true;

      try {
        const liveCurrent = currentTrackRef.current;
        const liveSettings = settingsRef.current;
        const liveStopped = isStoppedRef.current;

        if (preprepareTimerRef.current) {
          window.clearTimeout(preprepareTimerRef.current);
          preprepareTimerRef.current = null;
        }

        if (recordHistory && liveCurrent) {
          setHistory((prev) => [{ ...liveCurrent, addedAt: nowTimeStr() }, ...prev.slice(0, 49)]);
          if (
            liveCurrent.isPlaylistTrack &&
            liveCurrent.playlistId &&
            liveCurrent.playlistEntryUid &&
            liveSettings.removePlayedFromPlaylist !== false
          ) {
            const targetPlId = liveCurrent.playlistId;
            const targetEntryUid = liveCurrent.playlistEntryUid;
            const plIdx = playlistsRef.current.findIndex((p) => p.id === targetPlId);
            if (plIdx >= 0) {
              const targetPl = playlistsRef.current[plIdx];
              const removedPos = targetPl.tracks.findIndex((t) => t.uid === targetEntryUid);
              if (removedPos >= 0) {
                const remainingTracks = targetPl.tracks.filter((t) => t.uid !== targetEntryUid);
                const nextPlaylists = playlistsRef.current.map((p) =>
                  p.id === targetPlId ? { ...p, tracks: remainingTracks } : p
                );
                if (targetPl.tracks[removedPos]?.sourceType === 'local') {
                  const stillReferenced = nextPlaylists.some((p) =>
                    p.tracks.some((t) => t.uid === targetEntryUid)
                  );
                  if (!stillReferenced) {
                    void deleteLocalTrackBlob(targetEntryUid);
                  }
                }
                playlistsRef.current = nextPlaylists;
                setPlaylists(nextPlaylists);

                const curCursor = playlistCursorRef.current.get(targetPlId) ?? 0;
                const adjustedCursor =
                  remainingTracks.length === 0
                    ? 0
                    : removedPos < curCursor
                    ? Math.max(0, (curCursor - 1) % remainingTracks.length)
                    : curCursor % remainingTracks.length;
                setPlaylistCursor(targetPlId, adjustedCursor);

                if (prefetchedNextRef.current?.entryUid === targetEntryUid) {
                  prefetchedNextRef.current = null;
                }

                appendLog(
                  'BİLGİ',
                  `"${liveCurrent.sarkiAdi}" çalındı ve "${targetPl.name}" listesinden çıkarıldı (kalan: ${remainingTracks.length}).`
                );

                if (remainingTracks.length === 0 && liveSettings.activePlaylistId === targetPlId) {
                  const nextNonEmpty = nextPlaylists.find(
                    (p) =>
                      p.id !== targetPlId &&
                      p.tracks.length > 0 &&
                      !p.tracks.every((t) => t.isLiveStream)
                  );
                  if (nextNonEmpty) {
                    const rotatedSettings: BotSettings = {
                      ...settingsRef.current,
                      activePlaylistId: nextNonEmpty.id,
                      activeGenre: nextNonEmpty.genre,
                    };
                    settingsRef.current = rotatedSettings;
                    setSettings(rotatedSettings);
                    setPlaylistCursor(nextNonEmpty.id, 0);
                    appendLog(
                      'BAŞARILI',
                      `"${targetPl.name}" listesi tamamlandı — sıradaki "${nextNonEmpty.name}" listesine geçiliyor.`
                    );
                  }
                }
              }
            }
          }
        }

        if (!isBroadcastModuleEnabled(liveSettings.operationMode)) {
          interruptedStreamRef.current = null;
          prepreparedTransitionRef.current = null;
          hasPlayedFirstRef.current = false;
          currentTrackRef.current = null;
          setCurrentTrack(null);
          isPlayingRef.current = false;
          setIsPlaying(false);
          isAnnouncingRef.current = false;
          setIsAnnouncing(false);
          setAudioPlaybackState('idle');
          elapsedSecondsRef.current = 0;
          setElapsedSeconds(0);
          setTotalSeconds(0);
          return;
        }

        // Wait briefly for any in-flight background announcement/pre-synth for liveCurrent so finished Song #2 audio isn't discarded
        const activePrep = prepreparePromiseRef.current;
        if (
          recordHistory &&
          liveCurrent &&
          !liveStopped &&
          !liveCurrent.isLiveStream &&
          liveSettings.sesAnonsDurumu &&
          activePrep &&
          activePrep.uid === liveCurrent.uid
        ) {
          await Promise.race([
            activePrep.promise.catch(() => undefined),
            new Promise<void>((r) =>
              window.setTimeout(r, liveSettings.announcementBedEnabled ? 14_000 : 4500)
            ),
          ]);
        }

        // 1. Resolve the upcoming track FIRST so transitions know both finished Song N and upcoming Song N+1
        let resolvedNext: TrackItem | null = null;
        let nextFromQueue = false;
        let nextRestQueue: TrackItem[] = [];

        if (queueRef.current.length > 0) {
          prefetchedAutoDjRef.current = null;
          const [next, ...rest] = queueRef.current;
          resolvedNext = next;
          nextFromQueue = true;
          nextRestQueue = rest;
          queueRef.current = rest;
          setQueue(rest);
        } else if (!liveStopped && interruptedStreamRef.current) {
          const resumed = interruptedStreamRef.current;
          interruptedStreamRef.current = null;
          appendLog(
            'BAŞARILI',
            resumed.track.isLiveStream
              ? `İstek sona erdi — "${resumed.track.baslik}" canlı yayın akışına anons tekrarı olmadan devam ediliyor.`
              : `İstek sona erdi — "${resumed.track.baslik}" ${resumed.resumeAtSeconds}. saniyeden anons tekrarı olmadan devam ediyor.`
          );
          resolvedNext = {
            ...resumed.track,
            uid: makeId(),
            resumeAtSeconds: resumed.track.isLiveStream ? 0 : resumed.resumeAtSeconds,
            immediateStartNotified: true,
            skipAnnouncement: true,
          };
        } else if (liveSettings.otomatikDevam && !liveStopped) {
          resolvedNext = await resolveAutoNextTrack(true);
        }

        const rawTimingMode = liveSettings.anonsTimingMode || 'before';
        const effectiveTimingMode = liveSettings.announcementBedEnabled
          ? rawTimingMode === 'overlay'
            ? 'before'
            : rawTimingMode
          : rawTimingMode;
        // Hold between tracks ONLY when Fon Müziği is active; when Fon Müziği is OFF, start next track immediately with zero silence
        const mustHoldBetween = Boolean(liveSettings.announcementBedEnabled);

        const nextTrackKey = resolvedNext
          ? (resolvedNext.videoId || resolvedNext.localUrl || resolvedNext.directAudioUrl || resolvedNext.sorgu || resolvedNext.baslik || '').toLowerCase()
          : '__none__';

        const runTransitionAnnouncement = async (
          prepreparedOverride?: typeof prepreparedTransitionRef.current
        ) => {
          if (!liveCurrent || !liveSettings.sesAnonsDurumu || liveExclusiveLockActiveRef.current) return;
          if (resolvedNext?.skipAnnouncement) return;

          const cached =
            prepreparedOverride !== undefined ? prepreparedOverride : prepreparedTransitionRef.current;
          if (prepreparedOverride === undefined) {
            prepreparedTransitionRef.current = null;
          }
          const cacheMatches =
            cached &&
            cached.endedTrackUid === liveCurrent.uid &&
            cached.nextTrackKey === nextTrackKey;

          if (liveSettings.podcastOnDeskEnabled) {
            const cfg = podcastConfigRef.current;
            const interval = Math.max(1, liveSettings.podcastAnnounceEveryNSongs || 1);
            const isPriorityReq =
              Boolean(resolvedNext?.armagan) ||
              Boolean(resolvedNext && !resolvedNext.isAutoDj && !resolvedNext.isPlaylistTrack);
            let shouldSpeakPodcast = interval === 1 || isPriorityReq;
            if (!shouldSpeakPodcast) {
              podcastTrackCountRef.current += 1;
              if (podcastTrackCountRef.current >= interval) {
                podcastTrackCountRef.current = 0;
                shouldSpeakPodcast = true;
              }
            }
            if (!shouldSpeakPodcast) return;

            const currentPodKey = `${cfg.mode}:${cfg.host1Voice}:${cfg.host2Voice}:${cfg.soloSpeakerTarget}`;
            if (
              cacheMatches &&
              cached.engineKind === 'podcast' &&
              cached.audioBase64 &&
              cached.usedPodcastKey === currentPodKey
            ) {
              setActiveAnonsText(cached.scriptText);
              appendLog(
                'ANONS',
                `${cfg.mode === 'duo' ? `${cfg.host1Name} & ${cfg.host2Name}` : cfg.host1Name} Hazır Podcast Geçişi`
              );
              const lockCachedPodcast =
                !liveSettings.announcementBedEnabled &&
                (liveSettings.introBedRewindEnabled !== false || cfg.duckStudioMusic);
              if (lockCachedPodcast) {
                acquireIntroDuckLock();
              } else if (cfg.duckStudioMusic) {
                speechActiveCountRef.current += 1;
                isAnnouncingRef.current = true;
                setIsAnnouncing(true);
                clampAudioToDuckedNow();
              }
              setIsPodcastPlayingOnAir(true);
              try {
                if (
                  cached.sfxCue &&
                  cached.sfxCue !== 'none' &&
                  liveSettings.autoSfxInBroadcast !== false
                ) {
                  handleTriggerSoundEffect(cached.sfxCue as SoundEffectType);
                }
                await playPreSynthesizedAudio({
                  audioBase64: cached.audioBase64,
                  mimeType: cached.mimeType || 'audio/wav',
                  volume: liveSettings.anonsVolume,
                  withJingle: liveSettings.jingleEnabled,
                  forwardToBroadcaster: Boolean(cfg.forwardToTransmitter && broadcastLiveRef.current),
                });
              } finally {
                setIsPodcastPlayingOnAir(false);
                if (lockCachedPodcast) {
                  releaseIntroDuckLockAndRewind(true);
                } else if (cfg.duckStudioMusic) {
                  speechActiveCountRef.current = Math.max(0, speechActiveCountRef.current - 1);
                  if (speechActiveCountRef.current === 0 && introDuckLockCountRef.current === 0) {
                    isAnnouncingRef.current = false;
                    setIsAnnouncing(false);
                  }
                }
              }
              justSpokeAfterRef.current = true;
              return;
            }

            if (cacheMatches && cached.engineKind === 'podcast' && cached.scriptText) {
              await handleSynthesizePodcastAudio(cached.scriptText, true, cfg.mode, {
                holdAndResumeCurrent: false,
              });
              justSpokeAfterRef.current = true;
              return;
            }

            await runAutoPodcastForTrackRef.current(liveCurrent, {
              isOutro: true,
              upcomingTrack: resolvedNext,
              timingMode: effectiveTimingMode,
              holdAndResumeCurrent: false,
            });
            justSpokeAfterRef.current = true;
            return;
          }

          // Non-Podcast modes (Gem AI or FM DJ)
          const isGemAll = liveSettings.anonsEngineMode === 'gem_all';
          const autoGemN = autoGemEveryNSongsRef.current || 0;
          let shouldSpeakGem = false;
          if (isGemAll || autoGemN === 1) {
            shouldSpeakGem = true;
          } else if (autoGemN > 1) {
            gemTrackCountRef.current += 1;
            if (gemTrackCountRef.current >= autoGemN) {
              gemTrackCountRef.current = 0;
              shouldSpeakGem = true;
            }
          }

          const targetForSchedule = resolvedNext || liveCurrent;
          const isBackgroundNext = Boolean(
            (targetForSchedule.isPlaylistTrack || targetForSchedule.isAutoDj) &&
              !targetForSchedule.armagan
          );
          let shouldSpeakThisTurn = true;
          if (isBackgroundNext && !shouldSpeakGem && resolvedNext) {
            autoPlaylistPlayCountRef.current += 1;
            const plInterval = Math.max(1, liveSettings.playlistAnonsInterval || 1);
            if ((autoPlaylistPlayCountRef.current - 1) % plInterval !== 0) {
              shouldSpeakThisTurn = false;
            }
          }
          if (!shouldSpeakThisTurn) return;

          if (
            cacheMatches &&
            (cached.engineKind === 'dj' || cached.engineKind === 'gem') &&
            cached.scriptText
          ) {
            recentAnnouncementsRef.current = [
              cached.scriptText,
              ...recentAnnouncementsRef.current,
            ].slice(0, 12);
            setActiveAnonsText(cached.scriptText);
            appendLog('ANONS', `Şarkı Geçiş Anonsu: ${cached.scriptText}`);
            lastVoicePresentationAtRef.current = Date.now();
            if (cached.audioBase64) {
              speechActiveCountRef.current += 1;
              isAnnouncingRef.current = true;
              setIsAnnouncing(true);
              try {
                if (cached.isDedication && liveSettings.jingleEnabled) {
                  playSoundEffect('dedication', liveSettings.anonsVolume);
                }
                await playPreSynthesizedAudio({
                  audioBase64: cached.audioBase64,
                  mimeType: cached.mimeType || 'audio/wav',
                  volume: liveSettings.anonsVolume,
                  withJingle: !cached.isDedication && liveSettings.jingleEnabled,
                  forwardToBroadcaster: broadcastLiveRef.current,
                });
              } finally {
                speechActiveCountRef.current = Math.max(0, speechActiveCountRef.current - 1);
                if (speechActiveCountRef.current === 0) {
                  isAnnouncingRef.current = false;
                  setIsAnnouncing(false);
                }
              }
            } else {
              await speakAnnouncement(
                cached.scriptText,
                false,
                Boolean(cached.isDedication),
                cached.djStyle || liveSettings.djStyle,
                cached.voiceName
              );
            }
            justSpokeAfterRef.current = true;
            return;
          }

          if (shouldSpeakGem) {
            await runAutoGemForTrackRef.current(resolvedNext || liveCurrent, {
              endedTrack: liveCurrent,
              upcomingTrack: resolvedNext,
              timingMode: effectiveTimingMode,
              holdAndResumeCurrent: false,
            });
            lastVoicePresentationAtRef.current = Date.now();
            justSpokeAfterRef.current = true;
            return;
          }

          const endedClean = cleanLobbySongLabel(liveCurrent.sanatci, liveCurrent.sarkiAdi);
          const targetTrack = resolvedNext || liveCurrent;
          const recentFeed = lobbyChatFeedRef.current.slice(0, 5);
          const chatUsers = Array.from(
            new Set(
              recentFeed
                .map((m) => cleanLobbyNickname(m.user, ''))
                .filter((u) => Boolean(u) && u.toLowerCase() !== 'lobi' && u.toLowerCase() !== 'misafir')
            )
          ).slice(0, 4);
          const activeGem =
            gemsRef.current.find((g) => g.id === activeGemIdRef.current) || gemsRef.current[0];
          const awarenessNow = resolveBroadcastAwareness();
          const presentation = await composeRichSongPresentation({
            track: targetTrack,
            anons,
            isFirst: false,
            smartEnabled: liveSettings.smartSongAnnouncement,
            aiSongAnonsEnabled: liveSettings.aiSongAnonsEnabled,
            stationName: liveSettings.radyoAdi || 'İmaj FM',
            humorEnabled: liveSettings.lobbyAiHumorEnabled !== false,
            recentLobbyUsers: chatUsers,
            recentChatSnippet: recentFeed
              .slice(0, 3)
              .map((m) => `${cleanLobbyNickname(m.user, 'Üye')}: ${m.text.slice(0, 50)}`)
              .join(' | '),
            recentLobbyChat: recentFeed.map((m) => ({
              user: cleanLobbyNickname(m.user, 'Üye'),
              text: m.text.slice(0, 90),
            })),
            recentAnnouncements: recentAnnouncementsRef.current,
            endedTrackTitle: endedClean,
            timingMode: effectiveTimingMode,
            isSoloEnding: !resolvedNext,
            broadcasterOnAir: awarenessNow.broadcasterOnAir,
            isPlaylistTransition: Boolean(targetTrack.isPlaylistTrack || targetTrack.isAutoDj),
            gemName: activeGem?.name,
            gemRole: activeGem?.role,
            emotionTone: activeGem?.emotionTone,
            dialectStyle: activeGem?.dialectStyle,
            fastMode: liveSettings.voiceEngine === 'edge_neural',
          });
          recentAnnouncementsRef.current = [
            presentation.script,
            ...recentAnnouncementsRef.current,
          ].slice(0, 12);
          appendLog('ANONS', `Şarkı Geçiş Anonsu: ${presentation.script}`);
          lastVoicePresentationAtRef.current = Date.now();
          await speakAnnouncement(
            presentation.script,
            false,
            Boolean(resolvedNext?.armagan),
            liveSettings.smartSongAnnouncement
              ? getGenreDjStyle(targetTrack, liveSettings.djStyle)
              : liveSettings.djStyle
          );
          justSpokeAfterRef.current = true;
        };

        if (
          recordHistory &&
          liveCurrent &&
          !liveStopped &&
          !liveCurrent.isLiveStream &&
          !liveExclusiveLockActiveRef.current
        ) {
          const prepreparedSnap = prepreparedTransitionRef.current;
          prepreparedTransitionRef.current = null;
          if (mustHoldBetween || !resolvedNext) {
            holdStudioAudioForAnnouncement();
            try {
              await runTransitionAnnouncement(prepreparedSnap);
            } catch (err) {
              appendLog(
                'UYARI',
                `Geçiş anonsu atlandı, yayın sıradaki şarkıyla devam ediyor: ${
                  err instanceof Error ? err.message : 'Anons hatası'
                }`
              );
            }
            if (isStoppedRef.current) {
              if (speechActiveCountRef.current === 0 && introDuckLockCountRef.current === 0) {
                isAnnouncingRef.current = false;
                setIsAnnouncing(false);
              }
              return;
            }
          } else if (resolvedNext) {
            // Fon Müziği OFF: Snapshot taken BEFORE startTrackPlayback wipes prepreparedTransitionRef!
            const isShortClip = resolvedNext.saniye > 0 && resolvedNext.saniye <= 35;
            const useIntroBedRewind =
              liveSettings.introBedRewindEnabled !== false &&
              !resolvedNext.isLiveStream &&
              !isShortClip &&
              liveSettings.sesAnonsDurumu &&
              !resolvedNext.skipAnnouncement;

            if (useIntroBedRewind) {
              // Strictly lock ducking BEFORE playback begins so volume stays at 13% across DJ, solo/duo Podcast & Oto-Gem until completely done
              acquireIntroDuckLock();
              await startTrackPlayback({ ...resolvedNext, skipAnnouncement: true });
              clampAudioToDuckedNow();
              const introSessionId = playSessionRef.current;
              void prefetchNextPlaylistEntry();
              const safetyTimeoutMs = liveSettings.podcastOnDeskEnabled ? 180_000 : 60_000;
              void (async () => {
                let introSafetyTimer: number | null = null;
                try {
                  await Promise.race([
                    runTransitionAnnouncement(prepreparedSnap),
                    new Promise<void>((resolve) => {
                      introSafetyTimer = window.setTimeout(resolve, safetyTimeoutMs);
                    }),
                  ]);
                } catch {
                  // keep playing smoothly even if announcement fails
                } finally {
                  if (introSafetyTimer !== null) {
                    window.clearTimeout(introSafetyTimer);
                    introSafetyTimer = null;
                  }
                  const stillSameTrack =
                    playSessionRef.current === introSessionId && !isStoppedRef.current;
                  releaseIntroDuckLockAndRewind(stillSameTrack);
                }
              })();
              return;
            }

            await startTrackPlayback({ ...resolvedNext, skipAnnouncement: true });
            void prefetchNextPlaylistEntry();
            void runTransitionAnnouncement(prepreparedSnap).catch(() => {});
            return;
          }
        }

        if (!recordHistory && liveCurrent && !liveCurrent.isLiveStream && historyRef.current.length === 0 && elapsedSecondsRef.current < 2) {
          // Very first opening track errored before audible playback; keep Song-1 silent start intact
          hasPlayedFirstRef.current = false;
        }

        if (resolvedNext) {
          const preserveOpeningSilence = !hasPlayedFirstRef.current;
          await startTrackPlayback(
            preserveOpeningSilence ? resolvedNext : { ...resolvedNext, skipAnnouncement: true }
          );
          if ((!nextFromQueue || nextRestQueue.length === 0) && liveSettings.otomatikDevam) {
            void prefetchNextPlaylistEntry();
          }
          return;
        }

        hasPlayedFirstRef.current = false;
        prepreparedTransitionRef.current = null;
        currentTrackRef.current = null;
        setCurrentTrack(null);
        isPlayingRef.current = false;
        setIsPlaying(false);
        if (speechActiveCountRef.current === 0) {
          isAnnouncingRef.current = false;
          setIsAnnouncing(false);
        }
        setAudioPlaybackState('idle');
        elapsedSecondsRef.current = 0;
        setElapsedSeconds(0);
        setTotalSeconds(0);

        if (!liveSettings.otomatikDevam) {
          const emptyText = formatAnons(anons.kuyruk_bos, {});
          setActiveAnonsText(emptyText);
          appendLog('BİLGİ', emptyText);
        }
      } finally {
        advancingLockRef.current = false;
      }
    },
    [
      acquireIntroDuckLock,
      anons,
      appendLog,
      clampAudioToDuckedNow,
      cleanLobbySongLabel,
      handleSynthesizePodcastAudio,
      handleTriggerSoundEffect,
      holdStudioAudioForAnnouncement,
      prefetchNextPlaylistEntry,
      releaseIntroDuckLockAndRewind,
      resolveAutoNextTrack,
      resolveBroadcastAwareness,
      speakAnnouncement,
      startTrackPlayback,
    ]
  );

  const handleSkip = useCallback(async () => {
    if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
      appendLog('BİLGİ', '[Sohbet Modu] Parça atlama kapalı.');
      return;
    }
    speakGenerationRef.current += 1;
    stopActiveAnnouncement();
    setIsPodcastPlayingOnAir(false);
    forceResetIntroDuckLock();
    isStoppedRef.current = false;
    setIsStopped(false);
    const skipText = formatAnons(anons.sarki_atlandi, {});
    setActiveAnonsText(skipText);
    appendLog('ANONS', skipText);
    await advanceToNext(Boolean(currentTrackRef.current));
  }, [advanceToNext, anons.sarki_atlandi, appendLog, forceResetIntroDuckLock]);

  const handleStop = useCallback(() => {
    playSessionRef.current += 1;
    speakGenerationRef.current += 1;
    if (preprepareTimerRef.current) {
      window.clearTimeout(preprepareTimerRef.current);
      preprepareTimerRef.current = null;
    }
    preprepareEpochRef.current += 1;
    prepreparedTransitionRef.current = null;
    prefetchedAutoDjRef.current = null;
    hasPlayedFirstRef.current = false;
    stopActiveAnnouncement();
    setIsPodcastPlayingOnAir(false);
    forceResetIntroDuckLock();
    isPlayingRef.current = false;
    setIsPlaying(false);
    isStoppedRef.current = true;
    setIsStopped(true);
    setAudioPlaybackState('idle');
    try {
      playerRef.current?.pauseVideo();
      localAudioRef.current?.pause();
    } catch {
      // ignore
    }
    appendLog('BİLGİ', 'Çalma durduruldu (!dur).');
  }, [appendLog, forceResetIntroDuckLock]);

  const handleChangeOperationMode = useCallback(
    (nextMode: AppOperationMode) => {
      const prevMode = resolveOperationMode(settingsRef.current.operationMode);
      if (prevMode === nextMode) return;

      updateSettings({ operationMode: nextMode });

      if (nextMode === 'sohbet') {
        playSessionRef.current += 1;
        speakGenerationRef.current += 1;
        if (preprepareTimerRef.current) {
          window.clearTimeout(preprepareTimerRef.current);
          preprepareTimerRef.current = null;
        }
        preprepareEpochRef.current += 1;
        prepreparedTransitionRef.current = null;
        prefetchedAutoDjRef.current = null;
        hasPlayedFirstRef.current = false;
        interruptedStreamRef.current = null;
        stopActiveAnnouncement();
        setIsPodcastPlayingOnAir(false);
        forceResetIntroDuckLock();
        isPlayingRef.current = false;
        setIsPlaying(false);
        isStoppedRef.current = true;
        setIsStopped(true);
        setAudioPlaybackState('idle');
        currentTrackRef.current = null;
        setCurrentTrack(null);
        elapsedSecondsRef.current = 0;
        setElapsedSeconds(0);
        setTotalSeconds(0);
        try {
          playerRef.current?.pauseVideo();
          localAudioRef.current?.pause();
        } catch {
          // ignore
        }
        if (broadcastLiveRef.current) {
          void handleStopBroadcast();
        }
        appendLog(
          'BAŞARILI',
          'Mod değiştirildi: Sadece Sohbet Modu aktif (müzik, şarkı istekleri ve sesli anonslar kapatıldı).'
        );
      } else if (nextMode === 'yayin') {
        if (lastMentionTimerRef.current) {
          window.clearTimeout(lastMentionTimerRef.current);
          lastMentionTimerRef.current = null;
        }
        mentionQueueRef.current = [];
        appendLog(
          'BAŞARILI',
          'Mod değiştirildi: Sadece Yayın Modu aktif (lobiye yazı gönderimi kapatıldı, müzik ve anonslar aktif).'
        );
      } else {
        appendLog(
          'BAŞARILI',
          'Mod değiştirildi: Yayın + Sohbet Modu aktif (hem radyo yayını hem lobi sohbeti birlikte çalışıyor).'
        );
      }
    },
    [appendLog, handleStopBroadcast, updateSettings]
  );

  const handleResume = useCallback(async () => {
    if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
      appendLog('UYARI', '[Sohbet Modu] Yayın başlatmak için Yayın veya Yayın + Sohbet moduna geçin.');
      return;
    }
    unlockAudioPlayback();
    setBackgroundAudioKeepAlive(true);
    isStoppedRef.current = false;
    setIsStopped(false);

    if (resumeInFlightRef.current) return;
    resumeInFlightRef.current = true;
    setIsStartingBroadcast(true);

    try {
      if (currentTrackRef.current) {
        hasPlayedFirstRef.current = true;
        const cur = currentTrackRef.current;
        const deckWasErroredOrEmpty =
          audioPlaybackStateRef.current === 'error' ||
          (!localAudioRef.current?.src && !cur.videoId);

        if (deckWasErroredOrEmpty) {
          await startTrackPlayback({
            ...cur,
            uid: cur.uid || makeId(),
            skipAnnouncement: true,
          });
          return;
        }

        isPlayingRef.current = true;
        setIsPlaying(true);
        setAudioUnlockTick((t) => t + 1);
        try {
          const isLockedAudioOnly = Boolean(
            cur.sourceType === 'local' ||
              cur.sourceType === 'direct' ||
              cur.directAudioSource === 'spotify' ||
              (localAudioRef.current && localAudioRef.current.src && !cur.videoId)
          );
          if (isLockedAudioOnly || (localAudioRef.current && localAudioRef.current.src && !showVideoRef.current)) {
            playerRef.current?.pauseVideo?.();
            if (localAudioRef.current && localAudioRef.current.src) {
              localAudioRef.current.muted = Boolean(settingsRef.current.programMuted);
              localAudioRef.current.play().catch(() => {});
            }
          } else if (playerRef.current && cur.videoId) {
            localAudioRef.current?.pause?.();
            if (!settingsRef.current.programMuted) {
              playerRef.current.unMute?.();
            }
            const st = playerRef.current.getPlayerState?.();
            if (st === -1 || st === 5) {
              const sec = Math.floor(cur.resumeAtSeconds || 0);
              playerRef.current.loadVideoById(sec > 1 ? { videoId: cur.videoId, startSeconds: sec } : cur.videoId);
            } else {
              playerRef.current.playVideo?.();
            }
          }
        } catch {
          // ignore
        }
        appendLog('BİLGİ', 'Yayın devam ettiriliyor.');
      } else if (queueRef.current.length > 0) {
        const [next, ...rest] = queueRef.current;
        queueRef.current = rest;
        setQueue(rest);
        await startTrackPlayback(next);
      } else {
        if (!settingsRef.current.otomatikDevam) {
          updateSettings({ otomatikDevam: true });
        }
        if (autoDjLockRef.current) {
          const waitStart = Date.now();
          while (autoDjLockRef.current && Date.now() - waitStart < 3000) {
            await new Promise<void>((r) => window.setTimeout(r, 100));
          }
        }
        const ok = await triggerAutoDj(true, false);
        if (!ok && !isStoppedRef.current) {
          const welcome = formatAnons(anons.hosgeldiniz, {});
          await speakAnnouncement(welcome, false);
        }
      }
    } finally {
      resumeInFlightRef.current = false;
      setIsStartingBroadcast(false);
    }
  }, [anons.hosgeldiniz, appendLog, speakAnnouncement, startTrackPlayback, triggerAutoDj, updateSettings]);

  const handleTogglePlay = useCallback(() => {
    if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
      appendLog('UYARI', '[Sohbet Modu] Müzik oynatıcı Sohbet Modunda kapalıdır.');
      return;
    }
    unlockAudioPlayback();
    if (isPlayingRef.current || isAnnouncingRef.current) {
      handleStop();
      isStoppedRef.current = true;
      setIsStopped(true);
      setAudioPlaybackState('paused');
      appendLog('BİLGİ', 'Yayın duraklatıldı.');
    } else {
      void handleResume();
    }
  }, [appendLog, handleResume, handleStop]);

  const handleClearQueue = useCallback(() => {
    playSessionRef.current += 1;
    speakGenerationRef.current += 1;
    if (preprepareTimerRef.current) {
      window.clearTimeout(preprepareTimerRef.current);
      preprepareTimerRef.current = null;
    }
    preprepareEpochRef.current += 1;
    prepreparedTransitionRef.current = null;
    prefetchedAutoDjRef.current = null;
    hasPlayedFirstRef.current = false;
    speechActiveCountRef.current = 0;
    isAnnouncingRef.current = false;
    interruptedStreamRef.current = null;
    stopActiveAnnouncement();
    queueRef.current = [];
    setQueue([]);
    currentTrackRef.current = null;
    setCurrentTrack(null);
    isPlayingRef.current = false;
    setIsPlaying(false);
    setAudioPlaybackState('idle');
    setIsPodcastPlayingOnAir(false);
    setIsAnnouncing(false);
    elapsedSecondsRef.current = 0;
    setElapsedSeconds(0);
    setTotalSeconds(0);
    appendLog('BİLGİ', 'Kuyruk tamamen temizlendi (!temizle).');
  }, [appendLog]);

  const handlePlayTrackNow = useCallback(
    async (uid: string) => {
      if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
        appendLog('UYARI', '[Sohbet Modu] Parça çalınmadı.');
        return;
      }
      const target = queueRef.current.find((item) => item.uid === uid);
      if (!target) return;
      if (currentTrackRef.current) {
        const prev = currentTrackRef.current;
        setHistory((h) => [{ ...prev, addedAt: nowTimeStr() }, ...h.slice(0, 49)]);
      }
      setQueue((prev) => {
        const next = prev.filter((item) => item.uid !== uid);
        queueRef.current = next;
        return next;
      });
      await startTrackPlayback(target);
    },
    [appendLog, startTrackPlayback]
  );

  const handleRemoveTrack = useCallback((uid: string) => {
    setQueue((prev) => prev.filter((item) => item.uid !== uid));
  }, []);

  const handleMoveTrack = useCallback((index: number, direction: -1 | 1) => {
    setQueue((prev) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return copy;
    });
  }, []);

  const handleManagementCommand = useCallback(
    async (rawCmd: string, sender?: string, isManualTrigger = false): Promise<boolean> => {
      const trimmed = rawCmd.trim();
      const cmd = trimmed.toLowerCase();
      const actor = sender || settings.varsayilanKullanici;
      const opMode = resolveOperationMode(settingsRef.current.operationMode);
      const broadcastEnabled = isBroadcastModuleEnabled(opMode);
      const lobbyChatEnabled = isLobbyChatModuleEnabled(opMode);

      if (cmd === '!dur') {
        handleStop();
        return true;
      }
      if (cmd === '!devam') {
        if (!broadcastEnabled) {
          appendLog('BİLGİ', '[Sohbet Modu] !devam komutu devre dışı.');
          return true;
        }
        await handleResume();
        return true;
      }
      if (cmd === '!atla' || cmd === '!gec' || cmd === '!geç' || cmd === '!sonraki') {
        if (!broadcastEnabled) {
          appendLog('BİLGİ', `[Sohbet Modu] ${cmd} komutu devre dışı.`);
          return true;
        }
        await handleSkip();
        return true;
      }
      if (cmd === '!temizle') {
        handleClearQueue();
        return true;
      }
      const getRealLobbyActor = (raw?: string): string | undefined => {
        const c = cleanLobbyNickname(raw || '', '');
        if (!c || ['lobi', 'misafir', 'lobimisafiri'].includes(normalizeTurkishLower(c))) {
          return undefined;
        }
        return c;
      };
      const realSenderTag = getRealLobbyActor(sender);
      const realActorTag = getRealLobbyActor(actor);

      if (cmd === '!calan' || cmd === '!çalan' || cmd === '!ne' || cmd === '!sarki' || cmd === '!şarkı') {
        const active = currentTrackRef.current;
        const msg = !broadcastEnabled
          ? 'Şu an sadece Sohbet Modu aktif — müzik yayını kapalı.'
          : active
          ? `Şu an yayında: "${active.sanatci} - ${active.sarkiAdi}" (İsteyen: ${active.kullanici}) · ${settingsRef.current.radyoAdi}`
          : 'Şu an aktif çalan bir şarkı yok.';
        appendLog('BAŞARILI', msg);
        void sendLobbyReply(realSenderTag ? `@${realSenderTag} ${msg}` : msg, realSenderTag, 'now_playing_info');
        return true;
      }
      if (cmd === '!yardim' || cmd === '!yardım' || cmd === '!komutlar' || cmd === '!help') {
        const botTag = resolveEffectiveBotName(
          settingsRef.current.lobbyBotName,
          bridgeHeartbeatRef.current.activeNick
        );
        const awarenessNow = resolveBroadcastAwareness();
        const reqSnippet = !broadcastEnabled || awarenessNow.broadcasterOnAir ? '' : '!çal <şarkı> · ';
        const mentionHint = botTag ? `@${botTag} sohbet · ` : '';
        const helpMsg =
          `${mentionHint}${reqSnippet}!kelimeüret · !kelime · !şiir · !çay @kişi · !kahve · !aşkölçer @kişi · !gününsözü · !kapak · !mod <kişilik> · !düello · !zar · !puan`;
        appendLog('BAŞARILI', helpMsg);
        void sendLobbyReply(realSenderTag ? `@${realSenderTag} ${helpMsg}` : helpMsg, realSenderTag, 'help');
        return true;
      }
      if (cmd === '!sıra' || cmd === '!sira') {
        const actorPrefix = realSenderTag ? `@${realSenderTag} ` : '';
        const awarenessNow = resolveBroadcastAwareness();
        if (!broadcastEnabled) {
          void sendLobbyReply(
            `${actorPrefix}Şu an sadece Sohbet Modu aktif; müzik istek sırası kapalı. Sohbete devam edebiliriz! · ${settingsRef.current.radyoAdi}`,
            realSenderTag,
            'queue_empty'
          );
          return true;
        }
        if (queue.length === 0) {
          const emptyMsg = formatAnons(anons.kuyruk_bos, {});
          appendLog('BAŞARILI', emptyMsg);
          setActiveAnonsText(emptyMsg);
          void sendLobbyReply(
            awarenessNow.broadcasterOnAir
              ? `${actorPrefix}Şu an canlı yayıncı mikrofon başında; keyifli oyunlar! · ${settingsRef.current.radyoAdi}`
              : `${actorPrefix}Sırada bekleyen istek yok, hemen "!çal Şarkı" yazabilirsiniz! · ${settingsRef.current.radyoAdi}`,
            realSenderTag,
            'queue_empty'
          );
        } else {
          const listText = queue
            .slice(0, 4)
            .map((s, i) => `${i + 1}. ${cleanLobbySongLabel('', s.sarkiAdi)} (${s.kullanici})`)
            .join(' · ');
          appendLog('BAŞARILI', `Sırada ${queue.length} şarkı var: ${listText}`);
          void sendLobbyReply(
            `${actorPrefix}Sırada ${queue.length} parça var: ${listText} · ${settingsRef.current.radyoAdi} iyi dinlemeler diler!`,
            realSenderTag,
            'queue_list'
          );
        }
        return true;
      }
      if (cmd === '!zar' || cmd === 'zar at') {
        if (!lobbyChatEnabled) {
          appendLog('BİLGİ', '[Yayın Modu] Sohbet oyunu (!zar) kapalı.');
          return true;
        }
        const d1 = Math.floor(Math.random() * 6) + 1;
        const d2 = Math.floor(Math.random() * 6) + 1;
        const isDouble = d1 === d2;
        const pts = isDouble ? 6 : 2;
        if (realActorTag) touchListenerProfile(realActorTag, { pointsDelta: pts });
        const prefix = realActorTag ? `@${realActorTag} ` : '';
        const diceMsg = `${prefix}Zarlar atıldı: ${d1} - ${d2}${isDouble ? ' (ÇİFT ŞANS!)' : ''} (Toplam ${d1 + d2}, +${pts} puan) · ${settingsRef.current.radyoAdi} bol şans diler! 🎲`;
        appendLog('BAŞARILI', diceMsg);
        void sendLobbyReply(diceMsg, realActorTag, 'dice');
        if (isDouble && settingsRef.current.sesAnonsDurumu && !isAnnouncingRef.current) {
          void speakAnnouncement(
            `Tebrikler ${realActorTag || 'dostum'}, masada ${d1} ${d2} çift attın! Şansın daim olsun, iyi dinlemeler.`,
            false,
            false,
            undefined,
            undefined,
            false
          );
        }
        return true;
      }
      if (cmd === '!sans' || cmd === '!şans' || cmd === 'şansım') {
        const tiles = ['Sarı 7', 'Kırmızı 13', 'Mavi Okey', 'Siyah 1', 'Kırmızı 11', 'Mavi 8', 'Sarı 10'];
        const tile = tiles[Math.floor(Math.random() * tiles.length)];
        const pct = 72 + Math.floor(Math.random() * 28);
        if (realActorTag) touchListenerProfile(realActorTag, { pointsDelta: 2 });
        const prefix = realActorTag ? `@${realActorTag} ` : '';
        const luckMsg = `${prefix}Günün uğurlu okey taşı: ${tile} · Masa şansın: %${pct} · ${settingsRef.current.radyoAdi} iyi oyunlar diler! 🍀`;
        appendLog('BAŞARILI', luckMsg);
        void sendLobbyReply(luckMsg, realActorTag, 'luck');
        return true;
      }
      if (cmd === '!alkis' || cmd === '!alkış' || cmd === 'alkış') {
        handleTriggerSoundEffect('applause');
        if (realActorTag) touchListenerProfile(realActorTag, { pointsDelta: 2 });
        const prefix = realActorTag ? `@${realActorTag} ` : '';
        const clapMsg = `${prefix}tüm lobiye ve canlı yayına kocaman alkış gönderdi! 👏 · ${settingsRef.current.radyoAdi}`;
        appendLog('BAŞARILI', clapMsg);
        void sendLobbyReply(clapMsg, realActorTag, 'applause');
        return true;
      }
      if (cmd === '!puan' || cmd === '!profil' || cmd === '!ben') {
        const prefix = realActorTag ? `@${realActorTag} ` : '';
        const p = realActorTag ? listenerProfilesRef.current[normalizeTurkishLower(realActorTag)] : undefined;
        const summary = p
          ? `${prefix}Profilin · Puan: ${p.points} · İstek: ${p.requestCount} · Sohbet: ${p.chatCount}${p.aiNote ? ` · DJ Notu: ${p.aiNote}` : ''}`
          : `${prefix}Henüz kaydın yeni açıldı, sohbet ve isteklerle puan toplayabilirsin!`;
        appendLog('BAŞARILI', summary);
        void sendLobbyReply(summary, realActorTag, 'profile');
        return true;
      }
      if (cmd === '!hafiza' || cmd === '!hafıza' || cmd === '!hatirla' || cmd === '!hatırla') {
        const p = realActorTag ? listenerProfilesRef.current[normalizeTurkishLower(realActorTag)] : undefined;
        const card = buildMemorySummaryCard(
          p,
          realActorTag || 'dostum',
          !broadcastEnabled
        );
        const msg = realActorTag ? `@${realActorTag} ${card}` : card;
        appendLog('BAŞARILI', msg);
        void sendLobbyReply(msg, realActorTag, 'profile');
        return true;
      }
      if (cmd === '!top' || cmd === '!liderler') {
        const topList = Object.values(listenerProfilesRef.current)
          .sort((a, b) => b.points - a.points)
          .slice(0, 3);
        const topText =
          topList.length > 0
            ? `🏆 ${settingsRef.current.radyoAdi} Müdavim Liderleri: ${topList
                .map((p, i) => `${i + 1}. @${p.name} (${p.points}p)`)
                .join(' · ')}`
            : 'Henüz puan tablosu oluşmadı — ilk isteği sen yap!';
        appendLog('BAŞARILI', topText);
        void sendLobbyReply(topText, realActorTag, 'leaderboard');
        return true;
      }
      if (cmd === '!düello' || cmd === '!duello' || cmd.startsWith('!düello ') || cmd.startsWith('!duello ')) {
        const challenger = realActorTag || 'Oyuncu';
        const challengerTag = realActorTag ? `@${realActorTag}` : challenger;
        const rawOpponent = trimmed.replace(/^!d[üu]ello\s*/i, '').replace(/^@+/, '').trim();
        const opponent = rawOpponent ? cleanLobbyNickname(rawOpponent, 'Masa Rakibi') : 'Masa Botu';
        const colors = ['Sarı', 'Kırmızı', 'Mavi', 'Siyah'];
        const drawTile = () => {
          const isJoker = Math.random() < 0.1;
          if (isJoker) return { label: 'SAHTE OKEY 🃏', score: 15 };
          const num = Math.floor(Math.random() * 13) + 1;
          const color = colors[Math.floor(Math.random() * colors.length)];
          return { label: `${color} ${num}`, score: num };
        };
        const t1 = drawTile();
        const t2 = drawTile();
        let resultLine = '';
        if (t1.score > t2.score) {
          if (realActorTag) touchListenerProfile(realActorTag, { pointsDelta: 5 });
          resultLine = `⚔️ ${challengerTag} (${t1.label}) vs ${opponent} (${t2.label}) — Kazanan: ${challengerTag} (+5 puan)!`;
        } else if (t2.score > t1.score) {
          if (realActorTag) touchListenerProfile(realActorTag, { pointsDelta: 1 });
          if (rawOpponent) touchListenerProfile(opponent, { pointsDelta: 5 });
          resultLine = `⚔️ ${challengerTag} (${t1.label}) vs ${rawOpponent ? '@' : ''}${opponent} (${t2.label}) — Kazanan: ${rawOpponent ? '@' : ''}${opponent}!`;
        } else {
          if (realActorTag) touchListenerProfile(realActorTag, { pointsDelta: 2 });
          resultLine = `⚔️ ${challengerTag} (${t1.label}) vs ${opponent} (${t2.label}) — Berabere! İki tarafa da tebrikler (+2 puan)!`;
        }
        if (t1.score === 15 || t2.score === 15) handleTriggerSoundEffect('applause');
        appendLog('BAŞARILI', resultLine);
        void sendLobbyReply(resultLine, realActorTag, 'duel');
        return true;
      }
      if (
        cmd === '!espri' ||
        cmd === '!fıkra' ||
        cmd === '!fikra' ||
        cmd === '!şaka' ||
        cmd === '!saka' ||
        cmd.startsWith('!espri ')
      ) {
        const customTopic = trimmed.replace(/^!(?:espri|f[ıi]kra|[şs]aka)\s*/i, '').trim();
        if (realActorTag) touchListenerProfile(realActorTag, { pointsDelta: 1 });
        const sentAi = await handleAiReplyToLobby({
          targetUser: realActorTag || 'Lobi',
          message: customTopic
            ? `Şu konuda kısa ve çok komik bir espri patlat: ${customTopic}`
            : 'Günlük hayattan veya sohbetten kısa, kahkaha attıran hazırcevap bir espri yap!',
          speakOnAir: false,
          mode: 'chat_reply',
        });
        if (!sentAi) {
          const prefix = realActorTag ? `@${realActorTag} ` : '';
          const fallbackJokes = [
            `${prefix}Çay soğumadan iki kelam edelim derken laf lafı açtı, günün en güzel molası oldu vallahi! ☕😄`,
            `${prefix}Bugün herkes pek sessiz, sanki gizli okey planı yapılıyor gibi geliyor bana 😉`,
          ];
          const chosen = fallbackJokes[Math.floor(Math.random() * fallbackJokes.length)];
          appendLog('BAŞARILI', chosen);
          void sendLobbyReply(chosen, realActorTag, 'joke');
        }
        return true;
      }
      if (cmd === '!selam' || cmd.startsWith('!selam ')) {
        const note = trimmed.replace(/^!selam\s*/i, '').trim();
        handleTriggerSoundEffect('timeSignal');
        if (realActorTag) touchListenerProfile(realActorTag, { pointsDelta: 2 });
        const prefix = realActorTag ? `@${realActorTag} ` : '';
        const shoutText = note
          ? `👋 ${prefix}tüm lobiye selam gönderdi: "${note}" · ${settingsRef.current.radyoAdi}`
          : `👋 ${prefix}tüm lobiye kucak dolusu selam ve keyifli muhabbetler diledi! · ${settingsRef.current.radyoAdi}`;
        appendLog('BAŞARILI', shoutText);
        void sendLobbyReply(shoutText, realActorTag, 'shoutout');
        return true;
      }
      if (cmd === '!konu' || cmd === '!sohbet') {
        await handleTriggerDjTalk();
        return true;
      }
      if (cmd === '!podcast' || cmd.startsWith('!podcast ')) {
        const topicArg = trimmed.slice(8).trim();
        await runChatPodcastCommand(podcastConfigRef.current.mode, topicArg);
        return true;
      }
      if (cmd === '!ikili' || cmd.startsWith('!ikili ')) {
        const topicArg = trimmed.slice(6).trim();
        await runChatPodcastCommand('duo', topicArg);
        return true;
      }
      if (cmd === '!tekli' || cmd.startsWith('!tekli ')) {
        const topicArg = trimmed.slice(6).trim();
        await runChatPodcastCommand('solo', topicArg);
        return true;
      }
      if (cmd === '!yarışma' || cmd === '!yarisma') {
        await handleStartQuiz();
        return true;
      }
      if (cmd.startsWith('!cevap ')) {
        await handleSubmitQuizGuess(actor, trimmed.slice(7));
        return true;
      }
      if (cmd.startsWith('!oy ')) {
        handleVotePoll(trimmed.slice(4), actor);
        return true;
      }
      if (cmd.startsWith('!burç') || cmd.startsWith('!burc')) {
        const signArg = trimmed.replace(/^!bur[çc](?:\s+yorumu)?/i, '').trim();
        await handleRequestHoroscope(actor, signArg || undefined);
        return true;
      }
      if (cmd === '!fal' || cmd.startsWith('!fal ') || cmd.startsWith('!kahve fal')) {
        await handleRequestFortune(actor, 'kahve');
        return true;
      }
      if (cmd === '!tarot' || cmd === '!şans' || cmd === '!sans') {
        await handleRequestFortune(actor, 'tarot');
        return true;
      }
      if (cmd === '!bilmece') {
        await handleRequestFortune(actor, 'bilmece');
        return true;
      }
      if (
        cmd === '!şiir' ||
        cmd === '!siir' ||
        cmd === '!mani' ||
        cmd === '!dörtlük' ||
        cmd === '!dortluk' ||
        cmd.startsWith('!şiir ') ||
        cmd.startsWith('!siir ') ||
        cmd.startsWith('!mani ') ||
        cmd.startsWith('!dörtlük ') ||
        cmd.startsWith('!dortluk ')
      ) {
        if (!lobbyChatEnabled) return true;
        const topicArg = trimmed.replace(/^!(?:[şs]iir|mani|d[öo]rtl[üu]k)\s*/i, '').trim();
        if (realActorTag) touchListenerProfile(realActorTag, { pointsDelta: 2 });
        const poemReply = buildLobbyPoemReply({
          actor: realActorTag,
          topic: topicArg,
          personality: settingsRef.current.lobbyPersonalityMode,
          recentBotReplies: recentBotRepliesRef.current,
        });
        appendLog('BAŞARILI', `[Şiir/Mani] ${poemReply}`);
        void sendLobbyReply(poemReply, realActorTag, 'poem', isManualTrigger);
        return true;
      }
      if (
        cmd === '!çay' ||
        cmd === '!cay' ||
        cmd === '!kahve' ||
        cmd === '!ıhlamur' ||
        cmd === '!ihlamur' ||
        cmd === '!limonata' ||
        cmd === '!süt' ||
        cmd === '!sut' ||
        cmd === '!ikram' ||
        cmd.startsWith('!çay ') ||
        cmd.startsWith('!cay ') ||
        cmd.startsWith('!kahve ') ||
        cmd.startsWith('!ıhlamur ') ||
        cmd.startsWith('!ihlamur ') ||
        cmd.startsWith('!limonata ') ||
        cmd.startsWith('!süt ') ||
        cmd.startsWith('!sut ') ||
        cmd.startsWith('!ikram ')
      ) {
        if (!lobbyChatEnabled) return true;
        const itemKind: TreatItemKind = cmd.startsWith('!kahve')
          ? 'kahve'
          : cmd.startsWith('!ıhlamur') || cmd.startsWith('!ihlamur')
          ? 'ihlamur'
          : cmd.startsWith('!limonata')
          ? 'limonata'
          : cmd.startsWith('!süt') || cmd.startsWith('!sut')
          ? 'sut'
          : 'cay';
        const rawTreatArg = trimmed.replace(/^!\S+\s*/i, '').trim();
        const treatRes = buildHospitalityReply({
          sender: realActorTag || actor,
          kind: itemKind,
          rawArg: rawTreatArg,
        });
        if (realActorTag) {
          touchListenerProfile(realActorTag, {
            pointsDelta: treatRes.senderPoints,
            ...(treatRes.recipient ? { interactedWithAdded: treatRes.recipient } : {}),
          });
        }
        if (treatRes.recipient) {
          touchListenerProfile(treatRes.recipient, {
            pointsDelta: treatRes.recipientPoints,
            ...(realActorTag ? { interactedWithAdded: realActorTag } : {}),
          });
        }
        appendLog('BAŞARILI', `[İkram] ${treatRes.replyText}`);
        void sendLobbyReply(
          treatRes.replyText,
          treatRes.recipient || realActorTag,
          'treat',
          isManualTrigger
        );
        return true;
      }
      if (
        cmd === '!aşkölçer' ||
        cmd === '!askolcer' ||
        cmd === '!uyum' ||
        cmd.startsWith('!aşkölçer ') ||
        cmd.startsWith('!askolcer ') ||
        cmd.startsWith('!uyum ')
      ) {
        if (!lobbyChatEnabled) return true;
        const loveArg = trimmed.replace(/^!(?:a[şs]k[öo]l[çc]er|uyum)\s*/i, '').trim();
        const loveRes = buildLoveCompatibilityReply({
          sender: realActorTag || actor,
          rawArg: loveArg,
          personality: settingsRef.current.lobbyPersonalityMode,
        });
        if (realActorTag) touchListenerProfile(realActorTag, { pointsDelta: 2 });
        appendLog('BAŞARILI', `[Aşk Ölçer] ${loveRes.replyText}`);
        void sendLobbyReply(loveRes.replyText, realActorTag, 'love_meter', isManualTrigger);
        return true;
      }
      if (
        cmd === '!gününsözü' ||
        cmd === '!gununsozu' ||
        cmd === '!özlüsöz' ||
        cmd === '!ozlusoz' ||
        cmd === '!tavsiye' ||
        cmd === '!efkar'
      ) {
        if (!lobbyChatEnabled) return true;
        const quoteKind = cmd.includes('efkar')
          ? 'efkar'
          : cmd.includes('tavsiye')
          ? 'advice'
          : 'quote';
        const quoteText = buildDailyQuoteReply({
          actor: realActorTag,
          kind: quoteKind,
          personality: settingsRef.current.lobbyPersonalityMode,
          recentBotReplies: recentBotRepliesRef.current,
        });
        if (realActorTag) touchListenerProfile(realActorTag, { pointsDelta: 1 });
        appendLog('BAŞARILI', `[Günün Sözü] ${quoteText}`);
        void sendLobbyReply(quoteText, realActorTag, 'daily_quote', isManualTrigger);
        return true;
      }
      if (
        cmd === '!kapak' ||
        cmd === '!lafat' ||
        cmd.startsWith('!kapak ') ||
        cmd.startsWith('!lafat ')
      ) {
        if (!lobbyChatEnabled) return true;
        const roastArg = trimmed.replace(/^!(?:kapak|lafat)\s*/i, '').trim();
        const roastText = buildPlayfulRoastReply({
          sender: realActorTag,
          rawArg: roastArg,
          recentBotReplies: recentBotRepliesRef.current,
        });
        if (realActorTag) touchListenerProfile(realActorTag, { pointsDelta: 1 });
        appendLog('BAŞARILI', `[Tatlı Kapak] ${roastText}`);
        void sendLobbyReply(roastText, realActorTag, 'roast', isManualTrigger);
        return true;
      }
      if (
        cmd.startsWith('!armağan ') ||
        cmd.startsWith('!armagan ') ||
        cmd.startsWith('!hediye ')
      ) {
        const argBody = trimmed.replace(/^!(?:armağan|armagan|hediye)\s+/i, '');
        const parsed = parseDedicationCommand(argBody);
        if (parsed) {
          await enqueueRequest(actor, parsed.songQuery, {
            gonderen: actor,
            alici: parsed.recipient,
            mesaj: parsed.message,
          });
        } else {
          appendLog(
            'UYARI',
            'Basit armağan: !armağan Ayşe | Tarkan Gülümse (veya Ayşe, Tarkan Gülümse)'
          );
        }
        return true;
      }
      if (cmd.startsWith('!mesaj ')) {
        const parsed = parseMessageCommand(trimmed.slice(7));
        if (parsed) {
          await handleSendListenerMessage(actor, parsed.to, parsed.message, true);
        }
        return true;
      }
      if (cmd.startsWith('!tarz ')) {
        if (!broadcastEnabled) {
          appendLog('BİLGİ', '[Sohbet Modu] !tarz yayını devre dışı.');
          return true;
        }
        const arg = trimmed.slice(6).trim().toLowerCase();
        const genreMap: Array<{ keys: string[]; genre: PlaylistGenre }> = [
          { keys: ['türkü', 'turku', 'halk'], genre: 'turku' },
          { keys: ['pop', 'türkçe pop'], genre: 'pop' },
          { keys: ['hareketli', 'oyun', 'oyun havası', 'dans'], genre: 'hareketli' },
          { keys: ['slow', 'damar', 'gece'], genre: 'slow' },
          { keys: ['arabesk', 'fantezi'], genre: 'arabesk' },
          { keys: ['rock', 'anadolu rock'], genre: 'anadolu_rock' },
          { keys: ['karma', 'karışık', 'karisik', 'hit'], genre: 'karma' },
          { keys: ['yerel', 'local', 'mp3'], genre: 'local' },
        ];
        const found = genreMap.find((m) => m.keys.some((k) => arg.includes(k)));
        if (found) {
          handleSelectGenreChannel(found.genre);
        } else {
          appendLog(
            'UYARI',
            'Tarz seçenekleri: !tarz türkü | pop | hareketli | slow | arabesk | rock | karma | yerel'
          );
        }
        return true;
      }
      if (cmd === '!akışiptal' || cmd === '!akisiptal' || cmd === '!akışıptal' || cmd === '!urliptal') {
        if (!broadcastEnabled) {
          appendLog('BİLGİ', '[Sohbet Modu] Yayın akışı zaten kapalı.');
          return true;
        }
        await handleCancelLiveStream();
        return true;
      }
      if (cmd === '!liste') {
        const activePl = playlists.find((p) => p.id === settings.activePlaylistId);
        const genreLabel =
          GENRE_OPTIONS.find((g) => g.id === settings.activeGenre)?.label || settings.activeGenre;
        appendLog(
          'BAŞARILI',
          `Aktif Yayın Listesi: ${activePl?.name || '—'} (${genreLabel} · ${activePl?.tracks.length || 0} parça)`
        );
        return true;
      }
      if (
        cmd === '!kelimedur' ||
        cmd === '!kelimekapat' ||
        cmd === '!kelimebitir' ||
        cmd === '!oyundur' ||
        cmd === '!oyunkapat'
      ) {
        updateSettings({ wordGameEnabled: false });
        if (lobbyGameRef.current) {
          handleCloseLobbyGame(true);
        } else {
          void sendLobbyReply(
            `@${cleanLobbyNickname(actor, 'Lobi')} Kelime oyunu kapatıldı.`,
            actor,
            'game_round'
          );
        }
        return true;
      }
      if (
        cmd === '!kelimeüret' ||
        cmd === '!kelimeuret' ||
        cmd === '!harfüret' ||
        cmd === '!harfuret' ||
        cmd.startsWith('!kelimeüret ') ||
        cmd.startsWith('!kelimeuret ') ||
        cmd.startsWith('!harfüret ') ||
        cmd.startsWith('!harfuret ')
      ) {
        const wordArg = trimmed.replace(/^!(?:kelime[üu]ret|harf[üu]ret)\s*/i, '').trim();
        const wordArgLower = normalizeTurkishLower(wordArg);
        if (/^(kapat|dur|durdur|bitir|pasif)$/.test(wordArgLower)) {
          updateSettings({ wordGameEnabled: false });
          if (lobbyGameRef.current) {
            handleCloseLobbyGame(true);
          } else {
            void sendLobbyReply(
              `@${cleanLobbyNickname(actor, 'Lobi')} Kelime üretme oyunu kapatıldı.`,
              actor,
              'game_round'
            );
          }
          return true;
        }
        if (/^(a[çc]|devam|ba[şs]lat|aktif)$/.test(wordArgLower)) {
          updateSettings({ wordGameEnabled: true });
          await handleStartLobbyGame('word_builder');
          return true;
        }
        const activeGame = lobbyGameRef.current;
        if (wordArg && activeGame?.mode === 'word_builder') {
          const wbRes = evaluateWordBuilderInput(actor, wordArg, activeGame);
          if (wbRes.accepted && wbRes.nextState && wbRes.replyText) {
            lobbyGameRef.current = wbRes.nextState;
            setLobbyGame(wbRes.nextState);
            touchListenerProfile(actor, { pointsDelta: wbRes.pointsAwarded || 5 });
            setScoreboard((prev) => ({
              ...prev,
              [actor]: (prev[actor] || 0) + (wbRes.pointsAwarded || 5),
            }));
            void sendLobbyReply(wbRes.replyText, actor, 'game_win');
            if (wbRes.nextRoundAnnouncement) {
              void sendLobbyReply(wbRes.nextRoundAnnouncement, undefined, 'game_round');
            }
          } else if (wbRes.replyText) {
            void sendLobbyReply(wbRes.replyText, actor, 'game_win');
          }
        } else {
          updateSettings({ wordGameEnabled: true });
          await handleStartLobbyGame('word_builder');
        }
        return true;
      }
      if (cmd === '!kelimebaşlat' || cmd === '!kelimebaslat') {
        updateSettings({ wordGameEnabled: true });
        await handleStartLobbyGame('word_chain');
        return true;
      }
      if (cmd === '!kelime' || cmd.startsWith('!kelime ')) {
        const wordArg = trimmed.replace(/^!kelime\s*/i, '').trim();
        const wordArgLower = normalizeTurkishLower(wordArg);
        if (/^(kapat|dur|durdur|bitir|pasif)$/.test(wordArgLower)) {
          updateSettings({ wordGameEnabled: false });
          if (lobbyGameRef.current) {
            handleCloseLobbyGame(true);
          } else {
            void sendLobbyReply(
              `@${cleanLobbyNickname(actor, 'Lobi')} Kelime oyunu kapatıldı.`,
              actor,
              'game_round'
            );
          }
          return true;
        }
        const activeGame = lobbyGameRef.current;
        if (wordArg && !/^(a[çc]|devam|ba[şs]lat|aktif)$/.test(wordArgLower) && activeGame?.mode === 'word_builder') {
          const wbRes = evaluateWordBuilderInput(actor, wordArg, activeGame);
          if (wbRes.accepted && wbRes.nextState && wbRes.replyText) {
            lobbyGameRef.current = wbRes.nextState;
            setLobbyGame(wbRes.nextState);
            touchListenerProfile(actor, { pointsDelta: wbRes.pointsAwarded || 5 });
            setScoreboard((prev) => ({
              ...prev,
              [actor]: (prev[actor] || 0) + (wbRes.pointsAwarded || 5),
            }));
            void sendLobbyReply(wbRes.replyText, actor, 'game_win');
            if (wbRes.nextRoundAnnouncement) {
              void sendLobbyReply(wbRes.nextRoundAnnouncement, undefined, 'game_round');
            }
          } else if (wbRes.replyText) {
            void sendLobbyReply(wbRes.replyText, actor, 'game_win');
          }
        } else if (wordArg && !/^(a[çc]|devam|ba[şs]lat|aktif)$/.test(wordArgLower) && activeGame?.mode === 'word_chain') {
          const res = evaluateWordChainInput(actor, wordArg, activeGame);
          if (res.accepted && res.nextState && res.replyText) {
            lobbyGameRef.current = res.nextState;
            setLobbyGame(res.nextState);
            touchListenerProfile(actor, { pointsDelta: res.pointsAwarded || 5 });
            setScoreboard((prev) => ({
              ...prev,
              [actor]: (prev[actor] || 0) + (res.pointsAwarded || 5),
            }));
            void sendLobbyReply(res.replyText, actor, 'game_win');
          } else if (res.replyText) {
            void sendLobbyReply(res.replyText, actor, 'game_win');
          }
        } else {
          updateSettings({ wordGameEnabled: true });
          await handleStartLobbyGame('word_chain');
        }
        return true;
      }
      if (cmd === '!tercih' || cmd.startsWith('!tercih ')) {
        await handleStartLobbyGame('would_you_rather');
        return true;
      }
      if (cmd === '!doğruluk' || cmd === '!dogruluk') {
        await handleStartLobbyGame('truth');
        return true;
      }
      if (cmd === '!cesaret') {
        await handleStartLobbyGame('dare');
        return true;
      }
      if (cmd === '!soru') {
        await handleStartLobbyGame('truth_or_dare');
        return true;
      }
      if (cmd === '!konuaç' || cmd === '!konuac') {
        await handleTriggerTopicStarter(false);
        return true;
      }
      if (cmd === '!mod' || cmd.startsWith('!mod ')) {
        const cleanActor = realActorTag;
        const actorTagPrefix = cleanActor ? `@${cleanActor} ` : '';
        const argRaw = normalizeTurkishLower(trimmed.replace(/^!mod\s*/i, ''));
        if (!argRaw) {
          const listStr = LOBBY_PERSONALITY_MODES.map((m) => m.id).join(', ');
          const activeMod =
            LOBBY_PERSONALITY_MODES.find(
              (m) => m.id === (settingsRef.current.lobbyPersonalityMode || 'otomatik')
            )?.label || 'Akıllı Karma';
          void sendLobbyReply(
            `${actorTagPrefix}Şu anki mod: ${activeMod}. Seçenekler: !mod <${listStr}>`,
            cleanActor,
            'command_hint'
          );
          return true;
        }
        const aliasPairs: Array<{ keys: string[]; mode: LobbyPersonalityMode }> = [
          { keys: ['otomatik', 'oto', 'karma', 'akıllı', 'akilli'], mode: 'otomatik' },
          { keys: ['aşk acısı', 'ask acisi', 'ask_acisi', 'kalp kırık', 'kalp kirik', 'ayrılık', 'ayrilik'], mode: 'ask_acisi' },
          { keys: ['aşık', 'asik', 'romantik', 'sevda'], mode: 'asik' },
          { keys: ['efkarlı', 'efkarli', 'efkar', 'hüzün', 'huzun'], mode: 'efkarli' },
          { keys: ['arabesk', 'damar', 'felek', 'kader'], mode: 'arabesk' },
          { keys: ['şiirsel', 'siirsel', 'şair', 'sair'], mode: 'siirsel' },
          { keys: ['mahalle abisi', 'mahalle_abisi', 'mahalle', 'ağabey', 'agabey'], mode: 'mahalle_abisi' },
          { keys: ['gece kuşu', 'gece_kusu', 'gececi', 'gece'], mode: 'gece_kusu' },
          { keys: ['gizemli', 'esrarengiz', 'gizem'], mode: 'gizemli' },
          { keys: ['dedikoducu', 'magazin', 'fısıltı', 'fisilti'], mode: 'dedikoducu' },
          { keys: ['muzip', 'yaramaz', 'sataşan'], mode: 'muzip' },
          { keys: ['şımarık', 'simarik', 'kapris'], mode: 'simarik' },
          { keys: ['esprili', 'komik', 'mizah'], mode: 'esprili' },
          { keys: ['patavatsız', 'patavatsiz', 'dobra'], mode: 'patavatsiz' },
          { keys: ['coşkulu', 'coskulu', 'heyecanlı'], mode: 'coskulu' },
          { keys: ['enerjik', 'tempo', 'hızlı'], mode: 'enerjik' },
          { keys: ['bilge', 'olgun', 'tavsiye', 'filozof'], mode: 'bilge' },
          { keys: ['tripli', 'trip', 'küskün'], mode: 'tripli' },
          { keys: ['nazlı', 'nazli', 'naz'], mode: 'nazli' },
          { keys: ['flörtöz', 'flortoz', 'flört', 'işveli', 'isveli', 'cilveli'], mode: 'flortoz' },
          { keys: ['samimi', 'dost', 'arkadaş'], mode: 'samimi_dost' },
          { keys: ['laf ebesi', 'laf_ebesi', 'laf', 'makara', 'cambaz'], mode: 'laf_ebesi' },
        ];
        const matched = aliasPairs.find((p) => p.keys.some((k) => argRaw.includes(k)));
        if (matched) {
          updateSettings({ lobbyPersonalityMode: matched.mode });
          const label =
            LOBBY_PERSONALITY_MODES.find((m) => m.id === matched.mode)?.label || matched.mode;
          appendLog('BAŞARILI', `[Lobi Kişilik Modu] ${label} (${matched.mode}) aktif edildi.`);
          void sendLobbyReply(
            `${actorTagPrefix}Tamamdır, kişilik modum "${label}" olarak ayarlandı 😉`,
            cleanActor,
            'ai_chat'
          );
        } else {
          void sendLobbyReply(
            `${actorTagPrefix}Mod bulunamadı. Örnek: !mod aşık | aşk acısı | efkarlı | arabesk | şiirsel | muzip | esprili | bilge | tripli | flörtöz | gece kuşu`,
            cleanActor,
            'command_hint'
          );
        }
        return true;
      }
      return false;
    },
    [
      anons.kuyruk_bos,
      appendLog,
      cleanLobbySongLabel,
      enqueueRequest,
      handleCancelLiveStream,
      handleClearQueue,
      handleCloseLobbyGame,
      handleRequestFortune,
      handleRequestHoroscope,
      handleResume,
      handleSelectGenreChannel,
      handleSendListenerMessage,
      handleSkip,
      handleStartLobbyGame,
      handleStartQuiz,
      handleStop,
      handleSubmitQuizGuess,
      handleTriggerDjTalk,
      handleTriggerSoundEffect,
      handleTriggerTopicStarter,
      handleVotePoll,
      playlists,
      queue,
      resolveBroadcastAwareness,
      runChatPodcastCommand,
      sendLobbyReply,
      settings.activeGenre,
      settings.activePlaylistId,
      settings.varsayilanKullanici,
      speakAnnouncement,
      touchListenerProfile,
      updateSettings,
    ]
  );

  const handleExecutePatronDirective = useCallback(
    async (
      sender: string,
      rawMessage: string,
      options?: { isPrivate?: boolean; siteId?: string }
    ): Promise<boolean> => {
      const configuredPatron = settingsRef.current.patronUsername || 'K3N4N';
      if (!isPatronUser(sender, configuredPatron)) {
        return false;
      }
      const directive = parsePatronDirective(
        rawMessage,
        resolveEffectiveBotName(
          settingsRef.current.lobbyBotName,
          bridgeHeartbeatRef.current.activeNick
        ),
        settingsRef.current.radyoAdi,
        { isDirectPrivateMessage: Boolean(options?.isPrivate) }
      );
      if (directive.action === 'none') {
        return false;
      }
      const patronNick = cleanLobbyNickname(sender, configuredPatron);
      const replyToPatron = (text: string, kind = 'ai_chat') => {
        if (options?.isPrivate) {
          apiFetch('/api/metaren/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              target: 'private',
              to: sender,
              message: text.slice(0, 320),
              ...(options.siteId ? { siteId: options.siteId } : {}),
            }),
          }).catch(() => {});
        } else {
          void sendLobbyReply(text, patronNick, kind, true);
        }
      };
      appendLog(
        'BAŞARILI',
        `[Patron ${options?.isPrivate ? 'Özel DM' : 'Komut'} · @${patronNick}] ${directive.action} algılandı.`
      );

      switch (directive.action) {
        case 'go_live_broadcast': {
          handleChangeOperationMode('yayin_sohbet');
          updateSettings({
            sesAnonsDurumu: true,
            otomatikDevam: true,
            liveDjMode: true,
            liveDjName: patronNick,
          });
          if (!broadcastLiveRef.current && broadcastConfigRef.current.host) {
            void handleStartBroadcast();
          }
          if (!isPlayingRef.current) {
            void handleResume();
          }
          replyToPatron(
            `@${patronNick} Emrin başım üstüne Patron! Canlı yayın + sesli anonslar + lobi sohbeti aktif 🎙️🔥`
          );
          return true;
        }
        case 'mode_yayin': {
          handleChangeOperationMode('yayin');
          if (options?.isPrivate) {
            replyToPatron(`@${patronNick} Sadece yayın moduna geçildi Patron 📻`);
          }
          return true;
        }
        case 'mode_sohbet': {
          handleChangeOperationMode('sohbet');
          replyToPatron(`@${patronNick} Tamamdır Patron, sadece sohbet moduna geçtim 💬`);
          return true;
        }
        case 'mode_yayin_sohbet': {
          handleChangeOperationMode('yayin_sohbet');
          replyToPatron(`@${patronNick} Yayın + sohbet tam moda geçildi Patron! 🎧💬`);
          return true;
        }
        case 'pause_chat': {
          updateSettings({ autoLobbyAiEnabled: false, chatPausedByPatron: true });
          mentionQueueRef.current = [];
          if (lastMentionTimerRef.current) {
            window.clearTimeout(lastMentionTimerRef.current);
            lastMentionTimerRef.current = null;
          }
          replyToPatron(
            `@${patronNick} Tamamdır Patron, sohbet tamamen durduruldu (@etiketlere de sessiz kalacağım). "sohbet devam" dediğinde dönerim.`
          );
          return true;
        }
        case 'resume_chat': {
          if (resolveOperationMode(settingsRef.current.operationMode) === 'yayin') {
            handleChangeOperationMode('yayin_sohbet');
          }
          updateSettings({ autoLobbyAiEnabled: true, chatPausedByPatron: false });
          replyToPatron(`@${patronNick} Patron işareti verdi, sohbete tam gaz geri döndüm! 🔥💬`);
          return true;
        }
        case 'podcast_on': {
          updateSettings({ podcastOnDeskEnabled: true });
          replyToPatron(`@${patronNick} Podcast yayını açıldı Patron, sıradaki şarkılarda devrede 🎙️`);
          return true;
        }
        case 'podcast_off': {
          updateSettings({ podcastOnDeskEnabled: false });
          replyToPatron(`@${patronNick} Podcast yayını kapatıldı Patron.`);
          return true;
        }
        case 'mute_program': {
          updateSettings({ programMuted: true });
          replyToPatron(`@${patronNick} Tarayıcı program sesi susturuldu (canlı yayın akışı devam ediyor) 🔇`);
          return true;
        }
        case 'unmute_program': {
          updateSettings({ programMuted: false });
          replyToPatron(`@${patronNick} Program sesi yeniden açıldı 🔊`);
          return true;
        }
        case 'bed_on': {
          updateSettings({ announcementBedEnabled: true });
          replyToPatron(`@${patronNick} Anons fon müziği açıldı 🎶`);
          return true;
        }
        case 'bed_off': {
          updateSettings({ announcementBedEnabled: false });
          replyToPatron(`@${patronNick} Anons fon müziği kapatıldı.`);
          return true;
        }
        case 'word_game_on': {
          updateSettings({ wordGameEnabled: true });
          if (
            !lobbyGameRef.current ||
            (lobbyGameRef.current.mode !== 'word_builder' && lobbyGameRef.current.mode !== 'word_chain')
          ) {
            await handleStartLobbyGame('word_builder');
          }
          replyToPatron(`@${patronNick} Kelime üretme oyunu açıldı Patron!`);
          return true;
        }
        case 'word_game_off': {
          updateSettings({ wordGameEnabled: false });
          if (lobbyGameRef.current) {
            handleCloseLobbyGame(true);
          }
          replyToPatron(`@${patronNick} Kelime üretme oyunu kapatıldı Patron.`);
          return true;
        }
        case 'set_personality': {
          if (directive.personality) {
            updateSettings({ lobbyPersonalityMode: directive.personality });
            const label =
              LOBBY_PERSONALITY_MODES.find((m) => m.id === directive.personality)?.label ||
              directive.personality;
            replyToPatron(`@${patronNick} Emredersin Patron, kişiliğimi "${label}" moduna çektim 😉`);
          }
          return true;
        }
        case 'set_reply_speed': {
          const nextSec =
            typeof directive.replyDelaySec === 'number' && Number.isFinite(directive.replyDelaySec)
              ? Math.max(1, Math.min(30, directive.replyDelaySec))
              : directive.replySpeed === 'hizli'
              ? 1
              : directive.replySpeed === 'yavas'
              ? 5
              : 3;
          const nextSpeed =
            directive.replySpeed || (nextSec <= 1 ? 'hizli' : nextSec >= 4 ? 'yavas' : 'normal');
          updateSettings({ lobbyReplySpeed: nextSpeed, lobbyReplyDelaySec: nextSec });
          replyToPatron(`@${patronNick} Cevap bekleme sürem ${nextSec} saniye olarak ayarlandı Patron 👍`);
          return true;
        }
        case 'open_lobby_topic': {
          if (directive.topicText) {
            const ok = await handleAiReplyToLobby({
              targetUser: 'Lobi',
              message: `Patron ${patronNick} lobiye şu konuyu/soruyu açmanı istedi — bunu doğal, sıcak ve ilgi çekici bir dille tüm lobiye sor: "${directive.topicText}"`,
              mode: 'topic_starter',
              speakOnAir: false,
            });
            if (!ok) {
              void sendLobbyReply(
                `💬 ${directive.topicText} — Ne diyorsunuz millet?`,
                undefined,
                'topic_starter',
                true
              );
            }
            if (options?.isPrivate) {
              replyToPatron(`@${patronNick} Konu lobiye açıldı Patron 💬`);
            }
          } else {
            await handleTriggerTopicStarter(true);
            if (options?.isPrivate) {
              replyToPatron(`@${patronNick} Lobiye yeni sohbet konusu açtım Patron 💬`);
            }
          }
          return true;
        }
        case 'skip_song': {
          await handleSkip();
          replyToPatron(`@${patronNick} Sıradaki şarkıya geçildi Patron ⏭️`);
          return true;
        }
        case 'stop_broadcast': {
          handleStop();
          if (broadcastLiveRef.current) {
            await handleStopBroadcast();
          }
          replyToPatron(`@${patronNick} Yayın durduruldu Patron ⏹️`);
          return true;
        }
        case 'start_quiz': {
          await handleStartQuiz();
          if (options?.isPrivate) {
            replyToPatron(`@${patronNick} Bilgi yarışması başlatıldı Patron 🏆`);
          }
          return true;
        }
        case 'status_report': {
          const modeLabel =
            resolveOperationMode(settingsRef.current.operationMode) === 'sohbet'
              ? 'Sadece Sohbet'
              : resolveOperationMode(settingsRef.current.operationMode) === 'yayin'
              ? 'Sadece Yayın'
              : 'Yayın + Sohbet';
          const track = currentTrackRef.current
            ? `${currentTrackRef.current.sanatci} - ${currentTrackRef.current.sarkiAdi}`
            : 'Yok';
          const memCount = Object.keys(listenerProfilesRef.current).length;
          replyToPatron(
            `@${patronNick} Durum: ${modeLabel} · Oto-Sohbet: ${
              settingsRef.current.autoLobbyAiEnabled ? 'Açık' : 'Kapalı'
            } · Podcast: ${settingsRef.current.podcastOnDeskEnabled ? 'Açık' : 'Kapalı'} · Parça: ${track} · Hafıza: ${memCount}`
          );
          return true;
        }
        default:
          return false;
      }
    },
    [
      appendLog,
      handleAiReplyToLobby,
      handleChangeOperationMode,
      handleCloseLobbyGame,
      handleResume,
      handleSkip,
      handleStartBroadcast,
      handleStartLobbyGame,
      handleStartQuiz,
      handleStop,
      handleStopBroadcast,
      handleTriggerTopicStarter,
      sendLobbyReply,
      updateSettings,
    ]
  );
  handleExecutePatronDirectiveRef.current = handleExecutePatronDirective;

  const handleLobbyBotCommand = useCallback(
    async (sender: string, rawMessage: string): Promise<boolean> => {
      const trimmed = rawMessage.trim();
      if (!trimmed) return false;

      // Patron (@K3N4N) natural-language directives take priority
      if (await handleExecutePatronDirective(sender, trimmed)) {
        return true;
      }

      // Single-letter A/B/C/D answer while a quiz is active
      if (
        activeQuizRef.current &&
        !activeQuizRef.current.isSolved &&
        /^[a-dA-D]\)?$/.test(trimmed)
      ) {
        await handleSubmitQuizGuess(sender, trimmed.slice(0, 1));
        return true;
      }

      const activeBotName = resolveEffectiveBotName(
        settingsRef.current.lobbyBotName,
        bridgeHeartbeatRef.current.activeNick
      );
      const parsed = parseLobbyBotCommand(
        trimmed,
        settingsRef.current.komutOnekleri,
        settingsRef.current.lobbyBotName,
        settingsRef.current.radyoAdi,
        bridgeHeartbeatRef.current.activeNick
      );
      if (!parsed.matched || parsed.commandType === 'none') return false;

      const arg = (parsed.arg || '').trim();
      const modeCheck = evaluateCommandForOperationMode(
        parsed.commandType,
        arg,
        settingsRef.current.operationMode
      );
      if (!modeCheck.allowed) {
        appendLog('BİLGİ', `[Çalışma Modu] ${modeCheck.reason || 'Bu modda komut devre dışı.'}`);
        return true;
      }

      const cleanActor = cleanLobbyNickname(sender, settingsRef.current.varsayilanKullanici || 'Misafir');
      const stationName = settingsRef.current.radyoAdi || 'İmaj FM';

      switch (parsed.commandType) {
        case 'play': {
          if (!arg) {
            void sendLobbyReply(
              `@${cleanActor} hangi şarkıyı istediğinizi yazmadınız; lütfen "${
                activeBotName ? `@${activeBotName} çal` : '!çal'
              } Sanatçı - Şarkı Adı" şeklinde düzeltin.`,
              cleanActor,
              'request_invalid',
              false,
              { skipReactionDelay: true }
            );
            return true;
          }
          const inline = extractInlineDedicationFromRequest(arg, cleanActor);
          await enqueueRequest(cleanActor, inline.songQuery, inline.dedication);
          return true;
        }
        case 'dedicate': {
          const ded = parseDedicationCommand(arg);
          if (ded) {
            await enqueueRequest(cleanActor, ded.songQuery, {
              gonderen: cleanActor,
              alici: ded.recipient,
              mesaj: ded.message,
            });
          } else {
            void sendLobbyReply(
              `@${cleanActor} armağan formatı hatalı; lütfen "${
                activeBotName ? `@${activeBotName} ` : '!'
              }armağan Alıcı | Şarkı Adı" şeklinde düzeltin.`,
              cleanActor,
              'request_invalid',
              false,
              { skipReactionDelay: true }
            );
          }
          return true;
        }
        case 'message': {
          const msgParsed = parseMessageCommand(arg);
          if (msgParsed) {
            await handleSendListenerMessage(cleanActor, msgParsed.to, msgParsed.message, true);
          }
          return true;
        }
        case 'queue':
          return handleManagementCommand('!sıra', cleanActor);
        case 'now_playing':
          return handleManagementCommand('!çalan', cleanActor);
        case 'help':
          return handleManagementCommand('!yardım', cleanActor);
        case 'management':
          return handleManagementCommand(arg || parsed.rawStripped, cleanActor);
        case 'quiz_start':
          await handleStartQuiz(arg || undefined);
          return true;
        case 'quiz_answer':
          await handleSubmitQuizGuess(cleanActor, arg);
          return true;
        case 'poll_vote':
          handleVotePoll(arg, cleanActor);
          return true;
        case 'horoscope':
          await handleRequestHoroscope(cleanActor, arg || undefined);
          return true;
        case 'fortune': {
          const fortuneType =
            arg === 'tarot' ? 'tarot' : arg === 'bilmece' ? 'bilmece' : 'kahve';
          await handleRequestFortune(cleanActor, fortuneType);
          return true;
        }
        case 'dice':
          return handleManagementCommand('!zar', cleanActor);
        case 'luck':
          return handleManagementCommand('!şans', cleanActor);
        case 'applause':
          return handleManagementCommand('!alkış', cleanActor);
        case 'profile':
          return handleManagementCommand('!puan', cleanActor);
        case 'memory':
          return handleManagementCommand('!hafıza', cleanActor);
        case 'leaderboard':
          return handleManagementCommand('!top', cleanActor);
        case 'duel':
          return handleManagementCommand(arg ? `!düello ${arg}` : '!düello', cleanActor);
        case 'joke':
          return handleManagementCommand(arg ? `!espri ${arg}` : '!espri', cleanActor);
        case 'shoutout':
          return handleManagementCommand(arg ? `!selam ${arg}` : '!selam', cleanActor);
        case 'word_chain':
          return handleManagementCommand(arg ? `!kelime ${arg}` : '!kelime', cleanActor);
        case 'word_builder':
          return handleManagementCommand(arg ? `!kelimeüret ${arg}` : '!kelimeüret', cleanActor);
        case 'word_game_stop':
          return handleManagementCommand('!kelimedur', cleanActor);
        case 'would_you_rather':
          return handleManagementCommand('!tercih', cleanActor);
        case 'truth_dare':
          return handleManagementCommand(
            arg.includes('cesaret')
              ? '!cesaret'
              : arg.includes('soru')
              ? '!soru'
              : '!doğruluk',
            cleanActor
          );
        case 'poem':
          return handleManagementCommand(arg ? `!şiir ${arg}` : '!şiir', cleanActor);
        case 'treat': {
          const treatArg = arg || trimmed;
          if (/kahve/i.test(treatArg)) {
            return handleManagementCommand(`!kahve ${arg}`, cleanActor);
          }
          if (/[ıi]hlamur/i.test(treatArg)) {
            return handleManagementCommand(`!ıhlamur ${arg}`, cleanActor);
          }
          if (/limonata/i.test(treatArg)) {
            return handleManagementCommand(`!limonata ${arg}`, cleanActor);
          }
          if (/s[üu]t/i.test(treatArg)) {
            return handleManagementCommand(`!süt ${arg}`, cleanActor);
          }
          return handleManagementCommand(arg ? `!çay ${arg}` : '!çay', cleanActor);
        }
        case 'love_meter':
          return handleManagementCommand(arg ? `!aşkölçer ${arg}` : '!aşkölçer', cleanActor);
        case 'daily_quote': {
          const quoteSub = normalizeTurkishLower(arg || trimmed);
          if (quoteSub.includes('efkar')) return handleManagementCommand('!efkar', cleanActor);
          if (quoteSub.includes('tavsiye')) return handleManagementCommand('!tavsiye', cleanActor);
          return handleManagementCommand('!gününsözü', cleanActor);
        }
        case 'roast':
          return handleManagementCommand(arg ? `!kapak ${arg}` : '!kapak', cleanActor);
        case 'topic_create':
          await handleTriggerTopicStarter(false);
          return true;
        case 'personality_mode':
          return handleManagementCommand(arg ? `!mod ${arg}` : '!mod', cleanActor);
        case 'ai_mention': {
          if (settingsRef.current.chatPausedByPatron) {
            return true;
          }
          if (/^(çal|cal|istek|aç|ac)$/i.test(normalizeTurkishLower(arg))) {
            void sendLobbyReply(
              `@${cleanActor} Hangi şarkıyı istersiniz? Örnek: "${
                activeBotName ? `@${activeBotName} çal` : '!çal'
              } Müslüm Gürses - Sen"`,
              cleanActor,
              'command_hint'
            );
            return true;
          }
          appendLog(
            'BİLGİ',
            `[@Bot Komut İşleyici] @${cleanActor} sohbet etiketi algılandı: "${arg || trimmed}" (${stationName})`
          );
          maybeTriggerAiLobbyReply(cleanActor, trimmed);
          return true;
        }
        default:
          return false;
      }
    },
    [
      appendLog,
      enqueueRequest,
      handleExecutePatronDirective,
      handleManagementCommand,
      handleRequestFortune,
      handleRequestHoroscope,
      handleSendListenerMessage,
      handleStartQuiz,
      handleSubmitQuizGuess,
      handleTriggerTopicStarter,
      handleVotePoll,
      maybeTriggerAiLobbyReply,
      sendLobbyReply,
    ]
  );

  lobbyBotCommandRef.current = handleLobbyBotCommand;

  const handleSubmitChatInput = useCallback(
    async (rawInput: string) => {
      const trimmed = rawInput.trim();
      if (!trimmed) return;

      appendLog('SOHBET', trimmed);

      if (trimmed.startsWith('!')) {
        const handled = await handleManagementCommand(trimmed);
        if (handled) return;
      }

      const { user, message } = parseChatInput(trimmed, settings.varsayilanKullanici);
      const manualIntel = extractMemorableFactsFromChat(message);
      if (
        manualIntel.facts.length > 0 ||
        manualIntel.genreHints.length > 0 ||
        manualIntel.moodHint
      ) {
        touchListenerProfile(user, {
          rememberedFactsAdded: manualIntel.facts,
          favoriteGenresAdded: manualIntel.genreHints,
          moodHint: manualIntel.moodHint,
        });
      }
      const handledByBotCommand = await handleLobbyBotCommand(user, message);
      if (handledByBotCommand) return;

      const manualTournamentEvt =
        user.toLowerCase() === 'lobiskor'
          ? detectTournamentOrMatchEvent(user, message, nowTimeStr())
          : null;
      if (manualTournamentEvt) {
        if (manualTournamentEvt.kind === 'match_result' && manualTournamentEvt.winner) {
          handleRecordTournamentOutcome({
            winner: manualTournamentEvt.winner,
            loser: manualTournamentEvt.loser,
            tableTag: manualTournamentEvt.tableTag,
            scoreSummary: manualTournamentEvt.scoreSummary,
          });
          return;
        }
        if (manualTournamentEvt.kind === 'match_pairing') {
          setTournamentEvents((prev) => [manualTournamentEvt, ...prev].slice(0, 15));
          const reaction = buildTournamentReaction(manualTournamentEvt, recentBotRepliesRef.current);
          appendLog(
            'BAŞARILI',
            `[Turnuva & Skor] Eşleşme: ${manualTournamentEvt.players.join(' vs ')}`
          );
          void sendLobbyReply(reaction, manualTournamentEvt.players[0], 'tournament_pair', true);
          return;
        }
      }

      const lowerMsg = normalizeTurkishLower(message);

      if (
        lowerMsg.startsWith('armağan ') ||
        lowerMsg.startsWith('armagan ') ||
        lowerMsg.startsWith('hediye ')
      ) {
        if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
          appendLog('BİLGİ', '[Sohbet Modu] Armağan / istek komutu yok sayıldı (şarkı aranmadı ve çalınmadı).');
          return;
        }
        const argBody = message.replace(/^(?:armağan|armagan|hediye)\s+/i, '');
        const parsed = parseDedicationCommand(argBody);
        if (parsed) {
          await enqueueRequest(user, parsed.songQuery, {
            gonderen: user,
            alici: parsed.recipient,
            mesaj: parsed.message,
          });
        } else {
          const hint = `@${user} armağan formatı hatalı; lütfen "armağan Ayşe | Sanatçı - Şarkı" şeklinde düzeltin.`;
          appendLog('UYARI', hint);
          void sendLobbyReply(hint, user, 'request_invalid', false, { skipReactionDelay: true });
        }
        return;
      }

      if (lowerMsg.startsWith('mesaj ')) {
        const parsed = parseMessageCommand(message.slice(6));
        if (parsed) {
          await handleSendListenerMessage(user, parsed.to, parsed.message, true);
        }
        return;
      }

      if (
        lowerMsg === 'burç' ||
        lowerMsg === 'burc' ||
        lowerMsg.startsWith('burç ') ||
        lowerMsg.startsWith('burc ')
      ) {
        const signArg = message.replace(/^bur[çc](?:\s+yorumu)?/i, '').trim();
        await handleRequestHoroscope(user, signArg || undefined);
        return;
      }
      if (
        lowerMsg === 'fal' ||
        lowerMsg.startsWith('fal bak') ||
        lowerMsg.startsWith('kahve falı') ||
        lowerMsg.startsWith('kahve fali')
      ) {
        await handleRequestFortune(user, 'kahve');
        return;
      }
      if (lowerMsg === 'tarot' || lowerMsg.startsWith('tarot ') || lowerMsg.startsWith('şans kartı')) {
        await handleRequestFortune(user, 'tarot');
        return;
      }
      if (lowerMsg === 'bilmece' || lowerMsg.startsWith('bilmece ')) {
        await handleRequestFortune(user, 'bilmece');
        return;
      }

      const songQuery = extractRequestQuery(message, settings.komutOnekleri);
      if (songQuery) {
        if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
          appendLog(
            'BİLGİ',
            `[Sohbet Modu] İstek şarkı komutu yok sayıldı ("${songQuery}" aranmadı ve çalınmadı).`
          );
          return;
        }
        const inline = extractInlineDedicationFromRequest(songQuery, user);
        await enqueueRequest(user, inline.songQuery, inline.dedication);
        return;
      }

      if (/^[!.\/]?(?:çal|cal|istek|dinle|şarkı|sarki)$/i.test(lowerMsg)) {
        if (isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
          const hint = `@${user} hangi şarkıyı istediğinizi yazmadınız; lütfen "!çal Sanatçı - Şarkı Adı" şeklinde düzeltin.`;
          appendLog('UYARI', hint);
          void sendLobbyReply(hint, user, 'request_invalid', false, { skipReactionDelay: true });
        }
        return;
      }

      if (matchesBotMention(message).matched) {
        maybeTriggerAiLobbyReply(user, message);
        return;
      }

      const fallbackBotHint =
        resolveEffectiveBotName(settings.lobbyBotName, bridgeHeartbeatRef.current.activeNick) ||
        'İmajfm';
      appendLog(
        'BİLGİ',
        `Komut anlaşılmadı. Örnekler: "@${fallbackBotHint} selam", "!çal Şarkı", "!şiir", "!çay @kişi", "!aşkölçer @kişi", "!gününsözü", "!kapak", "!yarışma".`
      );
    },
    [
      appendLog,
      enqueueRequest,
      handleLobbyBotCommand,
      handleManagementCommand,
      handleRequestFortune,
      handleRequestHoroscope,
      handleSendListenerMessage,
      matchesBotMention,
      maybeTriggerAiLobbyReply,
      settings.komutOnekleri,
      settings.lobbyBotName,
      settings.varsayilanKullanici,
      touchListenerProfile,
    ]
  );

  chatHandlerRef.current = handleSubmitChatInput;

  const handleSeek = useCallback((seconds: number) => {
    setElapsedSeconds(seconds);
    try {
      const liveTrack = currentTrackRef.current;
      const usingAudio = Boolean(
        liveTrack &&
          (liveTrack.sourceType === 'local' ||
            liveTrack.sourceType === 'direct' ||
            (settingsRef.current.audioEngine !== 'youtube' &&
              !showVideoRef.current &&
              (liveTrack.directAudioUrl || liveTrack.audioPreviewUrl)))
      );
      if (usingAudio && localAudioRef.current) {
        localAudioRef.current.currentTime = seconds;
      } else {
        playerRef.current?.seekTo(seconds, true);
      }
    } catch {
      // ignore
    }
  }, []);

  const handlePlayerError = useCallback(
    async (code: number, failedEngine: 'audio' | 'youtube' = 'youtube') => {
      if (isAnnouncingRef.current && !isPlayingRef.current) return;
      const active = currentTrackRef.current;
      if (!active) return;
      // Preserve exact playback position during mid-track failover so songs never jump back to 0:00
      const justRewoundHere =
        lastIntroRewindRef.current.uid === active.uid &&
        Date.now() - lastIntroRewindRef.current.atMs < 9000;
      const resumeSec =
        !active.isLiveStream && !justRewoundHere && elapsedSecondsRef.current >= 4
          ? Math.floor(elapsedSecondsRef.current)
          : undefined;

      const retries = (failedRetryCountRef.current.get(active.uid) || 0) + 1;
      failedRetryCountRef.current.set(active.uid, retries);
      if (retries > 4) {
        consecutiveTrackErrorsRef.current += 1;
        if (consecutiveTrackErrorsRef.current >= 3) {
          recordHealthIncident(
            'drop',
            'warn',
            `Üst üste ${consecutiveTrackErrorsRef.current} parça oynatılamadı; otomatik akış bir sonraki uygun parçayı deniyor.`
          );
          consecutiveTrackErrorsRef.current = 0;
        }
        appendLog('HATA', `Parça yedek kaynaklarda da açılamadı; sıradaki parçaya geçiliyor.`);
        advanceToNext(false);
        return;
      }

      if (failedEngine === 'audio') {
        failedAudioUidRef.current.add(active.uid);

        // 1. If we have a YouTube videoId, switch cleanly from failed audio proxy to YouTube deck
        if (active.videoId) {
          const updated: TrackItem = {
            ...active,
            sourceType: 'youtube',
            directAudioUrl: undefined,
            localUrl: undefined,
            ...(resumeSec ? { resumeAtSeconds: resumeSec } : {}),
          };
          setAudioPlaybackState('loading');
          currentTrackRef.current = updated;
          setCurrentTrack(updated);
          isPlayingRef.current = true;
          setIsPlaying(true);
          appendLog(
            'UYARI',
            `Doğrudan ses akışı yanıt vermedi; YouTube oynatıcısına geçildi${
              resumeSec ? ` (${resumeSec}. sn)` : ''
            }.`
          );
          return;
        }

        // 2. If local/direct track without videoId, try resolving a YouTube/audio fallback by search query
        if (active.sourceType !== 'local' && active.sorgu) {
          try {
            const res = await apiFetch('/api/search/fallback', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ query: active.sorgu, excludeVideoIds: [] }),
            });
            if (res.ok) {
              const data = await res.json();
              if (data.videoId) {
                const updated: TrackItem = {
                  ...active,
                  sourceType: 'youtube',
                  videoId: data.videoId,
                  altVideoIds: data.altVideoIds || [],
                  directAudioUrl: undefined,
                  localUrl: undefined,
                  url: data.url,
                  ...(resumeSec ? { resumeAtSeconds: resumeSec } : {}),
                };
                setAudioPlaybackState('loading');
                currentTrackRef.current = updated;
                setCurrentTrack(updated);
                isPlayingRef.current = true;
                setIsPlaying(true);
                appendLog('BİLGİ', `Alternatif YouTube kaydı bulundu ve çalınıyor.`);
                return;
              }
            }
          } catch {
            // proceed to next track
          }
        }

        consecutiveTrackErrorsRef.current += 1;
        if (consecutiveTrackErrorsRef.current >= 3) {
          recordHealthIncident(
            'drop',
            'warn',
            `Üst üste ${consecutiveTrackErrorsRef.current} ses dosyası oynatılamadı; akış devam ettiriliyor.`
          );
          consecutiveTrackErrorsRef.current = 0;
        }
        appendLog('HATA', `Ses dosyası oynatılamadı. Sıradaki parçaya geçiliyor.`);
        advanceToNext(false);
        return;
      }

      const failedSet = failedVideoIdsRef.current.get(active.uid) || new Set<string>();
      if (active.videoId) failedSet.add(active.videoId);
      failedVideoIdsRef.current.set(active.uid, failedSet);

      if (active.sourceType !== 'local') {
        // 1. Try direct audio stream ONLY if audio engine has not already failed for this track
        if (active.directAudioUrl && !failedAudioUidRef.current.has(active.uid)) {
          const updated: TrackItem = {
            ...active,
            sourceType: 'direct',
            localUrl: active.directAudioUrl,
            ...(resumeSec ? { resumeAtSeconds: resumeSec } : {}),
          };
          setAudioPlaybackState('loading');
          currentTrackRef.current = updated;
          setCurrentTrack(updated);
          isPlayingRef.current = true;
          setIsPlaying(true);
          appendLog(
            'UYARI',
            `YouTube oynatma kısıtı (${code}); doğrudan MP3 ses akışına geçildi${
              resumeSec ? ` (${resumeSec}. sn)` : ''
            }.`
          );
          return;
        }

        // 2. Try pre-fetched YouTube mirror candidates (altVideoIds)
        const nextAlt = (active.altVideoIds || []).find((id) => id && !failedSet.has(id));
        if (nextAlt) {
          failedSet.add(nextAlt);
          const updated: TrackItem = {
            ...active,
            videoId: nextAlt,
            url: `https://www.youtube.com/watch?v=${nextAlt}`,
            ...(resumeSec ? { resumeAtSeconds: resumeSec } : {}),
          };
          setAudioPlaybackState('loading');
          currentTrackRef.current = updated;
          setCurrentTrack(updated);
          isPlayingRef.current = true;
          setIsPlaying(true);
          appendLog(
            'UYARI',
            `YouTube kaydı oynatılamadı (Kod: ${code}); alternatif kayıt deneniyor...`
          );
          return;
        }

        // 3. Ask server for a fresh YouTube Official Audio / Direct Audio mirror
        if (active.sorgu && failedSet.size < 4) {
          try {
            const res = await apiFetch('/api/search/fallback', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                query: active.sorgu,
                excludeVideoIds: Array.from(failedSet),
              }),
            });
            if (res.ok) {
              const data = await res.json();
              if (data.directAudioUrl && !failedAudioUidRef.current.has(active.uid)) {
                const updated: TrackItem = {
                  ...active,
                  sourceType: 'direct',
                  directAudioUrl: data.directAudioUrl,
                  localUrl: data.directAudioUrl,
                  ...(resumeSec ? { resumeAtSeconds: resumeSec } : {}),
                };
                setAudioPlaybackState('loading');
                currentTrackRef.current = updated;
                setCurrentTrack(updated);
                isPlayingRef.current = true;
                setIsPlaying(true);
                appendLog('BİLGİ', `Alternatif doğrudan ses akışı bulundu ve çalınıyor.`);
                return;
              }
              if (data.videoId && !failedSet.has(data.videoId)) {
                failedSet.add(data.videoId);
                const updated: TrackItem = {
                  ...active,
                  videoId: data.videoId,
                  altVideoIds: data.altVideoIds || active.altVideoIds,
                  url: data.url,
                  ...(resumeSec ? { resumeAtSeconds: resumeSec } : {}),
                };
                setAudioPlaybackState('loading');
                currentTrackRef.current = updated;
                setCurrentTrack(updated);
                isPlayingRef.current = true;
                setIsPlaying(true);
                appendLog('BİLGİ', `Alternatif YouTube kaydı bulundu ve çalınıyor.`);
                return;
              }
            }
          } catch {
            // proceed to preview/next fallback
          }
        }

        // 4. Fall back to Spotify MP3 preview URL if available
        if (
          active.audioPreviewUrl &&
          !failedAudioUidRef.current.has(active.uid) &&
          active.localUrl !== active.audioPreviewUrl
        ) {
          const updated: TrackItem = {
            ...active,
            sourceType: 'local',
            localUrl: active.audioPreviewUrl,
          };
          setAudioPlaybackState('loading');
          currentTrackRef.current = updated;
          setCurrentTrack(updated);
          isPlayingRef.current = true;
          setIsPlaying(true);
          appendLog('UYARI', `YouTube kısıtı nedeniyle Spotify ses akışına geçildi.`);
          return;
        }
      }

      appendLog('HATA', `Oynatma hatası (Kod: ${code}). Sıradaki parçaya geçiliyor.`);
      recordHealthIncident(
        'drop',
        'error',
        `Oynatma hatası (Kod: ${code}, Motor: ${failedEngine}) — sıradaki parçaya geçildi.`
      );
      advanceToNext(false);
    },
    [advanceToNext, appendLog, recordHealthIncident]
  );

  const handleTrackEnded = useCallback(() => {
    if (isAnnouncingRef.current && !isPlayingRef.current) return;
    const trackNow = currentTrackRef.current;
    if (
      trackNow &&
      !trackNow.isLiveStream &&
      (trackNow.saniye || 0) > 15 &&
      elapsedSecondsRef.current < 3.0 &&
      !isStoppedRef.current
    ) {
      // Ignore spurious stale tail END event right after track switch / announcement resume
      return;
    }
    const activeUid = trackNow?.uid || '';
    if (activeUid && lastEndedTrackUidRef.current === activeUid) return;
    if (activeUid) lastEndedTrackUidRef.current = activeUid;
    songsPlayedSinceStartRef.current += 1;
    const playedCount = songsPlayedSinceStartRef.current;
    for (const tpl of scheduledTemplatesRef.current) {
      if (tpl.enabled && tpl.everyNSongs > 0 && playedCount % tpl.everyNSongs === 0) {
        void handlePlayScheduledTemplate(tpl);
      }
    }
    if (isSpotifySessionActiveRef.current) {
      void spotifyAdvanceRef.current('next', true);
      return;
    }
    advanceToNext(true);
  }, [advanceToNext, handlePlayScheduledTemplate]);

  // ===== SPOTIFY AUDIO-ONLY PLAYER & TIMED BROADCAST ENGINE =====
  const buildSpotifyOrder = useCallback(
    (tracks: PlaylistEntry[], forceShuffle?: boolean): string[] => {
      const cfg = spotifyConfigRef.current;
      const shouldShuffle = forceShuffle ?? cfg.playMode === 'shuffle';
      if (!shouldShuffle) return tracks.map((t) => t.uid);
      return smartShuffleTracks(tracks, cfg.smartArtistSpread).map((t) => t.uid);
    },
    []
  );

  const buildSpotifyTrackItem = useCallback(
    (playlist: SpotifySavedPlaylist, entry: PlaylistEntry, skipAnnouncement: boolean): TrackItem => ({
      uid: `sp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      sourceType: 'direct',
      videoId: '',
      audioPreviewUrl: entry.audioPreviewUrl,
      directAudioUrl: entry.directAudioUrl,
      directAudioSource: 'spotify',
      sorgu: entry.sorgu || `${entry.sanatci} ${entry.sarkiAdi}`.trim(),
      baslik: entry.baslik || `${entry.sanatci} - ${entry.sarkiAdi}`.trim(),
      sanatci: entry.sanatci || 'Bilinmeyen Sanatçı',
      sarkiAdi: entry.sarkiAdi || entry.baslik || 'Spotify Şarkısı',
      url: entry.url || playlist.url,
      thumbnail: entry.thumbnail || playlist.thumbnail || '',
      sure: entry.sure || '—',
      saniye: entry.saniye || 0,
      kullanici: 'Spotify',
      addedAt: nowTimeStr(),
      isPlaylistTrack: true,
      playlistId: playlist.id,
      playlistEntryUid: entry.uid,
      playlistName: playlist.name,
      skipAnnouncement,
    }),
    []
  );

  const fadeOutLocalAudio = useCallback(async (durationMs = 1800) => {
    const audioEl = localAudioRef.current;
    if (!audioEl || audioEl.paused) return;
    const startVol = audioEl.volume;
    const steps = 12;
    const stepMs = Math.max(40, Math.floor(durationMs / steps));
    for (let i = 1; i <= steps; i += 1) {
      audioEl.volume = Math.max(0, startVol * (1 - i / steps));
      await new Promise<void>((r) => window.setTimeout(r, stepMs));
    }
  }, []);

  const playSpotifyEntry = useCallback(
    async (playlist: SpotifySavedPlaylist, entry: PlaylistEntry, isFirstInSession: boolean) => {
      if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
        appendLog('UYARI', '[Sohbet Modu] Spotify oynatmak için Yayın veya Yayın + Sohbet moduna geçin.');
        return;
      }
      const cfg = spotifyConfigRef.current;
      isSpotifySessionActiveRef.current = true;
      setIsSpotifySessionActive(true);
      setActiveSpotifyPlaylistId(playlist.id);

      let skipAnons = false;
      if (cfg.announceEveryNSongs === 0) {
        skipAnons = true;
      } else if (isFirstInSession && cfg.skipFirstAnnouncement) {
        skipAnons = true;
      } else if (!isFirstInSession && cfg.announceEveryNSongs > 1) {
        skipAnons = spotifySongsPlayedRef.current % cfg.announceEveryNSongs !== 0;
      }

      const item = buildSpotifyTrackItem(playlist, entry, skipAnons);
      await startTrackPlayback(item);

      if (
        cfg.crossfadeEnabled &&
        localAudioRef.current &&
        !settingsRef.current.programMuted &&
        !isAnnouncingRef.current &&
        !isIntroBedActiveRef.current
      ) {
        if (volumeRampTimerRef.current !== null) {
          window.clearInterval(volumeRampTimerRef.current);
          volumeRampTimerRef.current = null;
        }
        const targetVol = Math.max(0, Math.min(1, settingsRef.current.musicVolume / 100));
        localAudioRef.current.volume = 0;
        let step = 0;
        volumeRampTimerRef.current = window.setInterval(() => {
          // Never override announcement ducking mid-fade
          if (
            isAnnouncingRef.current ||
            isIntroBedActiveRef.current ||
            settingsRef.current.programMuted
          ) {
            if (localAudioRef.current && !settingsRef.current.programMuted) {
              localAudioRef.current.volume = Math.max(0.05, targetVol * 0.13);
            }
            if (volumeRampTimerRef.current !== null) {
              window.clearInterval(volumeRampTimerRef.current);
              volumeRampTimerRef.current = null;
            }
            return;
          }
          step += 1;
          if (!localAudioRef.current || step >= 10) {
            if (localAudioRef.current) localAudioRef.current.volume = targetVol;
            if (volumeRampTimerRef.current !== null) {
              window.clearInterval(volumeRampTimerRef.current);
              volumeRampTimerRef.current = null;
            }
            return;
          }
          localAudioRef.current.volume = targetVol * (step / 10);
        }, 120);
      }

      if (cfg.announceInLobby) {
        scheduleLobbyReplyRef.current(
          `🎵 Şimdi çalıyor: ${item.sanatci} – ${item.sarkiAdi} (${playlist.name})`,
          'spotify_now_playing'
        );
      }
    },
    [appendLog, buildSpotifyTrackItem, startTrackPlayback]
  );

  const handlePlaySpotifyPlaylist = useCallback(
    async (playlistId: string, startIndex = 0) => {
      const pl = spotifyPlaylistsRef.current.find((p) => p.id === playlistId);
      if (!pl || pl.tracks.length === 0) {
        setSpotifyError('Seçilen Spotify listesinde oynatılabilir şarkı bulunamadı.');
        return;
      }
      setSpotifyError(null);
      const order = buildSpotifyOrder(pl.tracks);
      spotifyQueueOrderRef.current = order;
      const safeIdx = Math.max(0, Math.min(order.length - 1, startIndex));
      spotifyCursorRef.current = safeIdx;
      spotifySongsPlayedRef.current = 0;
      const targetEntry = pl.tracks.find((t) => t.uid === order[safeIdx]) || pl.tracks[0];
      await playSpotifyEntry(pl, targetEntry, true);
    },
    [buildSpotifyOrder, playSpotifyEntry]
  );

  const executeTimedBroadcastFinish = useCallback(async () => {
    if (timedFinishInFlightRef.current) return;
    timedFinishInFlightRef.current = true;
    const tb = timedBroadcastRef.current;
    try {
      setTimedBroadcast((prev) => ({
        ...prev,
        enabled: false,
        endsAtMs: null,
        songsRemaining: null,
      }));
      appendLog('BİLGİ', 'Süreli yayın programı tamamlandı.');

      if (tb.fadeOutBeforeStop) {
        await fadeOutLocalAudio(1800);
      }
      if (tb.speakClosingAnnouncement && tb.closingText.trim()) {
        const closingMsg = formatScheduleTemplate(tb.closingText.trim(), {
          radyo: settingsRef.current.radyoAdi,
        });
        await speakAnnouncement(closingMsg, false, false, undefined, undefined, true);
        scheduleLobbyReplyRef.current(`📻 ${closingMsg}`, 'timed_closing');
      }

      if (tb.afterFinishAction === 'next_spotify_playlist') {
        const list = spotifyPlaylistsRef.current;
        if (list.length > 0) {
          const curIdx = list.findIndex((p) => p.id === activeSpotifyPlaylistIdRef.current);
          const nextPl = list[(curIdx + 1) % list.length];
          await handlePlaySpotifyPlaylist(nextPl.id, 0);
          return;
        }
      } else if (tb.afterFinishAction === 'studio_playlist') {
        isSpotifySessionActiveRef.current = false;
        setIsSpotifySessionActive(false);
        await advanceToNext(false);
        return;
      }

      isSpotifySessionActiveRef.current = false;
      setIsSpotifySessionActive(false);
      handleStop();
    } finally {
      timedFinishInFlightRef.current = false;
    }
  }, [advanceToNext, appendLog, fadeOutLocalAudio, handlePlaySpotifyPlaylist, handleStop, speakAnnouncement]);

  const handleAdvanceSpotify = useCallback(
    async (direction: 'next' | 'prev', fromTrackEnd = false) => {
      const cfg = spotifyConfigRef.current;
      const list = spotifyPlaylistsRef.current;
      const pl = list.find((p) => p.id === activeSpotifyPlaylistIdRef.current) || list[0];
      if (!pl || pl.tracks.length === 0) return;

      if (fromTrackEnd) {
        spotifySongsPlayedRef.current += 1;
        const tb = timedBroadcastRef.current;
        if (tb.enabled && tb.songsRemaining !== null) {
          const nextRemaining = tb.songsRemaining - 1;
          if (nextRemaining <= 0) {
            await executeTimedBroadcastFinish();
            return;
          }
          setTimedBroadcast((prev) => ({ ...prev, songsRemaining: nextRemaining }));
        }
      }

      if (fromTrackEnd && cfg.repeatMode === 'track' && currentTrackRef.current?.playlistEntryUid) {
        const same = pl.tracks.find((t) => t.uid === currentTrackRef.current?.playlistEntryUid);
        if (same) {
          await playSpotifyEntry(pl, same, false);
          return;
        }
      }

      let workingTracks = pl.tracks;
      if (fromTrackEnd && cfg.removePlayedTracks && currentTrackRef.current?.playlistEntryUid) {
        const removedUid = currentTrackRef.current.playlistEntryUid;
        workingTracks = pl.tracks.filter((t) => t.uid !== removedUid);
        setSpotifyPlaylists((prev) =>
          prev.map((item) => (item.id === pl.id ? { ...item, tracks: workingTracks } : item))
        );
        spotifyQueueOrderRef.current = spotifyQueueOrderRef.current.filter((id) => id !== removedUid);
        if (workingTracks.length === 0) {
          if (cfg.autoContinueNextPlaylist && list.length > 1) {
            const idx = list.findIndex((p) => p.id === pl.id);
            const nextPl = list[(idx + 1) % list.length];
            await handlePlaySpotifyPlaylist(nextPl.id, 0);
          } else {
            handleStop();
          }
          return;
        }
      }

      if (spotifyQueueOrderRef.current.length === 0) {
        spotifyQueueOrderRef.current = buildSpotifyOrder(workingTracks);
      }
      const order = spotifyQueueOrderRef.current.filter((id) =>
        workingTracks.some((t) => t.uid === id)
      );
      if (order.length === 0) {
        spotifyQueueOrderRef.current = buildSpotifyOrder(workingTracks);
      } else {
        spotifyQueueOrderRef.current = order;
      }

      const len = spotifyQueueOrderRef.current.length;
      if (len === 0) return;

      let nextCursor = spotifyCursorRef.current + (direction === 'next' ? 1 : -1);
      if (nextCursor >= len) {
        if (cfg.repeatMode === 'list') {
          nextCursor = 0;
          if (cfg.playMode === 'shuffle') {
            spotifyQueueOrderRef.current = buildSpotifyOrder(workingTracks, true);
          }
        } else if (cfg.autoContinueNextPlaylist && list.length > 1) {
          const curIdx = list.findIndex((p) => p.id === pl.id);
          const nextPl = list[(curIdx + 1) % list.length];
          await handlePlaySpotifyPlaylist(nextPl.id, 0);
          return;
        } else {
          appendLog('BİLGİ', `Spotify listesi tamamlandı: ${pl.name}`);
          handleStop();
          return;
        }
      } else if (nextCursor < 0) {
        nextCursor = len - 1;
      }

      spotifyCursorRef.current = nextCursor;
      const nextUid = spotifyQueueOrderRef.current[nextCursor];
      const nextEntry = workingTracks.find((t) => t.uid === nextUid) || workingTracks[0];
      await playSpotifyEntry({ ...pl, tracks: workingTracks }, nextEntry, false);
    },
    [
      appendLog,
      buildSpotifyOrder,
      executeTimedBroadcastFinish,
      handlePlaySpotifyPlaylist,
      handleStop,
      playSpotifyEntry,
    ]
  );

  spotifyAdvanceRef.current = handleAdvanceSpotify;

  // Countdown tick for wall-clock timed broadcasts
  useEffect(() => {
    if (!timedBroadcast.enabled || !timedBroadcast.endsAtMs) return;
    const id = window.setInterval(() => {
      if (timedBroadcastRef.current.endsAtMs && Date.now() >= timedBroadcastRef.current.endsAtMs) {
        void executeTimedBroadcastFinish();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [executeTimedBroadcastFinish, timedBroadcast.enabled, timedBroadcast.endsAtMs]);

  const handleLoadSpotifyUrl = useCallback(
    async (url: string, customName: string, playNow: boolean) => {
      setIsSpotifyLoading(true);
      setSpotifyError(null);
      try {
        const res = await apiFetch('/api/spotify/resolve', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url, audioOnly: true, limit: 2000 }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || 'Spotify bağlantısı çözümlenemedi.');
        }
        const rawTracks: PlaylistEntry[] = Array.isArray(data?.tracks) ? data.tracks : [];
        if (rawTracks.length === 0) {
          throw new Error('Bu Spotify bağlantısında şarkı bulunamadı.');
        }
        const totalInSource = Math.max(Number(data?.totalCount || 0), rawTracks.length);
        const saved: SpotifySavedPlaylist = {
          id: `sp-pl-${Date.now()}`,
          name: customName || data?.playlistTitle || 'Spotify Çalma Listesi',
          url,
          entityType:
            data?.entityType === 'album' || data?.entityType === 'track'
              ? data.entityType
              : 'playlist',
          thumbnail: rawTracks[0]?.thumbnail || '',
          createdAt: nowTimeStr(),
          totalSourceCount: totalInSource,
          tracks: rawTracks.map((t) => ({
            ...t,
            uid: t.uid || makeId(),
            sourceType: 'direct',
            videoId: '',
            directAudioSource: 'spotify',
          })),
        };
        setSpotifyPlaylists((prev) => [saved, ...prev]);
        setActiveSpotifyPlaylistId(saved.id);
        appendLog(
          'BAŞARILI',
          `Spotify listesi eklendi (Saf Ses): ${saved.name} (${saved.tracks.length}/${totalInSource} şarkı)`
        );
        if (playNow) {
          await handlePlaySpotifyPlaylist(saved.id, 0);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Spotify listesi yüklenemedi.';
        setSpotifyError(msg);
        appendLog('HATA', msg);
      } finally {
        setIsSpotifyLoading(false);
      }
    },
    [appendLog, handlePlaySpotifyPlaylist]
  );

  const handleDeleteSpotifyPlaylist = useCallback(
    (id: string) => {
      setSpotifyPlaylists((prev) => {
        const next = prev.filter((p) => p.id !== id);
        if (activeSpotifyPlaylistIdRef.current === id) {
          setActiveSpotifyPlaylistId(next[0]?.id || '');
        }
        return next;
      });
      appendLog('BİLGİ', 'Spotify listesi kaldırıldı.');
    },
    [appendLog]
  );

  const handleRemoveSpotifyTrack = useCallback((playlistId: string, trackUid: string) => {
    setSpotifyPlaylists((prev) =>
      prev.map((pl) =>
        pl.id === playlistId
          ? { ...pl, tracks: pl.tracks.filter((t) => t.uid !== trackUid) }
          : pl
      )
    );
    spotifyQueueOrderRef.current = spotifyQueueOrderRef.current.filter((uid) => uid !== trackUid);
  }, []);

  const handleRemoveSpotifyTracksBulk = useCallback(
    (playlistId: string, trackUids: string[]) => {
      const uidSet = new Set(trackUids);
      if (uidSet.size === 0) return;
      setSpotifyPlaylists((prev) =>
        prev.map((pl) =>
          pl.id === playlistId
            ? { ...pl, tracks: pl.tracks.filter((t) => !uidSet.has(t.uid)) }
            : pl
        )
      );
      spotifyQueueOrderRef.current = spotifyQueueOrderRef.current.filter((uid) => !uidSet.has(uid));
      appendLog('BİLGİ', `Spotify listesinden ${uidSet.size} şarkı kaldırıldı.`);
    },
    [appendLog]
  );

  const handleRemoveSpotifyDuplicates = useCallback(
    (playlistId: string) => {
      let removedCount = 0;
      setSpotifyPlaylists((prev) =>
        prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          const seen = new Set<string>();
          const unique: PlaylistEntry[] = [];
          for (const t of pl.tracks) {
            const key = normalizeStrictSongKey(t.sanatci, t.sarkiAdi || t.baslik);
            if (key && seen.has(key)) {
              removedCount += 1;
              continue;
            }
            if (key) seen.add(key);
            unique.push(t);
          }
          return { ...pl, tracks: unique };
        })
      );
      if (removedCount > 0) {
        appendLog('BAŞARILI', `Spotify listesindeki ${removedCount} tekrar şarkı temizlendi.`);
      } else {
        appendLog('BİLGİ', 'Bu Spotify listesinde tekrarlanan şarkı bulunamadı.');
      }
    },
    [appendLog]
  );

  const handlePlaySpotifyTrackNow = useCallback(
    async (playlistId: string, trackUid: string) => {
      const pl = spotifyPlaylistsRef.current.find((p) => p.id === playlistId);
      if (!pl) return;
      const entry = pl.tracks.find((t) => t.uid === trackUid);
      if (!entry) return;
      if (spotifyQueueOrderRef.current.length === 0) {
        spotifyQueueOrderRef.current = buildSpotifyOrder(pl.tracks);
      }
      const pos = spotifyQueueOrderRef.current.indexOf(trackUid);
      if (pos >= 0) spotifyCursorRef.current = pos;
      await playSpotifyEntry(pl, entry, spotifySongsPlayedRef.current === 0);
    },
    [buildSpotifyOrder, playSpotifyEntry]
  );

  const handlePlaySpotifyNextTrack = useCallback(
    (playlistId: string, trackUid: string) => {
      const pl = spotifyPlaylistsRef.current.find((p) => p.id === playlistId);
      if (!pl) return;
      const entry = pl.tracks.find((t) => t.uid === trackUid);
      if (!entry) return;
      const base =
        spotifyQueueOrderRef.current.length > 0
          ? spotifyQueueOrderRef.current.filter((id) => id !== trackUid)
          : pl.tracks.map((t) => t.uid).filter((id) => id !== trackUid);
      const insertAt = Math.min(base.length, spotifyCursorRef.current + 1);
      base.splice(insertAt, 0, trackUid);
      spotifyQueueOrderRef.current = base;
      appendLog('BAŞARILI', `Sıradaki Spotify parçası ayarlandı: ${entry.sanatci} - ${entry.sarkiAdi}`);
    },
    [appendLog]
  );

  const handleQueueSpotifyTrack = useCallback(
    (entry: PlaylistEntry) => {
      const pl = spotifyPlaylistsRef.current.find((p) => p.id === activeSpotifyPlaylistIdRef.current);
      const item = buildSpotifyTrackItem(
        pl || {
          id: 'sp-temp',
          name: 'Spotify',
          url: entry.url,
          entityType: 'track',
          createdAt: nowTimeStr(),
          tracks: [entry],
        },
        entry,
        false
      );
      setQueue((prev) => [...prev, item]);
      appendLog('BAŞARILI', `Kuyruğa eklendi (Spotify saf ses): ${item.sanatci} - ${item.sarkiAdi}`);
    },
    [appendLog, buildSpotifyTrackItem]
  );

  const handleShuffleSpotifyNow = useCallback(() => {
    const pl = spotifyPlaylistsRef.current.find((p) => p.id === activeSpotifyPlaylistIdRef.current);
    if (!pl || pl.tracks.length === 0) return;
    setSpotifyConfig((prev) => ({ ...prev, playMode: 'shuffle' }));
    spotifyQueueOrderRef.current = smartShuffleTracks(
      pl.tracks,
      spotifyConfigRef.current.smartArtistSpread
    ).map((t) => t.uid);
    spotifyCursorRef.current = 0;
    appendLog('BAŞARILI', `Spotify sırası akıllı karıştırıldı (${pl.tracks.length} şarkı).`);
  }, [appendLog]);

  const handleTransferSpotifyToStudioPlaylist = useCallback(
    (playlistId: string): string | null => {
      const sp = spotifyPlaylistsRef.current.find((p) => p.id === playlistId);
      if (!sp) return null;
      const newId = `pl-sp-${Date.now()}`;
      const studioPl: RadioPlaylist = {
        id: newId,
        name: `[Spotify] ${sp.name}`,
        genre: 'karma',
        description: `Spotify bağlantısından aktarıldı (${sp.tracks.length} şarkı, saf ses)`,
        isSystem: false,
        tracks: sp.tracks.map((t) => ({
          ...t,
          uid: makeId(),
          sourceType: 'direct',
          videoId: '',
          directAudioSource: 'spotify',
        })),
      };
      setPlaylists((prev) => [studioPl, ...prev]);
      appendLog('BAŞARILI', `"${sp.name}" ana stüdyo listelerine aktarıldı.`);
      return newId;
    },
    [appendLog]
  );

  const handleBindSpotifyToProgram = useCallback(
    (playlistId: string) => {
      const createdId = handleTransferSpotifyToStudioPlaylist(playlistId);
      if (createdId) {
        updateSettings({ activePlaylistId: createdId });
      }
      setActiveTab('program');
    },
    [handleTransferSpotifyToStudioPlaylist, updateSettings]
  );

  const handleStartTimedBroadcast = useCallback(() => {
    const tb = timedBroadcastRef.current;
    const isSongBased = tb.songLimit > 0;
    const next: TimedBroadcastConfig = {
      ...tb,
      enabled: true,
      endsAtMs: isSongBased ? null : Date.now() + Math.max(1, tb.durationMinutes) * 60_000,
      songsRemaining: isSongBased ? tb.songLimit : null,
    };
    timedFinishInFlightRef.current = false;
    setTimedBroadcast(next);
    appendLog(
      'BAŞARILI',
      isSongBased
        ? `Süreli yayın başlatıldı: ${tb.songLimit} şarkı sonra işlem uygulanacak.`
        : `Süreli yayın başlatıldı: ${tb.durationMinutes} dakika geri sayım aktif.`
    );
    if (!isPlayingRef.current && activeSpotifyPlaylistIdRef.current) {
      void handlePlaySpotifyPlaylist(activeSpotifyPlaylistIdRef.current, 0);
    }
  }, [appendLog, handlePlaySpotifyPlaylist]);

  const handleCancelTimedBroadcast = useCallback(() => {
    timedFinishInFlightRef.current = false;
    setTimedBroadcast((prev) => ({
      ...prev,
      enabled: false,
      endsAtMs: null,
      songsRemaining: null,
    }));
    appendLog('BİLGİ', 'Süreli yayın zamanlayıcısı iptal edildi.');
  }, [appendLog]);

  // Keep latest handlers wired into refs used by the background schedule engine
  scheduleStopRef.current = handleStop;
  scheduleResumeRef.current = handleResume;
  scheduleAdvanceRef.current = () => {
    void advanceToNext(false);
  };
  scheduleLobbyReplyRef.current = (text: string, kind: string) => {
    void sendLobbyReply(text, undefined, kind, false, { skipReactionDelay: true });
  };

  // Continuous Stream Watchdog: Web-Worker timer guarantees playlist / auto-stream never stalls, mutes silently, or drops in background tabs
  useEffect(() => {
    const stop = createBackgroundInterval(() => {
      const liveSettings = settingsRef.current;
      if (
        !isBroadcastModuleEnabled(liveSettings.operationMode) ||
        !liveSettings.otomatikDevam ||
        isStoppedRef.current ||
        !hasPlayedFirstRef.current
      ) {
        idleSinceRef.current = null;
        errorSinceRef.current = null;
        blockedSinceRef.current = null;
        loadingSinceRef.current = null;
        frozenSinceRef.current = null;
        lastWatchdogElapsedRef.current = -1;
        return;
      }

      const busy =
        advancingLockRef.current ||
        autoDjLockRef.current ||
        isSearching ||
        isPodcastBusyRef.current ||
        isAnnouncingRef.current;

      if (!currentTrackRef.current && queueRef.current.length === 0 && !isPlayingRef.current && !busy) {
        const now = Date.now();
        if (!idleSinceRef.current) {
          idleSinceRef.current = now;
        } else if (now - idleSinceRef.current > 3500) {
          idleSinceRef.current = null;
          appendLog('BİLGİ', 'Kesintisiz akış bekçisi: Sıradaki liste parçası devreye alınıyor...');
          void triggerAutoDj(true, true);
        }
      } else {
        idleSinceRef.current = null;
      }

      const activeNow = currentTrackRef.current;
      const liveAudioState = audioPlaybackStateRef.current;
      if (activeNow && isPlayingRef.current && !busy) {
        const now = Date.now();
        const isUsingDirectAudio = Boolean(
          activeNow.sourceType === 'local' ||
            (activeNow.sourceType === 'direct' && !failedAudioUidRef.current.has(activeNow.uid)) ||
            (!showVideoRef.current &&
              !failedAudioUidRef.current.has(activeNow.uid) &&
              activeNow.directAudioUrl &&
              !(
                activeNow.videoId &&
                (activeNow.directAudioSource === 'deezer' || activeNow.directAudioUrl.includes('trackId=dz'))
              ))
        );
        const activeEngine: 'audio' | 'youtube' = isUsingDirectAudio ? 'audio' : 'youtube';

        if (liveAudioState === 'error') {
          if (!errorSinceRef.current) {
            errorSinceRef.current = now;
          } else if (now - errorSinceRef.current > 3500) {
            errorSinceRef.current = null;
            appendLog('UYARI', 'Kesintisiz akış bekçisi: Hatalı ses akışı yedek kaynağa yönlendiriliyor...');
            void handlePlayerError(995, activeEngine);
            return;
          }
        } else {
          errorSinceRef.current = null;
        }

        if (liveAudioState === 'blocked') {
          if (!blockedSinceRef.current) {
            blockedSinceRef.current = now;
            unlockAudioPlayback();
            setAudioUnlockTick((t) => t + 1);
          } else if (now - blockedSinceRef.current > (activeEngine === 'audio' ? 6000 : 10000)) {
            blockedSinceRef.current = null;
            appendLog('UYARI', 'Ses çıkışı tarayıcı tarafından engellendi; yedek oynatıcıya geçiliyor...');
            void handlePlayerError(994, activeEngine);
            return;
          }
        } else {
          blockedSinceRef.current = null;
        }

        if (liveAudioState === 'loading') {
          if (!loadingSinceRef.current) {
            loadingSinceRef.current = now;
          } else if (now - loadingSinceRef.current > 10000) {
            loadingSinceRef.current = null;
            appendLog('UYARI', 'Parça yüklemesi zaman aşımına uğradı; yedek kaynağa geçiliyor...');
            void handlePlayerError(993, activeEngine);
            return;
          }
        } else {
          loadingSinceRef.current = null;
        }

        if (liveAudioState === 'playing' && !activeNow.isLiveStream) {
          const curSec = elapsedSecondsRef.current;
          if (Math.abs(curSec - lastWatchdogElapsedRef.current) >= 0.25) {
            lastWatchdogElapsedRef.current = curSec;
            frozenSinceRef.current = null;
          } else {
            if (!frozenSinceRef.current) {
              frozenSinceRef.current = now;
            } else if (now - frozenSinceRef.current > 16000) {
              frozenSinceRef.current = null;
              appendLog('UYARI', 'Şarkı süresi dondu; akış yedek kaynağa aktarılıyor...');
              void handlePlayerError(992, activeEngine);
              return;
            }
          }
        } else {
          frozenSinceRef.current = null;
          lastWatchdogElapsedRef.current = -1;
        }
      } else {
        errorSinceRef.current = null;
        blockedSinceRef.current = null;
        loadingSinceRef.current = null;
        frozenSinceRef.current = null;
        lastWatchdogElapsedRef.current = -1;
      }
    }, 2500);
    return stop;
  }, [appendLog, handlePlayerError, isSearching, triggerAutoDj]);

  const handleProgress = useCallback((curr: number, total: number) => {
    elapsedSecondsRef.current = curr;
    if (curr >= 8 && consecutiveTrackErrorsRef.current > 0) {
      consecutiveTrackErrorsRef.current = 0;
    }
    // Throttle React state updates to ~1Hz so the full studio UI never stutters during playback
    if (
      Math.floor(curr) !== Math.floor(lastRenderedElapsedRef.current) ||
      curr < 0.8
    ) {
      lastRenderedElapsedRef.current = curr;
      setElapsedSeconds(curr);
      if (total > 0) setTotalSeconds(total);
    }

    // Anti-late pre-prepare watchdog: guarantee next announcement audio is ready before song ends
    const activeNow = currentTrackRef.current;
    if (
      activeNow &&
      !activeNow.isLiveStream &&
      settingsRef.current.sesAnonsDurumu &&
      total >= 20 &&
      total - curr <= 40 &&
      total - curr > 6 &&
      latePreprepUidRef.current !== activeNow.uid &&
      !preprepareInFlightUidRef.current &&
      (!prepreparedTransitionRef.current ||
        prepreparedTransitionRef.current.endedTrackUid !== activeNow.uid ||
        !prepreparedTransitionRef.current.audioBase64)
    ) {
      latePreprepUidRef.current = activeNow.uid;
      void preprepareTransitionRef.current(activeNow, playSessionRef.current, true);
    }
  }, []);

  // Keep browser audio context alive across tabs/background + sync OS MediaSession controls
  useEffect(() => {
    setBackgroundAudioKeepAlive(isPlaying || isAnnouncing);
    return () => setBackgroundAudioKeepAlive(false);
  }, [isPlaying, isAnnouncing]);

  useEffect(() => {
    updateMediaSession({
      title: currentTrack?.sarkiAdi || settings.radyoAdi,
      artist: currentTrack?.sanatci || 'Okeysin Radyo DJ',
      stationName: settings.radyoAdi,
      artwork: currentTrack?.thumbnail,
      isPlaying,
      onPlay: () => handleResume(),
      onPause: () => {
        isPlayingRef.current = false;
        setIsPlaying(false);
        isStoppedRef.current = true;
        setIsStopped(true);
      },
      onNext: () => handleSkip(),
      onStop: () => handleStop(),
    });
  }, [currentTrack, handleResume, handleSkip, handleStop, isPlaying, settings.radyoAdi]);

  const handleTopBarBroadcastToggle = useCallback(() => {
    if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) {
      appendLog('UYARI', '[Sohbet Modu] Yayın başlatmak için Yayın veya Yayın + Sohbet moduna geçin.');
      return;
    }
    if (isPlayingRef.current || isAnnouncingRef.current) {
      handleStop();
    } else {
      void handleResume();
    }
  }, [appendLog, handleResume, handleStop]);

  const handleDownloadReport = useCallback(() => {
    const content = generateSessionReportTxt({
      stationName: settings.radyoAdi,
      currentTrack,
      queue,
      history,
      listenerMessages,
      scoreboard,
    });
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `yayin_raporu_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    appendLog('BAŞARILI', 'Yayın oturum raporu (.txt) indirildi.');
  }, [appendLog, currentTrack, history, listenerMessages, queue, scoreboard, settings.radyoAdi]);

  const activeParticipants = Array.from(
    new Set([
      ...queue.map((q) => q.kullanici.split('→')[0].trim()),
      ...listenerMessages.map((m) => m.from),
      ...Object.keys(scoreboard),
    ])
  ).filter((n) => n && n !== 'Otomatik DJ');

  const showMiniDock = activeTab !== 'desk' && (Boolean(currentTrack) || isAnnouncing);

  const resolveActiveAudioSrc = (
    track: TrackItem | null,
    engine: AudioEngineMode,
    videoMonitorOn: boolean
  ): string | null => {
    if (!track) return null;
    if (track.sourceType === 'local' && track.localUrl) return track.localUrl;
    if (failedAudioUidRef.current.has(track.uid)) return null;
    const isShortPreviewForYt = Boolean(
      track.videoId &&
        (track.directAudioSource === 'deezer' ||
          (track.directAudioUrl && track.directAudioUrl.includes('trackId=dz')))
    );
    // Lock Spotify & direct-audio tracks strictly to audio-only deck regardless of showVideo toggle
    if (
      !isShortPreviewForYt &&
      (track.sourceType === 'direct' || track.directAudioSource === 'spotify') &&
      (track.directAudioUrl || track.audioPreviewUrl || track.localUrl)
    ) {
      return track.directAudioUrl || track.audioPreviewUrl || track.localUrl || null;
    }
    // Never switch a track mid-playback from direct MP3 to YouTube when toggling video monitor
    if (engine === 'direct_audio' && !isShortPreviewForYt && track.directAudioUrl) {
      return track.directAudioUrl;
    }
    const mobilePreferDirect = Boolean(settings.mobileBackgroundAudioMode);
    if (!videoMonitorOn && (engine === 'auto' || mobilePreferDirect)) {
      if (!isShortPreviewForYt && track.directAudioUrl) return track.directAudioUrl;
      if (!track.videoId && track.audioPreviewUrl) return track.audioPreviewUrl;
    }
    if (!track.videoId && (track.directAudioUrl || track.audioPreviewUrl)) {
      return track.directAudioUrl || track.audioPreviewUrl || null;
    }
    return null;
  };

  const activeAudioSrc = resolveActiveAudioSrc(currentTrack, settings.audioEngine, showVideo);
  const useYouTubeDeck = Boolean(currentTrack && currentTrack.videoId && !activeAudioSrc);

  // Enforce strict mutual exclusivity between LocalAudioDeck and YouTubeDeck so two recordings never desync/overlap
  useEffect(() => {
    try {
      if (activeAudioSrc) {
        playerRef.current?.pauseVideo?.();
      } else if (useYouTubeDeck) {
        localAudioRef.current?.pause?.();
      }
    } catch {
      // ignore
    }
  }, [activeAudioSrc, useYouTubeDeck, currentTrack?.uid]);

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100">
      <TopBar
        stationName={settings.radyoAdi}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isBroadcasting={isPlaying || isAnnouncing}
        isStarting={isStartingBroadcast || isAutoDjLoading}
        isTransmitterLive={broadcastStatus?.state === 'live'}
        operationMode={resolveOperationMode(settings.operationMode)}
        onChangeOperationMode={handleChangeOperationMode}
        onToggleBroadcast={handleTopBarBroadcastToggle}
        programMuted={Boolean(settings.programMuted)}
        onToggleProgramMute={() => updateSettings({ programMuted: !settings.programMuted })}
        adminUsername={adminUsername}
        onLogout={onLogout}
        allowedTabs={allowedTabs}
      />

      {/* Persistent Audio / Video Engine mounted at root so tab switching NEVER stops playback */}
      <div
        className={
          showVideo && useYouTubeDeck
            ? 'fixed bottom-20 right-6 z-40 w-[340px] rounded-xl border border-slate-700 bg-[#0E1420] p-2.5 shadow-2xl'
            : ''
        }
      >
        {showVideo && useYouTubeDeck && (
          <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
            <span className="truncate font-medium">
              {currentTrack ? `${currentTrack.sanatci} - ${currentTrack.sarkiAdi}` : 'Canlı Video Monitör'}
            </span>
            <button
              type="button"
              onClick={() => setShowVideo(false)}
              className="rounded px-1.5 py-0.5 text-[11px] text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
            >
              Gizle
            </button>
          </div>
        )}
        <YouTubeDeck
          trackKey={currentTrack?.uid || ''}
          videoId={useYouTubeDeck && currentTrack ? currentTrack.videoId : null}
          isPlaying={isPlaying && useYouTubeDeck && isBroadcastModuleEnabled(settings.operationMode)}
          isDucked={isIntroBedActive || (isAnnouncing && settings.autoDucking) || isMicDucking}
          duckLevel={isMicDucking ? liveDuckRatio : 0.13}
          duckFadeProfile={isMicDucking ? liveDuckFadeProfile : 'yumusak'}
          suspendWatchdog={isAnnouncing || isIntroBedActive || isPodcastPlayingOnAir}
          programMuted={Boolean(settings.programMuted)}
          volume={settings.musicVolume}
          showVideo={showVideo && useYouTubeDeck}
          resumeAtSeconds={currentTrack?.resumeAtSeconds || 0}
          onProgress={handleProgress}
          onEnded={handleTrackEnded}
          onError={(code) => handlePlayerError(code, 'youtube')}
          onPlaybackStateChange={(st) => {
            if (useYouTubeDeck) setAudioPlaybackState(st);
          }}
          playerRefOut={(p) => {
            playerRef.current = p;
          }}
        />
        <LocalAudioDeck
          trackKey={currentTrack?.uid || ''}
          src={activeAudioSrc}
          isPlaying={isPlaying && Boolean(activeAudioSrc) && isBroadcastModuleEnabled(settings.operationMode)}
          isDucked={isIntroBedActive || (isAnnouncing && settings.autoDucking) || isMicDucking}
          duckLevel={isMicDucking ? liveDuckRatio : 0.13}
          duckFadeProfile={isMicDucking ? liveDuckFadeProfile : 'yumusak'}
          suspendWatchdog={isAnnouncing || isIntroBedActive || isPodcastPlayingOnAir}
          programMuted={Boolean(settings.programMuted)}
          volume={settings.musicVolume}
          unlockTrigger={audioUnlockTick}
          resumeAtSeconds={currentTrack?.resumeAtSeconds || 0}
          onProgress={handleProgress}
          onEnded={handleTrackEnded}
          onError={() => handlePlayerError(404, 'audio')}
          onPlaybackStateChange={(st) => {
            if (activeAudioSrc) setAudioPlaybackState(st);
          }}
          audioRefOut={(a) => {
            localAudioRef.current = a;
          }}
        />
      </div>

      <main className={showMiniDock ? 'pb-24' : ''}>
        {access?.isAdmin && access.daysLeft !== null && access.daysLeft <= 14 && (
          <p role="alert" className="bg-amber-500 px-6 py-2 text-sm font-semibold text-slate-950">
            {access.daysLeft > 0 ? `Lisansınız ${access.daysLeft} gün içinde sona eriyor.` : 'Lisans süreniz doldu.'} Yenilemek için satıcınıza başvurun.
          </p>
        )}
        {activeTab === 'stats' && <StatsPanel />}
        {activeTab === 'users' && <UsersPanel />}

        {activeTab === 'desk' && (
          <BroadcastDesk
            settings={settings}
            playlists={playlists}
            playlistCursors={playlistCursors}
            onUpdateSettings={updateSettings}
            onChangeOperationMode={handleChangeOperationMode}
            onSelectGenreChannel={handleSelectGenreChannel}
            onSetActivePlaylist={handleSetActivePlaylist}
            onStartAutoPlaylist={(id, startIdx, graceful) => {
              void handleStartAutoPlaylist(id, startIdx, graceful);
            }}
            onCancelLiveStream={() => {
              void handleCancelLiveStream();
            }}
            onOpenPlaylistsTab={() => setActiveTab('playlists')}
            onImportLocalFiles={handleImportLocalFiles}
            currentTrack={currentTrack}
            queue={queue}
            listenerMessages={listenerMessages}
            isPlaying={isPlaying}
            isStartingBroadcast={isStartingBroadcast || isAutoDjLoading}
            audioPlaybackState={audioPlaybackState}
            isAnnouncing={isAnnouncing}
            isSearching={isSearching}
            isAutoDjLoading={isAutoDjLoading}
            isHoroscopeLoading={isHoroscopeLoading}
            isFortuneLoading={isFortuneLoading}
            isDjTalkLoading={isDjTalkLoading}
            isAgendaLoading={isAgendaLoading}
            lobbyConnected={lobbyConnected}
            bridgeHeartbeat={bridgeHeartbeat}
            activeAnonsText={activeAnonsText}
            elapsedSeconds={elapsedSeconds}
            totalSeconds={totalSeconds}
            logs={logs}
            voiceClips={voiceClips}
            pendingVoiceIntro={pendingVoiceIntro}
            onTogglePlay={handleTogglePlay}
            onUnlockAudio={handleUnlockAudio}
            onStop={handleStop}
            onSkip={handleSkip}
            onClearQueue={handleClearQueue}
            onRemoveTrack={handleRemoveTrack}
            onPlayTrackNow={handlePlayTrackNow}
            onLikeCurrentTrack={handleLikeCurrentTrack}
            onReplayAnnouncement={() => speakAnnouncement(activeAnonsText, false)}
            onTriggerAutoDj={() => {
              unlockAudioPlayback();
              triggerAutoDj(true, false);
            }}
            onTriggerHoroscope={() =>
              handleRequestHoroscope(settings.varsayilanKullanici)
            }
            onTriggerFortune={() =>
              handleRequestFortune(settings.varsayilanKullanici, 'kahve')
            }
            onTriggerDjTalk={handleTriggerDjTalk}
            onTriggerAgenda={() => handleRequestAgenda('genel', '', true)}
            onSaveVoiceClip={handleSaveVoiceClip}
            onPlayVoiceClipNow={handlePlayVoiceClipNow}
            onQueueVoiceClipForStart={handleQueueVoiceClipForStart}
            onCancelPendingVoiceIntro={handleCancelPendingVoiceIntro}
            onDeleteVoiceClip={handleDeleteVoiceClip}
            onSubmitChatInput={(raw) => {
              unlockAudioPlayback();
              handleSubmitChatInput(raw);
            }}
            onQuickAddRequest={(u, q, d) => {
              unlockAudioPlayback();
              enqueueRequest(u, q, d);
            }}
            onSendListenerMessage={handleSendListenerMessage}
            onSpeakListenerMessage={handleSpeakListenerMessage}
            onSeek={handleSeek}
            showVideo={showVideo}
            onToggleVideo={() => setShowVideo((v) => !v)}
            transmitterStatus={broadcastStatus}
            metarenBotNick={metarenStatus?.botNick || ''}
            onOpenBroadcaster={() => setActiveTab('broadcaster')}
            activeGem={gems.find((g) => g.id === activeGemId) || gems[0]}
            gems={gems}
            autoGemEveryNSongs={autoGemEveryNSongs}
            onSelectGem={setActiveGemId}
            onChangeAutoGemInterval={setAutoGemEveryNSongs}
            isGemLoading={isGemLoading}
            onQuickGemCommand={async (instruction) => {
              const g = gems.find((item) => item.id === activeGemId) || gems[0];
              if (!g) return;
              await handleRunGem({
                gem: g,
                instruction,
                speakOnAir: true,
                queueRecommendedSong: false,
              });
            }}
            onOpenGemTab={() => setActiveTab('gem')}
            onTranscribeVoiceToGem={handleTranscribeFromVoiceDeckToGem}
            onApplyShowPreset={handleApplyShowPreset}
            onLiveMicDuckChange={setIsMicDucking}
            onTriggerSoundEffect={handleTriggerSoundEffect}
            onSwitchTrackSource={handleSwitchTrackSource}
            listenerProfiles={listenerProfiles}
            lobbyChatFeed={lobbyChatFeed}
            lobbyReplies={lobbyReplies}
            lobbyGame={lobbyGame}
            isLobbyAiReplying={isLobbyAiReplying}
            mutedUsers={mutedUsers}
            moderationLog={moderationLog}
            onAiReplyToLobby={handleAiReplyToLobby}
            onSendDirectLobbyReply={(text, targetUser, kind) =>
              sendLobbyReply(text, targetUser, kind || 'manual_lobby', true)
            }
            onDeleteLobbyMessage={handleDeleteLobbyMessage}
            onMuteUser={(u) => handleMuteUser(u, 'manual')}
            onUnmuteUser={handleUnmuteUser}
            onOpenLobbySettings={() => setActiveTab('bot')}
            onStartLobbyQuiz={() => {
              void handleStartQuiz();
            }}
            onStartLobbyGame={(mode) => {
              void handleStartLobbyGame(mode);
            }}
            onCloseLobbyGame={handleCloseLobbyGame}
            onTriggerLobbyTopic={() => {
              void handleTriggerTopicStarter(true);
            }}
            lobbySilenceAnalysis={lobbySilenceAnalysis}
            lobbySentiment={lobbySentiment}
            tournamentEvents={tournamentEvents}
            onRecordTournamentOutcome={handleRecordTournamentOutcome}
            onTriggerSilenceReengagement={() => {
              void handleTriggerSilenceReengagement(undefined, true);
            }}
            onRunLobbyModule={(cmd) => {
              void handleManagementCommand(cmd, undefined, true);
            }}
            onUploadBedFile={handleUploadBedFile}
            onSelectBedTrack={handleSelectBedTrack}
            onDeleteBedTrack={handleDeleteBedTrack}
          />
        )}

        {(activeTab === 'live' || liveStudioVisited) && (() => {
          const activeLivePlaylist =
            playlists.find((p) => p.id === settings.activePlaylistId) || playlists[0] || null;
          let upcomingLiveTrack: TrackItem | null = queue[0] || null;
          if (!upcomingLiveTrack && activeLivePlaylist && activeLivePlaylist.tracks.length > 0) {
            const curIdx = currentTrack
              ? activeLivePlaylist.tracks.findIndex(
                  (t) =>
                    (currentTrack.playlistEntryUid && t.uid === currentTrack.playlistEntryUid) ||
                    (currentTrack.videoId && t.videoId === currentTrack.videoId) ||
                    (currentTrack.url && t.url === currentTrack.url)
                )
              : -1;
            const nextEntry =
              activeLivePlaylist.tracks[(curIdx + 1) % activeLivePlaylist.tracks.length] || null;
            if (nextEntry) {
              upcomingLiveTrack = {
                uid: `pl-next-${nextEntry.uid}`,
                sourceType: nextEntry.sourceType,
                videoId: nextEntry.videoId || '',
                altVideoIds: nextEntry.altVideoIds,
                audioPreviewUrl: nextEntry.audioPreviewUrl,
                directAudioUrl: nextEntry.directAudioUrl,
                directAudioSource: nextEntry.directAudioSource,
                localUrl: nextEntry.localUrl,
                fileName: nextEntry.fileName,
                sorgu: nextEntry.sorgu,
                baslik: nextEntry.baslik,
                sanatci: nextEntry.sanatci,
                sarkiAdi: nextEntry.sarkiAdi,
                url: nextEntry.url,
                thumbnail: nextEntry.thumbnail,
                sure: nextEntry.sure,
                saniye: nextEntry.saniye,
                kullanici: '',
                addedAt: '',
                isAutoDj: true,
                isPlaylistTrack: true,
                playlistId: activeLivePlaylist.id,
                playlistEntryUid: nextEntry.uid,
                playlistName: activeLivePlaylist.name,
                genre: nextEntry.genre,
                isLiveStream: nextEntry.isLiveStream,
              };
            }
          }
          return (
            <div className={activeTab === 'live' ? '' : 'hidden'}>
              <LiveStudioView
                stationName={settings.radyoAdi}
                hostName={settings.liveDjName || settings.varsayilanKullanici || 'Patron'}
                gems={gems}
                activeGemId={activeGemId}
                lobbyChatFeed={lobbyChatFeed}
                broadcastStatus={broadcastStatus}
                deskCurrentTrack={currentTrack}
                nextTrack={upcomingLiveTrack}
                deskIsPlaying={isPlaying}
                activePlaylist={activeLivePlaylist}
                stayInActivePlaylist={settings.stayInActivePlaylist !== false}
                onToggleStayInActivePlaylist={() => {
                  const next = settings.stayInActivePlaylist === false;
                  updateSettings({ stayInActivePlaylist: next });
                  appendLog(
                    'BİLGİ',
                    next
                      ? 'Liste Kilidi açıldı: yalnızca aktif liste ve istekler çalacak.'
                      : 'Liste Kilidi kapatıldı.'
                  );
                }}
                queue={queue}
                onPauseDeskAudio={() => {
                  if (isPlaying) handleTogglePlay();
                }}
                onStartDeskPlaylist={() => {
                  if (!isBroadcastModuleEnabled(settingsRef.current.operationMode)) return;
                  if (isPlayingRef.current) return;
                  unlockAudioPlayback();
                  void handleResume();
                }}
                onToggleDeskPlay={handleTogglePlay}
                onSkipDeskTrack={() => {
                  void handleSkip();
                }}
                onLiveDeskDuckChange={handleLiveDeskDuckChange}
                onLiveExclusiveLockChange={setLiveExclusiveLockActive}
                onAppendLog={appendLog}
                apiFetch={apiFetch}
              />
            </div>
          );
        })()}

        {activeTab === 'spotify' && (
          <SpotifyPlayerView
            playlists={spotifyPlaylists}
            activePlaylistId={activeSpotifyPlaylistId}
            config={spotifyConfig}
            timedConfig={timedBroadcast}
            isLoading={isSpotifyLoading}
            isSpotifySessionActive={isSpotifySessionActive}
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            isAnnouncing={isAnnouncing}
            isTransmitterLive={broadcastStatus?.state === 'live'}
            elapsedSeconds={elapsedSeconds}
            totalSeconds={totalSeconds}
            musicVolume={settings.musicVolume}
            stationName={settings.radyoAdi}
            studioPlaylists={playlists}
            onLoadSpotifyUrl={handleLoadSpotifyUrl}
            onSelectPlaylist={setActiveSpotifyPlaylistId}
            onDeletePlaylist={handleDeleteSpotifyPlaylist}
            onRemoveTrack={handleRemoveSpotifyTrack}
            onRemoveTracksBulk={handleRemoveSpotifyTracksBulk}
            onRemoveDuplicates={handleRemoveSpotifyDuplicates}
            onPlayPlaylist={(id, idx) => {
              void handlePlaySpotifyPlaylist(id, idx);
            }}
            onPlayTrackNow={(plId, uid) => {
              void handlePlaySpotifyTrackNow(plId, uid);
            }}
            onPlayNextTrack={handlePlaySpotifyNextTrack}
            onQueueTrack={handleQueueSpotifyTrack}
            onTogglePlay={handleTogglePlay}
            onNext={() => {
              void handleAdvanceSpotify('next', false);
            }}
            onPrev={() => {
              void handleAdvanceSpotify('prev', false);
            }}
            onStop={handleStop}
            onShuffleNow={handleShuffleSpotifyNow}
            onUpdateConfig={(patch) => setSpotifyConfig((prev) => ({ ...prev, ...patch }))}
            onUpdateTimedConfig={(patch) => setTimedBroadcast((prev) => ({ ...prev, ...patch }))}
            onStartTimedBroadcast={handleStartTimedBroadcast}
            onCancelTimedBroadcast={handleCancelTimedBroadcast}
            onTransferToStudioPlaylist={(id) => {
              void handleTransferSpotifyToStudioPlaylist(id);
            }}
            onBindToProgramSlot={handleBindSpotifyToProgram}
            onChangeVolume={(vol) => updateSettings({ musicVolume: vol })}
            errorMsg={spotifyError}
          />
        )}

        {activeTab === 'program' && (
          <ProgramScheduleView
            settings={settings}
            playlists={playlists}
            gems={gems}
            schedule={autoSchedule}
            templates={scheduledTemplates}
            health={healthState}
            isPlaying={isPlaying}
            isAnnouncing={isAnnouncing}
            onUpdateSchedule={handleUpdateAutoSchedule}
            onSaveSlot={handleSaveScheduleSlot}
            onDeleteSlot={handleDeleteScheduleSlot}
            onApplySlotNow={(slot) => handleApplyScheduleSlot(slot, true)}
            onTriggerOpeningNow={() => {
              void handleTriggerScheduleOpening();
            }}
            onTriggerClosingWarningNow={() => {
              void handleTriggerScheduleClosingWarning();
            }}
            onTriggerClosingAndStopNow={() => {
              void handleTriggerScheduleClosingAndStop();
            }}
            onSaveTemplate={handleSaveScheduledTemplate}
            onDeleteTemplate={handleDeleteScheduledTemplate}
            onPlayTemplateNow={(tpl) => {
              void handlePlayScheduledTemplate(tpl);
            }}
            onUpdateHealthSettings={handleUpdateHealthSettings}
            onResetHealthStats={handleResetHealthStats}
          />
        )}

        {activeTab === 'gem' && (
          <GemStudioView
            gems={gems}
            activeGemId={activeGemId}
            autoGemEveryNSongs={autoGemEveryNSongs}
            settings={settings}
            onUpdateSettings={updateSettings}
            stationName={settings.radyoAdi}
            currentTrack={currentTrack}
            nextTrack={queue[0] || null}
            listenerMessages={listenerMessages}
            history={gemHistory}
            isGenerating={isGemLoading}
            isTranscribing={isGemTranscribing}
            isAnnouncing={isAnnouncing}
            transmitterLive={Boolean(broadcastStatus?.state === 'live')}
            externalVoiceTranscript={externalGemTranscript}
            onSelectGem={setActiveGemId}
            onSaveGem={handleSaveGem}
            onDeleteGem={handleDeleteGem}
            onChangeAutoGemInterval={setAutoGemEveryNSongs}
            onRunGem={handleRunGem}
            onSpeakScript={handleSpeakGemScript}
            onSendToBroadcast={async (text, gem, withJingle) => {
              const effectiveVoice =
                settingsRef.current.lockSingleBroadcastVoice !== false
                  ? settingsRef.current.geminiVoice
                  : gem.voiceName;
              const sentMixer = await handleSendDirectBroadcastAnnouncement(text, {
                voiceName: effectiveVoice,
                style: gem.ttsStyle,
                withJingle,
              });
              if (!broadcastLiveRef.current && settingsRef.current.sesAnonsDurumu) {
                void handleSpeakGemScript(text, gem, 'none', withJingle);
                return true;
              }
              return sentMixer;
            }}
            onQueueRecommendedSong={(songQuery) => enqueueRequest('Gem AI', songQuery)}
            onTranscribeVoiceBlob={handleTranscribeVoiceBlob}
            onSendToLobby={async (text) => {
              await sendLobbyReply(text, undefined, 'ai_chat', true);
            }}
          />
        )}

        {activeTab === 'broadcaster' && (
          <BroadcasterView
            config={broadcastConfig}
            sourcePassword={sourcePassword}
            adminPassword={adminPassword}
            backupSourcePassword={backupSourcePassword}
            backupAdminPassword={backupAdminPassword}
            sonicApiKey={sonicApiKey}
            status={broadcastStatus}
            currentTrack={currentTrack}
            liveDjName={settings.liveDjName || ''}
            metarenBotNick={metarenStatus?.botNick || ''}
            onChangeLiveDjName={(name) => updateSettings({ liveDjName: name })}
            isBusy={isBroadcastBusy}
            isTesting={isBroadcastTesting}
            isTestingBackup={isBackupTesting}
            testMessage={broadcastTestMsg}
            backupTestMessage={backupTestMsg}
            suggestedPort={suggestedBroadcastPort}
            onUpdateConfig={updateBroadcastConfig}
            onUpdateBackupConfig={updateBackupBroadcastConfig}
            onChangeSourcePassword={setSourcePassword}
            onChangeAdminPassword={setAdminPassword}
            onChangeBackupSourcePassword={setBackupSourcePassword}
            onChangeBackupAdminPassword={setBackupAdminPassword}
            onChangeSonicApiKey={setSonicApiKey}
            onStartBroadcast={handleStartBroadcast}
            onStopBroadcast={handleStopBroadcast}
            onTestConnection={handleTestBroadcast}
            onTestBackupConnection={handleTestBackupBroadcast}
            onApplySuggestedPort={handleApplySuggestedPort}
            onSwitchTarget={handleSwitchBroadcastTarget}
            onRefreshStatus={refreshBroadcastStatus}
            onControlSonicAutoDj={handleControlSonicAutoDj}
            onPushCurrentTrack={async () => {
              if (currentTrack) await pushTrackToBroadcaster(currentTrack);
            }}
            onPushCustomMetadata={handlePushBroadcastMetadata}
            onPushAudioBlob={handlePushBroadcastAudioBlob}
            onTriggerEffect={handleTriggerBroadcastEffect}
            onSendLiveAnnouncement={async (text) => {
              await handleSendDirectBroadcastAnnouncement(text);
            }}
            announcementBedEnabled={Boolean(settings.announcementBedEnabled)}
            announcementBedUrl={settings.announcementBedUrl || ''}
            announcementBedVolume={settings.announcementBedVolume ?? 28}
            announcementBedMode={settings.announcementBedMode || 'long_loop'}
            announcementBedIntroDelaySec={settings.announcementBedIntroDelaySec ?? 2}
            announcementBedRotate={Boolean(settings.announcementBedRotate)}
            anonsTimingMode={settings.anonsTimingMode || 'before'}
            onChangeAnonsTimingMode={(mode) => updateSettings({ anonsTimingMode: mode })}
            onUpdateBedSettings={(patch) => updateSettings(patch)}
            onUploadBedFile={handleUploadBedFile}
            onSelectBedTrack={handleSelectBedTrack}
            onDeleteBedTrack={handleDeleteBedTrack}
          />
        )}

        {activeTab === 'queue' && (
          <QueueView
            currentTrack={currentTrack}
            queue={queue}
            history={history}
            listenerMessages={listenerMessages}
            isSearching={isSearching}
            isAutoDjLoading={isAutoDjLoading}
            isGemLoading={isGemLoading}
            onMoveTrack={handleMoveTrack}
            onPlayTrackNow={handlePlayTrackNow}
            onRemoveTrack={handleRemoveTrack}
            onClearQueue={handleClearQueue}
            onQuickAddRequest={enqueueRequest}
            onSendListenerMessage={handleSendListenerMessage}
            onSpeakListenerMessage={handleSpeakListenerMessage}
            onLikeListenerMessage={handleLikeListenerMessage}
            onDeleteListenerMessage={handleDeleteListenerMessage}
            onTriggerAutoDj={() => triggerAutoDj(true, false)}
            onDownloadReport={handleDownloadReport}
            onGreetVipListener={handleGreetVipListener}
            requestFilter={requestFilter}
            requestCooldownMinutes={settings.requestCooldownMinutes ?? 0.5}
            requestHistory={requestHistory}
            onUpdateRequestFilter={handleUpdateRequestFilter}
            onUpdateRequestCooldownMinutes={(minutes) =>
              updateSettings({
                requestCooldownMinutes: minutes,
                requestCooldownSeconds: Math.round(minutes * 60),
              })
            }
            onClearRequestHistory={handleClearRequestHistory}
          />
        )}

        {activeTab === 'playlists' && (
          <PlaylistsView
            playlists={playlists}
            settings={settings}
            currentTrack={currentTrack}
            playlistCursors={playlistCursors}
            queueLength={queue.length}
            isPlaylistGenerating={isPlaylistGenerating}
            onUpdateSettings={updateSettings}
            onSelectGenreChannel={handleSelectGenreChannel}
            onSetActivePlaylist={handleSetActivePlaylist}
            onCreatePlaylist={handleCreatePlaylist}
            onDeletePlaylist={handleDeletePlaylist}
            onAddTracksToPlaylist={handleAddTracksToPlaylist}
            onRemoveTrackFromPlaylist={handleRemoveTrackFromPlaylist}
            onMoveTrackInPlaylist={handleMoveTrackInPlaylist}
            onClearPlaylistTracks={handleClearPlaylistTracks}
            onShufflePlaylistNow={handleShufflePlaylistNow}
            onDeduplicatePlaylist={handleDeduplicatePlaylist}
            onPlayPlaylistEntryNow={handlePlayPlaylistEntryNow}
            onQueuePlaylistEntry={handleQueuePlaylistEntry}
            onStartAutoPlaylist={handleStartAutoPlaylist}
            onCancelLiveStream={handleCancelLiveStream}
            onResetPlaylistCursor={handleResetPlaylistCursor}
            onImportPlaylistUrl={handleImportPlaylistFromInput}
            onGenerateGenrePlaylist={handleGenerateGenrePlaylist}
            onImportLocalFiles={handleImportLocalFiles}
          />
        )}

        {activeTab === 'entertainment' && (
          <EntertainmentView
            latestHoroscope={latestHoroscope}
            latestFortune={latestFortune}
            latestAgenda={latestAgenda}
            activeQuiz={activeQuiz}
            scoreboard={scoreboard}
            tournamentEvents={tournamentEvents}
            onRecordTournamentOutcome={handleRecordTournamentOutcome}
            poll={poll}
            participants={activeParticipants}
            lastLuckyWinner={lastLuckyWinner}
            isHoroscopeLoading={isHoroscopeLoading}
            isFortuneLoading={isFortuneLoading}
            isAgendaLoading={isAgendaLoading}
            isQuizLoading={isQuizLoading}
            isAnnouncing={isAnnouncing}
            onRequestHoroscope={handleRequestHoroscope}
            onRequestFortune={handleRequestFortune}
            onRequestAgenda={handleRequestAgenda}
            onStartQuiz={handleStartQuiz}
            onRevealQuizAnswer={handleRevealQuizAnswer}
            onSubmitQuizGuess={handleSubmitQuizGuess}
            onVotePoll={handleVotePoll}
            onUpdatePollQuestion={handleUpdatePollQuestion}
            onAnnouncePollWinner={handleAnnouncePollWinner}
            onResetPoll={handleResetPoll}
            onDrawLuckyWinner={handleDrawLuckyWinner}
            onSpeakText={(text) => speakAnnouncement(text, false)}
            onQueueRecommendedSong={enqueueRequest}
            onRunLobbyModule={(cmd) => {
              void handleManagementCommand(cmd, undefined, true);
            }}
            weeklyArchives={weeklyArchives}
            onAnnounceWeeklyChampions={handleAnnounceWeeklyChampions}
            onArchiveCurrentWeek={handleArchiveCurrentWeek}
            onDeleteWeeklyArchive={handleDeleteWeeklyArchive}
          />
        )}

        {activeTab === 'announcements' && (
          <AnnouncementsView
            anons={anons}
            settings={settings}
            voiceClips={voiceClips}
            pendingVoiceIntro={pendingVoiceIntro}
            isAnnouncing={isAnnouncing}
            transmitterLive={Boolean(broadcastStatus?.state === 'live')}
            onUpdateAnons={updateAnons}
            onResetAnons={resetAnons}
            onUpdateSettings={updateSettings}
            onTestVoice={(text) => speakAnnouncement(text, false)}
            onSaveVoiceClip={handleSaveVoiceClip}
            onPlayVoiceClipNow={handlePlayVoiceClipNow}
            onQueueVoiceClipForStart={handleQueueVoiceClipForStart}
            onCancelPendingVoiceIntro={handleCancelPendingVoiceIntro}
            onDeleteVoiceClip={handleDeleteVoiceClip}
            onTranscribeVoiceToGem={handleTranscribeFromVoiceDeckToGem}
            onLiveMicDuckChange={setIsMicDucking}
          />
        )}

        {activeTab === 'podcast' && (
          <PodcastStudioView
            config={podcastConfig}
            settings={settings}
            onUpdateSettings={updateSettings}
            currentTrack={currentTrack}
            nextTrack={queue[0] || null}
            listenerMessages={listenerMessages}
            transmitterLive={Boolean(broadcastStatus?.state === 'live')}
            isGenerating={isPodcastGenerating}
            isSynthesizing={isPodcastSynthesizing}
            isPlayingOnAir={isPodcastPlayingOnAir}
            latestGeneration={latestPodcastGen}
            latestAudioBase64={latestPodcastAudio?.audioBase64 || null}
            latestAudioMime={latestPodcastAudio?.mimeType || 'audio/wav'}
            statusBanner={podcastStatusBanner}
            onUpdateConfig={updatePodcastConfig}
            onGenerateScript={async (params) => {
              await handleGeneratePodcastScript(params);
            }}
            onValidateScript={handleValidatePodcastScript}
            onUpdateScriptText={handleUpdatePodcastScriptText}
            onSynthesizeAudio={(text, playInStudio) =>
              handleSynthesizePodcastAudio(text, playInStudio)
            }
            onStopOnAir={handleStopPodcastOnAir}
            onSkipToNextTrack={handleSkip}
          />
        )}

        {(activeTab === 'settings' || activeTab === 'bot') && (
          <SettingsCodeView
            botOnly={activeTab === 'bot'}
            showCode={Boolean(access?.showCode)}
            settings={settings}
            anons={anons}
            lobbyConnected={lobbyConnected}
            bridgeHeartbeat={bridgeHeartbeat}
            metarenStatus={metarenStatus}
            metarenMultiSite={metarenMultiSite}
            onRefreshMetarenStatus={refreshMetarenStatus}
            onMetarenStatusChange={(snap) => setMetarenStatus(snap)}
            onSelectMetarenSite={handleSelectMetarenSite}
            onAddMetarenSite={handleAddMetarenSite}
            onCloneMetarenSite={handleCloneMetarenSite}
            onRemoveMetarenSite={handleRemoveMetarenSite}
            onUpdateMetarenSiteMeta={handleUpdateMetarenSiteMeta}
            poolStatus={poolStatus}
            isPoolLoading={isPoolLoading}
            adminUsername={adminUsername}
            authMode={authMode}
            onUpdateAdminUsername={onUpdateAdminUsername}
            onLogout={onLogout}
            onUpdateSettings={updateSettings}
            onChangeOperationMode={handleChangeOperationMode}
            onSyncLobbyToken={handleSyncLobbyToken}
            onReconnectBridge={handleReconnectLobbyBridge}
            onSendLobbyTest={handleSendLobbyTest}
            onTestAutoWelcome={(sampleUser) =>
              triggerAutoWelcome(sampleUser || 'Misafir', undefined, true)
            }
            onRefreshPoolStatus={fetchPoolStatus}
            onResetPoolCooldowns={handleResetPoolCooldowns}
            onQuickEntertainment={(action) => {
              const actor = settingsRef.current.varsayilanKullanici || 'Misafir';
              if (action === 'word_builder') {
                void handleStartLobbyGame('word_builder');
              } else if (action === 'horoscope') {
                void handleRequestHoroscope(actor);
              } else if (action === 'fortune') {
                void handleRequestFortune(actor, 'kahve');
              } else if (action === 'dice') {
                void handleManagementCommand('!zar', actor);
              } else if (action === 'quote') {
                void handleManagementCommand('!gününsözü', actor);
              }
            }}
          />
        )}
      </main>

      {showMiniDock && (
        <PersistentPlayerDock
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          audioPlaybackState={audioPlaybackState}
          isAnnouncing={isAnnouncing}
          elapsedSeconds={elapsedSeconds}
          totalSeconds={totalSeconds}
          musicVolume={settings.musicVolume}
          programMuted={Boolean(settings.programMuted)}
          showVideo={showVideo}
          onTogglePlay={handleTogglePlay}
          onUnlockAudio={handleUnlockAudio}
          onRestart={() => handleSeek(0)}
          onSkip={handleSkip}
          onStop={handleStop}
          onVolumeChange={(vol) => updateSettings({ musicVolume: vol, programMuted: false })}
          onToggleMute={() => updateSettings({ programMuted: !settings.programMuted })}
          onToggleVideo={() => setShowVideo((v) => !v)}
          onOpenDesk={() => setActiveTab('desk')}
        />
      )}
    </div>
  );
}

function AuthenticatedStudioShell() {
  const [session, setSession] = useState<{
    username: string;
    authMode: 'env' | 'local_setup';
  } | null>(null);

  useEffect(() => {
    installAuthFetchInterceptor(() => {
      setSession(null);
    });
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore network failure
    }
    clearAuthSession();
    setSession(null);
  }, []);

  if (!session) {
    return (
      <AuthGate
        onAuthenticated={(info) => {
          setSession(info);
        }}
      />
    );
  }

  return (
    <AdminStudio
      adminUsername={session.username}
      authMode={session.authMode}
      onUpdateAdminUsername={(username) =>
        setSession((prev) => (prev ? { ...prev, username } : prev))
      }
      onLogout={handleLogout}
    />
  );
}

export default function App() {
  const viewMode =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('view')
      : null;

  if (viewMode === 'frame') {
    return <ListenerFrameView />;
  }
  if (viewMode === 'popup') {
    return <ListenerPopupView />;
  }
  return <AuthenticatedStudioShell />;
}
