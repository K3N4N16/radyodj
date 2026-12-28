import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownUp,
  ChevronDown,
  ChevronUp,
  Clock,
  Headphones,
  ListMusic,
  Mic,
  MicOff,
  Pause,
  Play,
  Plus,
  Radio,
  RefreshCw,
  Repeat,
  Repeat1,
  Send,
  SkipBack,
  SkipForward,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  GEM_DIALECT_OPTIONS,
  GEM_EMOTION_OPTIONS,
  GEMINI_VOICES,
} from '../constants/defaults';
import {
  BroadcastStatusSnapshot,
  GemDialectStyle,
  GemEmotionTone,
  GemPreset,
  GeminiVoiceName,
  LiveHostMode,
  LiveShowStyleMode,
  LobbyChatEntry,
  LogLevel,
  RadioPlaylist,
  TrackItem,
} from '../types/radio';
import {
  computeRmsLevel,
  formatAudioClock,
  int16ToBase64,
  interleaveStereoToInt16Pcm,
  pcm24kBase64ToAudioBuffer,
  resampleFloat32ToInt16Pcm,
} from '../utils/pcmAudio';

interface LiveStudioViewProps {
  stationName: string;
  hostName: string;
  gems: GemPreset[];
  activeGemId: string;
  lobbyChatFeed: LobbyChatEntry[];
  broadcastStatus: BroadcastStatusSnapshot | null;
  deskCurrentTrack: TrackItem | null;
  nextTrack: TrackItem | null;
  deskIsPlaying: boolean;
  activePlaylist: RadioPlaylist | null;
  stayInActivePlaylist?: boolean;
  onToggleStayInActivePlaylist?: () => void;
  queue: TrackItem[];
  onPauseDeskAudio?: () => void;
  onStartDeskPlaylist?: () => void;
  onToggleDeskPlay?: () => void;
  onSkipDeskTrack?: () => void;
  onLiveDeskDuckChange?: (
    ducking: boolean,
    duckLevelRatio?: number,
    fadeProfile?: 'yumusak' | 'dengeli' | 'hizli'
  ) => void;
  onLiveExclusiveLockChange?: (locked: boolean) => void;
  onAppendLog: (level: LogLevel, message: string, sender?: string) => void;
  apiFetch: (input: string, init?: RequestInit) => Promise<Response>;
}

const LIVE_STUDIO_PREFS_KEY = 'okeysin_live_studio_prefs_v1';

interface LiveStudioPrefs {
  selectedGemId?: string;
  partnerName?: string;
  partnerRole?: string;
  partnerVoice?: GeminiVoiceName;
  emotionTone?: GemEmotionTone;
  dialectStyle?: GemDialectStyle;
  customRules?: string;
  showStyle?: LiveShowStyleMode;
  showTheme?: string;
  showDurationMin?: number;
  closingScript?: string;
  autoSegmentIntervalMin?: number;
  lobbyBatchIntervalSec?: number;
  minSpeechGapSec?: number;
  announceTrackChanges?: boolean;
  announceNewRequests?: boolean;
  autoForwardLobby?: boolean;
  patronReturnSoloSec?: number;
  exclusiveLiveAnonsLock?: boolean;
  autoStartActivePlaylist?: boolean;
  ecoStandbyMode?: boolean;
  midSongWakeEnabled?: boolean;
  midSongWakeIntervalSec?: number;
  duckLevelPct?: number;
  duckFadeProfile?: 'yumusak' | 'dengeli' | 'hizli';
  autoDuckEnabled?: boolean;
  voxMode?: boolean;
  customTopics?: string[];
}

function readLiveStudioPrefs(): LiveStudioPrefs {
  try {
    const raw = localStorage.getItem(LIVE_STUDIO_PREFS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as LiveStudioPrefs;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

interface QueuedLiveCue {
  id: string;
  text: string;
  speaker: string;
  segmentTag?: string;
  kind: 'track' | 'request' | 'lobby' | 'segment' | 'manual' | 'closing';
  enqueuedAt: number;
  retryCount?: number;
}

interface LivePlaylistItem {
  id: string;
  title: string;
  fileName: string;
  url: string;
  durationSec: number;
}

interface LiveTranscriptLine {
  id: string;
  speaker: 'host' | 'partner' | 'system';
  name: string;
  text: string;
  time: string;
}

type RepeatMode = 'none' | 'list' | 'track';
type LiveSessionStatus =
  | 'idle'
  | 'connecting'
  | 'live'
  | 'standby'
  | 'rotating'
  | 'closing'
  | 'error';

const LIVE_SHOW_STYLES: Array<{ id: LiveShowStyleMode; label: string; desc: string }> = [
  { id: 'otomatik_karma', label: 'Otomatik Karma', desc: 'Şarkıya, saate & lobiye göre şekil al' },
  { id: 'espri_fikra', label: 'Espri & Fıkra', desc: 'Hazırcevap espri & kısa fıkralar' },
  { id: 'hikaye_anlatici', label: 'Hikaye & Bilgelik', desc: 'Duygulu hikaye & hayat dersi' },
  { id: 'siir_romantik', label: 'Şiir & Duygu', desc: 'Kısa mısralar & gece romantizmi' },
  { id: 'muzip_simarik', label: 'Muzip & Sataşma', desc: 'Şımarık & lobiye tatlı takılan' },
  { id: 'sarki_eslik', label: 'Şarkıya Eşlik', desc: 'Mırıldanan & sözlerle uyum kuran' },
  { id: 'bilge_sohbet', label: 'Bilge Sohbet', desc: 'Dingin, öğüt verici & derin' },
];

const SHOW_DURATION_OPTIONS = [
  { minutes: 30, label: '30 dk' },
  { minutes: 60, label: '1 saat' },
  { minutes: 90, label: '1.5 saat' },
  { minutes: 120, label: '2 saat' },
  { minutes: 180, label: '3 saat' },
  { minutes: 240, label: '4 saat' },
];

const AUTO_SEGMENT_PROMPTS: Record<string, { tag: string; prompt: string }> = {
  espri: {
    tag: 'Espri/Fıkra',
    prompt:
      'Şimdi yayına neşe kat: kısa, zekice, temiz ve güldüren bir espri veya mini Türkçe fıkra anlat; sonunda lobideki dinleyicilere gülümseyerek topu at.',
  },
  hikaye: {
    tag: 'Hikaye/Bilgelik',
    prompt:
      'Şimdi 3-5 cümlelik sıcak bir mini hikaye ya da hayat dersi içeren bilgece bir anekdot anlat; dinleyicilerin gönlüne dokunarak yayına devam et.',
  },
  siir: {
    tag: 'Şiir/Mısra',
    prompt:
      'Şimdi şarkının duygusuna yakışan 2-4 kısa mısralık duygulu bir şiir veya özlü söz oku ve yumuşak bir geçişle çalan parçaya bağla.',
  },
  eslik: {
    tag: 'Şarkıya Eşlik',
    prompt:
      'Şimdi çalan şarkının atmosferine gir: girişinde hafif tempo tutarak, mırıldanma sıcaklığıyla şarkının ruhuna ve sözlerine keyifli bir eşlik/yorum yap.',
  },
  satasma: {
    tag: 'Lobi Sataşma',
    prompt:
      'Şimdi sohbet modundaki muzip enerjinle lobideki dinleyicilere tatlı tatlı sataş, şımarık bir espri patlat ve sohbeti/istekleri alevlendir.',
  },
  bilgelik: {
    tag: 'Bilgelik/Ders',
    prompt:
      'Şimdi tok, içten ve babacan bir üslupla günün/gecenin kısa hayat dersini ve bilgece bir tavsiyesini paylaş.',
  },
};

const LIVE_TIME_NOW = () =>
  new Date().toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

const formatLongCountdown = (seconds: number): string => {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export function LiveStudioView({
  stationName,
  hostName,
  gems,
  activeGemId,
  lobbyChatFeed,
  broadcastStatus,
  deskCurrentTrack,
  nextTrack,
  deskIsPlaying,
  activePlaylist,
  stayInActivePlaylist = true,
  onToggleStayInActivePlaylist,
  queue,
  onPauseDeskAudio,
  onStartDeskPlaylist,
  onToggleDeskPlay,
  onSkipDeskTrack,
  onLiveDeskDuckChange,
  onLiveExclusiveLockChange,
  onAppendLog,
  apiFetch,
}: LiveStudioViewProps) {
  const initialPrefs = useMemo(() => readLiveStudioPrefs(), []);

  // Gem & Persona state (persisted so voice/style/dialect never drifts!)
  const [selectedGemId, setSelectedGemId] = useState<string>(
    initialPrefs.selectedGemId || activeGemId || gems[0]?.id || ''
  );
  const selectedGem = useMemo(
    () => gems.find((g) => g.id === selectedGemId) || gems[0] || null,
    [gems, selectedGemId]
  );

  const [partnerName, setPartnerName] = useState<string>(
    initialPrefs.partnerName || selectedGem?.name || 'Canlı Sunucu'
  );
  const [partnerRole, setPartnerRole] = useState<string>(
    initialPrefs.partnerRole || selectedGem?.role || 'Profesyonel radyo programcısı ve canlı sunucu'
  );
  const [partnerVoice, setPartnerVoice] = useState<GeminiVoiceName>(
    initialPrefs.partnerVoice || selectedGem?.voiceName || 'Kore'
  );
  const [emotionTone, setEmotionTone] = useState<GemEmotionTone>(
    initialPrefs.emotionTone || selectedGem?.emotionTone || 'sicak'
  );
  const [dialectStyle, setDialectStyle] = useState<GemDialectStyle>(
    initialPrefs.dialectStyle || selectedGem?.dialectStyle || 'istanbul'
  );
  const [customRules, setCustomRules] = useState<string>(initialPrefs.customRules || '');

  // Autonomous 2-hour Show Director settings
  const [showStyle, setShowStyle] = useState<LiveShowStyleMode>(
    initialPrefs.showStyle || 'otomatik_karma'
  );
  const [showTheme, setShowTheme] = useState<string>(
    initialPrefs.showTheme || 'Gece Muhabbeti, Nostalji & Lobi İstekleri'
  );
  const [showDurationMin, setShowDurationMin] = useState<number>(
    initialPrefs.showDurationMin || 120
  );
  const [showRemainingSec, setShowRemainingSec] = useState<number>(
    (initialPrefs.showDurationMin || 120) * 60
  );
  const [showActive, setShowActive] = useState<boolean>(false);
  const [autoSegmentIntervalMin, setAutoSegmentIntervalMin] = useState<number>(
    initialPrefs.autoSegmentIntervalMin ?? 4
  );
  const [lobbyBatchIntervalSec, setLobbyBatchIntervalSec] = useState<number>(
    initialPrefs.lobbyBatchIntervalSec ?? 90
  );
  const [minSpeechGapSec, setMinSpeechGapSec] = useState<number>(
    initialPrefs.minSpeechGapSec ?? 25
  );
  const [announceTrackChanges, setAnnounceTrackChanges] = useState<boolean>(
    initialPrefs.announceTrackChanges !== false
  );
  const [announceNewRequests, setAnnounceNewRequests] = useState<boolean>(
    initialPrefs.announceNewRequests !== false
  );
  const [autoForwardLobby, setAutoForwardLobby] = useState<boolean>(
    initialPrefs.autoForwardLobby !== false
  );
  const [exclusiveLiveAnonsLock, setExclusiveLiveAnonsLock] = useState<boolean>(
    initialPrefs.exclusiveLiveAnonsLock !== false
  );
  const [autoStartActivePlaylist, setAutoStartActivePlaylist] = useState<boolean>(
    initialPrefs.autoStartActivePlaylist !== false
  );
  // Always-online mode: sleep/wake is permanently disabled so the Live host never goes silent after the first announcement
  const [ecoStandbyMode, setEcoStandbyMode] = useState<boolean>(false);
  const [midSongWakeEnabled, setMidSongWakeEnabled] = useState<boolean>(
    initialPrefs.midSongWakeEnabled !== false
  );
  const [midSongWakeIntervalSec, setMidSongWakeIntervalSec] = useState<number>(
    initialPrefs.midSongWakeIntervalSec ?? 120
  );
  const [customTopics, setCustomTopics] = useState<string[]>(
    Array.isArray(initialPrefs.customTopics) ? initialPrefs.customTopics : []
  );
  const [newTopicInput, setNewTopicInput] = useState<string>('');
  const [quotaSavedPct, setQuotaSavedPct] = useState<number>(0);
  const [closingScript, setClosingScript] = useState<string>(initialPrefs.closingScript || '');
  const [hostMode, setHostMode] = useState<LiveHostMode>('solo');
  const [patronReturnSoloSec, setPatronReturnSoloSec] = useState<number>(
    initialPrefs.patronReturnSoloSec ?? 25
  );
  const [customDirective, setCustomDirective] = useState<string>('');
  const [showLocalPlaylistPanel, setShowLocalPlaylistPanel] = useState<boolean>(false);
  const [pendingLobbyCount, setPendingLobbyCount] = useState<number>(0);
  const [pendingCueCount, setPendingCueCount] = useState<number>(0);

  // Device routing state
  const [inputDevices, setInputDevices] = useState<MediaDeviceInfo[]>([]);
  const [outputDevices, setOutputDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedInputId, setSelectedInputId] = useState<string>('default');
  const [selectedOutputId, setSelectedOutputId] = useState<string>('default');
  const [outputSinkSupported, setOutputSinkSupported] = useState<boolean>(true);
  const [deviceStatusNote, setDeviceStatusNote] = useState<string>('');

  // Mixer & Ducking controls
  const [micEnabled, setMicEnabled] = useState<boolean>(false);
  const [partnerEnabled, setPartnerEnabled] = useState<boolean>(true);
  const [autoDuckEnabled, setAutoDuckEnabled] = useState<boolean>(
    initialPrefs.autoDuckEnabled !== false
  );
  const [voxMode, setVoxMode] = useState<boolean>(Boolean(initialPrefs.voxMode));
  const [duckLevelPct, setDuckLevelPct] = useState<number>(initialPrefs.duckLevelPct ?? 18);
  const [duckFadeProfile, setDuckFadeProfile] = useState<'yumusak' | 'dengeli' | 'hizli'>(
    initialPrefs.duckFadeProfile || 'yumusak'
  );
  const [musicVolumePct, setMusicVolumePct] = useState<number>(85);
  const [micVolumePct, setMicVolumePct] = useState<number>(100);
  const [partnerVolumePct, setPartnerVolumePct] = useState<number>(100);
  const [monitorVolumePct, setMonitorVolumePct] = useState<number>(90);
  const [monitorMicMixMinus, setMonitorMicMixMinus] = useState<boolean>(true);

  // Live activity indicators & meters
  const [musicMeter, setMusicMeter] = useState<number>(0);
  const [micMeter, setMicMeter] = useState<number>(0);
  const [partnerMeter, setPartnerMeter] = useState<number>(0);
  const [isDuckingNow, setIsDuckingNow] = useState<boolean>(false);
  const [duckReason, setDuckReason] = useState<string>('');
  const [partnerSpeaking, setPartnerSpeaking] = useState<boolean>(false);

  // Live Gemini session state
  const [liveStatus, setLiveStatus] = useState<LiveSessionStatus>('idle');
  const [liveError, setLiveError] = useState<string>('');
  const [activeSlotInfo, setActiveSlotInfo] = useState<{
    index: number | null;
    label: string;
    readyCount: number;
    totalCount: number;
    reconnectCount: number;
  }>({ index: null, label: '', readyCount: 0, totalCount: 0, reconnectCount: 0 });
  const [rotationNotice, setRotationNotice] = useState<string>('');
  const [shoutcastMixConnected, setShoutcastMixConnected] = useState<boolean>(false);
  const [transcripts, setTranscripts] = useState<LiveTranscriptLine[]>([]);

  // Optional local MP3/jingle playlist state
  const [playlist, setPlaylist] = useState<LivePlaylistItem[]>([]);
  const [activeTrackIndex, setActiveTrackIndex] = useState<number>(-1);
  const [isPlayingTrack, setIsPlayingTrack] = useState<boolean>(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('list');
  const [trackTime, setTrackTime] = useState<number>(0);
  const [trackDuration, setTrackDuration] = useState<number>(0);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Refs for Web Audio graph & sockets
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const musicAudioRef = useRef<HTMLAudioElement | null>(null);
  const monitorAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const musicSourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const musicGainRef = useRef<GainNode | null>(null);
  const duckGainRef = useRef<GainNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const micGainRef = useRef<GainNode | null>(null);
  const micProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const micMonitorGainRef = useRef<GainNode | null>(null);
  const partnerGainRef = useRef<GainNode | null>(null);
  const masterBusRef = useRef<GainNode | null>(null);
  const monitorDestRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  const monitorGainRef = useRef<GainNode | null>(null);
  const mixCaptureNodeRef = useRef<ScriptProcessorNode | null>(null);
  const mixSilenceGainRef = useRef<GainNode | null>(null);
  const musicAnalyserRef = useRef<AnalyserNode | null>(null);
  const partnerAnalyserRef = useRef<AnalyserNode | null>(null);

  const liveWsRef = useRef<WebSocket | null>(null);
  const mixWsRef = useRef<WebSocket | null>(null);
  const nextPartnerPlayTimeRef = useRef<number>(0);
  const activePartnerSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const micSpeakingUntilRef = useRef<number>(0);
  const lastPatronActiveAtRef = useRef<number>(0);
  const lastDuckHoldUntilRef = useRef<number>(0);
  const lastDeskDuckEmittedRef = useRef<boolean>(false);
  const lastDeskDuckRatioRef = useRef<number>(0.18);
  const lastDeskDuckProfileRef = useRef<'yumusak' | 'dengeli' | 'hizli'>('yumusak');
  const partnerSpeakingRef = useRef<boolean>(false);
  const lastForwardedLobbyIdRef = useRef<string>('');
  const lastAnnouncedTrackUidRef = useRef<string>('');
  const knownQueueUidsRef = useRef<Set<string>>(new Set());
  const lastAutoSegmentAtRef = useRef<number>(0);
  const lastLobbyDigestAtRef = useRef<number>(0);
  const lastMidSongWakeAtRef = useRef<number>(0);
  const lastTurnEndedAtRef = useRef<number>(0);
  const showStartedAtRef = useRef<number>(0);
  const liveActiveSinceRef = useRef<number | null>(null);
  const accumulatedActiveMsRef = useRef<number>(0);
  const standbySleepTimerRef = useRef<number | null>(null);
  const wakeWatchdogRef = useRef<number | null>(null);
  const noResponseTimerRef = useRef<number | null>(null);
  const clearStandbySleepTimerRef = useRef<() => void>(() => {});
  const clearNoResponseTimerRef = useRef<() => void>(() => {});
  const armNoResponseWatchdogRef = useRef<(ws: WebSocket, cue: QueuedLiveCue) => void>(() => {});
  const openLiveSocketRef = useRef<
    (mode: 'initial' | 'wake' | 'prewarm', overrideHostMode?: LiveHostMode) => Promise<void>
  >(async () => {});
  const turnCompletedAwaitingDrainRef = useRef<boolean>(false);
  const wakingForCueRef = useRef<boolean>(false);
  const pendingWakeCueRef = useRef<QueuedLiveCue | null>(null);
  const continuityLinesRef = useRef<string[]>([]);
  const currentDraftPartnerTextRef = useRef<string>('');
  const pendingLobbyBufferRef = useRef<Array<{ id: string; user: string; text: string; priority: boolean }>>([]);
  const cueQueueRef = useRef<QueuedLiveCue[]>([]);
  const autoSegmentCursorRef = useRef<number>(0);
  const topicCursorRef = useRef<number>(0);
  const reconnectAfterDropTimerRef = useRef<number | null>(null);
  const closingWarnedRef = useRef<boolean>(false);
  const closingTriggeredRef = useRef<boolean>(false);
  const draftHostLineIdRef = useRef<string | null>(null);
  const draftPartnerLineIdRef = useRef<string | null>(null);
  const playlistRef = useRef<LivePlaylistItem[]>([]);

  // Reactive refs
  const micEnabledRef = useRef(micEnabled);
  const partnerEnabledRef = useRef(partnerEnabled);
  const autoDuckEnabledRef = useRef(autoDuckEnabled);
  const voxModeRef = useRef(voxMode);
  const duckLevelPctRef = useRef(duckLevelPct);
  const duckFadeProfileRef = useRef(duckFadeProfile);
  const autoStartActivePlaylistRef = useRef(autoStartActivePlaylist);
  const ecoStandbyModeRef = useRef(false);
  const customTopicsRef = useRef<string[]>(customTopics);
  const midSongWakeEnabledRef = useRef(midSongWakeEnabled);
  const midSongWakeIntervalSecRef = useRef(midSongWakeIntervalSec);
  const showActiveRef = useRef(showActive);
  const deskCurrentTrackRef = useRef(deskCurrentTrack);
  const nextTrackRef = useRef(nextTrack);
  const deskIsPlayingRef = useRef(deskIsPlaying);
  const musicVolumePctRef = useRef(musicVolumePct);
  const micVolumePctRef = useRef(micVolumePct);
  const partnerVolumePctRef = useRef(partnerVolumePct);
  const monitorVolumePctRef = useRef(monitorVolumePct);
  const monitorMicMixMinusRef = useRef(monitorMicMixMinus);
  const liveStatusRef = useRef(liveStatus);
  const shoutcastMixConnectedRef = useRef(shoutcastMixConnected);
  const partnerNameRef = useRef(partnerName);
  const hostModeRef = useRef(hostMode);
  const patronReturnSoloSecRef = useRef(patronReturnSoloSec);
  const showRemainingSecRef = useRef(showRemainingSec);

  micEnabledRef.current = micEnabled;
  partnerEnabledRef.current = partnerEnabled;
  autoDuckEnabledRef.current = autoDuckEnabled;
  voxModeRef.current = voxMode;
  duckLevelPctRef.current = duckLevelPct;
  duckFadeProfileRef.current = duckFadeProfile;
  autoStartActivePlaylistRef.current = autoStartActivePlaylist;
  ecoStandbyModeRef.current = false;
  customTopicsRef.current = customTopics;
  midSongWakeEnabledRef.current = midSongWakeEnabled;
  midSongWakeIntervalSecRef.current = midSongWakeIntervalSec;
  showActiveRef.current = showActive;
  deskCurrentTrackRef.current = deskCurrentTrack;
  nextTrackRef.current = nextTrack;
  deskIsPlayingRef.current = deskIsPlaying;
  musicVolumePctRef.current = musicVolumePct;
  micVolumePctRef.current = micVolumePct;
  partnerVolumePctRef.current = partnerVolumePct;
  monitorVolumePctRef.current = monitorVolumePct;
  monitorMicMixMinusRef.current = monitorMicMixMinus;
  liveStatusRef.current = liveStatus;
  shoutcastMixConnectedRef.current = shoutcastMixConnected;
  partnerNameRef.current = partnerName;
  hostModeRef.current = hostMode;
  patronReturnSoloSecRef.current = patronReturnSoloSec;
  showRemainingSecRef.current = showRemainingSec;
  playlistRef.current = playlist;

  // Persist selected voice, style, rules & anti-interruption settings across tabs & reloads
  useEffect(() => {
    try {
      const payload: LiveStudioPrefs = {
        selectedGemId,
        partnerName,
        partnerRole,
        partnerVoice,
        emotionTone,
        dialectStyle,
        customRules,
        showStyle,
        showTheme,
        showDurationMin,
        closingScript,
        autoSegmentIntervalMin,
        lobbyBatchIntervalSec,
        minSpeechGapSec,
        announceTrackChanges,
        announceNewRequests,
        autoForwardLobby,
        patronReturnSoloSec,
        exclusiveLiveAnonsLock,
        autoStartActivePlaylist,
        ecoStandbyMode,
        midSongWakeEnabled,
        midSongWakeIntervalSec,
        duckLevelPct,
        duckFadeProfile,
        autoDuckEnabled,
        voxMode,
        customTopics,
      };
      localStorage.setItem(LIVE_STUDIO_PREFS_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [
    selectedGemId,
    partnerName,
    partnerRole,
    partnerVoice,
    emotionTone,
    dialectStyle,
    customRules,
    showStyle,
    showTheme,
    showDurationMin,
    closingScript,
    autoSegmentIntervalMin,
    lobbyBatchIntervalSec,
    minSpeechGapSec,
    announceTrackChanges,
    announceNewRequests,
    autoForwardLobby,
    patronReturnSoloSec,
    exclusiveLiveAnonsLock,
    autoStartActivePlaylist,
    ecoStandbyMode,
    midSongWakeEnabled,
    midSongWakeIntervalSec,
    duckLevelPct,
    duckFadeProfile,
    autoDuckEnabled,
    voxMode,
    customTopics,
  ]);

  // Notify App.tsx to suppress ALL normal TTS engines while Live Studio exclusively owns air (including eco-standby!)
  useEffect(() => {
    const isLiveRunning =
      showActive ||
      liveStatus === 'live' ||
      liveStatus === 'standby' ||
      liveStatus === 'connecting' ||
      liveStatus === 'rotating' ||
      liveStatus === 'closing';
    onLiveExclusiveLockChange?.(isLiveRunning && exclusiveLiveAnonsLock);
  }, [exclusiveLiveAnonsLock, liveStatus, onLiveExclusiveLockChange, showActive]);

  useEffect(() => {
    return () => {
      onLiveExclusiveLockChange?.(false);
    };
  }, [onLiveExclusiveLockChange]);

  const activeLocalTrack =
    activeTrackIndex >= 0 && activeTrackIndex < playlist.length
      ? playlist[activeTrackIndex]
      : null;

  const transmitterLive = broadcastStatus?.state === 'live';

  const appendTranscript = useCallback(
    (speaker: 'host' | 'partner' | 'system', name: string, text: string, replaceId?: string) => {
      const cleaned = text.trim();
      if (!cleaned) return;
      setTranscripts((prev) => {
        if (replaceId) {
          const idx = prev.findIndex((item) => item.id === replaceId);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = { ...next[idx], text: next[idx].text + text };
            return next;
          }
        }
        const entry: LiveTranscriptLine = {
          id: replaceId || `${speaker}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          speaker,
          name,
          text: cleaned,
          time: LIVE_TIME_NOW(),
        };
        return [...prev.slice(-100), entry];
      });
    },
    []
  );

  const applyGemPreset = useCallback((gem: GemPreset) => {
    setSelectedGemId(gem.id);
    setPartnerName(gem.name);
    setPartnerRole(gem.role || 'Profesyonel radyo programcısı ve canlı sunucu');
    setPartnerVoice(gem.voiceName || 'Kore');
    setEmotionTone(gem.emotionTone || 'sicak');
    setDialectStyle(gem.dialectStyle || 'istanbul');
  }, []);

  const refreshPoolStatus = useCallback(async () => {
    try {
      const res = await apiFetch('/api/live/voices');
      if (!res.ok) return;
      const data = (await res.json()) as {
        pool?: {
          configuredCount?: number;
          readyCount?: number;
          activeSlotIndex?: number | null;
        };
      };
      if (data.pool) {
        setActiveSlotInfo((prev) => ({
          ...prev,
          index: prev.index ?? data.pool?.activeSlotIndex ?? null,
          label:
            prev.label || (data.pool?.activeSlotIndex ? `Slot #${data.pool.activeSlotIndex}` : ''),
          readyCount: data.pool?.readyCount ?? 0,
          totalCount: data.pool?.configuredCount ?? 0,
        }));
      }
    } catch {
      // ignore transient error
    }
  }, [apiFetch]);

  useEffect(() => {
    void refreshPoolStatus();
  }, [refreshPoolStatus]);

  // Enumerate input/output audio devices
  const refreshDevices = useCallback(
    async (requestPermission = false) => {
      if (!navigator.mediaDevices?.enumerateDevices) {
        setDeviceStatusNote('Tarayıcı cihaz listelemeyi desteklemiyor.');
        return;
      }
      try {
        if (requestPermission && navigator.mediaDevices.getUserMedia) {
          const tmp = await navigator.mediaDevices.getUserMedia({ audio: true });
          tmp.getTracks().forEach((t) => t.stop());
        }
        const list = await navigator.mediaDevices.enumerateDevices();
        const inputs = list.filter((d) => d.kind === 'audioinput');
        const outputs = list.filter((d) => d.kind === 'audiooutput');
        setInputDevices(inputs);
        setOutputDevices(outputs);
        if (inputs.length > 0 && !inputs.some((d) => d.deviceId === selectedInputId)) {
          setSelectedInputId(inputs[0].deviceId || 'default');
        }
        if (outputs.length > 0 && !outputs.some((d) => d.deviceId === selectedOutputId)) {
          setSelectedOutputId(outputs[0].deviceId || 'default');
        }
        const probeEl = document.createElement('audio') as unknown as {
          setSinkId?: (sinkId: string) => Promise<void>;
        };
        const canSetSink = typeof probeEl.setSinkId === 'function';
        setOutputSinkSupported(canSetSink);
        setDeviceStatusNote(
          canSetSink
            ? `${inputs.length} mikrofon · ${outputs.length} çıkış cihazı hazır.`
            : `${inputs.length} mikrofon bulundu. Bu tarayıcı kulaklık çıkış yönlendirmesini desteklemiyor.`
        );
      } catch (err) {
        setDeviceStatusNote(
          err instanceof Error
            ? `Cihaz erişimi alınamadı: ${err.message}`
            : 'Cihaz erişimi reddedildi.'
        );
      }
    },
    [selectedInputId, selectedOutputId]
  );

  useEffect(() => {
    void refreshDevices(false);
    if (!navigator.mediaDevices?.addEventListener) return;
    const handler = () => void refreshDevices(false);
    navigator.mediaDevices.addEventListener('devicechange', handler);
    return () => navigator.mediaDevices.removeEventListener('devicechange', handler);
  }, [refreshDevices]);

  // Apply output device sinkId
  useEffect(() => {
    const el = monitorAudioRef.current;
    if (!el || typeof el.setSinkId !== 'function' || !selectedOutputId) return;
    el.setSinkId(selectedOutputId).catch(() => {});
  }, [selectedOutputId]);

  // Initialize Web Audio Mixer Graph
  const ensureAudioGraph = useCallback(async (): Promise<AudioContext> => {
    let ctx = audioCtxRef.current;
    if (!ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const masterBus = ctx.createGain();
      masterBus.gain.value = 1;
      masterBusRef.current = masterBus;

      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -3;
      limiter.knee.value = 12;
      limiter.ratio.value = 8;
      limiter.attack.value = 0.005;
      limiter.release.value = 0.12;
      masterBus.connect(limiter);

      const monitorGain = ctx.createGain();
      monitorGain.gain.value = monitorVolumePctRef.current / 100;
      monitorGainRef.current = monitorGain;

      const monitorDest = ctx.createMediaStreamDestination();
      monitorDestRef.current = monitorDest;
      monitorGain.connect(monitorDest);

      if (monitorAudioRef.current) {
        monitorAudioRef.current.srcObject = monitorDest.stream;
        monitorAudioRef.current.play().catch(() => {});
        if (typeof monitorAudioRef.current.setSinkId === 'function' && selectedOutputId) {
          monitorAudioRef.current.setSinkId(selectedOutputId).catch(() => {});
        }
      }

      const musicGain = ctx.createGain();
      musicGain.gain.value = musicVolumePctRef.current / 100;
      musicGainRef.current = musicGain;

      const duckGain = ctx.createGain();
      duckGain.gain.value = 1;
      duckGainRef.current = duckGain;

      const musicAnalyser = ctx.createAnalyser();
      musicAnalyser.fftSize = 256;
      musicAnalyserRef.current = musicAnalyser;

      musicGain.connect(duckGain);
      duckGain.connect(musicAnalyser);
      musicAnalyser.connect(masterBus);
      musicAnalyser.connect(monitorGain);

      if (musicAudioRef.current && !musicSourceRef.current) {
        const musicSrc = ctx.createMediaElementSource(musicAudioRef.current);
        musicSourceRef.current = musicSrc;
        musicSrc.connect(musicGain);
      }

      const partnerGain = ctx.createGain();
      partnerGain.gain.value = partnerEnabledRef.current ? partnerVolumePctRef.current / 100 : 0;
      partnerGainRef.current = partnerGain;

      const partnerAnalyser = ctx.createAnalyser();
      partnerAnalyser.fftSize = 256;
      partnerAnalyserRef.current = partnerAnalyser;

      partnerGain.connect(partnerAnalyser);
      partnerAnalyser.connect(masterBus);
      partnerAnalyser.connect(monitorGain);

      const micMonitorGain = ctx.createGain();
      micMonitorGain.gain.value = monitorMicMixMinusRef.current ? 0 : 1;
      micMonitorGainRef.current = micMonitorGain;
      micMonitorGain.connect(monitorGain);

      const mixCapture = ctx.createScriptProcessor(2048, 2, 2);
      const silenceSink = ctx.createGain();
      silenceSink.gain.value = 0;
      mixCaptureNodeRef.current = mixCapture;
      mixSilenceGainRef.current = silenceSink;

      mixCapture.onaudioprocess = (evt) => {
        const ws = mixWsRef.current;
        if (!shoutcastMixConnectedRef.current || !ws || ws.readyState !== WebSocket.OPEN) {
          return;
        }
        const left = evt.inputBuffer.getChannelData(0);
        const right =
          evt.inputBuffer.numberOfChannels > 1 ? evt.inputBuffer.getChannelData(1) : left;
        const pcmBuf = interleaveStereoToInt16Pcm(left, right, evt.inputBuffer.sampleRate, 44100);
        if (pcmBuf.byteLength > 0 && ws.bufferedAmount < 192 * 1024) {
          ws.send(pcmBuf);
        }
      };

      limiter.connect(mixCapture);
      mixCapture.connect(silenceSink);
      silenceSink.connect(ctx.destination);
    }

    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    return ctx;
  }, [selectedOutputId]);

  // Smooth volume fader updates
  useEffect(() => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;
    if (musicGainRef.current) {
      musicGainRef.current.gain.setTargetAtTime(musicVolumePct / 100, now, 0.04);
    }
    if (micGainRef.current) {
      micGainRef.current.gain.setTargetAtTime(micEnabled ? micVolumePct / 100 : 0, now, 0.03);
    }
    if (partnerGainRef.current) {
      partnerGainRef.current.gain.setTargetAtTime(
        partnerEnabled ? partnerVolumePct / 100 : 0,
        now,
        0.03
      );
    }
    if (monitorGainRef.current) {
      monitorGainRef.current.gain.setTargetAtTime(monitorVolumePct / 100, now, 0.04);
    }
    if (micMonitorGainRef.current) {
      micMonitorGainRef.current.gain.setTargetAtTime(
        micEnabled && !monitorMicMixMinus ? micVolumePct / 100 : 0,
        now,
        0.04
      );
    }
  }, [
    musicVolumePct,
    micVolumePct,
    partnerVolumePct,
    monitorVolumePct,
    micEnabled,
    partnerEnabled,
    monitorMicMixMinus,
  ]);

  // Smooth Dual Auto-Ducking (Local Live Studio + Main Desk/Spotify/YouTube!) + VU meters
  useEffect(() => {
    const tmpMusic = new Float32Array(256);
    const tmpPartner = new Float32Array(256);

    const timer = window.setInterval(() => {
      const ctx = audioCtxRef.current;
      const nowMs = Date.now();

      if (musicAnalyserRef.current) {
        musicAnalyserRef.current.getFloatTimeDomainData(tmpMusic);
        setMusicMeter(computeRmsLevel(tmpMusic));
      }
      if (partnerAnalyserRef.current) {
        partnerAnalyserRef.current.getFloatTimeDomainData(tmpPartner);
        setPartnerMeter(computeRmsLevel(tmpPartner));
      }

      const partnerActive = partnerEnabledRef.current && partnerSpeakingRef.current;
      const micActiveForDuck =
        micEnabledRef.current && (!voxModeRef.current || nowMs < micSpeakingUntilRef.current);

      let reason = '';
      if (micActiveForDuck && partnerActive) reason = 'PATRON + SUNUCU';
      else if (micActiveForDuck) reason = 'PATRON MIC';
      else if (partnerActive) reason = 'CANLI SUNUCU';

      if (reason) {
        lastDuckHoldUntilRef.current = nowMs + 650;
      }

      const shouldDuck =
        autoDuckEnabledRef.current && (Boolean(reason) || nowMs < lastDuckHoldUntilRef.current);
      const targetRatio = Math.max(0.05, Math.min(0.8, duckLevelPctRef.current / 100));
      const profile = duckFadeProfileRef.current;

      setIsDuckingNow(shouldDuck);
      setDuckReason(shouldDuck ? reason || 'TUTMA' : '');

      if (
        shouldDuck !== lastDeskDuckEmittedRef.current ||
        (shouldDuck &&
          (Math.abs(targetRatio - lastDeskDuckRatioRef.current) > 0.004 ||
            profile !== lastDeskDuckProfileRef.current))
      ) {
        lastDeskDuckEmittedRef.current = shouldDuck;
        lastDeskDuckRatioRef.current = targetRatio;
        lastDeskDuckProfileRef.current = profile;
        onLiveDeskDuckChange?.(shouldDuck, targetRatio, profile);
      }

      if (ctx && duckGainRef.current) {
        const target = shouldDuck ? targetRatio : 1;
        const timeConstant =
          profile === 'hizli'
            ? shouldDuck
              ? 0.06
              : 0.16
            : profile === 'dengeli'
            ? shouldDuck
              ? 0.1
              : 0.26
            : shouldDuck
            ? 0.15
            : 0.38;
        duckGainRef.current.gain.setTargetAtTime(target, ctx.currentTime, timeConstant);
      }
    }, 60);

    return () => {
      window.clearInterval(timer);
      if (lastDeskDuckEmittedRef.current) {
        lastDeskDuckEmittedRef.current = false;
        onLiveDeskDuckChange?.(false);
      }
    };
  }, [onLiveDeskDuckChange]);

  // Build comprehensive persona + studio context payload
  const buildPersonaPayload = useCallback(
    (overrideMode?: LiveHostMode) => {
      const effectiveTrackTitle =
        deskCurrentTrack?.sarkiAdi || deskCurrentTrack?.baslik || activeLocalTrack?.title || '';
      const effectiveTrackArtist = deskCurrentTrack?.sanatci || '';
      const effectiveRequester =
        deskCurrentTrack?.kullanici && !deskCurrentTrack.isAutoDj
          ? deskCurrentTrack.kullanici
          : '';
      const effectiveDedication = deskCurrentTrack?.armagan
        ? `${deskCurrentTrack.armagan.gonderen} → ${deskCurrentTrack.armagan.alici}: "${deskCurrentTrack.armagan.mesaj}"`
        : '';

      return {
        gemId: selectedGem?.id || '',
        name: partnerName.trim() || selectedGem?.name || 'Canlı Sunucu',
        role: partnerRole.trim() || selectedGem?.role || 'Profesyonel radyo programcısı',
        voiceName: partnerVoice,
        emotionTone,
        dialectStyle,
        ttsStyle: selectedGem?.ttsStyle || '',
        systemInstruction: selectedGem?.systemInstruction || '',
        customRules: customRules.trim(),
        stationName,
        hostName: hostName.trim() || 'Patron',
        showMode: overrideMode || hostModeRef.current,
        showStyle,
        showTheme: showTheme.trim(),
        durationMinutes: showDurationMin,
        remainingMinutes: Math.max(0, Math.round(showRemainingSecRef.current / 60)),
        closingScript: closingScript.trim(),
        activePlaylistName: activePlaylist?.name || '',
        activeGenre: activePlaylist?.genre || '',
        activeTrackTitle: effectiveTrackTitle,
        activeTrackArtist: effectiveTrackArtist,
        activeTrackRequester: effectiveRequester,
        activeTrackDedication: effectiveDedication,
        nextTrackTitle: nextTrack?.sarkiAdi || nextTrack?.baslik || '',
        nextTrackArtist: nextTrack?.sanatci || '',
        nextTrackRequester:
          nextTrack?.kullanici && !nextTrack.isAutoDj ? nextTrack.kullanici : '',
        nextTrackDedication: nextTrack?.armagan
          ? `${nextTrack.armagan.gonderen} → ${nextTrack.armagan.alici}: "${nextTrack.armagan.mesaj}"`
          : '',
        upcomingQueue: queue.slice(0, 5).map((q) => ({
          title: q.baslik,
          requester: q.kullanici,
          dedication: q.armagan?.mesaj || undefined,
        })),
        recentLobbyMessages: lobbyChatFeed
          .slice(0, 8)
          .reverse()
          .map((m) => ({
            user: m.user,
            text: m.text,
          })),
        customTopics: customTopics.slice(0, 12),
        continuityNotes: continuityLinesRef.current.slice(-10).join('\n'),
        autoReconnect: true,
      };
    },
    [
      activeLocalTrack?.title,
      activePlaylist?.genre,
      activePlaylist?.name,
      closingScript,
      customRules,
      customTopics,
      deskCurrentTrack,
      dialectStyle,
      emotionTone,
      hostName,
      lobbyChatFeed,
      nextTrack,
      partnerName,
      partnerRole,
      partnerVoice,
      queue,
      selectedGem,
      showDurationMin,
      showStyle,
      showTheme,
      stationName,
    ]
  );

  // Push live context update without reconnecting
  const pushLiveContext = useCallback(
    (overrideMode?: LiveHostMode) => {
      const ws = liveWsRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN) return;
      ws.send(JSON.stringify({ type: 'context', persona: buildPersonaPayload(overrideMode) }));
    },
    [buildPersonaPayload]
  );

  // Send text cue / directive to Live Host (always cancels standby sleep & arms silent-cue watchdog)
  const sendCueToHost = useCallback(
    (
      text: string,
      speaker = 'Yayın Yönetmeni',
      segmentTag?: string,
      kind: QueuedLiveCue['kind'] = 'manual',
      retryCount = 0
    ) => {
      const cleaned = text.trim();
      if (!cleaned) return false;
      const ws = liveWsRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN) return false;
      clearStandbySleepTimerRef.current();
      ws.send(JSON.stringify({ type: 'text', speaker, text: cleaned, segmentTag }));
      armNoResponseWatchdogRef.current(ws, {
        id: `cue-${Date.now()}`,
        text: cleaned,
        speaker,
        segmentTag,
        kind,
        enqueuedAt: Date.now(),
        retryCount,
      });
      if (speaker !== 'Yayın Yönetmeni') {
        appendTranscript('host', speaker, cleaned);
      }
      return true;
    },
    [appendTranscript]
  );

  // Switch between Solo and Duo (Patron live co-host) smoothly
  const switchHostMode = useCallback(
    (nextMode: LiveHostMode, announceTransition = true) => {
      if (hostModeRef.current === nextMode) return;
      setHostMode(nextMode);
      hostModeRef.current = nextMode;
      pushLiveContext(nextMode);

      if (liveStatusRef.current === 'live' && announceTransition) {
        if (nextMode === 'duo') {
          appendTranscript(
            'system',
            'Stüdyo',
            `İkili Canlı Yayın aktif: ${hostName || 'Patron'} mikrofona bağlandı.`
          );
        } else {
          appendTranscript(
            'system',
            'Stüdyo',
            `Solo Otonom Yayın: ${partnerNameRef.current} programı tek başına devraldı.`
          );
          sendCueToHost(
            `${hostName || 'Patron'} mikrofondan ayrıldı. Kısa, sıcak bir pasla yayını tek başına devralıp akışı kaldığı yerden devam ettir.`,
            'Yayın Yönetmeni',
            'Patron ayrıldı → Solo dönüş'
          );
        }
      }
    },
    [appendTranscript, hostName, pushLiveContext, sendCueToHost]
  );

  // Start / Stop Patron microphone stream
  const stopMicStream = useCallback(() => {
    if (micProcessorRef.current) {
      micProcessorRef.current.disconnect();
      micProcessorRef.current.onaudioprocess = null;
      micProcessorRef.current = null;
    }
    if (micSourceRef.current) {
      micSourceRef.current.disconnect();
      micSourceRef.current = null;
    }
    if (micGainRef.current) {
      micGainRef.current.disconnect();
      micGainRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    setMicMeter(0);
  }, []);

  const startMicStream = useCallback(async () => {
    try {
      const ctx = await ensureAudioGraph();
      stopMicStream();

      const constraints: MediaStreamConstraints = {
        audio: {
          deviceId:
            selectedInputId && selectedInputId !== 'default'
              ? { exact: selectedInputId }
              : undefined,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
        },
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      micStreamRef.current = stream;

      const micSource = ctx.createMediaStreamSource(stream);
      micSourceRef.current = micSource;

      const micGain = ctx.createGain();
      micGain.gain.value = micVolumePctRef.current / 100;
      micGainRef.current = micGain;

      micSource.connect(micGain);
      if (masterBusRef.current) micGain.connect(masterBusRef.current);
      if (micMonitorGainRef.current) micGain.connect(micMonitorGainRef.current);

      const micProcessor = ctx.createScriptProcessor(4096, 1, 1);
      const silenceSink = ctx.createGain();
      silenceSink.gain.value = 0;
      micProcessorRef.current = micProcessor;

      micProcessor.onaudioprocess = (evt) => {
        if (!micEnabledRef.current) {
          setMicMeter(0);
          return;
        }
        const channel = evt.inputBuffer.getChannelData(0);
        const rms = computeRmsLevel(channel);
        setMicMeter(rms);
        if (rms > 0.085) {
          const now = Date.now();
          micSpeakingUntilRef.current = now + 700;
          lastPatronActiveAtRef.current = now;
          if (hostModeRef.current === 'solo') {
            switchHostMode('duo', true);
          }
        }

        const ws = liveWsRef.current;
        if (
          (liveStatusRef.current === 'live' || liveStatusRef.current === 'closing') &&
          ws &&
          ws.readyState === WebSocket.OPEN
        ) {
          const pcm16 = resampleFloat32ToInt16Pcm(channel, evt.inputBuffer.sampleRate, 16000);
          if (pcm16.length > 0 && ws.bufferedAmount < 128 * 1024) {
            ws.send(JSON.stringify({ type: 'audio', data: int16ToBase64(pcm16) }));
          }
        }
      };

      micSource.connect(micProcessor);
      micProcessor.connect(silenceSink);
      silenceSink.connect(ctx.destination);

      void refreshDevices(false);
    } catch (err) {
      setMicEnabled(false);
      switchHostMode('solo', false);
      const msg = err instanceof Error ? err.message : 'Mikrofon açılamadı.';
      setLiveError(`Mikrofon hatası: ${msg}`);
      onAppendLog('HATA', `Canlı Stüdyo mikrofon hatası: ${msg}`, 'Canlı Stüdyo');
    }
  }, [ensureAudioGraph, onAppendLog, refreshDevices, selectedInputId, stopMicStream, switchHostMode]);

  const handleTogglePatronMic = useCallback(async () => {
    if (micEnabled) {
      setMicEnabled(false);
      stopMicStream();
      switchHostMode('solo', true);
      if (showActiveRef.current && ecoStandbyModeRef.current) {
        scheduleStandbySleepIfIdleRef.current(4500);
      }
      return;
    }
    setLiveError('');
    setMicEnabled(true);
    clearStandbySleepTimerRef.current();
    lastPatronActiveAtRef.current = Date.now();
    await startMicStream();
    if (!voxModeRef.current) {
      switchHostMode('duo', true);
    }
    if (showActiveRef.current && !liveWsRef.current && !wakingForCueRef.current) {
      void openLiveSocketRef.current('wake', 'duo');
    }
  }, [micEnabled, startMicStream, stopMicStream, switchHostMode]);

  // Auto return from Duo → Solo when Patron stays silent past threshold
  useEffect(() => {
    const id = window.setInterval(() => {
      if (hostModeRef.current !== 'duo' || !micEnabledRef.current) return;
      const idleLimitMs = patronReturnSoloSecRef.current * 1000;
      if (idleLimitMs <= 0) return;
      if (Date.now() - lastPatronActiveAtRef.current > idleLimitMs) {
        switchHostMode('solo', true);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [switchHostMode]);

  // Rebind microphone on device change while open
  useEffect(() => {
    if (micEnabled) {
      void startMicStream();
    }
  }, [selectedInputId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Stop queued Gemini Live partner audio
  const stopPartnerPlayback = useCallback(() => {
    activePartnerSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {
        // already stopped
      }
    });
    activePartnerSourcesRef.current.clear();
    nextPartnerPlayTimeRef.current = audioCtxRef.current?.currentTime || 0;
    partnerSpeakingRef.current = false;
    setPartnerSpeaking(false);
  }, []);

  // Schedule gapless 24kHz PCM playback
  const enqueuePartnerAudio = useCallback(
    async (base64Pcm: string) => {
      const ctx = await ensureAudioGraph();
      const buffer = pcm24kBase64ToAudioBuffer(ctx, base64Pcm, 24000);
      if (!buffer || !partnerGainRef.current) return;

      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(partnerGainRef.current);

      const now = ctx.currentTime;
      const startAt = Math.max(now + 0.02, nextPartnerPlayTimeRef.current);
      nextPartnerPlayTimeRef.current = startAt + buffer.duration;

      activePartnerSourcesRef.current.add(src);
      partnerSpeakingRef.current = true;
      setPartnerSpeaking(true);

      src.onended = () => {
        activePartnerSourcesRef.current.delete(src);
        if (activePartnerSourcesRef.current.size === 0) {
          partnerSpeakingRef.current = false;
          setPartnerSpeaking(false);
          lastTurnEndedAtRef.current = Date.now();
          if (turnCompletedAwaitingDrainRef.current) {
            turnCompletedAwaitingDrainRef.current = false;
            if (liveStatusRef.current === 'closing') {
              window.setTimeout(() => {
                if (liveStatusRef.current === 'closing') {
                  handleStopLiveSessionRef.current();
                  onAppendLog(
                    'BAŞARILI',
                    'Otonom Live yayın kapanış anonsuyla tamamlandı.',
                    'Canlı Stüdyo'
                  );
                }
              }, 1600);
            } else {
              scheduleStandbySleepIfIdleRef.current(4500);
            }
          }
        }
      };

      src.start(startAt);
    },
    [ensureAudioGraph, onAppendLog]
  );

  const fetchWsTicket = useCallback(async (): Promise<string> => {
    const res = await apiFetch('/api/auth/stream-ticket', { method: 'POST' });
    if (!res.ok) {
      throw new Error('Canlı yayın bileti alınamadı. Lütfen yeniden giriş yapın.');
    }
    const data = (await res.json()) as { ticket?: string };
    if (!data.ticket) {
      throw new Error('Sunucu geçerli canlı yayın bileti döndürmedi.');
    }
    return data.ticket;
  }, [apiFetch]);

  const buildWsUrl = (path: string, ticket: string): string => {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}${path}?ticket=${encodeURIComponent(ticket)}`;
  };

  const clearWakeWatchdog = useCallback(() => {
    if (wakeWatchdogRef.current !== null) {
      window.clearTimeout(wakeWatchdogRef.current);
      wakeWatchdogRef.current = null;
    }
  }, []);

  const clearStandbySleepTimer = useCallback(() => {
    if (standbySleepTimerRef.current !== null) {
      window.clearTimeout(standbySleepTimerRef.current);
      standbySleepTimerRef.current = null;
    }
  }, []);
  clearStandbySleepTimerRef.current = clearStandbySleepTimer;

  const clearNoResponseTimer = useCallback(() => {
    if (noResponseTimerRef.current !== null) {
      window.clearTimeout(noResponseTimerRef.current);
      noResponseTimerRef.current = null;
    }
  }, []);
  clearNoResponseTimerRef.current = clearNoResponseTimer;

  const armNoResponseWatchdog = useCallback(
    (ws: WebSocket, cue: QueuedLiveCue) => {
      clearNoResponseTimer();
      noResponseTimerRef.current = window.setTimeout(() => {
        noResponseTimerRef.current = null;
        if (liveWsRef.current !== ws) return;
        if (partnerSpeakingRef.current || activePartnerSourcesRef.current.size > 0) return;

        // Close stalled silent socket and automatically retry cue once on a fresh connection
        liveWsRef.current = null;
        wakingForCueRef.current = false;
        try {
          ws.close();
        } catch {
          // ignore
        }
        if (!showActiveRef.current) return;

        if ((cue.retryCount || 0) < 1) {
          pendingWakeCueRef.current = { ...cue, retryCount: (cue.retryCount || 0) + 1 };
          setLiveStatus('standby');
          setRotationNotice(
            'Sunucu sessiz kaldı — bağlantı otomatik yenilenip anons tekrar deneniyor.'
          );
          onAppendLog(
            'UYARI',
            `Live sunucu 9 sn yanıt vermedi; "${cue.segmentTag || 'Anons'}" otomatik yeniden deneniyor.`,
            'Canlı Stüdyo'
          );
          void openLiveSocketRef.current('wake');
        } else {
          setLiveStatus(ecoStandbyModeRef.current ? 'standby' : 'live');
          setRotationNotice('Önceki anons yanıt vermedi, akış sonraki geçişte sürecek.');
        }
      }, 9000);
    },
    [clearNoResponseTimer, onAppendLog]
  );
  armNoResponseWatchdogRef.current = armNoResponseWatchdog;

  const flushActiveDuration = useCallback(() => {
    if (liveActiveSinceRef.current !== null) {
      accumulatedActiveMsRef.current += Math.max(0, Date.now() - liveActiveSinceRef.current);
      liveActiveSinceRef.current = null;
    }
  }, []);

  const enterStandbySleep = useCallback(() => {
    clearStandbySleepTimer();
    clearNoResponseTimer();
    if (!ecoStandbyModeRef.current || !showActiveRef.current) return;
    if (hostModeRef.current === 'duo' && micEnabledRef.current) return;
    if (closingTriggeredRef.current) return;
    if (partnerSpeakingRef.current || activePartnerSourcesRef.current.size > 0) return;
    if (cueQueueRef.current.length > 0 || pendingWakeCueRef.current) return;

    const ws = liveWsRef.current;
    liveWsRef.current = null;
    if (ws) {
      try {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'stop' }));
        }
        ws.close();
      } catch {
        // ignore
      }
    }
    flushActiveDuration();
    wakingForCueRef.current = false;
    setLiveStatus('standby');
    setRotationNotice(
      'Ekonomik Uyku aktif — müzik ve lobi takibi sürüyor, sonraki anons veya ara girişte otomatik uyanacak.'
    );
  }, [clearNoResponseTimer, clearStandbySleepTimer, flushActiveDuration]);

  const scheduleStandbySleepIfIdle = useCallback(
    (delayMs = 4500) => {
      clearStandbySleepTimer();
      if (!ecoStandbyModeRef.current || !showActiveRef.current) return;
      if (hostModeRef.current === 'duo' && micEnabledRef.current) return;
      if (closingTriggeredRef.current) return;
      standbySleepTimerRef.current = window.setTimeout(() => {
        standbySleepTimerRef.current = null;
        enterStandbySleep();
      }, delayMs);
    },
    [clearStandbySleepTimer, enterStandbySleep]
  );

  const scheduleStandbySleepIfIdleRef = useRef(scheduleStandbySleepIfIdle);
  scheduleStandbySleepIfIdleRef.current = scheduleStandbySleepIfIdle;

  // Stop Live Session completely (ends show + disconnects WS)
  const handleStopLiveSession = useCallback(() => {
    clearStandbySleepTimer();
    clearWakeWatchdog();
    clearNoResponseTimer();
    if (reconnectAfterDropTimerRef.current !== null) {
      window.clearTimeout(reconnectAfterDropTimerRef.current);
      reconnectAfterDropTimerRef.current = null;
    }
    flushActiveDuration();
    const ws = liveWsRef.current;
    liveWsRef.current = null;
    if (ws) {
      try {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'stop' }));
        }
        ws.close();
      } catch {
        // ignore
      }
    }
    stopPartnerPlayback();
    cueQueueRef.current = [];
    pendingWakeCueRef.current = null;
    wakingForCueRef.current = false;
    turnCompletedAwaitingDrainRef.current = false;
    pendingLobbyBufferRef.current = [];
    setPendingCueCount(0);
    setPendingLobbyCount(0);
    setShowActive(false);
    showActiveRef.current = false;
    setLiveStatus('idle');
    setRotationNotice('');
    draftHostLineIdRef.current = null;
    draftPartnerLineIdRef.current = null;
    currentDraftPartnerTextRef.current = '';
    if (lastDeskDuckEmittedRef.current) {
      lastDeskDuckEmittedRef.current = false;
      onLiveDeskDuckChange?.(false);
    }
  }, [
    clearNoResponseTimer,
    clearStandbySleepTimer,
    clearWakeWatchdog,
    flushActiveDuration,
    onLiveDeskDuckChange,
    stopPartnerPlayback,
  ]);

  const handleStopLiveSessionRef = useRef(handleStopLiveSession);
  handleStopLiveSessionRef.current = handleStopLiveSession;

  // Open, wake, or silently pre-warm Gemini Live WebSocket while preserving full show memory & exact voice
  const openLiveSocket = useCallback(
    async (mode: 'initial' | 'wake' | 'prewarm', overrideHostMode?: LiveHostMode) => {
      // Clean up any stale CLOSING/CLOSED socket reference before opening a fresh one
      if (liveWsRef.current && liveWsRef.current.readyState >= WebSocket.CLOSING) {
        liveWsRef.current = null;
      }
      if (wakingForCueRef.current || liveWsRef.current) return;
      clearStandbySleepTimer();
      clearWakeWatchdog();
      wakingForCueRef.current = true;
      setLiveError('');
      if (mode !== 'prewarm') {
        setLiveStatus('connecting');
      }

      try {
        const ticket = await fetchWsTicket();
        const ws = new WebSocket(buildWsUrl('/api/live/ws', ticket));
        liveWsRef.current = ws;

        // 12-second wake watchdog prevents hung sockets from ever freezing future announcements
        wakeWatchdogRef.current = window.setTimeout(() => {
          wakeWatchdogRef.current = null;
          if (liveWsRef.current === ws && wakingForCueRef.current) {
            liveWsRef.current = null;
            wakingForCueRef.current = false;
            try {
              ws.close();
            } catch {
              // ignore
            }
            if (showActiveRef.current && ecoStandbyModeRef.current) {
              setLiveStatus('standby');
              setRotationNotice(
                'Uyandırma gecikti — bağlantı yenilenip sıradaki anons otomatik tekrar denenecek.'
              );
            }
          }
        }, 12000);

        ws.onopen = () => {
          const desiredMode: LiveHostMode =
            overrideHostMode || (micEnabledRef.current ? 'duo' : 'solo');
          ws.send(
            JSON.stringify({
              type: 'start',
              persona: buildPersonaPayload(desiredMode),
            })
          );
        };

        ws.onmessage = (event) => {
          let msg: {
            type: string;
            state?: string;
            data?: string;
            text?: string;
            message?: string;
            slotIndex?: number;
            slotLabel?: string;
            readyCount?: number;
            totalCount?: number;
            reconnectCount?: number;
            reconnected?: boolean;
            fatal?: boolean;
          };
          try {
            msg = JSON.parse(String(event.data));
          } catch {
            return;
          }

          if (msg.type === 'ready') {
            clearWakeWatchdog();
            wakingForCueRef.current = false;
            liveActiveSinceRef.current = Date.now();
            setLiveStatus(closingTriggeredRef.current ? 'closing' : 'live');
            setLiveError('');
            setActiveSlotInfo({
              index: msg.slotIndex ?? null,
              label: msg.slotLabel || '',
              readyCount: msg.readyCount ?? 0,
              totalCount: msg.totalCount ?? 0,
              reconnectCount: msg.reconnectCount ?? 0,
            });
            if (msg.reconnected) {
              setRotationNotice(
                `Kesintisiz geçiş tamamlandı → Anahtar #${msg.slotIndex} (${msg.slotLabel}) · Hafıza korundu`
              );
              onAppendLog(
                'BAŞARILI',
                `Gemini Live kesintisiz yenilendi → Anahtar #${msg.slotIndex} (Toplam yenileme: ${msg.reconnectCount ?? 1})`,
                'Canlı Stüdyo'
              );
              return;
            }

            if (mode === 'wake' || mode === 'prewarm') {
              setRotationNotice('');
              const cue = pendingWakeCueRef.current;
              if (cue) {
                pendingWakeCueRef.current = null;
                clearStandbySleepTimer();
                window.setTimeout(() => {
                  if (liveWsRef.current !== ws || ws.readyState !== WebSocket.OPEN) return;
                  clearStandbySleepTimer();
                  ws.send(JSON.stringify({ type: 'context', persona: buildPersonaPayload() }));
                  ws.send(
                    JSON.stringify({
                      type: 'text',
                      speaker: cue.speaker,
                      segmentTag: cue.segmentTag,
                      text: cue.text,
                    })
                  );
                  armNoResponseWatchdogRef.current(ws, cue);
                  if (cue.segmentTag) {
                    appendTranscript(
                      'system',
                      cue.speaker,
                      mode === 'prewarm'
                        ? `[${cue.segmentTag}] ön-ısındırmalı anlık giriş`
                        : `[${cue.segmentTag}] otomatik uyandırma`
                    );
                  }
                }, 180);
              } else if (mode === 'prewarm') {
                // Warm & ready silently; stay available for the scheduled cue without opening chatter
                scheduleStandbySleepIfIdleRef.current(22000);
              }
              return;
            }

            // Initial show launch opening announcement
            appendTranscript(
              'system',
              'Stüdyo',
              `${partnerNameRef.current} ${showDurationMin} dakikalık otonom canlı yayını devraldı (Anahtar #${msg.slotIndex ?? '?'})`
            );
            onAppendLog(
              'BAŞARILI',
              `Otonom Live yayın başladı: ${partnerNameRef.current} (${showDurationMin} dk · Anahtar #${msg.slotIndex})`,
              'Canlı Stüdyo'
            );
            window.setTimeout(() => {
              if (liveWsRef.current !== ws || ws.readyState !== WebSocket.OPEN) return;
              clearStandbySleepTimer();
              const liveCur = deskCurrentTrackRef.current;
              const liveNext = nextTrackRef.current;
              if (liveCur?.uid) {
                lastAnnouncedTrackUidRef.current = liveCur.uid;
              }
              const introTrack = liveCur
                ? ` Şu an yayında "${liveCur.sanatci ? `${liveCur.sanatci} - ` : ''}${liveCur.sarkiAdi || liveCur.baslik}" çalıyor.`
                : '';
              const nextTrackHint = liveNext
                ? ` Birazdan sırada "${liveNext.sanatci ? `${liveNext.sanatci} - ` : ''}${liveNext.sarkiAdi || liveNext.baslik}"${liveNext.kullanici && !liveNext.isAutoDj ? ` (${liveNext.kullanici} isteği)` : ''} var.`
                : '';
              const modeDesc =
                showStyle === 'otomatik_karma'
                  ? 'müzik, espri, hikaye, şiir ve lobi sohbetini harmanlayarak'
                  : 'kendi özel tarzınla';
              const openingText = `Canlı yayın başladı! Dinleyicilere sıcak bir açılış anonsu yap, bugünkü konuyu ("${showTheme}") duyur, ${modeDesc} harika bir ${showDurationMin} dakikalık yayın olacağını müjdele.${introTrack}${nextTrackHint}`;
              ws.send(
                JSON.stringify({
                  type: 'text',
                  speaker: 'Yayın Yönetmeni',
                  segmentTag: 'Açılış Anonsu',
                  text: openingText,
                })
              );
              armNoResponseWatchdogRef.current(ws, {
                id: `opening-${Date.now()}`,
                text: openingText,
                speaker: 'Yayın Yönetmeni',
                segmentTag: 'Açılış Anonsu',
                kind: 'manual',
                enqueuedAt: Date.now(),
                retryCount: 0,
              });
            }, 1200);
            return;
          }

          if (msg.type === 'keyRotated') {
            setLiveStatus('rotating');
            setRotationNotice(msg.message || `Anahtar yenileniyor → #${msg.slotIndex}`);
            if (msg.slotIndex) {
              setActiveSlotInfo({
                index: msg.slotIndex,
                label: msg.slotLabel || '',
                readyCount: msg.readyCount ?? 0,
                totalCount: msg.totalCount ?? 0,
                reconnectCount: msg.reconnectCount ?? 0,
              });
            }
            onAppendLog(
              'UYARI',
              msg.message || `Gemini Live anahtar geçişi → #${msg.slotIndex}`,
              'Canlı Stüdyo'
            );
            return;
          }

          if (msg.type === 'audio' && msg.data) {
            clearStandbySleepTimer();
            clearNoResponseTimer();
            void enqueuePartnerAudio(msg.data);
            return;
          }

          if (msg.type === 'inputTranscript' && msg.text) {
            lastPatronActiveAtRef.current = Date.now();
            if (!draftHostLineIdRef.current) {
              draftHostLineIdRef.current = `host-${Date.now()}`;
            }
            appendTranscript('host', hostName || 'Patron', msg.text, draftHostLineIdRef.current);
            return;
          }

          if (msg.type === 'outputTranscript' && msg.text) {
            clearNoResponseTimer();
            if (!draftPartnerLineIdRef.current) {
              draftPartnerLineIdRef.current = `partner-${Date.now()}`;
              currentDraftPartnerTextRef.current = '';
            }
            currentDraftPartnerTextRef.current += msg.text;
            appendTranscript(
              'partner',
              partnerNameRef.current || 'Sunucu',
              msg.text,
              draftPartnerLineIdRef.current
            );
            return;
          }

          if (msg.type === 'interrupted') {
            clearNoResponseTimer();
            stopPartnerPlayback();
            draftPartnerLineIdRef.current = null;
            currentDraftPartnerTextRef.current = '';
            lastTurnEndedAtRef.current = Date.now();
            return;
          }

          if (msg.type === 'turnComplete') {
            clearNoResponseTimer();
            const spoken = currentDraftPartnerTextRef.current.trim();
            if (spoken) {
              continuityLinesRef.current.push(
                `${partnerNameRef.current || 'Sunucu'}: ${spoken.slice(0, 220)}`
              );
              if (continuityLinesRef.current.length > 10) {
                continuityLinesRef.current.shift();
              }
            }
            draftHostLineIdRef.current = null;
            draftPartnerLineIdRef.current = null;
            currentDraftPartnerTextRef.current = '';
            lastTurnEndedAtRef.current = Date.now();
            if (activePartnerSourcesRef.current.size === 0) {
              if (liveStatusRef.current === 'closing') {
                window.setTimeout(() => {
                  if (liveStatusRef.current === 'closing') {
                    handleStopLiveSessionRef.current();
                    onAppendLog(
                      'BAŞARILI',
                      'Otonom Live yayın kapanış anonsuyla tamamlandı.',
                      'Canlı Stüdyo'
                    );
                  }
                }, 1600);
              } else {
                scheduleStandbySleepIfIdleRef.current(4500);
              }
            } else {
              turnCompletedAwaitingDrainRef.current = true;
            }
            return;
          }

          if (msg.type === 'contextUpdated' || msg.type === 'pong') {
            return;
          }

          if (msg.type === 'error') {
            clearWakeWatchdog();
            clearNoResponseTimer();
            wakingForCueRef.current = false;
            setLiveError(msg.message || 'Canlı bağlantı hatası.');
            if (msg.fatal) {
              flushActiveDuration();
              setLiveStatus('error');
              setShowActive(false);
              showActiveRef.current = false;
            }
            onAppendLog('HATA', `Gemini Live: ${msg.message || 'Bilinmeyen hata'}`, 'Canlı Stüdyo');
            return;
          }

          if (msg.type === 'status' && msg.state === 'closed') {
            clearWakeWatchdog();
            clearNoResponseTimer();
            wakingForCueRef.current = false;
            flushActiveDuration();
            stopPartnerPlayback();
            if (showActiveRef.current && !closingTriggeredRef.current) {
              setLiveStatus('rotating');
              setRotationNotice('Bağlantı kesildi — sürekli online yayın otomatik yenileniyor...');
              if (reconnectAfterDropTimerRef.current !== null) {
                window.clearTimeout(reconnectAfterDropTimerRef.current);
              }
              reconnectAfterDropTimerRef.current = window.setTimeout(() => {
                reconnectAfterDropTimerRef.current = null;
                if (showActiveRef.current && !liveWsRef.current && !closingTriggeredRef.current) {
                  void openLiveSocketRef.current('wake');
                }
              }, 2000);
            } else {
              setLiveStatus('idle');
              setShowActive(false);
              showActiveRef.current = false;
            }
          }
        };

        ws.onerror = () => {
          clearWakeWatchdog();
          clearNoResponseTimer();
          wakingForCueRef.current = false;
          flushActiveDuration();
          if (liveWsRef.current === ws) {
            liveWsRef.current = null;
          }
          if (showActiveRef.current && !closingTriggeredRef.current) {
            setLiveStatus('rotating');
            setRotationNotice('Bağlantı uyarısı — canlı hat otomatik yenileniyor...');
          } else {
            setLiveError('Canlı sunucu bağlantısı kurulamadı.');
            setLiveStatus('error');
            setShowActive(false);
            showActiveRef.current = false;
          }
        };

        ws.onclose = () => {
          clearWakeWatchdog();
          clearNoResponseTimer();
          wakingForCueRef.current = false;
          flushActiveDuration();
          if (liveWsRef.current === ws) {
            liveWsRef.current = null;
            stopPartnerPlayback();
            if (showActiveRef.current && !closingTriggeredRef.current) {
              setLiveStatus('rotating');
              setRotationNotice('Oturum yenileniyor — canlı yayın hafızası korunarak tekrar bağlanılıyor...');
              if (reconnectAfterDropTimerRef.current !== null) {
                window.clearTimeout(reconnectAfterDropTimerRef.current);
              }
              reconnectAfterDropTimerRef.current = window.setTimeout(() => {
                reconnectAfterDropTimerRef.current = null;
                if (showActiveRef.current && !liveWsRef.current && !closingTriggeredRef.current) {
                  void openLiveSocketRef.current('wake');
                }
              }, 2000);
            } else {
              setLiveStatus((prev) => (prev === 'error' ? 'error' : 'idle'));
              setShowActive(false);
              showActiveRef.current = false;
            }
          }
        };
      } catch (err) {
        clearWakeWatchdog();
        wakingForCueRef.current = false;
        flushActiveDuration();
        const msg = err instanceof Error ? err.message : 'Canlı oturum başlatılamadı.';
        setLiveError(msg);
        if (
          (mode === 'wake' || mode === 'prewarm') &&
          showActiveRef.current &&
          ecoStandbyModeRef.current
        ) {
          setLiveStatus('standby');
        } else {
          setLiveStatus('error');
          setShowActive(false);
          showActiveRef.current = false;
        }
        onAppendLog('HATA', `Gemini Live başlatma hatası: ${msg}`, 'Canlı Stüdyo');
      }
    },
    [
      appendTranscript,
      buildPersonaPayload,
      clearNoResponseTimer,
      clearStandbySleepTimer,
      clearWakeWatchdog,
      enqueuePartnerAudio,
      fetchWsTicket,
      flushActiveDuration,
      hostName,
      onAppendLog,
      showDurationMin,
      showStyle,
      showTheme,
      stopPartnerPlayback,
    ]
  );

  openLiveSocketRef.current = openLiveSocket;

  // Trigger graceful closing announcement (works even while sleeping!)
  const triggerClosingAnnouncement = useCallback(() => {
    if (closingTriggeredRef.current) return;
    closingTriggeredRef.current = true;
    clearStandbySleepTimer();
    const customClosing = closingScript.trim();
    const prompt = customClosing
      ? `Yayın süremiz doldu. Aşağıdaki kapanış mesajını kendi radyo üslubunla, sıcak ve içten şekilde okuyarak yayını kapat:\n"${customClosing}"`
      : `Toplam ${showDurationMin} dakikalık canlı yayınımızın sonuna geldik! Dinleyicilere, lobideki dostlara ve ${hostName || 'Patron'}'a içten teşekkür ederek duygulu, akılda kalıcı bir kapanış anonsu yap ve iyi geceler/günler dile.`;

    appendTranscript('system', 'Programcı', 'Kapanış anonsu başlatıldı...');
    setLiveStatus('closing');
    if (liveWsRef.current && liveWsRef.current.readyState === WebSocket.OPEN) {
      sendCueToHost(prompt, 'Yayın Yönetmeni', 'Kapanış anonsu');
    } else {
      pendingWakeCueRef.current = {
        id: `closing-${Date.now()}`,
        text: prompt,
        speaker: 'Yayın Yönetmeni',
        segmentTag: 'Kapanış anonsu',
        kind: 'closing',
        enqueuedAt: Date.now(),
      };
      void openLiveSocket('wake');
    }

    // Safety cap in case audio never finishes draining
    window.setTimeout(() => {
      if (liveStatusRef.current === 'closing') {
        handleStopLiveSessionRef.current();
        onAppendLog('BAŞARILI', 'Otonom Live yayın kapanış anonsuyla tamamlandı.', 'Canlı Stüdyo');
      }
    }, 32000);
  }, [
    appendTranscript,
    clearStandbySleepTimer,
    closingScript,
    hostName,
    onAppendLog,
    openLiveSocket,
    sendCueToHost,
    showDurationMin,
  ]);

  // Start Autonomous 2-Hour Live Show (NO forced separate playlist!)
  const handleStartLiveShow = useCallback(async () => {
    setLiveError('');
    setRotationNotice('');
    closingWarnedRef.current = false;
    closingTriggeredRef.current = false;
    const now = Date.now();
    lastAutoSegmentAtRef.current = now;
    lastMidSongWakeAtRef.current = now;
    lastTurnEndedAtRef.current = 0;
    topicCursorRef.current = 0;
    showStartedAtRef.current = now;
    accumulatedActiveMsRef.current = 0;
    liveActiveSinceRef.current = null;
    continuityLinesRef.current = [];
    setQuotaSavedPct(0);
    lastAnnouncedTrackUidRef.current = deskCurrentTrack?.uid || '';
    knownQueueUidsRef.current = new Set(queue.map((q) => q.uid));
    setShowRemainingSec(showDurationMin * 60);

    try {
      await ensureAudioGraph();
      // Start active playlist immediately inside the user click gesture so music + Live launch together!
      if (autoStartActivePlaylistRef.current && !deskIsPlayingRef.current && onStartDeskPlaylist) {
        onStartDeskPlaylist();
        appendTranscript(
          'system',
          'Yayın Masası',
          `Aktif çalma listesi${activePlaylist ? ` (${activePlaylist.name})` : ''} devreye alındı — müzik ve canlı sunucu birlikte başlıyor.`
        );
      }
      setShowActive(true);
      showActiveRef.current = true;
      await openLiveSocket('initial');
    } catch (err) {
      setLiveStatus('error');
      setShowActive(false);
      showActiveRef.current = false;
      const msg = err instanceof Error ? err.message : 'Canlı oturum başlatılamadı.';
      setLiveError(msg);
      onAppendLog('HATA', `Gemini Live başlatma hatası: ${msg}`, 'Canlı Stüdyo');
    }
  }, [
    activePlaylist,
    appendTranscript,
    deskCurrentTrack,
    ensureAudioGraph,
    onAppendLog,
    onStartDeskPlaylist,
    openLiveSocket,
    queue,
    showDurationMin,
  ]);

  // Live Quota Savings tracker (actual active socket ms vs total show ms)
  useEffect(() => {
    if (!showActive) {
      setQuotaSavedPct(0);
      return;
    }
    const id = window.setInterval(() => {
      const totalMs = Math.max(1000, Date.now() - showStartedAtRef.current);
      const currentOpenMs =
        liveActiveSinceRef.current !== null ? Math.max(0, Date.now() - liveActiveSinceRef.current) : 0;
      const activeMs = Math.min(totalMs, accumulatedActiveMsRef.current + currentOpenMs);
      setQuotaSavedPct(Math.max(0, Math.min(99, Math.round(((totalMs - activeMs) / totalMs) * 100))));
    }, 2000);
    return () => window.clearInterval(id);
  }, [showActive]);

  // 2-Hour Countdown Timer + Closing Warning + Auto Closing Announcement (runs across standby too!)
  useEffect(() => {
    if (!showActive) return;
    const timer = window.setInterval(() => {
      setShowRemainingSec((prev) => {
        const next = Math.max(0, prev - 1);
        if (next === 300 && !closingWarnedRef.current && showActiveRef.current) {
          closingWarnedRef.current = true;
          const warnText =
            'Yayının son 5 dakikasına girdik. Kısa bir final hazırlığı yaparak dinleyicilere sıcak teşekkür etmeye başla.';
          if (liveWsRef.current && liveWsRef.current.readyState === WebSocket.OPEN) {
            pushLiveContext();
            sendCueToHost(warnText, 'Yayın Yönetmeni', 'Son 5 dk uyarısı');
          } else {
            cueQueueRef.current.push({
              id: `warn-${Date.now()}`,
              text: warnText,
              speaker: 'Yayın Yönetmeni',
              segmentTag: 'Son 5 dk uyarısı',
              kind: 'segment',
              enqueuedAt: Date.now(),
            });
            setPendingCueCount(cueQueueRef.current.length);
          }
        }
        if (next === 0 && !closingTriggeredRef.current && showActiveRef.current) {
          triggerClosingAnnouncement();
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [pushLiveContext, sendCueToHost, showActive, triggerClosingAnnouncement]);

  // Queue a non-interrupting cue so speeches never collide or get cut off!
  const enqueueHarmonicCue = useCallback(
    (
      text: string,
      kind: QueuedLiveCue['kind'],
      speaker = 'Yayın Yönetmeni',
      segmentTag?: string
    ) => {
      const cleaned = text.trim();
      if (!cleaned) return;
      // Avoid piling up stale cues of the same kind (keep newest track/lobby/request cue)
      if (kind === 'track' || kind === 'lobby' || kind === 'segment') {
        cueQueueRef.current = cueQueueRef.current.filter((c) => c.kind !== kind);
      }
      cueQueueRef.current.push({
        id: `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: cleaned,
        speaker,
        segmentTag,
        kind,
        enqueuedAt: Date.now(),
      });
      if (cueQueueRef.current.length > 6) {
        cueQueueRef.current.shift();
      }
      setPendingCueCount(cueQueueRef.current.length);
    },
    []
  );

  // Priority-Aware Harmonic Cue Dispatcher: guarantees track changes NEVER miss, retries stalled wakes cleanly!
  useEffect(() => {
    if (!showActive) return;
    const timer = window.setInterval(() => {
      if (wakingForCueRef.current) return;
      if (partnerSpeakingRef.current || activePartnerSourcesRef.current.size > 0) return;
      if (hostModeRef.current === 'duo' && micEnabledRef.current) return;

      // Retry a stranded wake cue automatically after a watchdog reset
      if (pendingWakeCueRef.current && !liveWsRef.current) {
        void openLiveSocket('wake');
        return;
      }
      if (cueQueueRef.current.length === 0) return;

      // Track & closing cues take priority over background segments
      const nextIdx = cueQueueRef.current.findIndex(
        (c) => c.kind === 'closing' || c.kind === 'track'
      );
      const peekIdx = nextIdx >= 0 ? nextIdx : 0;
      const candidate = cueQueueRef.current[peekIdx];
      if (!candidate) return;

      const now = Date.now();
      const requiredGapMs =
        candidate.kind === 'closing'
          ? 2000
          : candidate.kind === 'track'
          ? 4000
          : candidate.kind === 'request'
          ? 8000
          : Math.max(10, minSpeechGapSec) * 1000;
      if (now - lastTurnEndedAtRef.current < requiredGapMs) return;

      const [nextCue] = cueQueueRef.current.splice(peekIdx, 1);
      setPendingCueCount(cueQueueRef.current.length);
      if (!nextCue) return;

      if (nextCue.kind === 'segment') {
        lastAutoSegmentAtRef.current = now;
      }

      if (liveWsRef.current && liveWsRef.current.readyState === WebSocket.OPEN) {
        pushLiveContext();
        sendCueToHost(
          nextCue.text,
          nextCue.speaker,
          nextCue.segmentTag,
          nextCue.kind,
          nextCue.retryCount || 0
        );
        lastTurnEndedAtRef.current = now;
      } else {
        // Eco-Standby Auto-Wake: connect Gemini Live seamlessly with full continuity memory!
        pendingWakeCueRef.current = nextCue;
        void openLiveSocket('wake');
      }
    }, 1200);
    return () => window.clearInterval(timer);
  }, [minSpeechGapSec, openLiveSocket, pushLiveContext, sendCueToHost, showActive]);

  // Always-online keepalive ping every 25s so proxies never idle-drop the Live WebSocket between songs
  useEffect(() => {
    if (!showActive) return;
    const pingTimer = window.setInterval(() => {
      const ws = liveWsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN) {
        try {
          ws.send(JSON.stringify({ type: 'ping' }));
        } catch {
          // ignore
        }
      } else if (!ws && !wakingForCueRef.current && !closingTriggeredRef.current) {
        void openLiveSocket('wake');
      }
    }, 25000);
    return () => window.clearInterval(pingTimer);
  }, [openLiveSocket, showActive]);

  // Manual or automatic mid-song banter / custom topic / lobby teasing drop-in builder
  const enqueueMidSongBanter = useCallback(
    (forceImmediate = false) => {
      const liveCur = deskCurrentTrackRef.current;
      const trackNote = liveCur
        ? ` Şu an şarkı arasında ("${liveCur.sanatci ? `${liveCur.sanatci} - ` : ''}${liveCur.sarkiAdi || liveCur.baslik}" çalarken) giriyorsun.`
        : ' Şu an şarkı arasında kısa bir canlı giriş yapıyorsun.';

      const topics = customTopicsRef.current;
      let pickedTopic = '';
      if (topics.length > 0) {
        pickedTopic = topics[topicCursorRef.current % topics.length];
        topicCursorRef.current += 1;
      }
      const topicNote = pickedTopic
        ? ` ÖZEL KONU: "${pickedTopic}" üzerine kendi karakterin ve şivenle doğal, kısa ve keyifli bir yorum/soru ekle.`
        : '';

      let promptText = '';
      let tag = pickedTopic ? `Konu: ${pickedTopic.slice(0, 26)}` : 'Ara Giriş & Sohbet';
      if (pendingLobbyBufferRef.current.length > 0) {
        const sorted = [...pendingLobbyBufferRef.current].sort((a, b) =>
          a.priority === b.priority ? 0 : a.priority ? -1 : 1
        );
        const batch = sorted.slice(0, 4);
        pendingLobbyBufferRef.current = [];
        setPendingLobbyCount(0);
        const digestText = batch.map((m) => `${m.user}: "${m.text}"`).join(' | ');
        tag = pickedTopic
          ? `Lobi + ${pickedTopic.slice(0, 20)}`
          : `Şarkı Arası Lobi (${batch.length})`;
        promptText = `${trackNote}${topicNote} Lobideki mesajları tek tek papağan gibi okuma; onları harmanlayıp tatlı tatlı sataşarak, espri ve sıcak radyo üslubunla 2-4 cümlelik canlı bir şarkı arası sohbet yap ve müziğe geri bırak: ${digestText}`;
      } else if (pickedTopic) {
        promptText = `${trackNote}${topicNote} Dinleyicilere de fikirlerini sorarak sohbeti ve şarkı isteklerini canlandır; 2-4 cümlelik akıcı bir ara giriş yapıp müziğe geri bırak.`;
      } else {
        tag = 'Şarkı Arası Sohbet';
        promptText = `${trackNote} Lobi biraz sessiz! Dinleyicilere ve sessiz takipçilere kendi karakterin ve şivenle tatlı tatlı sataşan, gülümseten, onları sohbete veya şarkı isteğine davet eden 2-3 cümlelik kısa bir ara giriş yap (müziği boğmadan hemen bırak).`;
      }

      lastMidSongWakeAtRef.current = Date.now();
      lastLobbyDigestAtRef.current = Date.now();

      if (forceImmediate) {
        const immediateCue: QueuedLiveCue = {
          id: `wake-now-${Date.now()}`,
          text: promptText,
          speaker: 'Ara Giriş',
          segmentTag: tag,
          kind: 'manual',
          enqueuedAt: Date.now(),
        };
        if (liveWsRef.current && liveWsRef.current.readyState === WebSocket.OPEN) {
          pushLiveContext();
          sendCueToHost(
            immediateCue.text,
            immediateCue.speaker,
            immediateCue.segmentTag,
            immediateCue.kind,
            0
          );
        } else if (showActiveRef.current) {
          pendingWakeCueRef.current = immediateCue;
          void openLiveSocket('wake');
        }
        return;
      }

      enqueueHarmonicCue(promptText, 'lobby', 'Ara Giriş', tag);
    },
    [enqueueHarmonicCue, openLiveSocket, pushLiveContext, sendCueToHost]
  );

  // Autonomous Show Director: Track changes (active in BOTH live & standby!)
  useEffect(() => {
    if (!announceTrackChanges || !showActive || !deskCurrentTrack) return;
    if (deskCurrentTrack.uid === lastAnnouncedTrackUidRef.current) return;
    const isInitialAutoTrack =
      !lastAnnouncedTrackUidRef.current && Date.now() - showStartedAtRef.current < 8000;
    lastAnnouncedTrackUidRef.current = deskCurrentTrack.uid;

    pushLiveContext();
    if (isInitialAutoTrack) return;
    const reqText =
      deskCurrentTrack.kullanici && !deskCurrentTrack.isAutoDj
        ? ` İsteyen dinleyici: ${deskCurrentTrack.kullanici}.`
        : '';
    const dedText = deskCurrentTrack.armagan
      ? ` ${deskCurrentTrack.armagan.gonderen}, ${deskCurrentTrack.armagan.alici} için armağan etti: "${deskCurrentTrack.armagan.mesaj}".`
      : '';
    const nextHint = nextTrack
      ? ` Birazdan sırada: ${nextTrack.sanatci ? `${nextTrack.sanatci} - ` : ''}${nextTrack.sarkiAdi || nextTrack.baslik}${nextTrack.kullanici && !nextTrack.isAutoDj ? ` (${nextTrack.kullanici} isteği)` : ''}.`
      : '';

    // Fold up to 2 buffered lobby notes smoothly into the song presentation!
    const lobbyAdd =
      pendingLobbyBufferRef.current.length > 0
        ? ` Bu arada lobideki sohbetten öne çıkanlar: ${pendingLobbyBufferRef.current
            .splice(0, 2)
            .map((m) => `${m.user}: "${m.text}"`)
            .join(' · ')}.`
        : '';
    setPendingLobbyCount(pendingLobbyBufferRef.current.length);

    enqueueHarmonicCue(
      `Yeni parça yayında: ${deskCurrentTrack.sanatci ? `${deskCurrentTrack.sanatci} - ` : ''}${deskCurrentTrack.sarkiAdi || deskCurrentTrack.baslik}.${reqText}${dedText}${nextHint}${lobbyAdd} Şarkının tarzına, hikayesine ve söz atmosferine göre aynı ses ve karakterinle 2-4 cümlelik akıcı bir sunum yap; müziğin akışını boğmadan sıradaki parçayı da meraklandır.`,
      'track',
      'Yayın Yönetmeni',
      `Şarkı sunumu: ${deskCurrentTrack.baslik.slice(0, 40)}`
    );
  }, [announceTrackChanges, deskCurrentTrack, enqueueHarmonicCue, nextTrack, pushLiveContext, showActive]);

  // Autonomous Show Director: New song requests (active in BOTH live & standby!)
  useEffect(() => {
    if (!announceNewRequests || !showActive) return;
    const newlyAdded = queue.filter((q) => !knownQueueUidsRef.current.has(q.uid));
    if (newlyAdded.length === 0) return;
    newlyAdded.forEach((q) => knownQueueUidsRef.current.add(q.uid));

    pushLiveContext();
    const latest = newlyAdded[newlyAdded.length - 1];
    const dedNote = latest.armagan
      ? ` Üstelik ${latest.armagan.alici} için armağan notu var: "${latest.armagan.mesaj}".`
      : '';
    enqueueHarmonicCue(
      `Sıraya yeni bir istek eklendi: ${latest.kullanici}, "${latest.baslik}" istedi.${dedNote} Bir sonraki doğal arada kısa ve neşeli şekilde adına hitap ederek sıraya alındığını duyur.`,
      'request',
      'Yayın Yönetmeni',
      `İstek: ${latest.kullanici}`
    );
  }, [announceNewRequests, enqueueHarmonicCue, pushLiveContext, queue, showActive]);

  // Autonomous Show Director: Periodic Solo Show Segments (active in BOTH live & standby!)
  useEffect(() => {
    if (!showActive) return;
    const timer = window.setInterval(() => {
      if (hostModeRef.current === 'duo' || partnerSpeakingRef.current) return;
      if (cueQueueRef.current.length > 0) return;
      const elapsedMs = Date.now() - lastAutoSegmentAtRef.current;
      if (elapsedMs < autoSegmentIntervalMin * 60 * 1000) return;

      lastAutoSegmentAtRef.current = Date.now();
      const keys = Object.keys(AUTO_SEGMENT_PROMPTS);
      let chosenKey = keys[autoSegmentCursorRef.current % keys.length];
      autoSegmentCursorRef.current += 1;

      if (showStyle === 'espri_fikra') chosenKey = 'espri';
      else if (showStyle === 'hikaye_anlatici') chosenKey = 'hikaye';
      else if (showStyle === 'siir_romantik') chosenKey = 'siir';
      else if (showStyle === 'muzip_simarik') chosenKey = 'satasma';
      else if (showStyle === 'sarki_eslik') chosenKey = 'eslik';
      else if (showStyle === 'bilge_sohbet') chosenKey = 'bilgelik';

      const seg = AUTO_SEGMENT_PROMPTS[chosenKey];
      enqueueHarmonicCue(seg.prompt, 'segment', 'Yayın Yönetmeni', seg.tag);
    }, 15000);
    return () => window.clearInterval(timer);
  }, [autoSegmentIntervalMin, enqueueHarmonicCue, showActive, showStyle]);

  // Mid-Song Automatic Pre-Wake & Podcast/Lobby Banter Scheduler (zero wake lag, saves API quota!)
  useEffect(() => {
    if (!showActive || !midSongWakeEnabled) return;
    const timer = window.setInterval(() => {
      if (hostModeRef.current === 'duo' && micEnabledRef.current) return;
      if (partnerSpeakingRef.current || activePartnerSourcesRef.current.size > 0) return;
      if (cueQueueRef.current.length > 0 || pendingWakeCueRef.current) return;

      const now = Date.now();
      const wakeEveryMs = Math.max(45, midSongWakeIntervalSec) * 1000;
      const elapsedMs = now - lastMidSongWakeAtRef.current;
      const remainingMs = wakeEveryMs - elapsedMs;

      // Silent background Pre-Wake 10s before the mid-song drop-in so host speaks with ZERO delay!
      if (
        remainingMs <= 10000 &&
        remainingMs > 0 &&
        ecoStandbyModeRef.current &&
        !liveWsRef.current &&
        !wakingForCueRef.current
      ) {
        void openLiveSocket('prewarm');
        return;
      }

      if (remainingMs > 0) return;
      if (now - lastTurnEndedAtRef.current < Math.max(12, minSpeechGapSec) * 1000) return;

      enqueueMidSongBanter(false);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [enqueueMidSongBanter, midSongWakeEnabled, midSongWakeIntervalSec, minSpeechGapSec, openLiveSocket, showActive]);

  // Smart Lobby Digest Buffer: App.tsx prepends newest messages at index 0!
  useEffect(() => {
    if (!autoForwardLobby || !showActive) return;
    const latest = lobbyChatFeed[0];
    if (!latest || latest.id === lastForwardedLobbyIdRef.current) return;
    lastForwardedLobbyIdRef.current = latest.id;

    const lowerText = latest.text.toLocaleLowerCase('tr-TR');
    const lowerHost = (partnerNameRef.current || '').toLocaleLowerCase('tr-TR');
    const isPriority =
      Boolean(lowerHost && lowerText.includes(lowerHost)) ||
      lowerText.includes('@') ||
      lowerText.includes('sunucu') ||
      lowerText.includes('radyo') ||
      lowerText.includes('?');

    pendingLobbyBufferRef.current.push({
      id: latest.id,
      user: latest.user,
      text: latest.text.slice(0, 180),
      priority: isPriority,
    });
    if (pendingLobbyBufferRef.current.length > 10) {
      pendingLobbyBufferRef.current.shift();
    }
    setPendingLobbyCount(pendingLobbyBufferRef.current.length);
  }, [autoForwardLobby, lobbyChatFeed, showActive]);

  // Periodic Lobby Digest Flush (every lobbyBatchIntervalSec, wakes host smoothly if in standby!)
  useEffect(() => {
    if (!autoForwardLobby || !showActive) return;
    const timer = window.setInterval(() => {
      if (pendingLobbyBufferRef.current.length === 0) return;
      if (hostModeRef.current === 'duo' && micEnabledRef.current) return;
      if (cueQueueRef.current.some((c) => c.kind === 'lobby')) return;
      const now = Date.now();
      if (now - lastLobbyDigestAtRef.current < lobbyBatchIntervalSec * 1000) return;

      lastLobbyDigestAtRef.current = now;
      const sorted = [...pendingLobbyBufferRef.current].sort((a, b) =>
        a.priority === b.priority ? 0 : a.priority ? -1 : 1
      );
      const batch = sorted.slice(0, 4);
      pendingLobbyBufferRef.current = [];
      setPendingLobbyCount(0);

      const digestText = batch.map((m) => `${m.user}: "${m.text}"`).join(' | ');
      enqueueHarmonicCue(
        `Lobide son dönemde yazılan sohbet özeti (hepsini papağan gibi tek tek okuma; harmanlayıp espriyle, tatlı sataşmayla ve podcast tadında akıcı tek sohbette yanıtla): ${digestText}`,
        'lobby',
        'Lobi Özeti',
        `Lobi özeti (${batch.length} mesaj)`
      );
    }, 5000);
    return () => window.clearInterval(timer);
  }, [autoForwardLobby, enqueueHarmonicCue, lobbyBatchIntervalSec, showActive]);

  // Connect / Disconnect SHOUTcast mixed PCM stream
  const handleDisconnectMix = useCallback(() => {
    const ws = mixWsRef.current;
    mixWsRef.current = null;
    setShoutcastMixConnected(false);
    if (ws) {
      try {
        ws.close();
      } catch {
        // ignore
      }
    }
  }, []);

  const handleToggleShoutcastMix = useCallback(async () => {
    if (shoutcastMixConnected) {
      handleDisconnectMix();
      onAppendLog('BİLGİ', 'Canlı Otonom Yayın miksi SHOUTcast çıkışından ayrıldı.', 'Canlı Stüdyo');
      return;
    }

    try {
      await ensureAudioGraph();
      const ticket = await fetchWsTicket();
      const ws = new WebSocket(buildWsUrl('/api/live/mix-ws', ticket));
      ws.binaryType = 'arraybuffer';
      mixWsRef.current = ws;

      ws.onopen = () => {
        setShoutcastMixConnected(true);
        onAppendLog(
          'BAŞARILI',
          transmitterLive
            ? 'Müzik + Patron + Gemini Live miksi SHOUTcast çıkışına gönderiliyor!'
            : 'Canlı miks sunucu verici hattına bağlandı (Vericiyi başlattığınızda yayına çıkar).',
          'Canlı Stüdyo'
        );
      };

      ws.onclose = () => {
        if (mixWsRef.current === ws) {
          mixWsRef.current = null;
          setShoutcastMixConnected(false);
        }
      };

      ws.onerror = () => {
        setLiveError('SHOUTcast miks hattına bağlanılamadı.');
        setShoutcastMixConnected(false);
      };
    } catch (err) {
      setLiveError(err instanceof Error ? err.message : 'Miks hattı açılamadı.');
    }
  }, [
    ensureAudioGraph,
    fetchWsTicket,
    handleDisconnectMix,
    onAppendLog,
    shoutcastMixConnected,
    transmitterLive,
  ]);

  // Optional local MP3/jingle playlist handlers
  const handleAddFiles = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      e.target.value = '';
      if (files.length === 0) return;

      const added: LivePlaylistItem[] = files.map((file) => {
        const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_]+/g, ' ').trim();
        return {
          id: `live-trk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          title: cleanTitle || file.name,
          fileName: file.name,
          url: URL.createObjectURL(file),
          durationSec: 0,
        };
      });

      setPlaylist((prev) => {
        const next = [...prev, ...added];
        if (activeTrackIndex === -1 && next.length > 0) setActiveTrackIndex(0);
        return next;
      });
    },
    [activeTrackIndex]
  );

  const playTrackAtIndex = useCallback(
    async (index: number) => {
      const list = playlistRef.current;
      if (index < 0 || index >= list.length) return;
      await ensureAudioGraph();
      if (deskIsPlaying && onPauseDeskAudio) onPauseDeskAudio();
      setActiveTrackIndex(index);
      const item = list[index];
      const audioEl = musicAudioRef.current;
      if (!audioEl) return;
      if (audioEl.src !== item.url) {
        audioEl.src = item.url;
        audioEl.load();
      }
      try {
        await audioEl.play();
        setIsPlayingTrack(true);
      } catch (err) {
        setLiveError(err instanceof Error ? `Ses oynatılamadı: ${err.message}` : 'Ses oynatılamadı.');
      }
    },
    [deskIsPlaying, ensureAudioGraph, onPauseDeskAudio]
  );

  const handleTogglePlayPause = useCallback(async () => {
    const audioEl = musicAudioRef.current;
    if (!audioEl || playlist.length === 0) return;
    if (isPlayingTrack) {
      audioEl.pause();
      setIsPlayingTrack(false);
      return;
    }
    await playTrackAtIndex(activeTrackIndex >= 0 ? activeTrackIndex : 0);
  }, [activeTrackIndex, isPlayingTrack, playTrackAtIndex, playlist.length]);

  const handleSkipTrack = useCallback(
    (delta: 1 | -1) => {
      if (playlist.length === 0) return;
      const current = activeTrackIndex >= 0 ? activeTrackIndex : 0;
      void playTrackAtIndex((current + delta + playlist.length) % playlist.length);
    },
    [activeTrackIndex, playTrackAtIndex, playlist.length]
  );

  const handleTrackEnded = useCallback(() => {
    if (playlist.length === 0) {
      setIsPlayingTrack(false);
      return;
    }
    if (repeatMode === 'track' && activeTrackIndex >= 0) {
      void playTrackAtIndex(activeTrackIndex);
      return;
    }
    const nextIdx = activeTrackIndex + 1;
    if (nextIdx < playlist.length) void playTrackAtIndex(nextIdx);
    else if (repeatMode === 'list') void playTrackAtIndex(0);
    else setIsPlayingTrack(false);
  }, [activeTrackIndex, playTrackAtIndex, playlist.length, repeatMode]);

  const handleRemoveTrack = useCallback(
    (idx: number) => {
      setPlaylist((prev) => {
        const target = prev[idx];
        if (target?.url.startsWith('blob:')) URL.revokeObjectURL(target.url);
        const next = prev.filter((_, i) => i !== idx);
        if (next.length === 0) {
          setActiveTrackIndex(-1);
          setIsPlayingTrack(false);
          setTrackTime(0);
          setTrackDuration(0);
          if (musicAudioRef.current) {
            musicAudioRef.current.pause();
            musicAudioRef.current.removeAttribute('src');
            musicAudioRef.current.load();
          }
        } else if (idx === activeTrackIndex) {
          const safeIdx = Math.min(idx, next.length - 1);
          setActiveTrackIndex(safeIdx);
          if (isPlayingTrack) setTimeout(() => void playTrackAtIndex(safeIdx), 50);
        } else if (idx < activeTrackIndex) {
          setActiveTrackIndex((c) => Math.max(0, c - 1));
        }
        return next;
      });
    },
    [activeTrackIndex, isPlayingTrack, playTrackAtIndex]
  );

  const handleDropReorder = useCallback(
    (dropIdx: number) => {
      if (dragIndex === null || dragIndex === dropIdx) {
        setDragIndex(null);
        setDragOverIndex(null);
        return;
      }
      setPlaylist((prev) => {
        const next = [...prev];
        const [moved] = next.splice(dragIndex, 1);
        next.splice(dropIdx, 0, moved);
        const activeId = prev[activeTrackIndex]?.id;
        if (activeId) {
          const newActiveIdx = next.findIndex((t) => t.id === activeId);
          if (newActiveIdx >= 0) setActiveTrackIndex(newActiveIdx);
        }
        return next;
      });
      setDragIndex(null);
      setDragOverIndex(null);
    },
    [activeTrackIndex, dragIndex]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      handleStopLiveSession();
      handleDisconnectMix();
      stopMicStream();
      playlistRef.current.forEach((item) => {
        if (item.url.startsWith('blob:')) URL.revokeObjectURL(item.url);
      });
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const progressPct =
    showDurationMin > 0
      ? Math.min(100, Math.max(0, ((showDurationMin * 60 - showRemainingSec) / (showDurationMin * 60)) * 100))
      : 0;
  const remainingLocalSec = Math.max(0, trackDuration - trackTime);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
      <audio
        ref={musicAudioRef}
        crossOrigin="anonymous"
        preload="metadata"
        onTimeUpdate={(e) => setTrackTime(e.currentTarget.currentTime || 0)}
        onLoadedMetadata={(e) => {
          const dur = e.currentTarget.duration || 0;
          setTrackDuration(Number.isFinite(dur) ? dur : 0);
          if (activeLocalTrack && Number.isFinite(dur) && dur > 0) {
            setPlaylist((prev) =>
              prev.map((item) =>
                item.id === activeLocalTrack.id ? { ...item, durationSec: dur } : item
              )
            );
          }
        }}
        onEnded={handleTrackEnded}
        onPause={() => setIsPlayingTrack(false)}
        onPlay={() => setIsPlayingTrack(true)}
      />
      <audio ref={monitorAudioRef} autoPlay playsInline className="hidden" />
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        multiple
        onChange={handleAddFiles}
        className="hidden"
      />

      {/* TOP: Autonomous 2-Hour Live Broadcaster Header */}
      <div className="mb-6 rounded-2xl border border-slate-800/90 bg-[#131A26] p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-xl font-bold text-slate-50">
                Otonom Canlı Programcı & Ortak Yayın
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-[11px] font-semibold ${
                  hostMode === 'duo'
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                    : liveStatus === 'standby'
                    ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                    : showActive
                    ? 'border-sky-500/60 bg-sky-500/15 text-sky-300'
                    : 'border-slate-700 bg-[#0B0F17] text-slate-300'
                }`}
              >
                {hostMode === 'duo' ? (
                  <>
                    <Users className="h-3 w-3" />
                    İKİLİ YAYIN · {hostName || 'Patron'} + {partnerName}
                  </>
                ) : liveStatus === 'standby' ? (
                  <>
                    <Clock className="h-3 w-3" />
                    UYKUDA (Nöbette · Kota Tasarrufu)
                  </>
                ) : liveStatus === 'rotating' ? (
                  <>
                    <RefreshCw className="h-3 w-3 animate-spin" />
                    BAĞLANTI YENİLENİYOR...
                  </>
                ) : (
                  <>
                    <UserCheck className="h-3 w-3" />
                    {showActive ? `SOLO CANLI (Açık) · ${partnerName}` : 'SOLO HAZIR'}
                  </>
                )}
              </span>
              <span className="rounded-md border border-slate-700/80 bg-[#0B0F17] px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                API: {activeSlotInfo.index ? `#${activeSlotInfo.index}` : 'Hazır'} ·{' '}
                {activeSlotInfo.readyCount}/{activeSlotInfo.totalCount} uygun
                {activeSlotInfo.reconnectCount > 0
                  ? ` · Yenileme: ${activeSlotInfo.reconnectCount}`
                  : ''}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Ayrı liste gerektirmeden mevcut çalma listelerini, istekleri ve lobiyi canlı harmanlar.
              API kotası dolduğunda veya oturum yenilendiğinde sıradaki anahtarla kesintisiz devam eder.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void handleTogglePatronMic()}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                micEnabled
                  ? 'border-emerald-500 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                  : 'border-slate-700 bg-[#0B0F17] text-slate-200 hover:border-emerald-500/50 hover:text-emerald-300'
              }`}
            >
              {micEnabled ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
              {micEnabled ? 'Patron Mic Kapat (Solo)' : 'Patron Bağlan (İkili)'}
            </button>

            <button
              type="button"
              onClick={() => void handleToggleShoutcastMix()}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                shoutcastMixConnected
                  ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-200'
                  : 'border-slate-700 bg-[#0B0F17] text-slate-200 hover:border-amber-500/50 hover:text-amber-300'
              }`}
            >
              {shoutcastMixConnected ? (
                <Wifi className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <WifiOff className="h-3.5 w-3.5 text-slate-400" />
              )}
              {shoutcastMixConnected
                ? transmitterLive
                  ? 'SHOUTcast Yayında'
                  : 'Miks Bağlı'
                : 'SHOUTcast Bağla'}
            </button>

            {showActive ||
            liveStatus === 'live' ||
            liveStatus === 'standby' ||
            liveStatus === 'connecting' ||
            liveStatus === 'rotating' ||
            liveStatus === 'closing' ? (
              <>
                <button
                  type="button"
                  onClick={() => enqueueMidSongBanter(true)}
                  disabled={liveStatus === 'closing' || liveStatus === 'connecting'}
                  className="rounded-lg border border-sky-500/60 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 disabled:opacity-50 cursor-pointer"
                >
                  Şimdi Ara Giriş Yap
                </button>
                <button
                  type="button"
                  onClick={triggerClosingAnnouncement}
                  disabled={liveStatus === 'closing'}
                  className="rounded-lg border border-amber-500/60 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-50 cursor-pointer"
                >
                  Kapanışla Bitir
                </button>
                <button
                  type="button"
                  onClick={handleStopLiveSession}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500 cursor-pointer"
                >
                  <Radio className="h-3.5 w-3.5" />
                  Durdur
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => void handleStartLiveShow()}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {showDurationMin === 120 ? '2 Saatlik Yayını Başlat' : `${showDurationMin} Dk Yayını Başlat`}
              </button>
            )}
          </div>
        </div>

        {/* Countdown bar */}
        <div className="mt-4 flex flex-col gap-2 rounded-xl border border-slate-800 bg-[#0B0F17] p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Clock className="h-4 w-4 text-amber-400" />
            <span className="text-xs font-semibold text-slate-300">Program Süresi:</span>
            {SHOW_DURATION_OPTIONS.map((opt) => (
              <button
                key={opt.minutes}
                type="button"
                disabled={showActive}
                onClick={() => {
                  setShowDurationMin(opt.minutes);
                  setShowRemainingSec(opt.minutes * 60);
                }}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                  showDurationMin === opt.minutes
                    ? 'bg-amber-500 text-slate-950'
                    : 'border border-slate-700 text-slate-300 hover:border-amber-500/50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-amber-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="font-mono text-xs font-semibold text-amber-300">
              {formatLongCountdown(showRemainingSec)} kaldı
            </span>
          </div>
        </div>
      </div>

      {/* Notices */}
      {rotationNotice && (
        <div className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-200">
          {rotationNotice}
        </div>
      )}
      {liveError && (
        <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-200">
          {liveError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* LEFT COLUMN */}
        <div className="space-y-6 xl:col-span-7">
          {/* Dynamic Show Format & Quick Live Cues */}
          <section className="rounded-2xl border border-slate-800/90 bg-[#131A26] p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-100">
                Yayın Formatı & Otonom Şov Yönetmeni
              </h2>
              <span className="text-[11px] text-slate-400">
                Otomatik segment: her {autoSegmentIntervalMin} dk
              </span>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {LIVE_SHOW_STYLES.map((st) => {
                const active = showStyle === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setShowStyle(st.id);
                      if (liveStatus === 'live') {
                        window.setTimeout(() => pushLiveContext(), 50);
                      }
                    }}
                    className={`rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-amber-500 bg-amber-500/15 text-amber-100'
                        : 'border-slate-800 bg-[#0B0F17] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-semibold">{st.label}</div>
                    <div className="mt-0.5 text-[10px] leading-tight text-slate-400">
                      {st.desc}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-400">
                  Program Konusu / Konsept
                </label>
                <input
                  type="text"
                  value={showTheme}
                  onChange={(e) => setShowTheme(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-400">
                  Kapanış Anonsu Metni (boşsa Gem kendi üretir)
                </label>
                <input
                  type="text"
                  value={closingScript}
                  onChange={(e) => setClosingScript(e.target.value)}
                  placeholder="Örn: Bu güzel gecede bizimle olan herkese teşekkürler..."
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Instant live director buttons */}
            <div className="mb-4 flex flex-wrap gap-2">
              {Object.entries(AUTO_SEGMENT_PROMPTS).map(([key, seg]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    if (!showActive) {
                      setLiveError('Önce canlı yayını başlatın.');
                      return;
                    }
                    if (liveWsRef.current && liveWsRef.current.readyState === WebSocket.OPEN) {
                      sendCueToHost(seg.prompt, 'Yayın Yönetmeni', seg.tag);
                    } else {
                      pendingWakeCueRef.current = {
                        id: `seg-${Date.now()}`,
                        text: seg.prompt,
                        speaker: 'Yayın Yönetmeni',
                        segmentTag: seg.tag,
                        kind: 'manual',
                        enqueuedAt: Date.now(),
                      };
                      void openLiveSocket('wake');
                    }
                  }}
                  className="rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-1.5 text-[11px] font-semibold text-amber-200 hover:border-amber-500/60 hover:bg-amber-500/10 cursor-pointer"
                >
                  {seg.tag}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-800 bg-[#0B0F17] p-3.5 text-[11px] text-slate-300 sm:grid-cols-2">
              <label className="inline-flex items-center gap-2 cursor-pointer sm:col-span-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-2">
                <input
                  type="checkbox"
                  checked={exclusiveLiveAnonsLock}
                  onChange={(e) => setExclusiveLiveAnonsLock(e.target.checked)}
                  className="rounded border-slate-700 accent-emerald-500"
                />
                <span className="font-semibold text-emerald-200">
                  Tek Ses Kilidi (Live yayındayken normal TTS / Podcast seslerini sustur — çakışma olmasın)
                </span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer sm:col-span-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-2">
                <input
                  type="checkbox"
                  checked={autoStartActivePlaylist}
                  onChange={(e) => setAutoStartActivePlaylist(e.target.checked)}
                  className="rounded border-slate-700 accent-amber-500"
                />
                <span className="font-semibold text-amber-200">
                  Başlarken Aktif Çalma Listesini Devreye Al (Canlı Stüdyo açıldığında müzik de otomatik başlar)
                </span>
              </label>
              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-2 text-sky-100">
                <div className="flex items-center gap-2">
                  <Wifi className="h-3.5 w-3.5 text-sky-300" />
                  <span className="font-semibold">
                    Sürekli Online Yayın Aktif (Uyku / Uyandırma Kapalı)
                  </span>
                </div>
                <span className="text-[10px] text-sky-200/80">
                  Şarkı geçişlerinde, isteklerde ve lobi sohbetinde gecikmesiz devreye girer
                </span>
              </div>

              <div className="sm:col-span-2 space-y-2 rounded-lg border border-slate-800 bg-[#131A26]/70 px-2.5 py-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={midSongWakeEnabled}
                      onChange={(e) => setMidSongWakeEnabled(e.target.checked)}
                      className="rounded border-slate-700 accent-amber-500"
                    />
                    <span className="font-semibold text-slate-200">
                      Şarkı Arası Otomatik Konu & Lobi Sohbeti
                    </span>
                  </label>
                  <div className="flex flex-wrap items-center gap-1">
                    {[60, 90, 120, 180, 240].map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setMidSongWakeIntervalSec(sec)}
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                          midSongWakeIntervalSec === sec
                            ? 'bg-sky-500 text-slate-950'
                            : 'border border-slate-700 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {sec >= 120 ? `${sec / 60} dk` : `${sec} sn`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom mid-song topics list */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTopicInput}
                    onChange={(e) => setNewTopicInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const val = newTopicInput.trim();
                        if (val && !customTopics.includes(val)) {
                          const next = [...customTopics, val].slice(0, 12);
                          setCustomTopics(next);
                          setNewTopicInput('');
                          if (liveStatus === 'live') {
                            window.setTimeout(() => pushLiveContext(), 50);
                          }
                        }
                      }
                    }}
                    placeholder="Araya eklenecek konu yaz (ör: 90'lar nostaljisi, ilk aşk hikayeleri)..."
                    className="flex-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 text-[11px] text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = newTopicInput.trim();
                      if (val && !customTopics.includes(val)) {
                        const next = [...customTopics, val].slice(0, 12);
                        setCustomTopics(next);
                        setNewTopicInput('');
                        if (liveStatus === 'live') {
                          window.setTimeout(() => pushLiveContext(), 50);
                        }
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1.5 text-[11px] font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Konu Ekle
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {customTopics.map((topic) => (
                    <span
                      key={topic}
                      className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-200"
                    >
                      {topic}
                      <button
                        type="button"
                        onClick={() => {
                          setCustomTopics((prev) => prev.filter((t) => t !== topic));
                          if (liveStatus === 'live') {
                            window.setTimeout(() => pushLiveContext(), 50);
                          }
                        }}
                        className="ml-0.5 text-amber-300 hover:text-white cursor-pointer"
                        title="Konuyu kaldır"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  {customTopics.length === 0 &&
                    ["90'lar nostaljisi", 'Gece çayı & anılar', 'İlk aşk hikayeleri', 'Günün tavsiyesi'].map(
                      (preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            setCustomTopics((prev) => [...prev, preset].slice(0, 12));
                            if (liveStatus === 'live') {
                              window.setTimeout(() => pushLiveContext(), 50);
                            }
                          }}
                          className="rounded-md border border-dashed border-slate-700 px-2 py-0.5 text-[10px] text-slate-400 hover:border-amber-500/60 hover:text-amber-200 cursor-pointer"
                        >
                          + {preset}
                        </button>
                      )
                    )}
                </div>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={announceTrackChanges}
                  onChange={(e) => setAnnounceTrackChanges(e.target.checked)}
                  className="rounded border-slate-700 accent-amber-500"
                />
                <span>Şarkı & söz ruhuna göre canlı sunum yap</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={announceNewRequests}
                  onChange={(e) => setAnnounceNewRequests(e.target.checked)}
                  className="rounded border-slate-700 accent-amber-500"
                />
                <span>İstek & armağanları sırada duyur</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoForwardLobby}
                  onChange={(e) => setAutoForwardLobby(e.target.checked)}
                  className="rounded border-slate-700 accent-amber-500"
                />
                <span>
                  Lobi özet harmanlama ({pendingLobbyCount} bekliyor · kuyruk {pendingCueCount})
                </span>
              </label>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Ara şov:</span>
                <input
                  type="range"
                  min={2}
                  max={10}
                  value={autoSegmentIntervalMin}
                  onChange={(e) => setAutoSegmentIntervalMin(Number(e.target.value))}
                  className="w-24 accent-amber-500"
                />
                <span className="font-mono text-amber-300">{autoSegmentIntervalMin} dk</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-slate-400">Lobi özeti aralığı:</span>
                {[45, 60, 90, 120, 180].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setLobbyBatchIntervalSec(sec)}
                    className={`rounded px-2 py-0.5 text-[10px] font-medium cursor-pointer ${
                      lobbyBatchIntervalSec === sec
                        ? 'bg-sky-500 text-slate-950'
                        : 'border border-slate-700 text-slate-400'
                    }`}
                  >
                    {sec} sn
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-slate-400">Konuşma arası boşluk:</span>
                {[15, 25, 40, 60].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setMinSpeechGapSec(sec)}
                    className={`rounded px-2 py-0.5 text-[10px] font-medium cursor-pointer ${
                      minSpeechGapSec === sec
                        ? 'bg-amber-500 text-slate-950'
                        : 'border border-slate-700 text-slate-400'
                    }`}
                  >
                    {sec} sn
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 sm:col-span-2">
                <span className="text-slate-400">Patron sessiz kalırsa Solo'ya dönüş:</span>
                {[15, 25, 45, 0].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setPatronReturnSoloSec(sec)}
                    className={`rounded px-2 py-0.5 text-[10px] font-medium cursor-pointer ${
                      patronReturnSoloSec === sec
                        ? 'bg-emerald-500 text-slate-950'
                        : 'border border-slate-700 text-slate-400'
                    }`}
                  >
                    {sec === 0 ? 'Manuel' : `${sec} sn`}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Auto-Ducking & Mixer */}
          <section className="rounded-2xl border border-slate-800/90 bg-[#131A26] p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Otomatik Ducking & Yayın Mikseri
                </h2>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Hem ana Yayın Masası/Spotify müziğini hem yerel sesi yumuşak rampayla kısar (başa sarmaz).
                </p>
              </div>
              <span
                className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
                  isDuckingNow
                    ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                    : 'border-slate-700 bg-[#0B0F17] text-slate-400'
                }`}
              >
                {isDuckingNow ? `Kısılıyor (${duckReason} · %${duckLevelPct})` : 'Müzik Normal'}
              </span>
            </div>

            <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => void handleTogglePatronMic()}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left cursor-pointer ${
                  micEnabled
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-100'
                    : 'border-slate-700 bg-[#0B0F17] text-slate-300'
                }`}
              >
                <div>
                  <div className="text-xs font-bold">MIC</div>
                  <div className="text-[10px] opacity-80">
                    {micEnabled ? 'Patron Yayında' : 'Kapalı (Solo)'}
                  </div>
                </div>
                {micEnabled ? (
                  <Mic className="h-4 w-4 text-emerald-400" />
                ) : (
                  <MicOff className="h-4 w-4 text-slate-500" />
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  setPartnerEnabled((prev) => {
                    if (prev) stopPartnerPlayback();
                    return !prev;
                  })
                }
                className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left cursor-pointer ${
                  partnerEnabled
                    ? 'border-sky-500/60 bg-sky-500/15 text-sky-100'
                    : 'border-slate-700 bg-[#0B0F17] text-slate-300'
                }`}
              >
                <div>
                  <div className="text-xs font-bold">LIVE PARTNER</div>
                  <div className="text-[10px] opacity-80">
                    {!partnerEnabled ? 'Susturuldu' : partnerSpeaking ? 'Konuşuyor' : 'Aktif'}
                  </div>
                </div>
                {partnerEnabled ? (
                  <Volume2 className="h-4 w-4 text-sky-400" />
                ) : (
                  <VolumeX className="h-4 w-4 text-slate-500" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setAutoDuckEnabled((prev) => !prev)}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left cursor-pointer ${
                  autoDuckEnabled
                    ? 'border-amber-500/60 bg-amber-500/15 text-amber-100'
                    : 'border-slate-700 bg-[#0B0F17] text-slate-300'
                }`}
              >
                <div>
                  <div className="text-xs font-bold">AUTO-DUCK</div>
                  <div className="text-[10px] opacity-80">
                    {autoDuckEnabled ? `Hedef %${duckLevelPct}` : 'Kapalı'}
                  </div>
                </div>
                <ArrowDownUp
                  className={`h-4 w-4 ${autoDuckEnabled ? 'text-amber-400' : 'text-slate-500'}`}
                />
              </button>
            </div>

            <div className="mb-4 rounded-xl border border-slate-800 bg-[#0B0F17] p-3.5">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-amber-300">Duck Seviyesi</span>
                <span className="font-mono text-slate-200">%{duckLevelPct}</span>
              </div>
              <input
                type="range"
                min={5}
                max={60}
                value={duckLevelPct}
                onChange={(e) => setDuckLevelPct(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-400">Geçiş yumuşaklığı:</span>
                  {(
                    [
                      ['yumusak', 'Yumuşak'],
                      ['dengeli', 'Dengeli'],
                      ['hizli', 'Hızlı'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setDuckFadeProfile(id)}
                      className={`rounded px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                        duckFadeProfile === id
                          ? 'bg-amber-500 text-slate-950'
                          : 'border border-slate-700 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <span className="text-[10px] text-slate-500">
                  {duckFadeProfile === 'yumusak'
                    ? 'İniş 0.54s · Çıkış 1.14s'
                    : duckFadeProfile === 'dengeli'
                    ? 'İniş 0.42s · Çıkış 0.78s'
                    : 'İniş 0.24s · Çıkış 0.48s'}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={voxMode}
                    onChange={(e) => setVoxMode(e.target.checked)}
                    className="rounded border-slate-700 accent-amber-500"
                  />
                  <span>VOX (yalnızca ses algılandığında kıs)</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={monitorMicMixMinus}
                    onChange={(e) => setMonitorMicMixMinus(e.target.checked)}
                    className="rounded border-slate-700 accent-amber-500"
                  />
                  <span>Mix-Minus (kulaklıkta eko kes)</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { label: 'Ek Müzik', val: musicVolumePct, setVal: setMusicVolumePct, meter: musicMeter, color: 'bg-amber-400' },
                { label: 'Patron Mic', val: micVolumePct, setVal: setMicVolumePct, meter: micMeter, color: 'bg-emerald-400' },
                { label: 'Canlı Sunucu', val: partnerVolumePct, setVal: setPartnerVolumePct, meter: partnerMeter, color: 'bg-sky-400' },
                { label: 'İzleme', val: monitorVolumePct, setVal: setMonitorVolumePct, meter: Math.max(musicMeter, partnerMeter) * (monitorVolumePct / 100), color: 'bg-violet-400' },
              ].map((ch) => (
                <div key={ch.label} className="rounded-xl border border-slate-800 bg-[#0B0F17] p-3">
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="text-slate-300">{ch.label}</span>
                    <span className="font-mono text-slate-400">%{ch.val}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={140}
                    value={ch.val}
                    onChange={(e) => ch.setVal(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full transition-all duration-75 ${ch.color}`}
                      style={{ width: `${Math.min(100, Math.round(ch.meter * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Device Routing */}
          <section className="rounded-2xl border border-slate-800/90 bg-[#131A26] p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Headphones className="h-4 w-4 text-amber-400" />
                <h2 className="text-sm font-semibold text-slate-100">
                  Mikrofon Girişi & Kulaklık Çıkışı
                </h2>
              </div>
              <button
                type="button"
                onClick={() => void refreshDevices(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1 text-[11px] text-slate-300 hover:border-amber-500/50 cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
                Yenile
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <select
                value={selectedInputId}
                onChange={(e) => setSelectedInputId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100"
              >
                {inputDevices.length === 0 && <option value="default">Varsayılan Mikrofon</option>}
                {inputDevices.map((d, idx) => (
                  <option key={d.deviceId || idx} value={d.deviceId}>
                    {d.label || `Mikrofon #${idx + 1}`}
                  </option>
                ))}
              </select>
              <select
                value={selectedOutputId}
                disabled={!outputSinkSupported}
                onChange={(e) => setSelectedOutputId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 disabled:opacity-50"
              >
                {outputDevices.length === 0 && <option value="default">Varsayılan Çıkış</option>}
                {outputDevices.map((d, idx) => (
                  <option key={d.deviceId || idx} value={d.deviceId}>
                    {d.label || `Çıkış #${idx + 1}`}
                  </option>
                ))}
              </select>
            </div>
            {deviceStatusNote && (
              <p className="mt-2 text-[11px] text-slate-400">{deviceStatusNote}</p>
            )}
          </section>

          {/* Optional Extra Local Playlist (Collapsible) */}
          <section className="rounded-2xl border border-slate-800/90 bg-[#131A26] p-5">
            <button
              type="button"
              onClick={() => setShowLocalPlaylistPanel((p) => !p)}
              className="flex w-full items-center justify-between text-left cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <ListMusic className="h-4 w-4 text-amber-400" />
                <span className="text-sm font-semibold text-slate-100">
                  İsteğe Bağlı Ek Ses / Jingle Listesi ({playlist.length})
                </span>
              </div>
              {showLocalPlaylistPanel ? (
                <ChevronUp className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              )}
            </button>

            {showLocalPlaylistPanel && (
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400">
                    Ana playlist yerine ekstra jingle/fon/parça çalmak için sürükle-bırak destekli liste.
                  </span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Dosya Ekle
                  </button>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="truncate font-medium text-slate-200">
                      {activeLocalTrack ? activeLocalTrack.title : 'Parça seçilmedi'}
                    </span>
                    <span className="font-mono text-[11px] text-amber-300 shrink-0 ml-2">
                      -{formatAudioClock(remainingLocalSec)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSkipTrack(-1)}
                      disabled={playlist.length === 0}
                      className="rounded-lg border border-slate-700 p-1.5 text-slate-300 disabled:opacity-40 cursor-pointer"
                    >
                      <SkipBack className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleTogglePlayPause()}
                      disabled={playlist.length === 0}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-1.5 text-xs font-semibold text-slate-950 disabled:opacity-40 cursor-pointer"
                    >
                      {isPlayingTrack ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      {isPlayingTrack ? 'Duraklat' : 'Çal'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSkipTrack(1)}
                      disabled={playlist.length === 0}
                      className="rounded-lg border border-slate-700 p-1.5 text-slate-300 disabled:opacity-40 cursor-pointer"
                    >
                      <SkipForward className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setRepeatMode((r) => (r === 'none' ? 'list' : r === 'list' ? 'track' : 'none'))
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-[11px] text-slate-300 cursor-pointer"
                    >
                      {repeatMode === 'track' ? (
                        <Repeat1 className="h-3.5 w-3.5 text-amber-400" />
                      ) : (
                        <Repeat className="h-3.5 w-3.5 text-amber-400" />
                      )}
                      {repeatMode === 'none' ? 'Tekrarsız' : repeatMode === 'list' ? 'Liste' : 'Parça'}
                    </button>
                  </div>
                </div>

                {playlist.length > 0 && (
                  <ul className="max-h-48 space-y-1 overflow-y-auto">
                    {playlist.map((item, idx) => (
                      <li
                        key={item.id}
                        draggable
                        onDragStart={() => setDragIndex(idx)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOverIndex(idx);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          handleDropReorder(idx);
                        }}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-xs cursor-grab ${
                          idx === activeTrackIndex
                            ? 'border-amber-500/60 bg-amber-500/10 text-amber-100'
                            : dragOverIndex === idx
                            ? 'border-sky-500 bg-sky-500/10'
                            : 'border-slate-800 bg-[#0B0F17] text-slate-300'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => void playTrackAtIndex(idx)}
                          className="min-w-0 flex-1 truncate text-left cursor-pointer"
                        >
                          {idx + 1}. {item.title}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveTrack(idx)}
                          className="text-slate-500 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-6 xl:col-span-5">
          {/* Connected Studio Ecosystem Snapshot */}
          <section className="rounded-2xl border border-slate-800/90 bg-[#131A26] p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-100">
                Bağlı Stüdyo Akışı (Otomatik Kullanılıyor)
              </h2>
              <div className="flex items-center gap-1.5">
                {onToggleDeskPlay && (
                  <button
                    type="button"
                    onClick={onToggleDeskPlay}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                      deskIsPlaying
                        ? 'border-amber-500/60 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                        : 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                    }`}
                  >
                    {deskIsPlaying ? (
                      <>
                        <Pause className="h-3 w-3" /> Duraklat
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3" /> Listeyi Çal
                      </>
                    )}
                  </button>
                )}
                {onSkipDeskTrack && (
                  <button
                    type="button"
                    onClick={onSkipDeskTrack}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-slate-500 cursor-pointer"
                  >
                    <SkipForward className="h-3 w-3" /> Sonraki
                  </button>
                )}
              </div>
            </div>
            <div className="space-y-2 text-xs">
              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[10px] font-semibold uppercase text-slate-500">
                    Aktif Liste
                  </div>
                  {onToggleStayInActivePlaylist && (
                    <button
                      type="button"
                      onClick={onToggleStayInActivePlaylist}
                      className={`rounded border px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                        stayInActivePlaylist
                          ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                          : 'border-slate-700 bg-[#131A26] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {stayInActivePlaylist ? 'Liste Kilidi: Açık ✓' : 'Liste Kilidi: Kapalı'}
                    </button>
                  )}
                </div>
                <div className="mt-0.5 font-medium text-amber-300">
                  {activePlaylist ? `${activePlaylist.name} (${activePlaylist.tracks.length} şarkı)` : 'Seçili liste yok'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-2.5">
                <div className="text-[10px] font-semibold uppercase text-slate-500">
                  Şu An Çalan
                </div>
                <div className="mt-0.5 truncate font-medium text-slate-100">
                  {deskCurrentTrack
                    ? deskCurrentTrack.baslik
                    : 'Yayın Masası veya Spotify’dan parça bekleniyor'}
                </div>
                {deskCurrentTrack?.armagan && (
                  <div className="mt-0.5 text-[10px] text-emerald-300">
                    Armağan: {deskCurrentTrack.armagan.gonderen} → {deskCurrentTrack.armagan.alici}
                  </div>
                )}
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-2.5">
                <div className="text-[10px] font-semibold uppercase text-slate-500">
                  Bir Sonraki Parça / İstek
                </div>
                <div className="mt-0.5 truncate font-medium text-sky-200">
                  {nextTrack
                    ? `${nextTrack.baslik}${nextTrack.kullanici && !nextTrack.isAutoDj ? ` (${nextTrack.kullanici})` : ''}`
                    : 'Liste akışına göre otomatik seçilecek'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-2.5">
                <div className="text-[10px] font-semibold uppercase text-slate-500">
                  Sıradaki İstekler ({queue.length})
                </div>
                {queue.length === 0 ? (
                  <div className="mt-0.5 text-[11px] text-slate-500">Sırada bekleyen istek yok.</div>
                ) : (
                  <ul className="mt-1 space-y-0.5 text-[11px] text-slate-300">
                    {queue.slice(0, 3).map((q, i) => (
                      <li key={q.uid} className="truncate">
                        {i + 1}. {q.baslik} <span className="text-amber-300">({q.kullanici})</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>

          {/* Gem Persona & Dialect */}
          <section className="rounded-2xl border border-slate-800/90 bg-[#131A26] p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-400" />
                <h2 className="text-sm font-semibold text-slate-100">
                  Gem Kişiliği, Şive & Kurallar
                </h2>
              </div>
              {liveStatus === 'live' && (
                <button
                  type="button"
                  onClick={() => pushLiveContext()}
                  className="rounded-lg border border-amber-500/50 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 cursor-pointer"
                >
                  Anlık Güncelle
                </button>
              )}
            </div>
            <div className="space-y-3">
              <select
                value={selectedGemId}
                onChange={(e) => {
                  const g = gems.find((item) => item.id === e.target.value);
                  if (g) applyGemPreset(g);
                }}
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100"
              >
                {gems.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} — {g.role}
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={partnerName}
                  onChange={(e) => setPartnerName(e.target.value)}
                  placeholder="Sunucu adı"
                  className="rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100"
                />
                <select
                  value={partnerVoice}
                  onChange={(e) => setPartnerVoice(e.target.value as GeminiVoiceName)}
                  className="rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100"
                >
                  {GEMINI_VOICES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={emotionTone}
                  onChange={(e) => setEmotionTone(e.target.value as GemEmotionTone)}
                  className="rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100"
                >
                  {GEM_EMOTION_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <select
                  value={dialectStyle}
                  onChange={(e) => setDialectStyle(e.target.value as GemDialectStyle)}
                  className="rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100"
                >
                  {GEM_DIALECT_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                rows={2}
                value={customRules}
                onChange={(e) => setCustomRules(e.target.value)}
                placeholder="Ek canlı yayın kuralları (şive yoğunluğu, hitap şekli, özel talimatlar...)"
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder-slate-500"
              />
            </div>
          </section>

          {/* Direct Cue & Lobby */}
          <section className="rounded-2xl border border-slate-800/90 bg-[#131A26] p-5">
            <h2 className="mb-3 text-sm font-semibold text-slate-100">
              Anlık Yönlendirme & Lobi Mesajları
            </h2>
            <div className="mb-3 flex gap-2">
              <input
                type="text"
                value={customDirective}
                onChange={(e) => setCustomDirective(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && customDirective.trim()) {
                    const text = customDirective.trim();
                    setCustomDirective('');
                    if (liveWsRef.current && liveWsRef.current.readyState === WebSocket.OPEN) {
                      sendCueToHost(text, hostName || 'Patron');
                    } else if (showActive) {
                      pendingWakeCueRef.current = {
                        id: `dir-${Date.now()}`,
                        text,
                        speaker: hostName || 'Patron',
                        kind: 'manual',
                        enqueuedAt: Date.now(),
                      };
                      void openLiveSocket('wake');
                    }
                  }
                }}
                placeholder="Sunucuya anlık konu veya direktif yaz..."
                className="flex-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder-slate-500"
              />
              <button
                type="button"
                onClick={() => {
                  if (!customDirective.trim()) return;
                  const text = customDirective.trim();
                  setCustomDirective('');
                  if (liveWsRef.current && liveWsRef.current.readyState === WebSocket.OPEN) {
                    sendCueToHost(text, hostName || 'Patron');
                  } else if (showActive) {
                    pendingWakeCueRef.current = {
                      id: `dir-${Date.now()}`,
                      text,
                      speaker: hostName || 'Patron',
                      kind: 'manual',
                      enqueuedAt: Date.now(),
                    };
                    void openLiveSocket('wake');
                  }
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-3 py-2 text-xs font-semibold text-slate-950 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                Gönder
              </button>
            </div>
            <div className="max-h-32 space-y-1.5 overflow-y-auto pr-1">
              {lobbyChatFeed.length === 0 ? (
                <div className="py-3 text-center text-[11px] text-slate-500">
                  Lobi mesajı bekleniyor...
                </div>
              ) : (
                lobbyChatFeed
                  .slice(-5)
                  .reverse()
                  .map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#0B0F17] px-2.5 py-1.5 text-[11px]"
                    >
                      <div className="min-w-0 flex-1 truncate">
                        <span className="font-semibold text-amber-300">{m.user}: </span>
                        <span className="text-slate-300">{m.text}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          sendCueToHost(
                            `Lobiden ${m.user} yazdı: "${m.text}". Adına hitap ederek canlı tepki ver.`,
                            `Lobi · ${m.user}`
                          )
                        }
                        className="shrink-0 rounded border border-slate-700 px-2 py-0.5 text-[10px] text-sky-300 hover:border-sky-500 cursor-pointer"
                      >
                        Yanıtla
                      </button>
                    </div>
                  ))
              )}
            </div>
          </section>

          {/* Live Transcript */}
          <section className="rounded-2xl border border-slate-800/90 bg-[#131A26] p-5">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-100">Canlı Yayın Transkripti</h2>
              {transcripts.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTranscripts([])}
                  className="text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  Temizle
                </button>
              )}
            </div>
            <div className="h-52 space-y-2 overflow-y-auto rounded-xl border border-slate-800 bg-[#0B0F17] p-3 text-xs">
              {transcripts.length === 0 ? (
                <div className="flex h-full items-center justify-center text-center text-[11px] text-slate-500">
                  Yayın başladığında sunucu ve Patron konuşmaları anlık burada akar.
                </div>
              ) : (
                transcripts.map((line) => (
                  <div
                    key={line.id}
                    className={`rounded-lg px-2.5 py-1.5 ${
                      line.speaker === 'partner'
                        ? 'bg-sky-500/10 text-sky-100'
                        : line.speaker === 'host'
                        ? 'bg-emerald-500/10 text-emerald-100'
                        : 'bg-slate-800/60 text-slate-300'
                    }`}
                  >
                    <div className="mb-0.5 flex items-center justify-between text-[10px] opacity-75">
                      <span className="font-semibold">{line.name}</span>
                      <span className="font-mono">{line.time}</span>
                    </div>
                    <p className="leading-relaxed">{line.text}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
