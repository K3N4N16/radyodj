import { FormEvent, useRef, useState } from 'react';
import {
  Bell,
  Clock,
  Coffee,
  Compass,
  Disc3,
  FolderOpen,
  Gift,
  Heart,
  ListMusic,
  MessageSquare,
  Mic,
  Newspaper,
  Pause,
  Play,
  Plus,
  Radio,
  RefreshCw,
  Send,
  ShieldAlert,
  SkipForward,
  Sparkles,
  Square,
  Trash2,
  Trophy,
  Upload,
  Users,
  Video,
  Volume2,
  VolumeX,
  Wand2,
} from 'lucide-react';
import {
  APP_OPERATION_MODES,
  BROADCAST_SHOW_PRESETS,
  EDGE_NEURAL_VOICES,
  GEMINI_TTS_MODELS,
  GEMINI_VOICES,
  GENRE_OPTIONS,
  LOBBY_PERSONALITY_MODES,
  SAMPLE_REQUESTS,
} from '../constants/defaults';
import {
  AnonsEngineMode,
  AppOperationMode,
  AudioEngineMode,
  AudioPlaybackState,
  BotSettings,
  BridgeHeartbeatStatus,
  BroadcastShowPreset,
  BroadcastStatusSnapshot,
  ConsoleLogEntry,
  DedicationInfo,
  EdgeNeuralVoiceId,
  GemPreset,
  GeminiTtsModel,
  GeminiVoiceName,
  ListenerMessage,
  ListenerProfile,
  LobbyAiProvider,
  LobbyChatEntry,
  LobbyPersonalityMode,
  LobbyReplyEntry,
  LogLevel,
  ModerationEventEntry,
  MutedUserEntry,
  PendingVoiceIntro,
  PlaylistGenre,
  RadioPlaylist,
  TrackItem,
  VoiceClipCategory,
  VoiceClipItem,
  VoiceEngine,
} from '../types/radio';
import { LobbyGameState } from '../utils/lobbyEntertainment';
import { buildSocialInteractionGraph } from '../utils/lobbyMemoryMapper';
import { LobbySentimentResult } from '../utils/lobbySentiment';
import { LobbySilenceAnalysis } from '../utils/lobbySilenceMonitor';
import { TournamentMatchEvent } from '../utils/lobbyTournamentTracker';
import { formatMuteRemaining, isUserCurrentlyMuted } from '../utils/moderation';
import { playSoundEffect, SoundEffectType } from '../utils/soundboard';
import { LiveVoiceDeck } from './LiveVoiceDeck';

interface BroadcastDeskProps {
  settings: BotSettings;
  playlists: RadioPlaylist[];
  playlistCursors?: Record<string, number>;
  onUpdateSettings: (patch: Partial<BotSettings>) => void;
  onChangeOperationMode?: (mode: AppOperationMode) => void;
  onSelectGenreChannel: (genre: PlaylistGenre) => void;
  onSetActivePlaylist: (playlistId: string) => void;
  onStartAutoPlaylist?: (playlistId?: string, startIndex?: number, graceful?: boolean) => void;
  onCancelLiveStream?: () => void;
  onOpenPlaylistsTab: () => void;
  onImportLocalFiles: (files: FileList | File[], targetPlaylistId: string) => Promise<void>;
  currentTrack: TrackItem | null;
  queue: TrackItem[];
  listenerMessages: ListenerMessage[];
  isPlaying: boolean;
  isStartingBroadcast?: boolean;
  audioPlaybackState: AudioPlaybackState;
  isAnnouncing: boolean;
  isSearching: boolean;
  isAutoDjLoading: boolean;
  isHoroscopeLoading: boolean;
  isFortuneLoading: boolean;
  isDjTalkLoading: boolean;
  isAgendaLoading: boolean;
  lobbyConnected: boolean;
  activeAnonsText: string;
  elapsedSeconds: number;
  totalSeconds: number;
  logs: ConsoleLogEntry[];
  voiceClips: VoiceClipItem[];
  pendingVoiceIntro: PendingVoiceIntro | null;
  onTogglePlay: () => void;
  onUnlockAudio: () => void;
  onStop: () => void;
  onSkip: () => void;
  onClearQueue: () => void;
  onRemoveTrack: (uid: string) => void;
  onPlayTrackNow: (uid: string) => void;
  onLikeCurrentTrack: () => void;
  onReplayAnnouncement: () => void;
  onTriggerAutoDj: () => void;
  onTriggerHoroscope: () => void;
  onTriggerFortune: () => void;
  onTriggerDjTalk: () => void;
  onTriggerAgenda: () => void;
  onSaveVoiceClip: (params: {
    blob: Blob;
    name: string;
    category: VoiceClipCategory;
    source: 'recording' | 'upload';
  }) => Promise<VoiceClipItem | null>;
  onPlayVoiceClipNow: (clip: VoiceClipItem) => Promise<void>;
  onQueueVoiceClipForStart: (clip: VoiceClipItem) => void;
  onCancelPendingVoiceIntro: () => void;
  onDeleteVoiceClip: (id: string) => Promise<void>;
  onSubmitChatInput: (rawInput: string) => void;
  onQuickAddRequest: (user: string, query: string, dedication?: DedicationInfo) => void;
  onSendListenerMessage: (from: string, to: string, message: string, readOnAir: boolean) => void;
  onSpeakListenerMessage: (msg: ListenerMessage) => void;
  onSeek: (seconds: number) => void;
  showVideo: boolean;
  onToggleVideo: () => void;
  transmitterStatus?: BroadcastStatusSnapshot | null;
  onOpenBroadcaster?: () => void;
  activeGem?: GemPreset | null;
  gems?: GemPreset[];
  autoGemEveryNSongs?: number;
  isGemLoading?: boolean;
  onSelectGem?: (id: string) => void;
  onChangeAutoGemInterval?: (n: number) => void;
  onQuickGemCommand?: (instruction: string) => Promise<void>;
  onOpenGemTab?: () => void;
  onTranscribeVoiceToGem?: (blob: Blob) => Promise<void>;
  onApplyShowPreset?: (preset: BroadcastShowPreset) => void;
  onLiveMicDuckChange?: (ducking: boolean) => void;
  onTriggerSoundEffect?: (effect: SoundEffectType) => void;
  onSwitchTrackSource?: () => void;
  listenerProfiles?: Record<string, ListenerProfile>;
  lobbyChatFeed?: LobbyChatEntry[];
  lobbyReplies?: LobbyReplyEntry[];
  lobbyGame?: LobbyGameState | null;
  isLobbyAiReplying?: boolean;
  mutedUsers?: Record<string, MutedUserEntry>;
  moderationLog?: ModerationEventEntry[];
  onAiReplyToLobby?: (params: {
    targetUser: string;
    message: string;
    speakOnAir?: boolean;
    mode?: 'chat_reply' | 'welcome_back' | 'manual_shoutout';
  }) => Promise<boolean>;
  onSendDirectLobbyReply?: (text: string, targetUser?: string, kind?: string) => Promise<void>;
  onDeleteLobbyMessage?: (entry: LobbyChatEntry, alsoMute?: boolean) => void;
  onMuteUser?: (user: string) => void;
  onUnmuteUser?: (userKey: string) => void;
  bridgeHeartbeat?: BridgeHeartbeatStatus;
  onOpenLobbySettings?: () => void;
  onStartLobbyQuiz?: () => void;
  onStartLobbyGame?: (
    mode: 'word_chain' | 'word_builder' | 'would_you_rather' | 'truth' | 'dare' | 'truth_or_dare'
  ) => void;
  onCloseLobbyGame?: () => void;
  onTriggerLobbyTopic?: () => void;
  lobbySilenceAnalysis?: LobbySilenceAnalysis;
  lobbySentiment?: LobbySentimentResult;
  tournamentEvents?: TournamentMatchEvent[];
  onRecordTournamentOutcome?: (params: {
    winner: string;
    loser?: string;
    tableTag?: string;
    scoreSummary?: string;
  }) => void;
  onTriggerSilenceReengagement?: () => void;
  onRunLobbyModule?: (cmd: string) => void;
  metarenBotNick?: string;
  onUploadBedFile?: (file: File) => Promise<boolean>;
  onSelectBedTrack?: (bedId: string) => Promise<boolean>;
  onDeleteBedTrack?: (bedId: string) => Promise<boolean>;
}

const STATION_ARTWORK = '/src/assets/images/radio_station_emblem_1795555814604.jpg';

function formatClock(sec: number): string {
  const safe = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function BroadcastDesk({
  settings,
  playlists,
  playlistCursors = {},
  onUpdateSettings,
  onChangeOperationMode,
  onSelectGenreChannel,
  onSetActivePlaylist,
  onStartAutoPlaylist,
  onCancelLiveStream,
  onOpenPlaylistsTab,
  onImportLocalFiles,
  currentTrack,
  queue,
  listenerMessages,
  isPlaying,
  isStartingBroadcast = false,
  audioPlaybackState,
  isAnnouncing,
  isSearching,
  isAutoDjLoading,
  isHoroscopeLoading,
  isFortuneLoading,
  isDjTalkLoading,
  isAgendaLoading,
  lobbyConnected,
  activeAnonsText,
  elapsedSeconds,
  totalSeconds,
  logs,
  voiceClips,
  pendingVoiceIntro,
  onTogglePlay,
  onUnlockAudio,
  onStop,
  onSkip,
  onClearQueue,
  onRemoveTrack,
  onPlayTrackNow,
  onLikeCurrentTrack,
  onReplayAnnouncement,
  onTriggerAutoDj,
  onTriggerHoroscope,
  onTriggerFortune,
  onTriggerDjTalk,
  onTriggerAgenda,
  onSaveVoiceClip,
  onPlayVoiceClipNow,
  onQueueVoiceClipForStart,
  onCancelPendingVoiceIntro,
  onDeleteVoiceClip,
  onSubmitChatInput,
  onQuickAddRequest,
  onSendListenerMessage,
  onSpeakListenerMessage,
  onSeek,
  showVideo,
  onToggleVideo,
  transmitterStatus,
  onOpenBroadcaster,
  activeGem,
  gems = [],
  autoGemEveryNSongs = 0,
  isGemLoading = false,
  onSelectGem,
  onChangeAutoGemInterval,
  onQuickGemCommand,
  onOpenGemTab,
  onTranscribeVoiceToGem,
  onApplyShowPreset,
  onLiveMicDuckChange,
  onTriggerSoundEffect,
  onSwitchTrackSource,
  listenerProfiles = {},
  lobbyChatFeed = [],
  lobbyReplies = [],
  lobbyGame = null,
  isLobbyAiReplying = false,
  mutedUsers = {},
  moderationLog = [],
  onAiReplyToLobby,
  onSendDirectLobbyReply,
  onDeleteLobbyMessage,
  onMuteUser,
  onUnmuteUser,
  bridgeHeartbeat,
  onOpenLobbySettings,
  onStartLobbyQuiz,
  onStartLobbyGame,
  onCloseLobbyGame,
  onTriggerLobbyTopic,
  lobbySilenceAnalysis,
  lobbySentiment,
  tournamentEvents = [],
  onRecordTournamentOutcome,
  onTriggerSilenceReengagement,
  onRunLobbyModule,
  metarenBotNick = '',
  onUploadBedFile,
  onSelectBedTrack,
  onDeleteBedTrack,
}: BroadcastDeskProps) {
  const deskBedFileRef = useRef<HTMLInputElement | null>(null);
  const [isDeskBedUploading, setIsDeskBedUploading] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [quickGemPrompt, setQuickGemPrompt] = useState('');
  const [deskComposer, setDeskComposer] = useState<'request' | 'dedication' | 'message'>('request');

  // Direct lobby reply & moderation inputs
  const [directLobbyTarget, setDirectLobbyTarget] = useState('');
  const [directLobbyText, setDirectLobbyText] = useState('');
  const [lobbySendMode, setLobbySendMode] = useState<'mention' | 'global'>('mention');
  const [lobbySendStatus, setLobbySendStatus] = useState<string | null>(null);
  const [showModConfig, setShowModConfig] = useState(false);
  const [newBannedWord, setNewBannedWord] = useState('');
  const [showQuickScoreForm, setShowQuickScoreForm] = useState(false);
  const [scoreWinner, setScoreWinner] = useState('');
  const [scoreLoser, setScoreLoser] = useState('');
  const [scoreNote, setScoreNote] = useState('');

  // Normal request inputs
  const [quickUser, setQuickUser] = useState('');
  const [quickQuery, setQuickQuery] = useState('');

  // Dedication inputs
  const [dedFrom, setDedFrom] = useState('');
  const [dedTo, setDedTo] = useState('');
  const [dedSong, setDedSong] = useState('');
  const [dedNote, setDedNote] = useState('');

  // Message inputs
  const [msgFrom, setMsgFrom] = useState('');
  const [msgTo, setMsgTo] = useState('');
  const [msgText, setMsgText] = useState('');

  const [imgError, setImgError] = useState(false);
  const [logFilter, setLogFilter] = useState<'ALL' | 'SOHBET' | 'LOBI' | 'ANONS' | 'SISTEM'>('ALL');
  const quickLocalInputRef = useRef<HTMLInputElement | null>(null);
  const sfxFileInputRef = useRef<HTMLInputElement | null>(null);
  const sfxUploadCategoryRef = useRef<'jingle' | 'efekt'>('jingle');
  const [sfxNotice, setSfxNotice] = useState<string | null>(null);
  const [isUploadingSfx, setIsUploadingSfx] = useState(false);

  const realJingleAndEffectClips = voiceClips.filter(
    (clip) => clip.category === 'jingle' || clip.category === 'efekt'
  );

  const triggerRealAudioUpload = (category: 'jingle' | 'efekt') => {
    sfxUploadCategoryRef.current = category;
    sfxFileInputRef.current?.click();
  };

  const handleRealAudioUploadChange = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploadingSfx(true);
    setSfxNotice(null);
    let savedCount = 0;
    let rejectedCount = 0;
    const category = sfxUploadCategoryRef.current;
    try {
      for (const file of Array.from(files)) {
        if (file.size > 25 * 1024 * 1024) {
          rejectedCount += 1;
          continue;
        }
        const cleanName =
          file.name.replace(/\.[^/.]+$/, '').trim() ||
          (category === 'jingle' ? 'Gerçek Jingle' : 'Ses Efekti');
        const saved = await onSaveVoiceClip({
          blob: file,
          name: cleanName,
          category,
          source: 'upload',
        });
        if (saved) savedCount += 1;
      }
      if (savedCount > 0) {
        setSfxNotice(
          `${savedCount} ${category === 'jingle' ? 'jingle' : 'efekt'} dosyası pad alanına eklendi.${
            rejectedCount > 0 ? ` (${rejectedCount} dosya 25 MB sınırını aştı)` : ''
          }`
        );
      } else if (rejectedCount > 0) {
        setSfxNotice('Dosya boyutu 25 MB sınırını aşıyor.');
      }
    } finally {
      setIsUploadingSfx(false);
      if (sfxFileInputRef.current) sfxFileInputRef.current.value = '';
    }
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    onSubmitChatInput(chatInput);
    setChatInput('');
  };

  const handleQuickAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!quickQuery.trim()) return;
    onQuickAddRequest(quickUser.trim() || settings.varsayilanKullanici, quickQuery.trim());
    setQuickQuery('');
  };

  const handleDedicationAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!dedSong.trim() || !dedTo.trim()) return;
    const sender = dedFrom.trim() || settings.varsayilanKullanici;
    onQuickAddRequest(sender, dedSong.trim(), {
      gonderen: sender,
      alici: dedTo.trim(),
      mesaj: dedNote.trim() || 'Sana özel keyifli dinlemeler!',
    });
    setDedSong('');
    setDedNote('');
  };

  const handleMessageAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    onSendListenerMessage(
      msgFrom.trim() || settings.varsayilanKullanici,
      msgTo.trim() || 'Tüm Dinleyiciler',
      msgText.trim(),
      true
    );
    setMsgText('');
  };

  const duration = totalSeconds > 0 ? totalSeconds : currentTrack?.saniye || 0;
  const progressPct = duration > 0 ? Math.min(100, (elapsedSeconds / duration) * 100) : 0;

  const filteredLogs = logs.filter((entry) => {
    if (logFilter === 'ALL') return true;
    if (logFilter === 'SOHBET') return entry.level === 'SOHBET';
    if (logFilter === 'ANONS') return entry.level === 'ANONS';
    return entry.level !== 'SOHBET' && entry.level !== 'ANONS';
  });

  const levelTextClass = (level: LogLevel) => {
    switch (level) {
      case 'BAŞARILI':
        return 'text-emerald-400';
      case 'ANONS':
        return 'text-amber-400';
      case 'UYARI':
        return 'text-yellow-300';
      case 'HATA':
        return 'text-red-400';
      case 'SOHBET':
        return 'text-sky-300';
      default:
        return 'text-slate-400';
    }
  };

  const artworkSrc = currentTrack?.thumbnail && !imgError ? currentTrack.thumbnail : STATION_ARTWORK;

  const soundboardButtons: Array<{ id: SoundEffectType; label: string }> = [
    { id: 'jingle', label: 'Jingle' },
    { id: 'dedication', label: 'Armağan Çanı' },
    { id: 'applause', label: 'Alkış' },
    { id: 'laugh', label: 'Gülme' },
    { id: 'timeSignal', label: 'Saat Sinyali' },
    { id: 'drum', label: 'Geçiş Vuruşu' },
  ];

  const opMode: AppOperationMode = settings.operationMode || 'yayin_sohbet';
  const selectOperationMode = (mode: AppOperationMode) => {
    if (onChangeOperationMode) {
      onChangeOperationMode(mode);
    } else {
      onUpdateSettings({ operationMode: mode });
    }
  };

  return (
    <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-6 py-6 lg:grid-cols-12">
      {/* Left Column: On-Air Deck + Teleprompter + Queue */}
      <div className="flex flex-col gap-6 lg:col-span-7">
        {/* 3-Module Operation Mode Switcher */}
        <section className="rounded-xl border border-slate-800 bg-[#131A26] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xs font-semibold uppercase tracking-wider text-slate-400">
                Uygulama Çalışma Modu (3 Ayrı Modül)
              </h2>
              <p className="mt-0.5 text-xs text-slate-300">
                {APP_OPERATION_MODES.find((m) => m.id === opMode)?.description}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {APP_OPERATION_MODES.map((m) => {
                const active = opMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => selectOperationMode(m.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? m.id === 'sohbet'
                          ? 'border-sky-400 bg-sky-500 text-slate-950'
                          : m.id === 'yayin'
                          ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                          : 'border-amber-400 bg-amber-500 text-slate-950'
                        : 'border-slate-700 bg-[#0B0F17] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>
          {opMode === 'sohbet' && (
            <div className="mt-2.5 rounded-lg border border-sky-500/35 bg-sky-500/10 px-3 py-2 text-xs text-sky-200">
              <strong>Sohbet Modu Aktif:</strong> Lobiden gelen istek şarkı komutları aranmaz, çalınmaz ve sesli anons yapılmaz. Yalnızca lobi sohbet modülü çalışır.
            </div>
          )}
          {opMode === 'yayin' && (
            <div className="mt-2.5 space-y-2.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-100">
              <div>
                <strong>Yayın Modu Aktif:</strong> Müzik yayını ve sesli anons yalnızca canlı ses akışından yapılır; anonslar lobiye yazı olarak yazılmaz. Dinleyici istek aldığında yalnızca kısa sıra ve durum bildirimi aşağıdaki ayara göre lobiye yazılabilir.
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-emerald-500/20 pt-2 text-[11px] text-slate-200">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.yayinModuIstekBildirimi !== false}
                    onChange={(e) =>
                      onUpdateSettings({ yayinModuIstekBildirimi: e.target.checked })
                    }
                    className="h-3.5 w-3.5 rounded border-slate-600 accent-emerald-400"
                  />
                  <span>İstek Sıra &amp; Hata Bildirimini Lobiye Yaz</span>
                </label>
              </div>
            </div>
          )}
          {opMode !== 'sohbet' && (
            <>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs">
                <span className="text-slate-300">
                  Ard Arda İstek Bekleme Süresi (Dakika · kalan süre dinleyiciye bildirilir)
                </span>
                {(() => {
                  const currentMins =
                    typeof settings.requestCooldownMinutes === 'number'
                      ? settings.requestCooldownMinutes
                      : Math.round((settings.requestCooldownSeconds || 0) / 60);
                  const presetMins = [0, 1, 2, 3, 5, 10, 15];
                  return (
                    <div className="flex items-center gap-2">
                      <select
                        value={presetMins.includes(currentMins) ? currentMins : -1}
                        onChange={(e) => {
                          const mins = Number(e.target.value);
                          if (mins >= 0) {
                            onUpdateSettings({
                              requestCooldownMinutes: mins,
                              requestCooldownSeconds: mins * 60,
                            });
                          }
                        }}
                        className="rounded-md border border-slate-700 bg-[#131A26] px-2.5 py-1 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                      >
                        <option value={0}>Kapalı (Limit Yok)</option>
                        <option value={1}>1 Dakika</option>
                        <option value={2}>2 Dakika</option>
                        <option value={3}>3 Dakika</option>
                        <option value={5}>5 Dakika</option>
                        <option value={10}>10 Dakika</option>
                        <option value={15}>15 Dakika</option>
                        {!presetMins.includes(currentMins) && (
                          <option value={-1}>Özel ({currentMins} dk)</option>
                        )}
                      </select>
                    </div>
                  );
                })()}
              </div>

              <div className="mt-2.5 space-y-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-amber-300">
                    Anons, Gem AI &amp; Ses Çıktı Modülü
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({ anonsEngineMode: 'normal' as AnonsEngineMode })
                      }
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                        (settings.anonsEngineMode || 'normal') === 'normal'
                          ? 'border-sky-400 bg-sky-500 text-slate-950'
                          : 'border-slate-700 bg-[#131A26] text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      Normal Sunum Modu
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({ anonsEngineMode: 'gem_all' as AnonsEngineMode })
                      }
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                        settings.anonsEngineMode === 'gem_all'
                          ? 'border-amber-400 bg-amber-500 text-slate-950'
                          : 'border-slate-700 bg-[#131A26] text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      Tam Gem AI Modu (İstek &amp; Akış)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="space-y-1">
                    <span className="block text-[11px] text-slate-400">Aktif Gem Kişiliği</span>
                    <select
                      value={activeGem?.id || ''}
                      onChange={(e) => onSelectGem?.(e.target.value)}
                      disabled={gems.length === 0}
                      className="w-full rounded-md border border-slate-700 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none disabled:opacity-60"
                    >
                      {gems.length === 0 ? (
                        <option value="">Gem yüklenmedi</option>
                      ) : (
                        gems.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.name}
                          </option>
                        ))
                      )}
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="block text-[11px] text-slate-400">Oto-Gem Aralığı</span>
                    <select
                      value={autoGemEveryNSongs}
                      onChange={(e) => onChangeAutoGemInterval?.(Number(e.target.value))}
                      className="w-full rounded-md border border-slate-700 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                    >
                      <option value={0}>Kapalı (Yalnızca Manuel / Tam Mod)</option>
                      <option value={1}>Her Şarkıda (1)</option>
                      <option value={2}>Her 2 Şarkıda Bir</option>
                      <option value={3}>Her 3 Şarkıda Bir</option>
                      <option value={5}>Her 5 Şarkıda Bir</option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="block text-[11px] text-slate-400">
                      İki Sunum Arası Şarkı Sayısı
                    </span>
                    <select
                      value={settings.playlistAnonsInterval || 1}
                      onChange={(e) =>
                        onUpdateSettings({ playlistAnonsInterval: Number(e.target.value) })
                      }
                      className="w-full rounded-md border border-slate-700 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                    >
                      <option value={1}>Her Şarkıda (1)</option>
                      <option value={2}>2 Şarkıda Bir</option>
                      <option value={3}>3 Şarkıda Bir</option>
                      <option value={5}>5 Şarkıda Bir</option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="block text-[11px] text-slate-400">
                      İki Sunum Arası Min. Süre
                    </span>
                    <select
                      value={settings.anonsMinGapSeconds || 0}
                      onChange={(e) =>
                        onUpdateSettings({ anonsMinGapSeconds: Number(e.target.value) })
                      }
                      className="w-full rounded-md border border-slate-700 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                    >
                      <option value={0}>Bekleme Yok (0 sn)</option>
                      <option value={60}>En Az 60 Saniye</option>
                      <option value={120}>En Az 2 Dakika</option>
                      <option value={180}>En Az 3 Dakika</option>
                      <option value={300}>En Az 5 Dakika</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 pt-1 border-t border-slate-800/80">
                  <label className="space-y-1">
                    <span className="block text-[11px] text-slate-400">Ses Motoru</span>
                    <select
                      value={settings.voiceEngine}
                      onChange={(e) =>
                        onUpdateSettings({ voiceEngine: e.target.value as VoiceEngine })
                      }
                      className="w-full rounded-md border border-slate-700 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                    >
                      <option value="gemini">Gemini AI Studio TTS (Önerilen)</option>
                      <option value="edge_neural">Ücretsiz Türkçe Neural (Edge TTS)</option>
                      <option value="browser">Tarayıcı Web Speech (Yedek)</option>
                    </select>
                  </label>

                  {settings.voiceEngine === 'gemini' ? (
                    <label className="space-y-1">
                      <span className="block text-[11px] text-slate-400">Gemini TTS Modeli</span>
                      <select
                        value={settings.ttsModel}
                        onChange={(e) =>
                          onUpdateSettings({ ttsModel: e.target.value as GeminiTtsModel })
                        }
                        className="w-full rounded-md border border-slate-700 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                      >
                        {GEMINI_TTS_MODELS.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <div className="space-y-1">
                      <span className="block text-[11px] text-slate-400">Aktif Ses Sağlayıcı</span>
                      <div className="rounded-md border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-300 truncate">
                        {settings.voiceEngine === 'edge_neural'
                          ? 'Ücretsiz Microsoft Neural Türkçe'
                          : 'Yerel Tarayıcı TTS'}
                      </div>
                    </div>
                  )}

                  {settings.voiceEngine === 'edge_neural' ? (
                    <label className="space-y-1">
                      <span className="block text-[11px] text-slate-400">Türkçe Neural Ses</span>
                      <select
                        value={settings.edgeVoice || 'tr-TR-EmelNeural'}
                        onChange={(e) =>
                          onUpdateSettings({ edgeVoice: e.target.value as EdgeNeuralVoiceId })
                        }
                        className="w-full rounded-md border border-slate-700 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                      >
                        {EDGE_NEURAL_VOICES.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <label className="space-y-1">
                      <span className="block text-[11px] text-slate-400">
                        Yayın Ses Sanatçısı
                      </span>
                      <select
                        value={settings.geminiVoice}
                        onChange={(e) =>
                          onUpdateSettings({ geminiVoice: e.target.value as GeminiVoiceName })
                        }
                        className="w-full rounded-md border border-slate-700 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                      >
                        {GEMINI_VOICES.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>

                <label className="flex items-center gap-2 pt-1 text-[11px] text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.lockSingleBroadcastVoice !== false}
                    onChange={(e) =>
                      onUpdateSettings({ lockSingleBroadcastVoice: e.target.checked })
                    }
                    className="h-3.5 w-3.5 rounded border-slate-600 accent-amber-400"
                  />
                  <span>
                    Yayında Tek Ses Çıktısı Kullan (Farklı Gem seçilse bile tüm anons ve istekler seçili tek ses sanatçısından okunur)
                  </span>
                </label>

                {/* Streamlined Desk Modules: Podcast + Bed Audio + SFX + Mobile Background + Program Mute */}
                <div className="border-t border-slate-800/80 pt-2.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-200">
                      Yayın Masası Hızlı Modülleri
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Podcast açıkken çalan şarkı istek gelse bile yarım kesilmez
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 text-[11px]">
                    <div className="flex items-center justify-between gap-2 rounded-md border border-slate-800 bg-[#131A26] px-2.5 py-2">
                      <label className="flex items-center gap-2 text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(settings.podcastOnDeskEnabled)}
                          onChange={(e) =>
                            onUpdateSettings({ podcastOnDeskEnabled: e.target.checked })
                          }
                          className="h-3.5 w-3.5 accent-amber-500"
                        />
                        <span className="font-medium">Podcast Yayını</span>
                      </label>
                      <select
                        aria-label="Podcast Anons Sıklığı"
                        value={settings.podcastAnnounceEveryNSongs || 1}
                        onChange={(e) =>
                          onUpdateSettings({ podcastAnnounceEveryNSongs: Number(e.target.value) })
                        }
                        className="rounded border border-slate-700 bg-[#0B0F17] px-1.5 py-0.5 text-[11px] text-slate-200"
                      >
                        <option value={1}>Her Şarkıda</option>
                        <option value={2}>2 Şarkıda Bir</option>
                        <option value={3}>3 Şarkıda Bir</option>
                      </select>
                    </div>

                    <label className="flex items-center gap-2 rounded-md border border-slate-800 bg-[#131A26] px-2.5 py-2 text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.podcastAnnounceNextSongs !== false}
                        onChange={(e) =>
                          onUpdateSettings({ podcastAnnounceNextSongs: e.target.checked })
                        }
                        className="h-3.5 w-3.5 accent-amber-500"
                      />
                      <span>Podcastte Sonraki Şarkıları Sun</span>
                    </label>

                    <label className="flex items-center gap-2 rounded-md border border-slate-800 bg-[#131A26] px-2.5 py-2 text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(settings.announcementBedEnabled)}
                        onChange={(e) =>
                          onUpdateSettings({ announcementBedEnabled: e.target.checked })
                        }
                        className="h-3.5 w-3.5 accent-amber-500"
                      />
                      <span>Anons Fon Müziği</span>
                    </label>

                    <label className="flex items-center gap-2 rounded-md border border-slate-800 bg-[#131A26] px-2.5 py-2 text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.autoSfxInBroadcast !== false}
                        onChange={(e) =>
                          onUpdateSettings({ autoSfxInBroadcast: e.target.checked })
                        }
                        className="h-3.5 w-3.5 accent-amber-500"
                      />
                      <span>Oto Efekt (Gülme/Alkış/Jingle)</span>
                    </label>

                    <label className="flex items-center gap-2 rounded-md border border-slate-800 bg-[#131A26] px-2.5 py-2 text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.mobileBackgroundAudioMode !== false}
                        onChange={(e) =>
                          onUpdateSettings({ mobileBackgroundAudioMode: e.target.checked })
                        }
                        className="h-3.5 w-3.5 accent-amber-500"
                      />
                      <span>Mobil Arka Plan Ses Modu</span>
                    </label>

                    <label className="flex items-center gap-2 rounded-md border border-slate-800 bg-[#131A26] px-2.5 py-2 text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(settings.programMuted)}
                        onChange={(e) =>
                          onUpdateSettings({ programMuted: e.target.checked })
                        }
                        className="h-3.5 w-3.5 accent-red-500"
                      />
                      <span>Program Sesini Sustur</span>
                    </label>
                  </div>

                  {/* Fon Müziği & Anons Geçiş Zamanlaması Şeridi */}
                  <div className="rounded-md border border-slate-800/90 bg-[#131A26]/70 p-2.5 space-y-2 text-[11px]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-slate-200">
                        Fon Müziği ve Anons Geçiş Akışı
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {settings.announcementBedEnabled
                          ? 'Fon açık: Şarkı biter, fon girer, hazır anons fon üstüne çalar, 1.5 sn kısma ile sıradaki şarkı başlar'
                          : 'Fon kapalı: Şarkı bitince bekleme/sessizlik olmadan sıradaki şarkı başlar ve hazır anons müzik üstüne girer'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="flex items-center gap-1.5">
                        <select
                          aria-label="Aktif Fon Müziği"
                          value={
                            transmitterStatus?.bed?.activeId ||
                            settings.announcementBedActiveId ||
                            ''
                          }
                          disabled={
                            isDeskBedUploading ||
                            !(transmitterStatus?.bed?.items && transmitterStatus.bed.items.length > 0)
                          }
                          onChange={(e) => {
                            const id = e.target.value;
                            if (id) void onSelectBedTrack?.(id);
                          }}
                          className="min-w-0 flex-1 rounded border border-slate-700 bg-[#0B0F17] px-2 py-1 text-[11px] text-slate-200 disabled:opacity-50"
                        >
                          {transmitterStatus?.bed?.items && transmitterStatus.bed.items.length > 0 ? (
                            transmitterStatus.bed.items.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.label} ({Math.round(item.durationSec)} sn)
                              </option>
                            ))
                          ) : (
                            <option value="">
                              {settings.announcementBedName || 'Fon Müziği Yüklenmedi'}
                            </option>
                          )}
                        </select>
                        <input
                          ref={deskBedFileRef}
                          type="file"
                          accept="audio/*"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            e.target.value = '';
                            if (!f || !onUploadBedFile) return;
                            setIsDeskBedUploading(true);
                            try {
                              await onUploadBedFile(f);
                            } finally {
                              setIsDeskBedUploading(false);
                            }
                          }}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={isDeskBedUploading || !onUploadBedFile}
                          onClick={() => deskBedFileRef.current?.click()}
                          className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[11px] font-medium text-amber-300 hover:bg-amber-500/20 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                          title="Bilgisayardan yeni fon müziği ekle"
                        >
                          <Upload className="h-3 w-3" />
                          {isDeskBedUploading ? 'Yükleniyor...' : 'Fon Ekle'}
                        </button>
                      </div>

                      <label className="flex items-center justify-between gap-2 rounded border border-slate-800 bg-[#0B0F17] px-2 py-1">
                        <span className="text-slate-400 whitespace-nowrap shrink-0">Anons Konumu</span>
                        <select
                          aria-label="Anons Konumu"
                          value={
                            settings.announcementBedEnabled && settings.anonsTimingMode === 'overlay'
                              ? 'before'
                              : settings.anonsTimingMode || 'before'
                          }
                          onChange={(e) =>
                            onUpdateSettings({
                              anonsTimingMode: e.target.value as BotSettings['anonsTimingMode'],
                            })
                          }
                          className="min-w-0 rounded bg-transparent text-[11px] font-medium text-slate-100 focus:outline-none"
                        >
                          <option value="before" className="bg-[#0B0F17]">
                            {settings.announcementBedEnabled
                              ? 'Şarkı Başında (Fon Üstünde Sıradakini Sunar)'
                              : 'Şarkı Başında (Yeni Şarkı Başlarken Kısma İle)'}
                          </option>
                          <option value="after" className="bg-[#0B0F17]">
                            {settings.announcementBedEnabled
                              ? 'Şarkı Sonunda (Fon Üstünde Tam Anons)'
                              : 'Şarkı Sonunda / Yeni Şarkı Girişinde'}
                          </option>
                          <option value="both" className="bg-[#0B0F17]">
                            {settings.announcementBedEnabled
                              ? 'Şarkı Sonunda & Başında (İki Bölümlü)'
                              : 'İki Bölümlü (Müzik Üstüne Giriş)'}
                          </option>
                          <option
                            value="overlay"
                            disabled={Boolean(settings.announcementBedEnabled)}
                            className="bg-[#0B0F17]"
                          >
                            {settings.announcementBedEnabled
                              ? 'Üstten · Şarkı İçi (Fon Açıkken Kapalı)'
                              : 'Üstten · Şarkı İçinde (Müzik Kısılır)'}
                          </option>
                        </select>
                      </label>

                      <label className="flex items-center justify-between gap-2 rounded border border-slate-800 bg-[#0B0F17] px-2 py-1">
                        <span className="text-slate-400 whitespace-nowrap shrink-0">Giriş Saniyesi</span>
                        <select
                          aria-label="Anons Giriş Saniyesi"
                          value={settings.announcementBedIntroDelaySec ?? 2}
                          onChange={(e) =>
                            onUpdateSettings({
                              announcementBedIntroDelaySec: Number(e.target.value),
                            })
                          }
                          className="rounded bg-transparent font-mono tabular-nums text-[11px] font-medium text-amber-300 focus:outline-none"
                        >
                          {[0, 1, 2, 3, 4, 5, 6, 8].map((sec) => (
                            <option key={sec} value={sec} className="bg-[#0B0F17]">
                              {sec} sn
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="flex items-center gap-2 rounded border border-slate-800 bg-[#0B0F17] px-2 py-1">
                        <span className="text-slate-400 whitespace-nowrap shrink-0">Fon Seviyesi</span>
                        <input
                          type="range"
                          min={5}
                          max={80}
                          value={settings.announcementBedVolume ?? 28}
                          onChange={(e) =>
                            onUpdateSettings({ announcementBedVolume: Number(e.target.value) })
                          }
                          className="h-1.5 min-w-0 flex-1 accent-amber-500 cursor-pointer"
                        />
                        <span className="w-8 text-right font-mono tabular-nums text-slate-200">
                          {settings.announcementBedVolume ?? 28}%
                        </span>
                      </label>

                      <label className="col-span-1 sm:col-span-2 lg:col-span-3 flex items-center gap-2 rounded border border-slate-800 bg-[#0B0F17] px-2.5 py-1.5 text-[11px] text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.introBedRewindEnabled !== false}
                          onChange={(e) =>
                            onUpdateSettings({ introBedRewindEnabled: e.target.checked })
                          }
                          className="h-3.5 w-3.5 rounded border-slate-700 bg-slate-900 accent-emerald-500"
                        />
                        <span>
                          <strong>Şarkı Başını Fon Yap (Tüm Modüller):</strong> DJ anonsları, tekli/ikili Podcast ve Oto-Gem boyunca müzik %13 kısık sabit kalır; konuşma bitince şarkı otomatik başa sarıp normal sesten başlar.
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </section>

        {/* On-Air Deck */}
        <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold tracking-wide text-slate-400">
                Yayın Masası
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span
                className={`text-xs font-semibold ${
                  audioPlaybackState === 'blocked'
                    ? 'text-red-400'
                    : isAnnouncing
                    ? 'text-amber-400'
                    : isPlaying && currentTrack && (audioPlaybackState === 'playing' || elapsedSeconds > 0.5)
                    ? 'text-emerald-400'
                    : isPlaying && currentTrack
                    ? 'text-amber-300'
                    : currentTrack
                    ? 'text-slate-300'
                    : 'text-slate-400'
                }`}
              >
                {audioPlaybackState === 'blocked'
                  ? 'Tarayıcı Sesi Bekliyor'
                  : isAnnouncing
                  ? 'Sesli Anons + Müzik Yayında'
                  : isPlaying && currentTrack && (audioPlaybackState === 'playing' || elapsedSeconds > 0.5)
                  ? 'Canlı Çalıyor'
                  : isPlaying && currentTrack
                  ? 'Ses Bağlanıyor...'
                  : currentTrack
                  ? 'Duraklatıldı'
                  : 'İstek Bekleniyor'}
              </span>
              {settings.lobbyBridgeEnabled && (
                <>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span
                    className={`text-xs font-medium ${
                      lobbyConnected ? 'text-emerald-400' : 'text-slate-400'
                    }`}
                  >
                    {lobbyConnected ? 'Lobi Köprüsü Bağlı' : 'Lobi Köprüsü Bekleniyor'}
                  </span>
                </>
              )}
              {onOpenBroadcaster && (
                <>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <button
                    type="button"
                    onClick={onOpenBroadcaster}
                    className={`text-xs font-medium hover:underline cursor-pointer ${
                      transmitterStatus?.state === 'live'
                        ? 'text-emerald-400'
                        : transmitterStatus?.state === 'reconnecting' ||
                          transmitterStatus?.state === 'connecting'
                        ? 'text-amber-400'
                        : transmitterStatus?.state === 'error'
                        ? 'text-red-400'
                        : 'text-slate-400 hover:text-amber-300'
                    }`}
                  >
                    {transmitterStatus?.state === 'live'
                      ? `Verici Yayında${
                          transmitterStatus.stats
                            ? ` (${transmitterStatus.stats.listeners} dinleyici)`
                            : ''
                        }`
                      : transmitterStatus?.state === 'reconnecting'
                      ? 'Verici Yeniden Bağlanıyor'
                      : transmitterStatus?.state === 'error'
                      ? 'Verici Hatası'
                      : 'Verici Bağla'}
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isHoroscopeLoading}
                onClick={onTriggerHoroscope}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/60 hover:text-amber-300 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5 text-amber-400" />
                {isHoroscopeLoading ? 'Hazırlanıyor...' : 'Burç Yorumu'}
              </button>
              <button
                type="button"
                disabled={isAgendaLoading}
                onClick={onTriggerAgenda}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/60 hover:text-amber-300 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Newspaper className="h-3.5 w-3.5 text-amber-400" />
                {isAgendaLoading ? 'Yükleniyor...' : 'Gündem Bülteni'}
              </button>
              <button
                type="button"
                disabled={isFortuneLoading}
                onClick={onTriggerFortune}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/60 hover:text-amber-300 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Coffee className="h-3.5 w-3.5 text-amber-400" />
                {isFortuneLoading ? 'Bakılıyor...' : 'Fal Bak'}
              </button>
              <button
                type="button"
                onClick={onToggleVideo}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showVideo
                    ? 'border-amber-500/60 bg-amber-500/10 text-amber-300'
                    : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-600'
                }`}
              >
                <Video className="h-3.5 w-3.5" />
                {showVideo ? 'Videoyu Gizle' : 'Video Monitör'}
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ sesAnonsDurumu: !settings.sesAnonsDurumu })}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  settings.sesAnonsDurumu
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
                    : 'border-slate-700 bg-slate-900/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Mic className="h-3.5 w-3.5" />
                {settings.sesAnonsDurumu ? 'Sesli Anons Açık' : 'Sadece Metin'}
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
              {!imgError ? (
                <img
                  src={artworkSrc}
                  alt={currentTrack ? currentTrack.baslik : 'Radyo istasyonu görseli'}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 text-amber-400">
                  <Disc3 className="h-10 w-10" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="font-display text-xl font-bold text-slate-50 truncate">
                {currentTrack ? currentTrack.sarkiAdi : 'Yayın Başlamaya Hazır'}
              </h1>
              <p className="mt-1 text-sm text-slate-300 truncate">
                {currentTrack
                  ? currentTrack.sanatci
                  : 'Şarkı isteyin, armağan gönderin veya burç/fal komutu verin.'}
              </p>

              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span>
                  Yayıncı:{' '}
                  <strong className="font-medium text-amber-300">
                    {settings.liveDjName?.trim() ||
                      (transmitterStatus?.stats?.serverTitle &&
                      transmitterStatus.stats.serverTitle.trim() !== settings.radyoAdi.trim()
                        ? transmitterStatus.stats.serverTitle.trim()
                        : '') ||
                      metarenBotNick.trim() ||
                      'Oto-DJ'}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  İsteyen:{' '}
                  <strong className="font-medium text-slate-200">
                    {currentTrack ? currentTrack.kullanici : '—'}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Sıradaki:{' '}
                  <strong className="font-mono tabular-nums font-medium text-slate-200">
                    {queue.length}
                  </strong>{' '}
                  parça
                </span>
                {currentTrack?.sourceType === 'local' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-400">Yerel MP3</span>
                  </>
                )}
                {currentTrack?.isPlaylistTrack && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-400">
                      Oto-Akış: {currentTrack.playlistName || 'Playlist'}
                    </span>
                  </>
                )}
                {currentTrack?.isAutoDj && !currentTrack?.isPlaylistTrack && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-400">Otomatik DJ Seçimi</span>
                  </>
                )}
              </div>

              {currentTrack?.armagan && (
                <p className="mt-2 text-xs text-amber-300">
                  <strong className="font-semibold">Armağan:</strong> {currentTrack.armagan.gonderen}{' '}
                  → {currentTrack.armagan.alici} · &ldquo;{currentTrack.armagan.mesaj}&rdquo;
                </p>
              )}

              {/* Progress bar */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-400">
                  <span>{formatClock(elapsedSeconds)}</span>
                  <span>{currentTrack ? currentTrack.sure || formatClock(duration) : '00:00'}</span>
                </div>
                <div
                  role="slider"
                  aria-label="Şarkı ilerlemesi"
                  aria-valuemin={0}
                  aria-valuemax={duration || 100}
                  aria-valuenow={Math.floor(elapsedSeconds)}
                  tabIndex={0}
                  onClick={(e) => {
                    if (!duration) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                    onSeek(ratio * duration);
                  }}
                  className="mt-1.5 h-2 w-full cursor-pointer overflow-hidden rounded-full bg-slate-800"
                >
                  <div
                    className="h-full bg-amber-500 transition-[width] duration-200"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Persistent Audio/Video decks live in App root for uninterrupted tab switching */}

          {audioPlaybackState === 'blocked' && isPlaying && currentTrack && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/50 bg-amber-500/10 px-4 py-2.5 text-xs">
              <span className="font-medium text-amber-200">
                Tarayıcı otomatik sesi engelledi. Müziği duymak için butona tıklayın:
              </span>
              <button
                type="button"
                onClick={onUnlockAudio}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                Müziği Başlat
              </button>
            </div>
          )}

          {/* Transport Controls & Volumes */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onTogglePlay}
                disabled={
                  settings.operationMode === 'sohbet' ||
                  (isStartingBroadcast && !isPlaying)
                }
                className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {isPlaying
                  ? 'Duraklat'
                  : isStartingBroadcast
                  ? 'Başlatılıyor...'
                  : currentTrack
                  ? 'Devam Et'
                  : 'Yayını Başlat'}
              </button>

              <button
                type="button"
                onClick={onSkip}
                disabled={!currentTrack && queue.length === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SkipForward className="h-3.5 w-3.5" />
                Atla
              </button>

              <button
                type="button"
                onClick={onStop}
                disabled={!currentTrack}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-red-500/50 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Square className="h-3.5 w-3.5" />
                Durdur
              </button>

              <button
                type="button"
                onClick={onLikeCurrentTrack}
                disabled={!currentTrack}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/60 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Heart className="h-3.5 w-3.5 text-amber-400" />
                <span className="font-mono tabular-nums">{currentTrack?.likes || 0}</span>
              </button>

              <select
                aria-label="Ses Motoru"
                value={settings.audioEngine}
                onChange={(e) =>
                  onUpdateSettings({ audioEngine: e.target.value as AudioEngineMode })
                }
                className="rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-2 text-xs text-slate-200 focus:border-amber-500 focus:outline-none cursor-pointer"
              >
                <option value="direct_audio">Motor: Kesintisiz MP3 Akışı</option>
                <option value="auto">Motor: Hibrit (YouTube + Oto-Ses)</option>
                <option value="youtube">Motor: Sadece YouTube Video</option>
              </select>

              {onSwitchTrackSource && currentTrack && currentTrack.sourceType !== 'local' && !currentTrack.isLiveStream && (
                <button
                  type="button"
                  onClick={onSwitchTrackSource}
                  title="Çalan şarkı bozuk, efektli veya yanlış versiyonsa alternatif temiz kaynağa geç"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-xs font-medium text-amber-300 transition-colors hover:border-amber-500/60 hover:bg-amber-500/10 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Alternatif Sese Geç
                </button>
              )}

              {onCancelLiveStream &&
                (currentTrack?.isLiveStream ||
                  playlists
                    .find((p) => p.id === settings.activePlaylistId)
                    ?.tracks.every((t) => t.isLiveStream && t)) && (
                  <button
                    type="button"
                    onClick={onCancelLiveStream}
                    title="Canlı URL radyo akışını iptal edip önceki normal çalma listesine dön"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/50 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-300 transition-colors hover:bg-red-500/20 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Square className="h-3.5 w-3.5" />
                    URL Akışını İptal Et
                  </button>
                )}
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <label className="flex items-center gap-2 text-xs text-slate-400">
                <Volume2 className="h-3.5 w-3.5 text-slate-400" />
                <span className="whitespace-nowrap">Müzik</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={settings.musicVolume}
                  onChange={(e) => onUpdateSettings({ musicVolume: Number(e.target.value) })}
                  className="h-1.5 w-20 accent-amber-500 cursor-pointer"
                />
                <span className="w-8 text-right font-mono tabular-nums text-slate-300">
                  {settings.musicVolume}%
                </span>
              </label>

              <label className="flex items-center gap-2 text-xs text-slate-400">
                <Mic className="h-3.5 w-3.5 text-slate-400" />
                <span className="whitespace-nowrap">Anons</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={settings.anonsVolume}
                  onChange={(e) => onUpdateSettings({ anonsVolume: Number(e.target.value) })}
                  className="h-1.5 w-20 accent-amber-500 cursor-pointer"
                />
                <span className="w-8 text-right font-mono tabular-nums text-slate-300">
                  {settings.anonsVolume}%
                </span>
              </label>
            </div>
          </div>

          {/* Quick Playlist Switcher & Safe Transition Strip */}
          {playlists.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <ListMusic className="h-3.5 w-3.5 text-amber-400" />
                  Çalan Liste:
                </span>
                <select
                  aria-label="Aktif Çalma Listesi"
                  value={settings.activePlaylistId}
                  onChange={(e) => onSetActivePlaylist(e.target.value)}
                  className="max-w-[230px] rounded-md border border-slate-700 bg-[#0B0F17] px-2.5 py-1 text-xs text-slate-100 focus:border-amber-500 focus:outline-none cursor-pointer"
                >
                  {playlists.map((pl) => (
                    <option key={pl.id} value={pl.id}>
                      {pl.name} ({pl.tracks.length})
                    </option>
                  ))}
                </select>
                {onStartAutoPlaylist && (
                  <button
                    type="button"
                    onClick={() => onStartAutoPlaylist(settings.activePlaylistId, undefined, true)}
                    title="Aktif şarkı yarım kesilmeden seçilen listeyi sıradaki geçişe hazırlar"
                    className="rounded-md border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                  >
                    Kesintisiz Çal
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={onOpenPlaylistsTab}
                className="text-[11px] font-medium text-slate-400 hover:text-amber-300 cursor-pointer"
              >
                Yeni Liste / URL Ekle →
              </button>
            </div>
          )}

          {/* DJ Soundboard + Talk Break Strip */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 inline-flex items-center gap-1 text-xs text-slate-400">
                <Bell className="h-3.5 w-3.5" />
                Efektler:
              </span>
              {soundboardButtons.map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => {
                    if (onTriggerSoundEffect) {
                      onTriggerSoundEffect(btn.id);
                    } else {
                      playSoundEffect(btn.id, settings.anonsVolume);
                    }
                  }}
                  className="rounded-md border border-slate-800 bg-[#0B0F17] px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-amber-500/50 hover:text-amber-300 whitespace-nowrap cursor-pointer"
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={isDjTalkLoading}
              onClick={onTriggerDjTalk}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-[#0B0F17] px-3 py-1 text-xs font-medium text-amber-400 transition-colors hover:border-amber-500/60 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Radio className="h-3.5 w-3.5" />
              {isDjTalkLoading ? 'Hazırlanıyor...' : 'DJ Sohbet Konusu Aç'}
            </button>
          </div>

          {/* Real Audio File Jingle & Sound Effect (SFX) Pad Deck */}
          <div className="mt-3.5 rounded-lg border border-slate-800/90 bg-[#0B0F17] p-3.5">
            <input
              ref={sfxFileInputRef}
              type="file"
              accept="audio/*,.mp3,.wav,.ogg,.m4a,.webm,.flac"
              multiple
              className="hidden"
              onChange={(e) => void handleRealAudioUploadChange(e.target.files)}
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Volume2 className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                <span className="text-xs font-medium text-slate-200">
                  Gerçek Dosya Jingle &amp; Efekt (SFX) Alanı
                </span>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  ({realJingleAndEffectClips.length} pad)
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isUploadingSfx}
                  onClick={() => triggerRealAudioUpload('jingle')}
                  className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-300 transition-colors hover:bg-amber-500/20 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  Dosyadan Jingle Ekle
                </button>
                <button
                  type="button"
                  disabled={isUploadingSfx}
                  onClick={() => triggerRealAudioUpload('efekt')}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-[#131A26] px-2.5 py-1 text-[11px] font-medium text-slate-200 transition-colors hover:border-amber-500/50 hover:text-amber-300 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  Dosyadan Efekt (SFX) Ekle
                </button>
              </div>
            </div>

            {sfxNotice && (
              <p className="mt-2 text-[11px] text-emerald-400">{sfxNotice}</p>
            )}

            {realJingleAndEffectClips.length === 0 ? (
              <p className="mt-2.5 text-xs text-slate-500">
                Bilgisayarından gerçek MP3, WAV, OGG, M4A veya FLAC jingle ve ses efektlerini ekleyip tek tıkla canlı yayına verebilirsin.
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {realJingleAndEffectClips.map((clip) => {
                  const isQueuedForStart = pendingVoiceIntro?.clipId === clip.id;
                  return (
                    <div
                      key={clip.id}
                      className="flex items-center justify-between gap-1.5 rounded-md border border-slate-800 bg-[#131A26] p-1.5"
                    >
                      <button
                        type="button"
                        disabled={isAnnouncing}
                        onClick={() => void onPlayVoiceClipNow(clip)}
                        title="Tek tıkla canlı yayında çal"
                        className="flex min-w-0 flex-1 items-center gap-2 rounded px-1.5 py-1 text-left transition-colors hover:bg-slate-800/70 disabled:opacity-50 cursor-pointer"
                      >
                        <Play className="h-3 w-3 shrink-0 text-amber-400" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-medium text-slate-200">
                            {clip.name}
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 tabular-nums">
                            <span className={clip.category === 'jingle' ? 'text-amber-400' : 'text-sky-400'}>
                              {clip.category === 'jingle' ? 'Jingle' : 'Efekt'}
                            </span>
                            <span>·</span>
                            <span>{clip.durationLabel}</span>
                          </div>
                        </div>
                      </button>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            isQueuedForStart
                              ? onCancelPendingVoiceIntro()
                              : onQueueVoiceClipForStart(clip)
                          }
                          title={
                            isQueuedForStart
                              ? 'Sıradaki şarkı başı sırasından çıkar'
                              : 'Sıradaki şarkının başında çal'
                          }
                          className={`rounded border px-1.5 py-1 text-[10px] font-medium whitespace-nowrap cursor-pointer ${
                            isQueuedForStart
                              ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                              : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {isQueuedForStart ? 'Sırada' : 'Şarkı Başı'}
                        </button>
                        <button
                          type="button"
                          aria-label={`${clip.name} sil`}
                          onClick={() => void onDeleteVoiceClip(clip.id)}
                          className="rounded p-1 text-slate-500 transition-colors hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Live Announcement Teleprompter */}
        <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-sm font-semibold text-slate-200">
              Canlı Anons Metni
            </h2>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">
                Motor:{' '}
                <strong className="font-medium text-slate-200">
                  {settings.voiceEngine === 'gemini'
                    ? `${
                        settings.ttsModel === 'gemini-3.8-flash-tts'
                          ? 'Gemini 3.8 Flash'
                          : settings.ttsModel === 'gemini-2.5-flash-preview-tts'
                          ? 'Gemini 2.5 Flash TTS'
                          : 'Gemini 3.8 Lite'
                      } (${settings.geminiVoice})`
                    : settings.voiceEngine === 'edge_neural'
                    ? `Ücretsiz Doğal (${settings.edgeVoice === 'tr-TR-AhmetNeural' ? 'Ahmet · Erkek' : 'Emel · Bayan'})`
                    : 'Tarayıcı Türkçe Ses'}
                </strong>
              </span>
              <button
                type="button"
                onClick={onReplayAnnouncement}
                className="rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/60 hover:text-amber-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Anonsu Seslendir
              </button>
            </div>
          </div>
          <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-300">
            {activeAnonsText}
          </pre>

          {onQuickGemCommand && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!quickGemPrompt.trim() || isGemLoading) return;
                const text = quickGemPrompt.trim();
                setQuickGemPrompt('');
                await onQuickGemCommand(text);
              }}
              className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3.5"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 whitespace-nowrap">
                <Sparkles className="h-3.5 w-3.5" />
                {activeGem?.name || 'Gem AI'}:
              </span>
              <input
                type="text"
                value={quickGemPrompt}
                onChange={(e) => setQuickGemPrompt(e.target.value)}
                placeholder="Gem'e anlık talimat ver (ör. Masadakilere selam ver, sıradaki şarkıyı coşkuyla sun)..."
                className="min-w-[220px] flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isGemLoading || isAnnouncing || !quickGemPrompt.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap cursor-pointer"
              >
                <Radio className="h-3.5 w-3.5" />
                {isGemLoading ? 'Üretiyor...' : 'Gem Anons Yap'}
              </button>
              {onOpenGemTab && (
                <button
                  type="button"
                  onClick={onOpenGemTab}
                  className="rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-slate-300 hover:border-amber-500/50 hover:text-amber-300 whitespace-nowrap cursor-pointer"
                >
                  Gem Stüdyosu
                </button>
              )}
            </form>
          )}
        </section>

        {/* Live Microphone & Voice Clip Quick Console */}
        <LiveVoiceDeck
          compact
          clips={voiceClips}
          pendingIntro={pendingVoiceIntro}
          isAnnouncing={isAnnouncing}
          transmitterLive={transmitterStatus?.state === 'live'}
          onSaveClip={onSaveVoiceClip}
          onPlayClipNow={onPlayVoiceClipNow}
          onQueueClipForStart={onQueueVoiceClipForStart}
          onCancelPendingIntro={onCancelPendingVoiceIntro}
          onDeleteClip={onDeleteVoiceClip}
          onTranscribeVoiceToGem={onTranscribeVoiceToGem}
          onLiveMicDuckChange={onLiveMicDuckChange}
        />

        {/* Up Next Queue + 3-Mode Studio Composer (İstek / Armağan / Mesaj) */}
        <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-3">
              <h2 className="font-display text-base font-semibold text-slate-100">
                İstek ve Armağan Kuyruğu
              </h2>
              <span className="font-mono tabular-nums text-xs text-slate-400">
                {queue.length} parça
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onUpdateSettings({ otomatikDevam: !settings.otomatikDevam })}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  settings.otomatikDevam
                    ? 'border-amber-500/50 bg-amber-500/10 text-amber-300'
                    : 'border-slate-700 bg-slate-900/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                Otomatik Devam: {settings.otomatikDevam ? 'Açık' : 'Kapalı'}
              </button>
              <button
                type="button"
                onClick={onTriggerAutoDj}
                disabled={isAutoDjLoading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Wand2 className="h-3.5 w-3.5 text-amber-400" />
                {isAutoDjLoading ? 'Seçiliyor...' : 'Oto-Akıştan Çal'}
              </button>
              {queue.length > 0 && (
                <button
                  type="button"
                  onClick={onClearQueue}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-red-500/50 hover:text-red-300 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Temizle
                </button>
              )}
            </div>
          </div>

          {/* Dayparting: 1-Click Broadcast Show Presets */}
          {onApplyShowPreset && (
            <div className="mt-4 rounded-lg border border-slate-800/80 bg-[#0B0F17] p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-amber-400" />
                  Yayın Kuşağı Profilleri (Tek Tıkla Geçiş)
                </span>
                <span className="text-[11px] text-slate-500">
                  Tarz · Liste · Gem AI · Ses tonunu birlikte değiştirir
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {BROADCAST_SHOW_PRESETS.map((preset) => {
                  const isActivePreset =
                    settings.activeGenre === preset.genre &&
                    settings.geminiVoice === preset.voiceName &&
                    activeGem?.id === preset.gemId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onApplyShowPreset(preset)}
                      className={`flex flex-col items-start rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                        isActivePreset
                          ? 'border-amber-500/70 bg-amber-500/15 text-amber-200'
                          : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-amber-500/50 hover:text-amber-200'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-1.5">
                        <span className="text-xs font-semibold">{preset.label}</span>
                        <span className="font-mono tabular-nums text-[10px] text-amber-400">
                          {preset.hoursLabel}
                        </span>
                      </div>
                      <span className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                        {preset.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Auto-Playlist Genre & Local Quick Switcher */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-[#0B0F17] p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-slate-400">Oto-Tarz:</span>
              {GENRE_OPTIONS.filter((g) => g.id !== 'anadolu_rock').map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onSelectGenreChannel(g.id)}
                  className={`rounded px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    settings.activeGenre === g.id
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300 hover:text-amber-300'
                  }`}
                >
                  {g.shortLabel}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Aktif Oto-Yayın Listesi"
                value={settings.activePlaylistId}
                onChange={(e) => onSetActivePlaylist(e.target.value)}
                className="rounded-md border border-slate-800 bg-[#131A26] px-2.5 py-1 text-xs text-slate-200 focus:border-amber-500 focus:outline-none max-w-[190px]"
              >
                {playlists.map((pl) => (
                  <option key={pl.id} value={pl.id}>
                    {pl.name} ({pl.tracks.length})
                  </option>
                ))}
              </select>

              <input
                ref={quickLocalInputRef}
                type="file"
                multiple
                accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac,.aac"
                className="hidden"
                onChange={async (e) => {
                  if (e.target.files?.length) {
                    const targetId =
                      playlists.find((p) => p.genre === 'local')?.id ||
                      settings.activePlaylistId;
                    await onImportLocalFiles(e.target.files, targetId);
                    e.target.value = '';
                  }
                }}
              />
              <button
                type="button"
                onClick={() => onUpdateSettings({ playlistShuffle: !settings.playlistShuffle })}
                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer whitespace-nowrap ${
                  settings.playlistShuffle
                    ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                }`}
                title="Liste çalma sırasını Karışık veya Sıralı olarak değiştir"
              >
                {settings.playlistShuffle ? 'Karışık' : 'Sıralı'}
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    stayInActivePlaylist: settings.stayInActivePlaylist === false,
                  })
                }
                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer whitespace-nowrap ${
                  settings.stayInActivePlaylist !== false
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500'
                }`}
                title="Açıkken istek yoksa aktif çalma listesi dışına çıkılmaz; liste bitince aynı liste başa döner."
              >
                {settings.stayInActivePlaylist !== false ? 'Liste Kilidi: Açık' : 'Liste Kilidi: Kapalı'}
              </button>
              <button
                type="button"
                onClick={() => quickLocalInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 hover:border-amber-500/50 hover:text-amber-300 cursor-pointer whitespace-nowrap"
              >
                <FolderOpen className="h-3 w-3 text-amber-400" />
                Yerel MP3
              </button>
              <button
                type="button"
                onClick={onOpenPlaylistsTab}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-amber-400 hover:border-amber-500/50 cursor-pointer whitespace-nowrap"
              >
                <ListMusic className="h-3 w-3" />
                Listeler
              </button>
            </div>
          </div>

          {(() => {
            const activePl = playlists.find((p) => p.id === settings.activePlaylistId);
            if (!activePl || activePl.tracks.length === 0) return null;
            const playableCount = activePl.tracks.filter(
              (t) => t.sourceType !== 'local' || Boolean(t.localUrl)
            ).length;
            if (playableCount === 0) return null;
            const rawCursor = playlistCursors[activePl.id] ?? 0;
            const safeIdx = ((rawCursor % activePl.tracks.length) + activePl.tracks.length) % activePl.tracks.length;
            const nextEntry = activePl.tracks[safeIdx];
            const isListenerRequestPlaying = Boolean(
              currentTrack && !currentTrack.isPlaylistTrack && !currentTrack.isAutoDj
            );
            return (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800/70 bg-[#0B0F17]/70 px-3 py-2 text-xs text-slate-400">
                <div className="min-w-0 truncate">
                  <span className="text-slate-500">Liste Akışı ({activePl.name}): </span>
                  {settings.playlistShuffle ? (
                    <span className="text-slate-300">Karışık sıradaki parça hazırlanacak</span>
                  ) : (
                    <span className="text-slate-200">
                      <span className="font-mono tabular-nums text-amber-400">
                        #{safeIdx + 1}/{activePl.tracks.length}
                      </span>{' '}
                      {nextEntry?.baslik || '—'}
                    </span>
                  )}
                </div>
                {(queue.length > 0 || isListenerRequestPlaying) && (
                  <span className="shrink-0 text-[11px] font-medium text-emerald-400">
                    İstek bitince kaldığı yerden devam eder
                  </span>
                )}
              </div>
            );
          })()}

          {/* 3-mode composer switcher */}
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDeskComposer('request')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                deskComposer === 'request'
                  ? 'bg-slate-800 text-amber-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Plus className="h-3.5 w-3.5" />
              Şarkı İste
            </button>
            <button
              type="button"
              onClick={() => setDeskComposer('dedication')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                deskComposer === 'dedication'
                  ? 'bg-slate-800 text-amber-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Gift className="h-3.5 w-3.5" />
              Şarkı Armağan Et
            </button>
            <button
              type="button"
              onClick={() => setDeskComposer('message')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                deskComposer === 'message'
                  ? 'bg-slate-800 text-amber-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Arkadaşa Mesaj
            </button>
          </div>

          {deskComposer === 'request' && (
            <form onSubmit={handleQuickAdd} className="mt-3 flex flex-col gap-2.5 sm:flex-row">
              <input
                type="text"
                value={quickUser}
                onChange={(e) => setQuickUser(e.target.value)}
                placeholder="İsteyen (örn. Ahmet)"
                className="w-full sm:w-40 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Sanatçı - Şarkı Adı (örn. Sezen Aksu - Aşktan Ne Haber)"
                className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isSearching || !quickQuery.trim()}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-white disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                {isSearching ? 'Aranıyor...' : 'Listeye Ekle'}
              </button>
            </form>
          )}

          {deskComposer === 'dedication' && (
            <form onSubmit={handleDedicationAdd} className="mt-3 space-y-2.5">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <input
                  type="text"
                  value={dedFrom}
                  onChange={(e) => setDedFrom(e.target.value)}
                  placeholder="Gönderen (örn. Ali)"
                  className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={dedTo}
                  onChange={(e) => setDedTo(e.target.value)}
                  placeholder="Kime (örn. Ayşe)"
                  className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={dedSong}
                  onChange={(e) => setDedSong(e.target.value)}
                  placeholder="Sanatçı - Şarkı Adı"
                  className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="text"
                  value={dedNote}
                  onChange={(e) => setDedNote(e.target.value)}
                  placeholder="Armağan mesajı (şarkıdan önce sesli okunur)..."
                  className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isSearching || !dedSong.trim() || !dedTo.trim()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Gift className="h-3.5 w-3.5" />
                  {isSearching ? 'Aranıyor...' : 'Armağan Gönder'}
                </button>
              </div>
            </form>
          )}

          {deskComposer === 'message' && (
            <form onSubmit={handleMessageAdd} className="mt-3 space-y-2.5">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={msgFrom}
                  onChange={(e) => setMsgFrom(e.target.value)}
                  placeholder="Kimden (örn. Elif)"
                  className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={msgTo}
                  onChange={(e) => setMsgTo(e.target.value)}
                  placeholder="Kime (boşsa: Tüm Dinleyiciler)"
                  className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="text"
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  placeholder="Canlı yayında okunacak mesajınız..."
                  className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!msgText.trim()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Yayında Oku
                </button>
              </div>
            </form>
          )}

          {queue.length === 0 ? (
            <div className="mt-5 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-800 py-8 text-center">
              <p className="text-sm text-slate-300">Kuyruk şu an boş.</p>
              <p className="mt-1 text-xs text-slate-500">
                Yukarıdan şarkı isteyin, armağan gönderin veya sohbetten komut yazın.
              </p>
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-xs font-medium text-slate-400">
                    <th className="py-2 pr-3 w-10">#</th>
                    <th className="py-2 pr-3">Şarkı</th>
                    <th className="py-2 pr-3">İsteyen</th>
                    <th className="py-2 pr-3 text-right">Süre</th>
                    <th className="py-2 text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {queue.map((item, idx) => (
                    <tr key={item.uid} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-2.5 pr-3 font-mono tabular-nums text-xs text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 pr-3 max-w-[260px]">
                        <div className="truncate font-medium text-slate-100">{item.baslik}</div>
                        <div className="truncate text-xs text-slate-400">
                          {item.sanatci} · {item.sarkiAdi}
                        </div>
                        {item.armagan && (
                          <div className="truncate text-xs text-amber-400">
                            Armağan: {item.armagan.gonderen} → {item.armagan.alici}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 pr-3 text-xs text-slate-300 whitespace-nowrap">
                        {item.kullanici}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-xs text-slate-400">
                        {item.sure}
                      </td>
                      <td className="py-2.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onPlayTrackNow(item.uid)}
                          className="mr-2 text-xs font-medium text-amber-400 hover:text-amber-300 cursor-pointer"
                        >
                          Şimdi Çal
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveTrack(item.uid)}
                          className="text-xs text-slate-400 hover:text-red-400 cursor-pointer"
                        >
                          Kaldır
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Latest Listener Messages Mini-Strip */}
          {listenerMessages.length > 0 && (
            <div className="mt-5 border-t border-slate-800/80 pt-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-300">Son Dinleyici Mesajları</h3>
                <span className="font-mono tabular-nums text-xs text-slate-500">
                  {listenerMessages.length}
                </span>
              </div>
              <div className="mt-2.5 divide-y divide-slate-800/60">
                {listenerMessages.slice(0, 3).map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-3 py-2 text-xs"
                  >
                    <p className="min-w-0 flex-1 truncate text-slate-300">
                      <strong className="text-slate-100">{m.from}</strong> →{' '}
                      <strong className="text-amber-400">{m.to}</strong>: {m.message}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSpeakListenerMessage(m)}
                      className="text-amber-400 hover:text-amber-300 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Oku
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Right Column: Live Chat Simulator & Console */}
      <aside className="flex flex-col rounded-xl border border-slate-800 bg-[#131A26] p-6 lg:col-span-5 lg:max-h-[calc(100vh-110px)] lg:sticky lg:top-[76px]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              Canlı Sohbet ve Bot Konsolu
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              !çal Şarkı · armağan Kişi | Şarkı · mesaj Not · burç Aslan · fal · !sıra · !yardım
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="mt-4 flex flex-wrap items-center gap-1 rounded-lg bg-[#0B0F17] p-1">
          {(
            [
              { id: 'ALL', label: 'Tümü' },
              { id: 'SOHBET', label: 'Sohbet' },
              {
                id: 'LOBI',
                label: lobbyChatFeed.length > 0 ? `Lobi (${lobbyChatFeed.length})` : 'Lobi',
              },
              { id: 'ANONS', label: 'Anonslar' },
              { id: 'SISTEM', label: 'Sistem' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setLogFilter(tab.id)}
              className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                logFilter === tab.id
                  ? 'bg-slate-800 text-slate-100'
                  : tab.id === 'LOBI'
                  ? 'text-amber-400/80 hover:text-amber-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Quick Command Buttons */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {SAMPLE_REQUESTS.slice(0, 1).map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => onSubmitChatInput(`${sample.user} > ${sample.command}`)}
              className="rounded-md border border-slate-800 bg-[#0B0F17] px-2.5 py-1 text-xs text-slate-300 transition-colors hover:border-amber-500/50 hover:text-amber-300 truncate max-w-full cursor-pointer"
            >
              {sample.user} &gt; {sample.command}
            </button>
          ))}
          <button
            type="button"
            onClick={() =>
              onSubmitChatInput(
                'Ali > armağan Ayşe | Tarkan - Kuzu Kuzu | İyi ki varsın!'
              )
            }
            className="rounded-md border border-slate-800 bg-[#0B0F17] px-2.5 py-1 text-xs text-amber-300 transition-colors hover:border-amber-500/50 cursor-pointer"
          >
            Ali &gt; armağan Ayşe
          </button>
          <button
            type="button"
            onClick={() =>
              onSubmitChatInput('Elif > mesaj Murat | Okey masasına selamlar!')
            }
            className="rounded-md border border-slate-800 bg-[#0B0F17] px-2.5 py-1 text-xs text-amber-300 transition-colors hover:border-amber-500/50 cursor-pointer"
          >
            Elif &gt; mesaj Murat
          </button>
          {(['!sıra', '!şiir', '!çay', '!aşkölçer', '!gününsözü', '!kapak', '!düello', '!espri', '!zar', '!puan'] as const).map(
            (cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => onSubmitChatInput(cmd)}
                className="rounded-md border border-slate-800 bg-[#0B0F17] px-2.5 py-1 font-mono text-xs text-amber-400 transition-colors hover:border-amber-500/50 cursor-pointer"
              >
                {cmd}
              </button>
            )
          )}
        </div>

        {/* Log Stream OR Lobby Interaction, Auto-Writing & Moderation Panel */}
        {logFilter === 'LOBI' ? (
          <div className="mt-4 flex flex-1 flex-col gap-3 overflow-y-auto rounded-lg border border-slate-800/80 bg-[#0B0F17] p-3.5 min-h-[340px]">
            {/* Live Tampermonkey Bridge & Box Diagnostic Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 text-[11px]">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`h-2 w-2 rounded-full shrink-0 ${
                    bridgeHeartbeat?.connected
                      ? bridgeHeartbeat.hasInput
                        ? bridgeHeartbeat.lastDeliveryOk === false
                          ? 'bg-amber-400'
                          : 'bg-emerald-400'
                        : 'bg-amber-400'
                      : 'bg-red-400'
                  }`}
                />
                <span className="truncate text-slate-200">
                  {bridgeHeartbeat?.connected
                    ? bridgeHeartbeat.mode === 'metaren_ws'
                      ? `Sunucu WS (${bridgeHeartbeat.version || 'Mtr697'}) Bağlı${
                          bridgeHeartbeat.activeNick ? ` · @${bridgeHeartbeat.activeNick}` : ''
                        } · Tarayıcısız Direkt Köprü ✓${
                          typeof bridgeHeartbeat.deliveredCount === 'number'
                            ? ` (${bridgeHeartbeat.deliveredCount} teslim)`
                            : ''
                        }`
                      : `Tampermonkey v${bridgeHeartbeat.version || '3.4'} Bağlı${
                          bridgeHeartbeat.activeNick ? ` · @${bridgeHeartbeat.activeNick}` : ''
                        } · ${
                          bridgeHeartbeat.hasInput
                            ? bridgeHeartbeat.lastDeliveryOk === false && bridgeHeartbeat.lastDeliveryError
                              ? `Teslimat Uyarısı: ${bridgeHeartbeat.lastDeliveryError}`
                              : `Sohbet Kutusu Hazır ✓${
                                  typeof bridgeHeartbeat.deliveredCount === 'number'
                                    ? ` (${bridgeHeartbeat.deliveredCount} teslim)`
                                    : ''
                                }`
                            : 'Kutu Bulunamadı (Okeysin’de "Kutu Seç"e basın)'
                        }`
                    : 'Köprü Bekleniyor — Ayarlar > Sunucu Direkt WS veya Tampermonkey v3.4 ile bağlanın'}
                </span>
              </div>
              {onOpenLobbySettings && (
                <button
                  type="button"
                  onClick={onOpenLobbySettings}
                  className="shrink-0 rounded border border-slate-700 bg-[#0B0F17] px-2 py-0.5 text-[10px] font-medium text-amber-300 hover:border-amber-500/50 cursor-pointer"
                >
                  Lobi Ayarları
                </button>
              )}
            </div>

            {/* AI Lobby, Auto-Welcome & Auto-Moderation Toggles */}
            {opMode === 'yayin' && (
              <div className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-200">
                <strong>Yayın Modu (Yazı Kapalı):</strong> Şu an sadece yayın yapılıyor; lobiye AI yanıtı veya duyuru yazılmaz. Lobide etkileşim için &quot;Yayın + Sohbet&quot; ya da &quot;Sohbet&quot; moduna geçin.
              </div>
            )}
            <div className="flex flex-col gap-2 border-b border-slate-800 pb-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-200">
                  <Users className="h-3.5 w-3.5 text-amber-400" />
                  <span className="font-semibold">
                    AI Lobi Etkileşimi · Tetikleyici:{' '}
                    <span className="font-mono text-amber-300">
                      @
                      {settings.lobbyBotName?.trim() ||
                        bridgeHeartbeat?.activeNick ||
                        'Sitedeki Aktif Nick'}
                    </span>
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const tag =
                        settings.lobbyBotName?.trim() ||
                        bridgeHeartbeat?.activeNick ||
                        'İmajfm';
                      onSubmitChatInput(`K3N4N > @${tag} selam, bugün modun nasıl?`);
                    }}
                    className="rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[11px] font-medium text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                  >
                    @BotAdı Test
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModConfig((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium cursor-pointer ${
                      showModConfig
                        ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <ShieldAlert className="h-3 w-3" />
                    Filtre & Susturma (
                    {
                      Object.values(mutedUsers).filter((m) =>
                        Boolean(isUserCurrentlyMuted(mutedUsers, m.name))
                      ).length
                    }
                    )
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ autoLobbyAiEnabled: !settings.autoLobbyAiEnabled })
                  }
                  className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    settings.autoLobbyAiEnabled
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : 'border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  AI Oto-Sohbet: {settings.autoLobbyAiEnabled ? 'Açık' : 'Kapalı'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      lobbyAiHumorEnabled: settings.lobbyAiHumorEnabled === false,
                    })
                  }
                  className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    settings.lobbyAiHumorEnabled !== false
                      ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                      : 'border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  Esprili AI: {settings.lobbyAiHumorEnabled !== false ? 'Açık' : 'Kapalı'}
                </button>
                <span
                  title="Lobiye girişte veya ilk yazıda otomatik hoş geldin mesajı gönderilmez; bot yalnızca yazan kişilerle etkileşim kurar"
                  className="rounded-md border border-slate-800 bg-slate-900/70 px-2 py-1 text-[11px] font-medium text-slate-500"
                >
                  Oto-Karşılama: Kapalı
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      autoPostLobbyReplies: settings.autoPostLobbyReplies === false,
                    })
                  }
                  className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    settings.autoPostLobbyReplies !== false
                      ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                      : 'border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  Oto-Yazma: {settings.autoPostLobbyReplies !== false ? 'Açık' : 'Kapalı'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      lobbyOrderedAnnouncements: settings.lobbyOrderedAnnouncements === false,
                    })
                  }
                  className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    settings.lobbyOrderedAnnouncements !== false
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : 'border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  Sıralı Bildirim: {settings.lobbyOrderedAnnouncements !== false ? 'Açık' : 'Kapalı'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      moderationEnabled: settings.moderationEnabled === false,
                    })
                  }
                  className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    settings.moderationEnabled !== false
                      ? 'border-sky-500/40 bg-sky-500/10 text-sky-300'
                      : 'border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  Kötü Söz / Spam: {settings.moderationEnabled !== false ? 'Aktif' : 'Kapalı'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      autoDeleteBadMessages: settings.autoDeleteBadMessages === false,
                    })
                  }
                  className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    settings.autoDeleteBadMessages !== false
                      ? 'border-red-500/30 bg-red-500/10 text-red-300'
                      : 'border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  Oto-Sil: {settings.autoDeleteBadMessages !== false ? 'Açık' : 'Kapalı'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      autoMuteOnOffense: settings.autoMuteOnOffense === false,
                    })
                  }
                  className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    settings.autoMuteOnOffense !== false
                      ? 'border-red-500/30 bg-red-500/10 text-red-300'
                      : 'border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  Oto-Sessiz: {settings.autoMuteOnOffense !== false ? 'Açık' : 'Kapalı'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      liveDjMode: !settings.liveDjMode,
                    })
                  }
                  title="Açıkken bot lobiye '!çal / oto yayındayız' yazmaz; canlı yayıncıyı över ve sohbete katılır"
                  className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    settings.liveDjMode
                      ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                      : 'border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  Yayıncı Yayında: {settings.liveDjMode ? 'Açık' : 'Kapalı'}
                </button>
                <input
                  type="text"
                  value={settings.liveDjName || ''}
                  onChange={(e) => onUpdateSettings({ liveDjName: e.target.value })}
                  aria-label="Yayıncı Adı"
                  placeholder={
                    transmitterStatus?.stats?.serverTitle &&
                    transmitterStatus.stats.serverTitle !== settings.radyoAdi
                      ? `DJ: ${transmitterStatus.stats.serverTitle}`
                      : metarenBotNick.trim()
                      ? `Yayıncı (${metarenBotNick.trim()})`
                      : 'Yayıncı / DJ Adı'
                  }
                  className="w-36 rounded-md border border-amber-500/40 bg-[#0B0F17] px-2 py-0.5 text-[11px] text-amber-200 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      lobbyVoiceInteractionEnabled:
                        settings.lobbyVoiceInteractionEnabled === false,
                    })
                  }
                  className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    settings.lobbyVoiceInteractionEnabled !== false
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : 'border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  Sesli Etkileşim:{' '}
                  {settings.lobbyVoiceInteractionEnabled !== false ? 'Açık' : 'Kapalı'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      formattedLobbyMessages: settings.formattedLobbyMessages === false,
                    })
                  }
                  className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    settings.formattedLobbyMessages !== false
                      ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                      : 'border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  Formatlı Kutu: {settings.formattedLobbyMessages !== false ? 'Açık' : 'Kapalı'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      autoTopicStarterEnabled: settings.autoTopicStarterEnabled === false,
                    })
                  }
                  className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    settings.autoTopicStarterEnabled !== false
                      ? 'border-sky-500/40 bg-sky-500/10 text-sky-300'
                      : 'border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  Oto-Konu Aç: {settings.autoTopicStarterEnabled !== false ? 'Açık' : 'Kapalı'}
                </button>
                {onStartLobbyQuiz && (
                  <button
                    type="button"
                    onClick={onStartLobbyQuiz}
                    className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[11px] font-medium text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                  >
                    <Trophy className="h-3 w-3" />
                    Yazılı Yarışma
                  </button>
                )}
              </div>

              {/* Personality Mode & AI Engine Selector */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-300">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Kişilik:
                  </span>
                  <select
                    aria-label="Lobi Sohbet Kişilik Modu"
                    value={settings.lobbyPersonalityMode || 'otomatik'}
                    onChange={(e) =>
                      onUpdateSettings({
                        lobbyPersonalityMode: e.target.value as LobbyPersonalityMode,
                      })
                    }
                    className="rounded-md border border-amber-500/40 bg-[#0B0F17] px-2 py-1 text-[11px] font-medium text-amber-200 focus:border-amber-400 focus:outline-none cursor-pointer"
                  >
                    {LOBBY_PERSONALITY_MODES.map((mode) => (
                      <option key={mode.id} value={mode.id}>
                        {mode.label} — {mode.shortDesc}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-300">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    AI Motoru:
                  </span>
                  <select
                    aria-label="Lobi AI Motoru"
                    value={settings.lobbyAiProvider || 'auto'}
                    onChange={(e) =>
                      onUpdateSettings({
                        lobbyAiProvider: e.target.value as LobbyAiProvider,
                      })
                    }
                    className="rounded-md border border-slate-700 bg-[#0B0F17] px-2 py-1 text-[11px] font-medium text-slate-200 focus:border-amber-400 focus:outline-none cursor-pointer"
                  >
                    <option value="auto">Oto (Gemini + Groq Hızlı)</option>
                    <option value="gemini">Gemini Ücretsiz</option>
                    <option value="groq">Groq Hızlı API</option>
                  </select>
                </label>

                <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-300">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Cevap Bekleme:
                  </span>
                  <input
                    aria-label="Lobi Cevap Bekleme Süresi (sn)"
                    type="number"
                    min={1}
                    max={30}
                    value={settings.lobbyReplyDelaySec ?? 3}
                    onChange={(e) => {
                      const sec = Math.max(1, Math.min(30, Number(e.target.value) || 3));
                      const derived: 'hizli' | 'normal' | 'yavas' =
                        sec <= 1 ? 'hizli' : sec >= 4 ? 'yavas' : 'normal';
                      onUpdateSettings({
                        lobbyReplyDelaySec: sec,
                        lobbyReplySpeed: derived,
                      });
                    }}
                    className="w-12 rounded-md border border-slate-700 bg-[#0B0F17] px-1.5 py-1 text-center font-mono text-[11px] font-semibold text-emerald-300 focus:border-amber-400 focus:outline-none"
                  />
                  <span className="text-[10px] text-slate-400">sn</span>
                  <select
                    aria-label="Hızlı Süre Seçimi"
                    value={String(settings.lobbyReplyDelaySec ?? 3)}
                    onChange={(e) => {
                      const sec = Math.max(1, Math.min(30, Number(e.target.value) || 3));
                      const derived: 'hizli' | 'normal' | 'yavas' =
                        sec <= 1 ? 'hizli' : sec >= 4 ? 'yavas' : 'normal';
                      onUpdateSettings({
                        lobbyReplyDelaySec: sec,
                        lobbyReplySpeed: derived,
                      });
                    }}
                    className="rounded-md border border-slate-700 bg-[#0B0F17] px-1.5 py-1 text-[10px] font-medium text-amber-200 focus:border-amber-400 focus:outline-none cursor-pointer"
                  >
                    <option value="1">1 sn (Hızlı)</option>
                    <option value="2">2 sn</option>
                    <option value="3">3 sn (Önerilen)</option>
                    <option value="5">5 sn (Yavaş)</option>
                    <option value="8">8 sn</option>
                    <option value="12">12 sn</option>
                  </select>
                </label>
              </div>

              {/* Quick Bot Identity & Patron Control */}
              <div className="flex flex-wrap items-center gap-2 rounded-md border border-slate-800/80 bg-[#131A26]/70 px-2.5 py-1.5 text-[11px]">
                <label className="inline-flex items-center gap-1 text-slate-300">
                  <span className="text-[10px] font-semibold text-slate-400">Bot Adı:</span>
                  <input
                    type="text"
                    value={settings.lobbyBotName ?? ''}
                    onChange={(e) => onUpdateSettings({ lobbyBotName: e.target.value })}
                    placeholder="Boş = Site Nicki"
                    title="Boş bırakıldığında Okeysin'deki aktif kullanıcı nicki kullanılır"
                    className="w-28 rounded border border-slate-700 bg-[#0B0F17] px-2 py-0.5 text-[11px] text-amber-200 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                  {!(settings.lobbyBotName || '').trim() && bridgeHeartbeat?.activeNick && (
                    <span className="text-[10px] text-emerald-400">
                      (@{bridgeHeartbeat.activeNick})
                    </span>
                  )}
                </label>
                <label className="inline-flex items-center gap-1 text-slate-300">
                  <span className="text-[10px] font-semibold text-amber-400">Patron:</span>
                  <input
                    type="text"
                    value={settings.patronUsername ?? 'K3N4N'}
                    onChange={(e) =>
                      onUpdateSettings({
                        patronUsername: e.target.value.replace(/[`@<>]/g, ''),
                      })
                    }
                    placeholder="K3N4N"
                    className="w-24 rounded border border-amber-500/40 bg-[#0B0F17] px-2 py-0.5 font-mono text-[11px] text-amber-300 focus:border-amber-400 focus:outline-none"
                  />
                </label>
                <span className="text-[10px] text-slate-400">
                  Komutlar: <span className="text-slate-200">canlı yayın yap</span> ·{' '}
                  <span className="text-slate-200">sohbete ara ver</span> ·{' '}
                  <span className="text-slate-200">sohbeti başlat</span> ·{' '}
                  <span className="text-slate-200">konu aç: ...</span>
                </span>
              </div>

              {/* Entertainment Layer & Smart Topic Starter */}
              {(onStartLobbyGame || onTriggerLobbyTopic) && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Eğlence &amp; Konu:
                  </span>
                  {onStartLobbyGame && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          if (lobbyGame?.mode === 'word_chain' && onCloseLobbyGame) {
                            onCloseLobbyGame();
                          } else {
                            onStartLobbyGame('word_chain');
                          }
                        }}
                        className={`rounded border px-2 py-0.5 text-[10px] font-medium cursor-pointer ${
                          lobbyGame?.mode === 'word_chain'
                            ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                            : 'border-slate-700 bg-[#0B0F17] text-emerald-300 hover:border-emerald-500/50'
                        }`}
                      >
                        🔤 {lobbyGame?.mode === 'word_chain' ? 'Kelime Zinciri: Açık (Kapat)' : 'Kelime Zinciri Başlat'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (lobbyGame?.mode === 'word_builder' && onCloseLobbyGame) {
                            onCloseLobbyGame();
                          } else {
                            onStartLobbyGame('word_builder');
                          }
                        }}
                        className={`rounded border px-2 py-0.5 text-[10px] font-medium cursor-pointer ${
                          lobbyGame?.mode === 'word_builder'
                            ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                            : 'border-slate-700 bg-[#0B0F17] text-amber-300 hover:border-amber-500/50'
                        }`}
                      >
                        🧩 {lobbyGame?.mode === 'word_builder' ? 'Kelime Üretme: Açık (Kapat)' : 'Kelime Üretme Başlat'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartLobbyGame('would_you_rather')}
                        className="rounded border border-slate-700 bg-[#0B0F17] px-2 py-0.5 text-[10px] font-medium text-sky-300 hover:border-sky-500/50 cursor-pointer"
                      >
                        ⚖️ İkili Tercih
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartLobbyGame('truth_or_dare')}
                        className="rounded border border-slate-700 bg-[#0B0F17] px-2 py-0.5 text-[10px] font-medium text-amber-300 hover:border-amber-500/50 cursor-pointer"
                      >
                        🎯 Doğruluk / Cesaret
                      </button>
                    </>
                  )}
                  {onTriggerLobbyTopic && (
                    <button
                      type="button"
                      disabled={isLobbyAiReplying}
                      onClick={onTriggerLobbyTopic}
                      className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300 hover:bg-amber-500/20 disabled:opacity-40 cursor-pointer"
                    >
                      💬 Konu Aç &amp; Çek
                    </button>
                  )}
                  {onTriggerSilenceReengagement && (
                    <button
                      type="button"
                      disabled={isLobbyAiReplying}
                      onClick={onTriggerSilenceReengagement}
                      title="Lobideki sessizliği doğal bir insan sohbet konusuyla kırar; oyun moduna otomatik geçmez"
                      className="rounded border border-violet-500/40 bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold text-violet-300 hover:bg-violet-500/20 disabled:opacity-40 cursor-pointer"
                    >
                      💬 Sessizlik Konusu Aç
                    </button>
                  )}
                  {onRecordTournamentOutcome && (
                    <button
                      type="button"
                      onClick={() => setShowQuickScoreForm((v) => !v)}
                      title="Masa kazananını kutla, kaybedene esprili teselli yolla ve skor tablosunu güncelle"
                      className={`rounded border px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                        showQuickScoreForm
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                      }`}
                    >
                      🏆 Masa Skoru İşle
                    </button>
                  )}
                  {onRunLobbyModule && (
                    <>
                      <button
                        type="button"
                        onClick={() => onRunLobbyModule('!şiir')}
                        className="rounded border border-rose-500/40 bg-rose-500/10 px-2 py-0.5 text-[10px] font-medium text-rose-200 hover:bg-rose-500/20 cursor-pointer"
                      >
                        📜 Şiir/Mani
                      </button>
                      <button
                        type="button"
                        onClick={() => onRunLobbyModule('!çay')}
                        className="rounded border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-200 hover:bg-amber-500/20 cursor-pointer"
                      >
                        ☕ Çay İkramı
                      </button>
                      <button
                        type="button"
                        onClick={() => onRunLobbyModule('!gününsözü')}
                        className="rounded border border-sky-500/35 bg-sky-500/10 px-2 py-0.5 text-[10px] font-medium text-sky-200 hover:bg-sky-500/20 cursor-pointer"
                      >
                        🌙 Günün Sözü
                      </button>
                      <button
                        type="button"
                        onClick={() => onRunLobbyModule('!kapak')}
                        className="rounded border border-slate-700 bg-[#0B0F17] px-2 py-0.5 text-[10px] font-medium text-slate-200 hover:border-amber-500/50 cursor-pointer"
                      >
                        😎 Tatlı Kapak
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* Lobby Silence, Sentiment & Broadcast Phase Status */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-800 bg-[#0B0F17] px-2.5 py-1 text-[10px] text-slate-400">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  {lobbySilenceAnalysis && (
                    <span className="inline-flex items-center gap-1 truncate">
                      <Clock
                        className={`h-3 w-3 shrink-0 ${
                          lobbySilenceAnalysis.isSilent ? 'text-amber-400' : 'text-slate-500'
                        }`}
                      />
                      Sessizlik:{' '}
                      <strong
                        className={
                          lobbySilenceAnalysis.isSilent ? 'text-amber-300' : 'text-slate-200'
                        }
                      >
                        {lobbySilenceAnalysis.lastInteractionAtMs
                          ? lobbySilenceAnalysis.silentDurationLabel
                          : 'Bekleniyor'}
                      </strong>{' '}
                      / 3 dk
                    </span>
                  )}
                  {lobbySentiment && (
                    <span
                      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-medium ${
                        lobbySentiment.mood === 'positive'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : lobbySentiment.mood === 'negative'
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      Duygu:{' '}
                      {lobbySentiment.mood === 'positive'
                        ? 'Pozitif'
                        : lobbySentiment.mood === 'negative'
                        ? 'Durgun / Moral'
                        : 'Nötr'}{' '}
                      ({lobbySentiment.toneLabel})
                    </span>
                  )}
                </div>
                <span className="font-mono text-[10px] text-slate-400 shrink-0">
                  {settings.liveDjMode ||
                  (transmitterStatus?.stats?.online &&
                    transmitterStatus?.stats?.autodjActive === false)
                    ? `🎙️ Canlı DJ: ${
                        settings.liveDjName?.trim() ||
                        transmitterStatus?.stats?.serverTitle ||
                        'Aktif'
                      }`
                    : isPlaying || transmitterStatus?.state === 'live' || transmitterStatus?.stats?.online
                    ? '🎶 Oto Müzik + Sohbet'
                    : '💬 Yalnızca Sohbet Botu'}
                </span>
              </div>

              {/* Recent Tracked Tournament Pairings & Match Scores */}
              {(tournamentEvents.length > 0 || (showQuickScoreForm && onRecordTournamentOutcome)) && (
                <div className="flex flex-col gap-1.5 rounded-md border border-amber-500/25 bg-amber-500/5 px-2.5 py-2 text-[10px] text-slate-300">
                  <div className="flex items-center justify-between font-semibold text-amber-300">
                    <span className="inline-flex items-center gap-1">
                      <Trophy className="h-3 w-3" />
                      Turnuva &amp; Maç Takibi ({tournamentEvents.length})
                    </span>
                    <span className="text-[9px] font-normal text-slate-400">
                      Kazanan +5p · Kaybeden +1p teselli
                    </span>
                  </div>
                  {showQuickScoreForm && onRecordTournamentOutcome && (
                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-4 pt-1">
                      <input
                        type="text"
                        value={scoreWinner}
                        onChange={(e) => setScoreWinner(e.target.value)}
                        placeholder="Kazanan (ör. Ahmet)"
                        className="rounded border border-slate-700 bg-[#0B0F17] px-2 py-1 text-[10px] text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={scoreLoser}
                        onChange={(e) => setScoreLoser(e.target.value)}
                        placeholder="Kaybeden (ör. Mehmet)"
                        className="rounded border border-slate-700 bg-[#0B0F17] px-2 py-1 text-[10px] text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={scoreNote}
                        onChange={(e) => setScoreNote(e.target.value)}
                        placeholder="Masa/Skor (isteğe bağlı)"
                        className="rounded border border-slate-700 bg-[#0B0F17] px-2 py-1 text-[10px] text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={!scoreWinner.trim()}
                        onClick={() => {
                          const w = scoreWinner.trim();
                          if (!w) return;
                          const rawNote = scoreNote.trim();
                          const tableMatch = rawNote.match(/\b(masa\s*#?\d{1,3})\b/i);
                          const tableTag = tableMatch ? tableMatch[1] : undefined;
                          const scoreSummary = rawNote
                            .replace(/\bmasa\s*#?\d{1,3}\b[·\-:\s]*/i, '')
                            .trim();
                          onRecordTournamentOutcome({
                            winner: w,
                            loser: scoreLoser.trim() || undefined,
                            tableTag,
                            scoreSummary: scoreSummary || undefined,
                          });
                          setScoreWinner('');
                          setScoreLoser('');
                          setScoreNote('');
                          setShowQuickScoreForm(false);
                        }}
                        className="rounded bg-amber-500 px-2 py-1 text-[10px] font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer"
                      >
                        Tebrik &amp; Skor İşle
                      </button>
                    </div>
                  )}
                  {tournamentEvents.length > 0 && (
                    <div className="space-y-0.5">
                      {tournamentEvents.slice(0, 3).map((ev) => (
                        <div key={ev.id} className="truncate text-[10px] text-slate-300">
                          <span className="font-mono text-slate-500">[{ev.timestamp}]</span>{' '}
                          {ev.kind === 'match_result' ? (
                            <span>
                              🏆 <strong className="text-emerald-300">@{ev.winner}</strong> (+5p)
                              {ev.scoreSummary ? ` (${ev.scoreSummary})` : ''}
                              {ev.loser ? ` · @${ev.loser} (+1p teselli)` : ''}
                            </span>
                          ) : (
                            <span>
                              ⚔️ Eşleşme: <strong className="text-sky-300">{ev.players.join(' vs ')}</strong>
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Active Lobby Entertainment Game Status */}
              {lobbyGame && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] text-emerald-200">
                  <div className="min-w-0 flex-1 truncate">
                    <strong className="text-emerald-300">{lobbyGame.title}:</strong>{' '}
                    {lobbyGame.mode === 'word_chain'
                      ? `"${lobbyGame.currentWord}" → Harf [${lobbyGame.expectedLetter?.toUpperCase()}] (Tur ${lobbyGame.round})`
                      : lobbyGame.mode === 'word_builder'
                      ? `Harfler: [${(lobbyGame.availableLetters || []).join(' ')}] · Bulunan: ${lobbyGame.foundWords?.length || 0}/4 (Tur ${lobbyGame.round})`
                      : lobbyGame.mode === 'would_you_rather'
                      ? `1️⃣ (${lobbyGame.votesA?.length || 0} oy) vs 2️⃣ (${lobbyGame.votesB?.length || 0} oy)`
                      : lobbyGame.prompt}
                    {lobbyGame.sessionScores && Object.keys(lobbyGame.sessionScores).length > 0 && (
                      <span className="ml-2 text-[10px] text-amber-300">
                        · Lider:{' '}
                        {Object.entries(lobbyGame.sessionScores)
                          .sort((a, b) => b[1] - a[1])
                          .slice(0, 1)
                          .map(([u, p]) => `${u} (${p}p)`)
                          .join('')}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {lobbyGame.mode === 'word_builder' && onStartLobbyGame && (
                      <button
                        type="button"
                        onClick={() => onStartLobbyGame('word_builder')}
                        className="rounded border border-amber-500/40 bg-[#0B0F17] px-1.5 py-0.5 text-[10px] text-amber-300 hover:text-amber-200 cursor-pointer"
                      >
                        Yeni Harfler
                      </button>
                    )}
                    {onCloseLobbyGame && (
                      <button
                        type="button"
                        onClick={onCloseLobbyGame}
                        className="rounded border border-red-500/40 bg-[#0B0F17] px-1.5 py-0.5 text-[10px] text-red-300 hover:text-white cursor-pointer"
                      >
                        Oyunu Kapat (!kelimedur)
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Expandable Moderation Rules & Muted Users Drawer */}
            {showModConfig && (
              <div className="space-y-2.5 rounded-lg border border-slate-800 bg-[#131A26] p-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-200">
                    Sessize Alma Süresi (Yayını Kesmeden)
                  </span>
                  <div className="flex items-center gap-1">
                    {([5, 10, 30, 0] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => onUpdateSettings({ muteDurationMinutes: m })}
                        className={`rounded border px-2 py-0.5 text-[11px] cursor-pointer ${
                          (settings.muteDurationMinutes ?? 10) === m
                            ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                            : 'border-slate-700 bg-[#0B0F17] text-slate-400'
                        }`}
                      >
                        {m === 0 ? 'Kalıcı' : `${m} dk`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Profanity Words */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <input
                    type="text"
                    value={newBannedWord}
                    onChange={(e) => setNewBannedWord(e.target.value)}
                    placeholder="Özel yasaklı kelime ekle..."
                    className="flex-1 rounded border border-slate-800 bg-[#0B0F17] px-2.5 py-1 text-[11px] text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const clean = newBannedWord.trim().toLowerCase();
                      if (!clean) return;
                      const current = settings.profanityWords || [];
                      if (!current.includes(clean)) {
                        onUpdateSettings({ profanityWords: [...current, clean] });
                      }
                      setNewBannedWord('');
                    }}
                    className="rounded bg-slate-700 px-2.5 py-1 text-[11px] text-slate-100 hover:bg-slate-600 cursor-pointer"
                  >
                    Kelime Ekle
                  </button>
                </div>
                {(settings.profanityWords || []).length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {(settings.profanityWords || []).map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() =>
                          onUpdateSettings({
                            profanityWords: (settings.profanityWords || []).filter((x) => x !== w),
                          })
                        }
                        className="rounded border border-red-500/30 bg-red-500/10 px-1.5 py-0.5 text-[10px] text-red-300 hover:bg-red-500/20 cursor-pointer"
                      >
                        {w} ×
                      </button>
                    ))}
                  </div>
                )}

                {/* Active Muted Users */}
                <div>
                  <div className="mb-1 text-[11px] font-semibold text-slate-300">
                    Sessize Alınan Kullanıcılar
                  </div>
                  {Object.values(mutedUsers).filter((m) =>
                    Boolean(isUserCurrentlyMuted(mutedUsers, m.name))
                  ).length === 0 ? (
                    <p className="text-[11px] text-slate-500">Şu an sessize alınmış kullanıcı yok.</p>
                  ) : (
                    <div className="space-y-1">
                      {Object.values(mutedUsers)
                        .filter((m) => Boolean(isUserCurrentlyMuted(mutedUsers, m.name)))
                        .map((m) => (
                          <div
                            key={m.normalizedKey}
                            className="flex items-center justify-between gap-2 rounded border border-slate-800 bg-[#0B0F17] px-2 py-1 text-[11px]"
                          >
                            <div className="min-w-0 flex-1 truncate text-slate-200">
                              <strong className="text-red-300">@{m.name}</strong> ·{' '}
                              <span className="text-slate-400">
                                {m.reason === 'profanity'
                                  ? 'Kötü söz'
                                  : m.reason === 'spam'
                                  ? 'Spam'
                                  : 'Manuel'}
                              </span>{' '}
                              · <span className="text-amber-400">{formatMuteRemaining(m)}</span>
                            </div>
                            {onUnmuteUser && (
                              <button
                                type="button"
                                onClick={() => onUnmuteUser(m.normalizedKey)}
                                className="rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-300 hover:bg-emerald-500/20 cursor-pointer shrink-0"
                              >
                                Sesi Aç
                              </button>
                            )}
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                {/* Recent Moderation Events */}
                {moderationLog.length > 0 && (
                  <div className="border-t border-slate-800 pt-1.5">
                    <div className="mb-1 text-[10px] font-semibold text-slate-400">
                      Son Moderasyon İşlemleri
                    </div>
                    <div className="space-y-0.5">
                      {moderationLog.slice(0, 4).map((ev) => (
                        <div key={ev.id} className="truncate text-[10px] text-slate-400">
                          <span className="font-mono text-slate-500">[{ev.timestamp}]</span>{' '}
                          <strong className="text-red-300">@{ev.user}</strong> · {ev.detail}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Direct Bot Identity OR Global Announcement Sender to Okeysin Lobby */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!directLobbyText.trim() || !onSendDirectLobbyReply) return;
                const raw = directLobbyText.trim();
                if (lobbySendMode === 'global') {
                  const globalText = raw.startsWith('[') || raw.startsWith('📢')
                    ? raw
                    : `📢 [${settings.radyoAdi}] ${raw}`;
                  await onSendDirectLobbyReply(globalText, undefined, 'global_announce');
                  setLobbySendStatus('Global anons lobiye gönderildi ✓');
                } else {
                  const cleanTarget = directLobbyTarget.trim().replace(/^@+/, '');
                  const botTag =
                    settings.lobbyBotName?.trim() || bridgeHeartbeat?.activeNick?.trim() || '';
                  const formatted = cleanTarget
                    ? raw.startsWith('@')
                      ? raw
                      : `@${cleanTarget} ${raw}`
                    : raw.startsWith('[') || !botTag
                    ? raw
                    : `[${botTag}] ${raw}`;
                  await onSendDirectLobbyReply(formatted, cleanTarget || undefined, 'manual_lobby');
                  setLobbySendStatus(
                    cleanTarget
                      ? `@${cleanTarget} etiketli bot mesajı gönderildi ✓`
                      : 'Bot kimliğiyle lobiye gönderildi ✓'
                  );
                }
                setDirectLobbyText('');
                window.setTimeout(() => setLobbySendStatus(null), 3000);
              }}
              className="flex flex-col gap-2 rounded-lg border border-amber-500/30 bg-[#131A26] p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex items-center gap-1 rounded-md bg-[#0B0F17] p-0.5">
                  <button
                    type="button"
                    onClick={() => setLobbySendMode('mention')}
                    className={`rounded px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                      lobbySendMode === 'mention'
                        ? 'bg-slate-800 text-amber-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Bot Kimliğiyle
                  </button>
                  <button
                    type="button"
                    onClick={() => setLobbySendMode('global')}
                    className={`rounded px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                      lobbySendMode === 'global'
                        ? 'bg-slate-800 text-emerald-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Global Anons
                  </button>
                </div>
                <span className="text-[10px] text-slate-400">
                  Lobiye doğrudan mesaj gönderir
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {lobbySendMode === 'mention' && (
                  <input
                    type="text"
                    value={directLobbyTarget}
                    onChange={(e) => setDirectLobbyTarget(e.target.value)}
                    placeholder="@Nick (isteğe bağlı)"
                    className="w-28 rounded-md border border-slate-800 bg-[#0B0F17] px-2.5 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                )}
                <input
                  type="text"
                  value={directLobbyText}
                  onChange={(e) => setDirectLobbyText(e.target.value)}
                  placeholder={
                    lobbySendMode === 'global'
                      ? 'Lobiye global anons metni yazın...'
                      : 'Lobiye bot kimliğiyle mesaj yazın...'
                  }
                  className="min-w-[160px] flex-1 rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!directLobbyText.trim() || !onSendDirectLobbyReply}
                  className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                >
                  <Send className="h-3.5 w-3.5" />
                  Gönder
                </button>
                {onAiReplyToLobby && (
                  <button
                    type="button"
                    disabled={isLobbyAiReplying}
                    onClick={() =>
                      void onAiReplyToLobby({
                        targetUser:
                          lobbySendMode === 'global' ? 'Lobi' : directLobbyTarget.trim() || 'Lobi',
                        message:
                          directLobbyText.trim() ||
                          'Lobideki tüm dostlara enerji veren kısa bir selam ve sohbet aç.',
                        speakOnAir: true,
                        mode: 'manual_shoutout',
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/10 px-2.5 py-2 text-[11px] font-medium text-amber-300 hover:bg-amber-500/20 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="h-3 w-3" />
                    {isLobbyAiReplying ? 'Yazıyor...' : 'AI Yaz + Anons'}
                  </button>
                )}
              </div>

              {lobbySendStatus && (
                <div className="text-[11px] font-medium text-emerald-400">{lobbySendStatus}</div>
              )}

              {/* Quick One-Click Broadcast / Global Presets */}
              {onSendDirectLobbyReply && (
                <div className="flex flex-wrap items-center gap-1 pt-0.5">
                  {(
                    [
                      ...(settings.liveDjMode ||
                      (transmitterStatus?.stats?.online &&
                        transmitterStatus?.stats?.autodjActive === false)
                        ? []
                        : [
                            {
                              label: 'İstek Alınır',
                              text: `🎙️ [${settings.radyoAdi}] Şarkı istekleriniz için "!çal Sanatçı - Şarkı" yazabilirsiniz!`,
                            },
                          ]),
                      {
                        label: 'Sıra / Çalan',
                        text: currentTrack
                          ? `🎧 [${settings.radyoAdi}] Şu an yayında: "${currentTrack.sanatci} - ${currentTrack.sarkiAdi}" · Sırada ${queue.length} parça var!`
                          : `🎧 [${settings.radyoAdi}] Canlı yayınımız aktif, iyi oyunlar dileriz!`,
                      },
                      {
                        label: 'Sıra & Yayın Akışı',
                        text: (() => {
                          const liveHuman = Boolean(
                            settings.liveDjMode ||
                              (transmitterStatus?.stats?.online &&
                                transmitterStatus?.stats?.autodjActive === false)
                          );
                          const nowText = currentTrack
                            ? `Yayında: "${currentTrack.sanatci} - ${currentTrack.sarkiAdi}"`
                            : 'Canlı yayın hazır';
                          const nextText =
                            queue.length > 0
                              ? `Sıra: ${queue
                                  .slice(0, 3)
                                  .map(
                                    (q, idx) =>
                                      `${idx + 1}. ${q.sanatci ? `${q.sanatci} - ` : ''}${q.sarkiAdi}`
                                  )
                                  .join(' · ')}`
                              : liveHuman
                              ? 'Canlı yayıncı yayında'
                              : 'Sıra boş (!çal Şarkı)';
                          return `📢 [YAYIN AKIŞI] ${nowText} | ${nextText}`;
                        })(),
                      },
                      {
                        label: 'Lobi Test Mesajı',
                        text: `✅ [${settings.radyoAdi}] Lobi bağlantı testi — iyi dinlemeler!`,
                      },
                    ] as const
                  ).map((qbtn) => (
                    <button
                      key={qbtn.label}
                      type="button"
                      onClick={() =>
                        void onSendDirectLobbyReply(qbtn.text, undefined, 'quick_global')
                      }
                      className="rounded border border-slate-700/80 bg-[#0B0F17] px-2 py-0.5 text-[10px] text-slate-300 hover:border-amber-500/50 hover:text-amber-300 cursor-pointer"
                    >
                      {qbtn.label}
                    </button>
                  ))}
                </div>
              )}
            </form>

            {/* Recognized Listener Profiles (Memory) */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-300">
                <span>Tanınan Dinleyiciler (Hafıza)</span>
                <span className="font-mono tabular-nums text-slate-500">
                  {Object.keys(listenerProfiles).length} kişi
                </span>
              </div>
              {Object.keys(listenerProfiles).length === 0 ? (
                <p className="rounded-md border border-slate-800/70 bg-[#131A26]/60 px-3 py-2 text-xs text-slate-500">
                  Lobiden mesaj veya şarkı isteği geldikçe dinleyiciler burada puan ve tercihleriyle tanınır.
                </p>
              ) : (
                <>
                  {(() => {
                    const graph = buildSocialInteractionGraph(listenerProfiles);
                    if (graph.topPairs.length === 0 && graph.tableClusters.length === 0) return null;
                    return (
                      <div className="mb-1.5 rounded-md border border-sky-500/20 bg-sky-500/5 px-2.5 py-1.5 text-[10px] text-sky-200/90">
                        <span className="font-semibold text-sky-300">Hafıza Haritası:</span>{' '}
                        {graph.summaryText}
                      </div>
                    );
                  })()}
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {Object.values(listenerProfiles)
                    .sort(
                      (a, b) => b.points - a.points || b.lastSeenAt.localeCompare(a.lastSeenAt)
                    )
                    .slice(0, 6)
                    .map((p) => {
                      const rank =
                        p.points >= 50
                          ? 'Efsane'
                          : p.points >= 25
                          ? 'Altın'
                          : p.points >= 10
                          ? 'Müdavim'
                          : 'Yeni';
                      const isMuted = Boolean(isUserCurrentlyMuted(mutedUsers, p.name));
                      return (
                        <div
                          key={p.normalizedKey}
                          className="flex flex-col justify-between gap-1 rounded-md border border-slate-800 bg-[#131A26] p-2 text-[11px]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate font-semibold text-slate-100">
                              @{p.name}{' '}
                              {isMuted && (
                                <span className="text-[10px] text-red-400">(Sessiz)</span>
                              )}
                            </span>
                            <span className="font-mono tabular-nums text-amber-400 shrink-0">
                              {rank} · {p.points}p
                            </span>
                          </div>
                          <div className="truncate text-slate-400">
                            {p.tableTag ? `${p.tableTag} · ` : ''}
                            {p.recentSongs[0]
                              ? `Son istek: ${p.recentSongs[0]}`
                              : `Sohbet: ${p.chatCount} · İstek: ${p.requestCount}`}
                          </div>
                          {p.interactedWith && Object.keys(p.interactedWith).length > 0 && (
                            <div className="truncate text-[10px] text-sky-300/90">
                              İkili Etkileşim:{' '}
                              {Object.entries(p.interactedWith)
                                .sort((a, b) => b[1] - a[1])
                                .slice(0, 2)
                                .map(([name, cnt]) => `${name} (${cnt}x)`)
                                .join(', ')}
                            </div>
                          )}
                          {((p.rememberedFacts && p.rememberedFacts.length > 0) ||
                            (p.favoriteGenres && p.favoriteGenres.length > 0)) && (
                            <div className="truncate text-[10px] text-amber-300/90">
                              Hafıza:{' '}
                              {[
                                ...(p.rememberedFacts || []).slice(0, 2),
                                ...(p.favoriteGenres || []).slice(0, 2),
                              ].join(' · ')}
                            </div>
                          )}
                          {p.aiNote && (
                            <div className="truncate text-[10px] text-emerald-300/90">
                              Not: {p.aiNote}
                            </div>
                          )}
                          <div className="mt-1 flex flex-wrap items-center gap-1">
                            {onAiReplyToLobby && (
                              <>
                                <button
                                  type="button"
                                  disabled={isLobbyAiReplying}
                                  onClick={() =>
                                    void onAiReplyToLobby({
                                      targetUser: p.name,
                                      message: p.recentTopics[0] || 'Nasılsın, keyifler nasıl?',
                                      speakOnAir: false,
                                      mode: 'welcome_back',
                                    })
                                  }
                                  className="rounded border border-slate-700 bg-[#0B0F17] px-2 py-0.5 text-[10px] text-slate-200 hover:border-amber-500/50 hover:text-amber-300 cursor-pointer"
                                >
                                  @Selamla
                                </button>
                                <button
                                  type="button"
                                  disabled={isLobbyAiReplying}
                                  onClick={() =>
                                    void onAiReplyToLobby({
                                      targetUser: p.name,
                                      message: p.recentTopics[0] || 'Yayına hoş geldin!',
                                      speakOnAir: true,
                                      mode: 'welcome_back',
                                    })
                                  }
                                  className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                                >
                                  Sesli Selamla
                                </button>
                              </>
                            )}
                            {isMuted && onUnmuteUser ? (
                              <button
                                type="button"
                                onClick={() => onUnmuteUser(p.normalizedKey)}
                                className="rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
                              >
                                Sesi Aç
                              </button>
                            ) : (
                              onMuteUser && (
                                <button
                                  type="button"
                                  onClick={() => onMuteUser(p.name)}
                                  className="rounded border border-red-500/30 bg-red-500/10 px-1.5 py-0.5 text-[10px] text-red-300 hover:bg-red-500/20 cursor-pointer"
                                >
                                  Sustur
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Live Lobby Chat Messages */}
            <div className="flex-1 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
                <span>Canlı Lobi Sohbeti</span>
                <span className="font-mono tabular-nums text-slate-500">
                  {lobbyChatFeed.length} mesaj
                </span>
              </div>
              {lobbyChatFeed.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-500">
                  Sunucu Direkt WS veya Tampermonkey v3.4 köprüsü bağlandığında Okeysin sohbet mesajları ve{' '}
                  @{settings.lobbyBotName?.trim() || bridgeHeartbeat?.activeNick || 'SiteNick'} komutları anlık burada akar.
                </p>
              ) : (
                lobbyChatFeed.slice(0, 14).map((msg) => (
                  <div
                    key={msg.id}
                    className="flex items-start justify-between gap-2 rounded-md border border-slate-800/70 bg-[#131A26]/70 px-2.5 py-2 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-mono tabular-nums text-[10px] text-slate-500">
                        [{msg.timestamp}]
                      </span>{' '}
                      <strong className="text-sky-300">{msg.user}:</strong>{' '}
                      <span className="text-slate-200 break-words">{msg.text}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {onAiReplyToLobby && (
                        <>
                          <button
                            type="button"
                            disabled={isLobbyAiReplying}
                            onClick={() =>
                              void onAiReplyToLobby({
                                targetUser: msg.user,
                                message: msg.text,
                                speakOnAir: false,
                                mode: 'chat_reply',
                              })
                            }
                            className="rounded border border-slate-700 bg-[#0B0F17] px-2 py-0.5 text-[10px] text-amber-300 hover:border-amber-500/60 cursor-pointer"
                          >
                            AI Yanıt
                          </button>
                          <button
                            type="button"
                            disabled={isLobbyAiReplying}
                            onClick={() =>
                              void onAiReplyToLobby({
                                targetUser: msg.user,
                                message: msg.text,
                                speakOnAir: true,
                                mode: 'chat_reply',
                              })
                            }
                            className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                          >
                            Anons
                          </button>
                        </>
                      )}
                      {onDeleteLobbyMessage && (
                        <>
                          <button
                            type="button"
                            title="Mesajı sil"
                            onClick={() => onDeleteLobbyMessage(msg, false)}
                            className="rounded border border-slate-700 bg-[#0B0F17] px-1.5 py-0.5 text-[10px] text-slate-300 hover:border-red-500/50 hover:text-red-300 cursor-pointer"
                          >
                            Sil
                          </button>
                          <button
                            type="button"
                            title="Mesajı sil ve kullanıcıyı sessize al"
                            onClick={() => onDeleteLobbyMessage(msg, true)}
                            className="inline-flex items-center gap-0.5 rounded border border-red-500/30 bg-red-500/10 px-1.5 py-0.5 text-[10px] text-red-300 hover:bg-red-500/20 cursor-pointer"
                          >
                            <VolumeX className="h-2.5 w-2.5" />
                            Sustur
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Outgoing Bot Replies Sent to Okeysin */}
            {lobbyReplies.length > 0 && (
              <div className="border-t border-slate-800 pt-2">
                <div className="mb-1.5 text-[11px] font-semibold text-emerald-400">
                  Lobiye Gönderilen Formatlı @Yanıtlar &amp; Duyurular ({lobbyReplies.length})
                </div>
                <div className="space-y-1.5">
                  {lobbyReplies.slice(0, 5).map((r) => (
                    <div
                      key={r.id}
                      className="rounded border border-slate-800/80 bg-[#0B0F17] px-2.5 py-1.5 font-mono text-[11px] leading-snug text-slate-300 whitespace-pre-wrap break-words"
                    >
                      <span className="text-emerald-400">→</span> {r.text}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 flex-1 space-y-2 overflow-y-auto rounded-lg border border-slate-800/80 bg-[#0B0F17] p-3.5 font-mono text-xs min-h-[300px]">
            {filteredLogs.length === 0 ? (
              <p className="py-8 text-center font-sans text-slate-500">
                Bu filtrede henüz kayıt yok.
              </p>
            ) : (
              filteredLogs.map((entry) => (
                <div key={entry.id} className="leading-relaxed break-words">
                  <span className="tabular-nums text-slate-500">[{entry.timestamp}]</span>{' '}
                  <span className={`font-semibold ${levelTextClass(entry.level)}`}>
                    [{entry.level}]
                  </span>{' '}
                  <span className="text-slate-200 whitespace-pre-wrap">{entry.message}</span>
                </div>
              ))
            )}
          </div>
        )}

        {/* Chat / Command Simulator Input (shown on console tabs; Lobi tab uses its own direct sender above) */}
        {logFilter !== 'LOBI' && (
          <form onSubmit={handleChatSubmit} className="mt-4 flex items-center gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="!çal Şarkı · armağan Kişi | Şarkı · mesaj Not · burç · fal · !sıra"
              className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!chatInput.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              Gönder
            </button>
          </form>
        )}
      </aside>
    </div>
  );
}
