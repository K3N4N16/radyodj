import { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Headphones,
  ListMusic,
  Loader2,
  Megaphone,
  Pause,
  Play,
  Plus,
  Radio,
  Repeat,
  Repeat1,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Square,
  Timer,
  Trash2,
  Volume2,
  ArrowRight,
  CalendarClock,
  FolderPlus,
  ShieldCheck,
  Music2,
} from 'lucide-react';
import {
  PlaylistEntry,
  RadioPlaylist,
  SpotifyPlayerConfig,
  SpotifyRepeatMode,
  SpotifySavedPlaylist,
  TimedBroadcastAfterAction,
  TimedBroadcastConfig,
} from '../types/radio';
import {
  computeTotalDurationSec,
  formatCountdownSeconds,
  formatTotalDurationLabel,
  isSpotifyUrl,
} from '../utils/spotifyHelpers';

export interface SpotifyPlayerViewProps {
  playlists: SpotifySavedPlaylist[];
  activePlaylistId: string;
  config: SpotifyPlayerConfig;
  timedConfig: TimedBroadcastConfig;
  isLoading: boolean;
  isSpotifySessionActive: boolean;
  currentTrack: {
    uid: string;
    sanatci: string;
    sarkiAdi: string;
    baslik: string;
    sure: string;
    thumbnail?: string;
    directAudioSource?: string;
    playlistId?: string;
    playlistEntryUid?: string;
  } | null;
  isPlaying: boolean;
  isAnnouncing: boolean;
  isTransmitterLive: boolean;
  elapsedSeconds: number;
  totalSeconds: number;
  musicVolume: number;
  stationName: string;
  studioPlaylists: RadioPlaylist[];
  onLoadSpotifyUrl: (url: string, customName: string, playNow: boolean) => Promise<void>;
  onSelectPlaylist: (id: string) => void;
  onDeletePlaylist: (id: string) => void;
  onRemoveTrack: (playlistId: string, trackUid: string) => void;
  onRemoveTracksBulk?: (playlistId: string, trackUids: string[]) => void;
  onRemoveDuplicates?: (playlistId: string) => void;
  onPlayPlaylist: (playlistId: string, startIndex?: number) => void;
  onPlayTrackNow: (playlistId: string, trackUid: string) => void;
  onPlayNextTrack: (playlistId: string, trackUid: string) => void;
  onQueueTrack: (entry: PlaylistEntry) => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onStop: () => void;
  onShuffleNow: () => void;
  onUpdateConfig: (patch: Partial<SpotifyPlayerConfig>) => void;
  onUpdateTimedConfig: (patch: Partial<TimedBroadcastConfig>) => void;
  onStartTimedBroadcast: () => void;
  onCancelTimedBroadcast: () => void;
  onTransferToStudioPlaylist: (playlistId: string) => void;
  onBindToProgramSlot: (playlistId: string) => void;
  onChangeVolume: (vol: number) => void;
  errorMsg?: string | null;
}

const DURATION_PRESETS = [15, 30, 45, 60, 90, 120];
const ANNOUNCE_INTERVAL_OPTIONS = [
  { value: 0, label: 'Kapalı' },
  { value: 1, label: 'Her şarkıda' },
  { value: 2, label: '2 şarkıda bir' },
  { value: 3, label: '3 şarkıda bir' },
  { value: 5, label: '5 şarkıda bir' },
];

export function SpotifyPlayerView({
  playlists,
  activePlaylistId,
  config,
  timedConfig,
  isLoading,
  isSpotifySessionActive,
  currentTrack,
  isPlaying,
  isAnnouncing,
  isTransmitterLive,
  elapsedSeconds,
  totalSeconds,
  musicVolume,
  stationName,
  onLoadSpotifyUrl,
  onSelectPlaylist,
  onDeletePlaylist,
  onRemoveTrack,
  onRemoveTracksBulk,
  onRemoveDuplicates,
  onPlayPlaylist,
  onPlayTrackNow,
  onPlayNextTrack,
  onQueueTrack,
  onTogglePlay,
  onNext,
  onPrev,
  onStop,
  onShuffleNow,
  onUpdateConfig,
  onUpdateTimedConfig,
  onStartTimedBroadcast,
  onCancelTimedBroadcast,
  onTransferToStudioPlaylist,
  onBindToProgramSlot,
  onChangeVolume,
  errorMsg,
}: SpotifyPlayerViewProps) {
  const [urlInput, setUrlInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUids, setSelectedUids] = useState<Set<string>>(() => new Set());
  const [nowTick, setNowTick] = useState(() => Date.now());

  useEffect(() => {
    setSelectedUids(new Set());
  }, [activePlaylistId]);

  useEffect(() => {
    if (!timedConfig.enabled || !timedConfig.endsAtMs) return;
    const id = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [timedConfig.enabled, timedConfig.endsAtMs]);

  const activePlaylist = useMemo(
    () => playlists.find((p) => p.id === activePlaylistId) || playlists[0] || null,
    [playlists, activePlaylistId]
  );

  const filteredTracks = useMemo(() => {
    if (!activePlaylist) return [];
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    if (!q) return activePlaylist.tracks;
    return activePlaylist.tracks.filter(
      (t) =>
        `${t.sanatci || ''} ${t.sarkiAdi || ''} ${t.baslik || ''}`
          .toLocaleLowerCase('tr-TR')
          .includes(q)
    );
  }, [activePlaylist, searchQuery]);

  const totalSec = useMemo(
    () => (activePlaylist ? computeTotalDurationSec(activePlaylist.tracks) : 0),
    [activePlaylist]
  );

  const avgSec = useMemo(() => {
    if (!activePlaylist || activePlaylist.tracks.length === 0) return 0;
    return Math.round(totalSec / activePlaylist.tracks.length);
  }, [activePlaylist, totalSec]);

  const countdownSec = useMemo(() => {
    if (!timedConfig.enabled || !timedConfig.endsAtMs) return null;
    return Math.max(0, Math.floor((timedConfig.endsAtMs - nowTick) / 1000));
  }, [timedConfig.enabled, timedConfig.endsAtMs, nowTick]);

  const handleSubmit = async (playNow: boolean) => {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setLocalError('Lütfen bir Spotify çalma listesi, albüm veya şarkı URL’si yapıştırın.');
      return;
    }
    if (!isSpotifyUrl(trimmed)) {
      setLocalError(
        'Geçerli bir Spotify bağlantısı girin (örn. https://open.spotify.com/playlist/...).'
      );
      return;
    }
    setLocalError(null);
    await onLoadSpotifyUrl(trimmed, nameInput.trim(), playNow);
    setUrlInput('');
    setNameInput('');
  };

  const cycleRepeatMode = () => {
    const next: SpotifyRepeatMode =
      config.repeatMode === 'none'
        ? 'list'
        : config.repeatMode === 'list'
          ? 'track'
          : 'none';
    onUpdateConfig({ repeatMode: next });
  };

  const progressPct =
    totalSeconds > 0 ? Math.min(100, Math.max(0, (elapsedSeconds / totalSeconds) * 100)) : 0;

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-5 sm:px-6">
      {/* Header Banner */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-[#131A26] p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <Headphones className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-lg font-semibold text-white">
                Spotify Çalar &amp; Süreli Otomatik Yayın
              </h1>
              <p className="text-xs text-slate-400">
                Spotify çalma listesi URL’sinden video açmadan saf ses oynatır; anons, lobi bildirimi
                ve canlı vericiyle tam senkron çalışır.
              </p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Saf Ses Kilidi — Video Kapalı
          </span>
          {isTransmitterLive ? (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-300">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              Vericiye Canlı Aktarılıyor
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1 text-xs text-slate-400">
              <Radio className="h-3.5 w-3.5" />
              Stüdyo İçi Önizleme
            </span>
          )}
          {timedConfig.enabled && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-amber-300">
              <Timer className="h-3.5 w-3.5" />
              {countdownSec !== null
                ? formatCountdownSeconds(countdownSec)
                : timedConfig.songsRemaining !== null
                  ? `${timedConfig.songsRemaining} şarkı kaldı`
                  : 'Süreli Yayın Aktif'}
            </span>
          )}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left Column: URL Loader + Saved Spotify Playlists */}
        <div className="space-y-5 xl:col-span-4">
          {/* URL Loader */}
          <div className="rounded-xl border border-slate-800 bg-[#131A26] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-white">
                Spotify Çalma Listesi Ekle
              </h2>
              <span className="text-[11px] text-slate-400">Liste / Albüm / Şarkı</span>
            </div>

            <div className="space-y-2.5">
              <input
                type="text"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  if (localError) setLocalError(null);
                }}
                placeholder="https://open.spotify.com/playlist/..."
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Özel liste adı (opsiyonel)"
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            {(localError || errorMsg) && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {localError || errorMsg}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => void handleSubmit(false)}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-medium text-slate-100 transition hover:border-slate-600 hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                Yükle &amp; Kaydet
              </button>
              <button
                type="button"
                disabled={isLoading}
                onClick={() => void handleSubmit(true)}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                Yükle &amp; Çal
              </button>
            </div>
          </div>

          {/* Saved Spotify Playlists */}
          <div className="rounded-xl border border-slate-800 bg-[#131A26] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-white">
                <ListMusic className="h-4 w-4 text-amber-400" />
                Kayıtlı Spotify Listeleri
              </h2>
              <span className="font-mono text-xs tabular-nums text-slate-400">
                {playlists.length}
              </span>
            </div>

            {playlists.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-700 bg-[#0B0F17]/60 p-5 text-center text-xs text-slate-400">
                Henüz Spotify listesi eklenmedi. Yukarıya bir Spotify URL’si yapıştırıp
                kaydedebilirsiniz.
              </div>
            ) : (
              <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
                {playlists.map((pl) => {
                  const isActive = activePlaylist?.id === pl.id;
                  const plTotalSec = computeTotalDurationSec(pl.tracks);
                  return (
                    <div
                      key={pl.id}
                      onClick={() => onSelectPlaylist(pl.id)}
                      className={`group rounded-lg border p-3 transition cursor-pointer ${
                        isActive
                          ? 'border-emerald-500/50 bg-emerald-500/10'
                          : 'border-slate-800 bg-[#0B0F17] hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-xs font-semibold text-slate-100">
                              {pl.name}
                            </span>
                            <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] uppercase text-slate-400">
                              {pl.entityType === 'album'
                                ? 'Albüm'
                                : pl.entityType === 'track'
                                  ? 'Şarkı'
                                  : 'Liste'}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center gap-2 font-mono text-[11px] tabular-nums text-slate-400">
                            <span>{pl.tracks.length} şarkı</span>
                            <span>•</span>
                            <span>{formatTotalDurationLabel(plTotalSec)}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          title="Listeyi Sil"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeletePlaylist(pl.id);
                          }}
                          className="rounded p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onPlayPlaylist(pl.id, 0);
                          }}
                          className="inline-flex items-center gap-1 rounded bg-emerald-600/90 px-2 py-1 text-[11px] font-medium text-white hover:bg-emerald-500 cursor-pointer"
                        >
                          <Play className="h-3 w-3" />
                          Çal
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onTransferToStudioPlaylist(pl.id);
                          }}
                          className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800/80 px-2 py-1 text-[11px] text-slate-200 hover:bg-slate-700 cursor-pointer"
                        >
                          <FolderPlus className="h-3 w-3 text-amber-400" />
                          Ana Listeye Aktar
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onBindToProgramSlot(pl.id);
                          }}
                          className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800/80 px-2 py-1 text-[11px] text-slate-200 hover:bg-slate-700 cursor-pointer"
                        >
                          <CalendarClock className="h-3 w-3 text-sky-400" />
                          Programa Bağla
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Active Player, Broadcast/Anons, Timed Broadcast, Track List */}
        <div className="space-y-5 xl:col-span-8">
          {/* Active Player Card */}
          <div className="rounded-xl border border-slate-800 bg-[#131A26] p-5 space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3.5">
                {currentTrack?.thumbnail ? (
                  <img
                    src={currentTrack.thumbnail}
                    alt={currentTrack.sarkiAdi}
                    className="h-14 w-14 shrink-0 rounded-lg border border-slate-700 object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-[#0B0F17] text-emerald-400">
                    <Music2 className="h-6 w-6" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-display text-base font-semibold text-white">
                      {currentTrack ? currentTrack.sarkiAdi || currentTrack.baslik : 'Çalan parça yok'}
                    </span>
                    {isAnnouncing && (
                      <span className="shrink-0 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                        ANONS
                      </span>
                    )}
                    {isSpotifySessionActive && (
                      <span className="shrink-0 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                        SPOTIFY
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-slate-400">
                    {currentTrack
                      ? currentTrack.sanatci || stationName
                      : 'Listeden bir şarkıya tıklayın veya Spotify URL yükleyin.'}
                  </p>
                </div>
              </div>

              {/* Volume */}
              <div className="flex items-center gap-2 sm:w-44">
                <Volume2 className="h-4 w-4 shrink-0 text-slate-400" />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={musicVolume}
                  onChange={(e) => onChangeVolume(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <span className="w-8 text-right font-mono text-xs tabular-nums text-slate-300">
                  %{musicVolume}
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#0B0F17]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-amber-500 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-slate-400">
                <span>{formatCountdownSeconds(elapsedSeconds)}</span>
                <span>
                  {totalSeconds > 0
                    ? `Kalan: ${formatCountdownSeconds(Math.max(0, totalSeconds - elapsedSeconds))}`
                    : '—'}
                </span>
                <span>{formatCountdownSeconds(totalSeconds)}</span>
              </div>
            </div>

            {/* Transport & Modes */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onPrev}
                  title="Önceki"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-[#0B0F17] text-slate-200 hover:border-slate-500 hover:text-white cursor-pointer"
                >
                  <SkipBack className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!isSpotifySessionActive && activePlaylist && !isPlaying) {
                      onPlayPlaylist(activePlaylist.id, 0);
                    } else {
                      onTogglePlay();
                    }
                  }}
                  title={isPlaying ? 'Duraklat' : 'Oynat'}
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500 text-slate-950 transition hover:bg-amber-400 cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4 fill-current" />
                  ) : (
                    <Play className="h-4 w-4 fill-current" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  title="Sonraki"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-[#0B0F17] text-slate-200 hover:border-slate-500 hover:text-white cursor-pointer"
                >
                  <SkipForward className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onStop}
                  title="Durdur"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-[#0B0F17] text-rose-400 hover:border-rose-500/50 hover:bg-rose-500/10 cursor-pointer"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateConfig({ playMode: 'sequential' })}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                    config.playMode === 'sequential'
                      ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                      : 'border-slate-700 bg-[#0B0F17] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                  Sıralı Çal
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateConfig({ playMode: 'shuffle' })}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                    config.playMode === 'shuffle'
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      : 'border-slate-700 bg-[#0B0F17] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  Karışık Çal
                </button>
                <button
                  type="button"
                  onClick={onShuffleNow}
                  title="Sırayı hemen yeniden karıştır"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-slate-300 hover:border-slate-500 hover:text-white cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                  Şimdi Karıştır
                </button>
                <button
                  type="button"
                  onClick={cycleRepeatMode}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                    config.repeatMode !== 'none'
                      ? 'border-sky-500/40 bg-sky-500/15 text-sky-300'
                      : 'border-slate-700 bg-[#0B0F17] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {config.repeatMode === 'track' ? (
                    <Repeat1 className="h-3.5 w-3.5" />
                  ) : (
                    <Repeat className="h-3.5 w-3.5" />
                  )}
                  {config.repeatMode === 'none'
                    ? 'Tekrar: Kapalı'
                    : config.repeatMode === 'list'
                      ? 'Tekrar: Liste'
                      : 'Tekrar: Şarkı'}
                </button>
              </div>
            </div>
          </div>

          {/* 2-Column Settings: Announcement Integration & Timed Broadcast */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Announcement Integration */}
            <div className="rounded-xl border border-slate-800 bg-[#131A26] p-4 space-y-3">
              <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-white">
                <Megaphone className="h-4 w-4 text-amber-400" />
                Anons &amp; Yayın Entegrasyonu
              </h2>

              <div className="space-y-2.5 text-xs">
                <label className="flex items-center justify-between gap-3">
                  <span className="text-slate-300">Anons Sıklığı</span>
                  <select
                    value={config.announceEveryNSongs}
                    onChange={(e) =>
                      onUpdateConfig({ announceEveryNSongs: Number(e.target.value) })
                    }
                    className="rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                  >
                    {ANNOUNCE_INTERVAL_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-slate-300">İlk şarkıda anons yapma</span>
                  <input
                    type="checkbox"
                    checked={config.skipFirstAnnouncement}
                    onChange={(e) =>
                      onUpdateConfig({ skipFirstAnnouncement: e.target.checked })
                    }
                    className="h-4 w-4 accent-amber-500 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-slate-300">Akıllı Sanatçı Dengeleyici (peş peşe gelmesin)</span>
                  <input
                    type="checkbox"
                    checked={config.smartArtistSpread}
                    onChange={(e) =>
                      onUpdateConfig({ smartArtistSpread: e.target.checked })
                    }
                    className="h-4 w-4 accent-emerald-500 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-slate-300">Çalınan şarkıyı lobiye yaz</span>
                  <input
                    type="checkbox"
                    checked={config.announceInLobby}
                    onChange={(e) =>
                      onUpdateConfig({ announceInLobby: e.target.checked })
                    }
                    className="h-4 w-4 accent-amber-500 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-slate-300">Çalınan şarkıyı listeden düşür</span>
                  <input
                    type="checkbox"
                    checked={config.removePlayedTracks}
                    onChange={(e) =>
                      onUpdateConfig({ removePlayedTracks: e.target.checked })
                    }
                    className="h-4 w-4 accent-amber-500 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-slate-300">Liste bitince sonraki Spotify listesine geç</span>
                  <input
                    type="checkbox"
                    checked={config.autoContinueNextPlaylist}
                    onChange={(e) =>
                      onUpdateConfig({ autoContinueNextPlaylist: e.target.checked })
                    }
                    className="h-4 w-4 accent-amber-500 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-slate-300">Yumuşak geçiş (Fade-in/out)</span>
                  <input
                    type="checkbox"
                    checked={config.crossfadeEnabled}
                    onChange={(e) =>
                      onUpdateConfig({ crossfadeEnabled: e.target.checked })
                    }
                    className="h-4 w-4 accent-emerald-500 cursor-pointer"
                  />
                </label>
              </div>
            </div>

            {/* Timed Broadcast Programming */}
            <div className="rounded-xl border border-slate-800 bg-[#131A26] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-white">
                  <Clock className="h-4 w-4 text-sky-400" />
                  Süreli Yayın Programlama
                </h2>
                {timedConfig.enabled && (
                  <span className="font-mono text-xs font-semibold tabular-nums text-amber-300">
                    {countdownSec !== null
                      ? formatCountdownSeconds(countdownSec)
                      : timedConfig.songsRemaining !== null
                        ? `${timedConfig.songsRemaining} şarkı`
                        : 'Aktif'}
                  </span>
                )}
              </div>

              {/* Duration Presets */}
              <div className="flex flex-wrap gap-1.5">
                {DURATION_PRESETS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => onUpdateTimedConfig({ durationMinutes: mins, songLimit: 0 })}
                    className={`rounded-md border px-2 py-1 font-mono text-[11px] tabular-nums cursor-pointer ${
                      timedConfig.durationMinutes === mins && timedConfig.songLimit === 0
                        ? 'border-sky-500/60 bg-sky-500/20 text-sky-200'
                        : 'border-slate-700 bg-[#0B0F17] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {mins} dk
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <label className="space-y-1">
                  <span className="text-[11px] text-slate-400">Özel Süre (dk)</span>
                  <input
                    type="number"
                    min={1}
                    max={720}
                    value={timedConfig.durationMinutes}
                    onChange={(e) =>
                      onUpdateTimedConfig({
                        durationMinutes: Math.max(1, Math.min(720, Number(e.target.value) || 60)),
                      })
                    }
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-slate-400">Şarkı Sınırı (0=süre bazlı)</span>
                  <input
                    type="number"
                    min={0}
                    max={500}
                    value={timedConfig.songLimit}
                    onChange={(e) =>
                      onUpdateTimedConfig({
                        songLimit: Math.max(0, Math.min(500, Number(e.target.value) || 0)),
                      })
                    }
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs">
                <span className="text-[11px] text-slate-400">Süre Dolunca Ne Yapılsın?</span>
                <select
                  value={timedConfig.afterFinishAction}
                  onChange={(e) =>
                    onUpdateTimedConfig({
                      afterFinishAction: e.target.value as TimedBroadcastAfterAction,
                    })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-slate-100"
                >
                  <option value="stop">Yayını yumuşak kapat ve durdur</option>
                  <option value="next_spotify_playlist">Sonraki Spotify listesine geç</option>
                  <option value="studio_playlist">Ana stüdyo çalma listesine devret</option>
                </select>
              </label>

              <div className="space-y-1.5 text-xs">
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-slate-300">Bitmeden yumuşak ses kıs (Fade-out)</span>
                  <input
                    type="checkbox"
                    checked={timedConfig.fadeOutBeforeStop}
                    onChange={(e) =>
                      onUpdateTimedConfig({ fadeOutBeforeStop: e.target.checked })
                    }
                    className="h-4 w-4 accent-sky-500 cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-slate-300">Kapanış veda anonsu oku</span>
                  <input
                    type="checkbox"
                    checked={timedConfig.speakClosingAnnouncement}
                    onChange={(e) =>
                      onUpdateTimedConfig({ speakClosingAnnouncement: e.target.checked })
                    }
                    className="h-4 w-4 accent-sky-500 cursor-pointer"
                  />
                </label>
              </div>

              {timedConfig.speakClosingAnnouncement && (
                <textarea
                  rows={2}
                  value={timedConfig.closingText}
                  onChange={(e) => onUpdateTimedConfig({ closingText: e.target.value })}
                  placeholder="Kapanış anonsu metni... ({radyo} kullanabilirsiniz)"
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500"
                />
              )}

              <div className="flex gap-2">
                {!timedConfig.enabled ? (
                  <button
                    type="button"
                    onClick={onStartTimedBroadcast}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-sky-600 px-3 py-2 text-xs font-semibold text-white hover:bg-sky-500 cursor-pointer"
                  >
                    <Timer className="h-3.5 w-3.5" />
                    Süreli Yayını Başlat
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onCancelTimedBroadcast}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/25 cursor-pointer"
                  >
                    <Square className="h-3.5 w-3.5" />
                    Zamanlayıcıyı İptal Et
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Track List */}
          <div className="rounded-xl border border-slate-800 bg-[#131A26] p-4 space-y-3">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-sm font-semibold text-white">
                  {activePlaylist ? activePlaylist.name : 'Parça Listesi'}
                </h2>
                {activePlaylist && (
                  <p className="font-mono text-[11px] tabular-nums text-slate-400">
                    {activePlaylist.totalSourceCount &&
                    activePlaylist.totalSourceCount > activePlaylist.tracks.length
                      ? `${activePlaylist.tracks.length} / ${activePlaylist.totalSourceCount} şarkı yüklendi`
                      : `${activePlaylist.tracks.length} şarkı`}{' '}
                    • Toplam: {formatTotalDurationLabel(totalSec)} • Ort:{' '}
                    {avgSec > 0 ? formatCountdownSeconds(avgSec) : '—'}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {activePlaylist && selectedUids.size > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const ids = Array.from(selectedUids);
                      if (onRemoveTracksBulk) {
                        onRemoveTracksBulk(activePlaylist.id, ids);
                      } else {
                        for (const id of ids) onRemoveTrack(activePlaylist.id, id);
                      }
                      setSelectedUids(new Set());
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/25 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Seçilenleri Kaldır ({selectedUids.size})
                  </button>
                )}
                {activePlaylist && onRemoveDuplicates && activePlaylist.tracks.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      onRemoveDuplicates(activePlaylist.id);
                      setSelectedUids(new Set());
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-slate-300 hover:border-amber-500/50 hover:text-amber-300 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Tekrarları Temizle
                  </button>
                )}
                <div className="relative sm:w-56">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Sanatçı veya şarkı ara..."
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {!activePlaylist || filteredTracks.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-700 bg-[#0B0F17]/60 p-6 text-center text-xs text-slate-400">
                {activePlaylist
                  ? 'Aramanızla eşleşen şarkı bulunamadı.'
                  : 'Görüntülemek için soldan bir Spotify listesi seçin veya yeni URL ekleyin.'}
              </div>
            ) : (
              <div className="max-h-[460px] overflow-x-auto overflow-y-auto rounded-lg border border-slate-800">
                <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                  <thead className="sticky top-0 bg-[#0B0F17] text-[11px] uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-3 py-2 w-9">
                        <input
                          type="checkbox"
                          aria-label="Tümünü seç"
                          checked={
                            filteredTracks.length > 0 &&
                            filteredTracks.every((t) => selectedUids.has(t.uid))
                          }
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedUids(new Set(filteredTracks.map((t) => t.uid)));
                            } else {
                              setSelectedUids(new Set());
                            }
                          }}
                          className="h-3.5 w-3.5 accent-emerald-500 cursor-pointer"
                        />
                      </th>
                      <th className="px-2 py-2 font-medium w-10">#</th>
                      <th className="px-3 py-2 font-medium">Şarkı / Sanatçı</th>
                      <th className="px-3 py-2 font-medium w-20 text-right">Süre</th>
                      <th className="px-3 py-2 font-medium w-52 text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {filteredTracks.map((entry, idx) => {
                      const isCurrent =
                        currentTrack?.playlistEntryUid === entry.uid ||
                        (currentTrack?.playlistId === activePlaylist.id &&
                          currentTrack?.sarkiAdi === entry.sarkiAdi &&
                          currentTrack?.sanatci === entry.sanatci);
                      const isSelected = selectedUids.has(entry.uid);
                      return (
                        <tr
                          key={entry.uid}
                          className={`transition ${
                            isCurrent
                              ? 'bg-emerald-500/10'
                              : isSelected
                                ? 'bg-slate-800/60'
                                : 'hover:bg-slate-800/40'
                          }`}
                        >
                          <td className="px-3 py-2">
                            <input
                              type="checkbox"
                              aria-label={`${entry.sarkiAdi} seç`}
                              checked={isSelected}
                              onChange={(e) => {
                                setSelectedUids((prev) => {
                                  const next = new Set(prev);
                                  if (e.target.checked) next.add(entry.uid);
                                  else next.delete(entry.uid);
                                  return next;
                                });
                              }}
                              className="h-3.5 w-3.5 accent-emerald-500 cursor-pointer"
                            />
                          </td>
                          <td className="px-2 py-2 font-mono tabular-nums text-slate-500">
                            {idx + 1}
                          </td>
                          <td className="px-3 py-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              {entry.thumbnail ? (
                                <img
                                  src={entry.thumbnail}
                                  alt={entry.sarkiAdi}
                                  className="h-8 w-8 shrink-0 rounded object-cover"
                                />
                              ) : (
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-slate-800 text-emerald-400">
                                  <Music2 className="h-3.5 w-3.5" />
                                </div>
                              )}
                              <div className="min-w-0">
                                <div className="truncate font-medium text-slate-100">
                                  {entry.sarkiAdi || entry.baslik}
                                </div>
                                <div className="truncate text-[11px] text-slate-400">
                                  {entry.sanatci || 'Bilinmeyen Sanatçı'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-400">
                            {entry.sure || '—'}
                          </td>
                          <td className="px-3 py-2 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => onPlayTrackNow(activePlaylist.id, entry.uid)}
                                className="rounded bg-emerald-600/85 px-2 py-1 text-[11px] font-medium text-white hover:bg-emerald-500 cursor-pointer"
                              >
                                Çal
                              </button>
                              <button
                                type="button"
                                onClick={() => onPlayNextTrack(activePlaylist.id, entry.uid)}
                                className="rounded border border-slate-700 bg-[#0B0F17] px-2 py-1 text-[11px] text-slate-200 hover:border-slate-500 cursor-pointer"
                              >
                                Sıradaki
                              </button>
                              <button
                                type="button"
                                onClick={() => onQueueTrack(entry)}
                                className="rounded border border-slate-700 bg-[#0B0F17] px-2 py-1 text-[11px] text-amber-300 hover:border-amber-500/50 cursor-pointer"
                              >
                                Kuyruk
                              </button>
                              <button
                                type="button"
                                title="Listeden Sil"
                                onClick={() => onRemoveTrack(activePlaylist.id, entry.uid)}
                                className="rounded p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
