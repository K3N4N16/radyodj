import { DragEvent, FormEvent, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  FolderOpen,
  HardDrive,
  Link2,
  ListMusic,
  Music,
  Play,
  Plus,
  Radio,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import { GENRE_OPTIONS } from '../constants/defaults';
import {
  BotSettings,
  PlaylistEntry,
  PlaylistGenre,
  RadioPlaylist,
  TrackItem,
} from '../types/radio';
import { apiFetch } from '../utils/authSession';

interface SearchResultTrack {
  videoId: string;
  altVideoIds?: string[];
  audioPreviewUrl?: string;
  sorgu: string;
  baslik: string;
  sanatci: string;
  sarkiAdi: string;
  url: string;
  thumbnail: string;
  sure: string;
  saniye: number;
}

interface SearchResultPlaylist {
  listId: string;
  title: string;
  videoCount: number;
  thumbnail: string;
  author: string;
}

interface PlaylistsViewProps {
  playlists: RadioPlaylist[];
  settings: BotSettings;
  currentTrack: TrackItem | null;
  playlistCursors: Record<string, number>;
  queueLength: number;
  isPlaylistGenerating: boolean;
  onUpdateSettings: (patch: Partial<BotSettings>) => void;
  onSelectGenreChannel: (genre: PlaylistGenre) => void;
  onSetActivePlaylist: (playlistId: string) => void;
  onCreatePlaylist: (name: string, genre: PlaylistGenre) => string;
  onDeletePlaylist: (playlistId: string) => void;
  onAddTracksToPlaylist: (playlistId: string, entries: PlaylistEntry[]) => void;
  onRemoveTrackFromPlaylist: (playlistId: string, trackUid: string) => void;
  onMoveTrackInPlaylist: (playlistId: string, index: number, direction: -1 | 1) => void;
  onClearPlaylistTracks: (playlistId: string) => void;
  onShufflePlaylistNow: (playlistId: string) => void;
  onDeduplicatePlaylist: (playlistId: string) => void;
  onPlayPlaylistEntryNow: (entry: PlaylistEntry, playlistName: string, entryIndex?: number) => void;
  onQueuePlaylistEntry: (entry: PlaylistEntry, playlistName: string) => void;
  onStartAutoPlaylist: (playlistId?: string, startIndex?: number, graceful?: boolean) => void;
  onCancelLiveStream?: () => void;
  onResetPlaylistCursor: (playlistId: string) => void;
  onImportPlaylistUrl: (params: {
    input: string;
    customName?: string;
    mode: 'create_and_play' | 'append_to_selected';
    targetPlaylistId?: string;
    switchTiming?: 'after_current' | 'immediate';
  }) => Promise<{ ok: boolean; message: string; playlistId?: string }>;
  onGenerateGenrePlaylist: (
    genre: PlaylistGenre,
    topic: string,
    targetPlaylistId?: string
  ) => Promise<void>;
  onImportLocalFiles: (files: FileList | File[], targetPlaylistId: string) => Promise<void>;
}

export function PlaylistsView({
  playlists,
  settings,
  currentTrack,
  playlistCursors,
  queueLength,
  isPlaylistGenerating,
  onUpdateSettings,
  onSelectGenreChannel,
  onSetActivePlaylist,
  onCreatePlaylist,
  onDeletePlaylist,
  onAddTracksToPlaylist,
  onRemoveTrackFromPlaylist,
  onMoveTrackInPlaylist,
  onClearPlaylistTracks,
  onShufflePlaylistNow,
  onDeduplicatePlaylist,
  onPlayPlaylistEntryNow,
  onQueuePlaylistEntry,
  onStartAutoPlaylist,
  onCancelLiveStream,
  onResetPlaylistCursor,
  onImportPlaylistUrl,
  onGenerateGenrePlaylist,
  onImportLocalFiles,
}: PlaylistsViewProps) {
  const [editingPlaylistId, setEditingPlaylistId] = useState<string>(
    settings.activePlaylistId || playlists[0]?.id || ''
  );
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistGenre, setNewPlaylistGenre] = useState<PlaylistGenre>('pop');

  const [ytSearchQuery, setYtSearchQuery] = useState('');
  const [isMultiSearching, setIsMultiSearching] = useState(false);
  const [searchTracks, setSearchTracks] = useState<SearchResultTrack[]>([]);
  const [searchPlaylists, setSearchPlaylists] = useState<SearchResultPlaylist[]>([]);
  const [searchMessage, setSearchMessage] = useState<string | null>(null);

  const [importInput, setImportInput] = useState('');
  const [importCustomName, setImportCustomName] = useState('');
  const [waitAfterCurrentSong, setWaitAfterCurrentSong] = useState(true);
  const [isImportingUrl, setIsImportingUrl] = useState(false);
  const [importFeedback, setImportFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const [aiTopic, setAiTopic] = useState('');
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);

  const selectedPlaylist =
    playlists.find((p) => p.id === editingPlaylistId) ||
    playlists.find((p) => p.id === settings.activePlaylistId) ||
    playlists[0];

  const activeAutoPlaylist =
    playlists.find((p) => p.id === settings.activePlaylistId) || playlists[0];

  const activeGenreMeta =
    GENRE_OPTIONS.find((g) => g.id === settings.activeGenre) || GENRE_OPTIONS[0];

  const activeAutoTrackCount = activeAutoPlaylist?.tracks.length ?? 0;
  const activeAutoCursor =
    activeAutoPlaylist && activeAutoTrackCount > 0
      ? (playlistCursors[activeAutoPlaylist.id] ?? 0) % activeAutoTrackCount
      : 0;

  const selectedTrackCount = selectedPlaylist?.tracks.length ?? 0;
  const selectedCursor =
    selectedPlaylist && selectedTrackCount > 0
      ? (playlistCursors[selectedPlaylist.id] ?? 0) % selectedTrackCount
      : 0;

  const handleImportSubmit = async (mode: 'create_and_play' | 'append_to_selected') => {
    if (!importInput.trim() || isImportingUrl) return;
    setIsImportingUrl(true);
    setImportFeedback(null);
    try {
      const result = await onImportPlaylistUrl({
        input: importInput.trim(),
        customName: importCustomName.trim() || undefined,
        mode,
        targetPlaylistId: selectedPlaylist?.id,
        switchTiming: waitAfterCurrentSong ? 'after_current' : 'immediate',
      });
      setImportFeedback({ ok: result.ok, message: result.message });
      if (result.ok) {
        if (result.playlistId) setEditingPlaylistId(result.playlistId);
        setImportInput('');
        if (mode === 'create_and_play') setImportCustomName('');
      }
    } finally {
      setIsImportingUrl(false);
    }
  };

  const handleCreateList = (e: FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;
    const createdId = onCreatePlaylist(newPlaylistName.trim(), newPlaylistGenre);
    setEditingPlaylistId(createdId);
    setNewPlaylistName('');
  };

  const handleYouTubeSearch = async (e: FormEvent) => {
    e.preventDefault();
    if (!ytSearchQuery.trim()) return;
    setIsMultiSearching(true);
    setSearchMessage(null);
    try {
      const isListQuery = /list=|youtube\.com\/playlist|open\.spotify\.com\/(?:playlist|album)/i.test(
        ytSearchQuery
      );
      const res = await apiFetch('/api/search/multi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: ytSearchQuery.trim(), limit: isListQuery ? 300 : 16 }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSearchMessage(data?.error || 'Arama başarısız oldu.');
        return;
      }
      const tracks = Array.isArray(data.tracks) ? (data.tracks as SearchResultTrack[]) : [];
      const foundPlaylists = Array.isArray(data.playlists)
        ? (data.playlists as SearchResultPlaylist[])
        : [];
      setSearchTracks(tracks);
      setSearchPlaylists(foundPlaylists);
      if (data.type === 'playlist') {
        setSearchMessage(
          `"${data.playlistTitle}" listesinden ${tracks.length} parça getirildi.`
        );
      } else {
        setSearchMessage(`${tracks.length} şarkı bulundu.`);
      }
    } catch {
      setSearchMessage('YouTube araması sırasında bağlantı hatası oluştu.');
    } finally {
      setIsMultiSearching(false);
    }
  };

  const handleImportYtPlaylist = async (listId: string, title: string) => {
    setIsMultiSearching(true);
    setSearchMessage(`"${title}" içe aktarılıyor...`);
    try {
      const res = await apiFetch('/api/search/multi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: listId, limit: 300 }),
      });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.tracks)) {
        setSearchMessage(data?.error || 'Playlist içe aktarılamadı.');
        return;
      }
      if (selectedPlaylist) {
        const entries: PlaylistEntry[] = (data.tracks as SearchResultTrack[]).map((t) => ({
          uid: `yt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          sourceType: 'youtube',
          videoId: t.videoId,
          altVideoIds: t.altVideoIds,
          audioPreviewUrl: t.audioPreviewUrl,
          sorgu: t.sorgu,
          baslik: t.baslik,
          sanatci: t.sanatci,
          sarkiAdi: t.sarkiAdi,
          url: t.url,
          thumbnail: t.thumbnail,
          sure: t.sure,
          saniye: t.saniye,
          genre: selectedPlaylist.genre,
        }));
        onAddTracksToPlaylist(selectedPlaylist.id, entries);
        setSearchMessage(
          `"${title}" listesindeki ${entries.length} parça "${selectedPlaylist.name}" listesine eklendi.`
        );
      }
    } catch {
      setSearchMessage('YouTube listesi içe aktarılırken hata oluştu.');
    } finally {
      setIsMultiSearching(false);
    }
  };

  const toPlaylistEntry = (t: SearchResultTrack, genre: PlaylistGenre): PlaylistEntry => ({
    uid: `yt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    sourceType: 'youtube',
    videoId: t.videoId,
    altVideoIds: t.altVideoIds,
    audioPreviewUrl: t.audioPreviewUrl,
    sorgu: t.sorgu,
    baslik: t.baslik,
    sanatci: t.sanatci,
    sarkiAdi: t.sarkiAdi,
    url: t.url,
    thumbnail: t.thumbnail,
    sure: t.sure,
    saniye: t.saniye,
    genre,
  });

  const handleDropFiles = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFiles(false);
    if (!selectedPlaylist || !e.dataTransfer.files?.length) return;
    await onImportLocalFiles(e.dataTransfer.files, selectedPlaylist.id);
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-6 py-6">
      {/* Header + Auto-Broadcast Control Strip */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-50">
            Otomatik Yayın Akışı, Tarz Listeleri ve Yerel MP3
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Dinleyici isteği olmadığında seçtiğiniz YouTube veya yerel MP3 listesi kesintisiz çalar; istek/komut geldiğinde araya girer ve ardından aynı listeden devam eder.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onUpdateSettings({ playlistShuffle: !settings.playlistShuffle })}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              settings.playlistShuffle
                ? 'border-amber-500/60 bg-amber-500/10 text-amber-300'
                : 'border-slate-700 bg-[#131A26] text-slate-300'
            }`}
          >
            <Shuffle className="h-3.5 w-3.5" />
            {settings.playlistShuffle ? 'Karışık Çalma: Açık' : 'Sıralı Çalma'}
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                removePlayedFromPlaylist: settings.removePlayedFromPlaylist === false,
              })
            }
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              settings.removePlayedFromPlaylist !== false
                ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-300'
                : 'border-slate-700 bg-[#131A26] text-slate-300'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {settings.removePlayedFromPlaylist !== false
              ? 'Çalınanı Listeden Çıkar: Açık'
              : 'Çalınanı Listeden Çıkar: Kapalı'}
          </button>

          <button
            type="button"
            onClick={() => onStartAutoPlaylist()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            Oto-Listeyi Yayına Ver
          </button>
        </div>
      </div>

      {/* Priority & Smart Announcement Rules Bar */}
      <section className="rounded-xl border border-slate-800 bg-[#131A26] p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div className="text-xs text-slate-400">Aktif Oto-Yayın Listesi</div>
            <div className="mt-1 flex items-center gap-2 text-sm font-semibold text-amber-400 truncate">
              <Radio className="h-4 w-4 shrink-0" />
              <span className="truncate">{activeAutoPlaylist?.name || 'Seçilmedi'}</span>
            </div>
            <div className="mt-1 text-xs text-slate-500 truncate">
              Tarz: {activeGenreMeta.label} · <span className="font-mono tabular-nums">{activeAutoTrackCount}</span> parça
              {activeAutoTrackCount > 0 && !settings.playlistShuffle && (
                <> · Sıradaki: <span className="text-slate-300">#{activeAutoCursor + 1} {activeAutoPlaylist?.tracks[activeAutoCursor]?.sarkiAdi || ''}</span></>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div className="text-xs text-slate-400">İstek Öncelik Durumu</div>
            <div className="mt-1 text-sm font-semibold text-slate-100">
              {queueLength > 0
                ? `${queueLength} Dinleyici İsteği Öncelikli`
                : 'İstek Yok · Liste Akışı Aktif'}
            </div>
            <label className="mt-1.5 flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.preemptAutoPlayOnRequest}
                onChange={(e) =>
                  onUpdateSettings({ preemptAutoPlayOnRequest: e.target.checked })
                }
                className="h-3.5 w-3.5 rounded border-slate-700 accent-amber-500"
              />
              İstek gelince oto-parçayı hemen kes
            </label>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div className="text-xs text-slate-400">Şarkıya Göre Akıllı Anons</div>
            <label className="mt-1.5 flex items-center gap-2 text-xs font-medium text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.smartSongAnnouncement}
                onChange={(e) => onUpdateSettings({ smartSongAnnouncement: e.target.checked })}
                className="h-3.5 w-3.5 rounded border-slate-700 accent-amber-500"
              />
              Tarza ve şarkıya uygun DJ girişi yap
            </label>
            <label className="mt-1.5 flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.aiSongAnonsEnabled}
                onChange={(e) => onUpdateSettings({ aiSongAnonsEnabled: e.target.checked })}
                className="h-3.5 w-3.5 rounded border-slate-700 accent-amber-500"
              />
              Gemini AI ile her şarkıya özel cümle üret
            </label>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <label className="block text-xs text-slate-400">
              Oto-Liste Anons Sıklığı
              <select
                value={settings.playlistAnonsInterval}
                onChange={(e) =>
                  onUpdateSettings({ playlistAnonsInterval: Number(e.target.value) })
                }
                className="mt-2 w-full rounded-md border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
              >
                <option value={1}>Her şarkıdan önce anons yap</option>
                <option value={2}>Her 2 şarkıda 1 anons yap</option>
                <option value={3}>Her 3 şarkıda 1 anons yap</option>
              </select>
            </label>
            <div className="mt-1 text-[11px] text-slate-500">
              Dinleyici istek ve armağanları her zaman anons edilir.
            </div>
          </div>
        </div>
      </section>

      {/* Direct Link / Multi-Line Song List Importer */}
      <section className="rounded-xl border border-amber-500/30 bg-[#131A26] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            <Link2 className="h-4 w-4 text-amber-400" />
            <div>
              <h2 className="font-display text-base font-semibold text-slate-100">
                Link / Şarkı Listesi Yapıştır &amp; Kesintisiz Çal
              </h2>
              <p className="text-xs text-slate-400">
                Canlı Radyo / MP3 / Icecast / Shoutcast akış linki, YouTube/Spotify tam playlist linki (300–500 parçaya kadar tüm liste) veya alt alta şarkı listesi yapıştırın; şarkılar kesintisiz akışla çalsın.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onCancelLiveStream &&
              (currentTrack?.isLiveStream ||
                (activeAutoPlaylist &&
                  activeAutoPlaylist.tracks.length > 0 &&
                  activeAutoPlaylist.tracks.every((t) => t.isLiveStream))) && (
                <button
                  type="button"
                  onClick={onCancelLiveStream}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/50 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/20 cursor-pointer"
                >
                  Canlı URL Akışını İptal Et &amp; Listeye Dön
                </button>
              )}
            <span className="text-xs text-slate-400">
              İstek geldiğinde URL akışını kesip çalar, bitince <strong className="text-amber-300">kaldığı yerden</strong> devam eder.
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <textarea
              rows={3}
              value={importInput}
              onChange={(e) => setImportInput(e.target.value)}
              placeholder={`Örnekler:\n• https://radyo.example.com:8000/stream.mp3 (veya .m3u / .pls / .aac)\n• https://www.youtube.com/playlist?list=PL...\n• https://open.spotify.com/playlist/...\n• Alt alta: Sezen Aksu - Aşktan Ne Haber`}
              className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-col justify-between gap-2.5 lg:col-span-4">
            <input
              type="text"
              value={importCustomName}
              onChange={(e) => setImportCustomName(e.target.value)}
              placeholder="Liste adı (opsiyonel, örn. Gece Akışı)"
              className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />

            <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={waitAfterCurrentSong}
                onChange={(e) => setWaitAfterCurrentSong(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-700 accent-amber-500"
              />
              Mevcut şarkı bitince geç (şarkıyı yarıda kesme)
            </label>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isImportingUrl || isPlaylistGenerating || !importInput.trim()}
                onClick={() => handleImportSubmit('create_and_play')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                {isImportingUrl ? 'Hazırlanıyor...' : 'Yeni Liste Oluştur & Çal'}
              </button>

              {selectedPlaylist && (
                <button
                  type="button"
                  disabled={isImportingUrl || isPlaylistGenerating || !importInput.trim()}
                  onClick={() => handleImportSubmit('append_to_selected')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/60 hover:text-amber-300 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Seçili Listeye Ekle
                </button>
              )}
            </div>
          </div>
        </div>

        {importFeedback && (
          <div
            className={`mt-3 rounded-lg border px-3.5 py-2 text-xs ${
              importFeedback.ok
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-red-500/40 bg-red-500/10 text-red-300'
            }`}
          >
            {importFeedback.message}
          </div>
        )}
      </section>

      {/* Genre Quick Channels + Auto Generator */}
      <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              Hızlı Tarz Kanalları ve YouTube Liste Üretici
            </h2>
            <p className="text-xs text-slate-400">
              Bir tarz seçin veya YouTube&apos;dan çok dinlenen şarkılarla otomatik yeni liste doldurun. Sohbet komutu: <span className="font-mono text-amber-400">!tarz türkü</span>, <span className="font-mono text-amber-400">!tarz pop</span>, <span className="font-mono text-amber-400">!tarz slow</span>, <span className="font-mono text-amber-400">!tarz hareketli</span>
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {GENRE_OPTIONS.map((genre) => {
            const isSelected = settings.activeGenre === genre.id;
            return (
              <button
                key={genre.id}
                type="button"
                onClick={() => {
                  onSelectGenreChannel(genre.id);
                  const matching = playlists.find((p) => p.genre === genre.id);
                  if (matching) setEditingPlaylistId(matching.id);
                }}
                className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-slate-800 bg-[#0B0F17] hover:border-slate-600'
                }`}
              >
                <span
                  className={`text-xs font-semibold ${
                    isSelected ? 'text-amber-400' : 'text-slate-100'
                  }`}
                >
                  {genre.shortLabel}
                </span>
                <span className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-400">
                  {genre.label}
                </span>
              </button>
            );
          })}
        </div>

        {settings.activeGenre !== 'local' && (
          <div className="mt-4 flex flex-col gap-3 border-t border-slate-800/80 pt-4 sm:flex-row sm:items-center">
            <input
              type="text"
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              placeholder={`Özel tema (opsiyonel, örn. "90'lar ${activeGenreMeta.shortLabel}" veya "çok dinlenenler")`}
              className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
            <button
              type="button"
              disabled={isPlaylistGenerating}
              onClick={() =>
                onGenerateGenrePlaylist(
                  settings.activeGenre,
                  aiTopic.trim(),
                  selectedPlaylist?.id
                )
              }
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Wand2 className="h-3.5 w-3.5" />
              {isPlaylistGenerating
                ? 'Liste Hazırlanıyor...'
                : `${activeGenreMeta.shortLabel} İçin YouTube'dan 8 Parça Üret`}
            </button>
          </div>
        )}
      </section>

      {/* Two Tools: YouTube Multi-Search / Playlist Import + Local Computer MP3 Picker */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* YouTube Multi Search & Playlist URL Importer */}
        <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-amber-400" />
              <h2 className="font-display text-base font-semibold text-slate-100">
                YouTube &amp; Spotify Şarkı / Playlist Arama
              </h2>
            </div>
            <span className="text-xs text-slate-400">
              Hedef Liste:{' '}
              <strong className="text-amber-400">{selectedPlaylist?.name || '—'}</strong>
            </span>
          </div>

          <form onSubmit={handleYouTubeSearch} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={ytSearchQuery}
              onChange={(e) => setYtSearchQuery(e.target.value)}
              placeholder="Şarkı/tarz ara veya YouTube / Spotify Playlist linki yapıştır..."
              className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isMultiSearching || !ytSearchQuery.trim()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-white disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              {isMultiSearching ? 'Aranıyor...' : 'Ara / Getir'}
            </button>
          </form>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-500">Hızlı Arama:</span>
            {[
              'en çok dinlenen türküler',
              'türkçe pop hit şarkılar',
              'hareketli oyun havası',
              'türkçe slow şarkılar',
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setYtSearchQuery(q)}
                className="rounded-md border border-slate-800 bg-[#0B0F17] px-2.5 py-1 text-xs text-slate-300 hover:border-amber-500/50 hover:text-amber-300 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {searchMessage && (
            <div className="mt-3 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-amber-300">
              {searchMessage}
            </div>
          )}

          {/* Matching YouTube Playlists */}
          {searchPlaylists.length > 0 && (
            <div className="mt-4 space-y-2">
              <div className="text-xs font-semibold text-slate-300">
                Bulunan YouTube Oynatma Listeleri
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {searchPlaylists.map((pl) => (
                  <div
                    key={pl.listId}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#0B0F17] p-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-medium text-slate-100">
                        {pl.title}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {pl.author} · {pl.videoCount} video
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={isMultiSearching}
                      onClick={() => handleImportYtPlaylist(pl.listId, pl.title)}
                      className="rounded-md border border-amber-500/50 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-300 hover:bg-amber-500/20 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Listeyi İçe Aktar
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Matching Videos */}
          {searchTracks.length > 0 && (
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">
                  Arama Sonuçları ({searchTracks.length})
                </span>
                {selectedPlaylist && (
                  <button
                    type="button"
                    onClick={() =>
                      onAddTracksToPlaylist(
                        selectedPlaylist.id,
                        searchTracks.map((t) => toPlaylistEntry(t, selectedPlaylist.genre))
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-amber-500/50 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    Tümünü Listeye Ekle
                  </button>
                )}
              </div>

              <div className="max-h-72 divide-y divide-slate-800/70 overflow-y-auto rounded-lg border border-slate-800 bg-[#0B0F17]">
                {searchTracks.map((t) => (
                  <div
                    key={t.videoId}
                    className="flex items-center justify-between gap-3 px-3 py-2 text-xs hover:bg-slate-900/60"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium text-slate-100">{t.baslik}</div>
                      <div className="truncate text-[11px] text-slate-400">
                        {t.sanatci} · {t.sure}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {selectedPlaylist && (
                        <button
                          type="button"
                          onClick={() =>
                            onAddTracksToPlaylist(selectedPlaylist.id, [
                              toPlaylistEntry(t, selectedPlaylist.genre),
                            ])
                          }
                          className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-amber-400 hover:border-amber-500/60 cursor-pointer"
                        >
                          + Listeye
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          onQueuePlaylistEntry(
                            toPlaylistEntry(t, selectedPlaylist?.genre || 'karma'),
                            selectedPlaylist?.name || 'YouTube Arama'
                          )
                        }
                        className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300 hover:border-slate-500 cursor-pointer"
                      >
                        Sıraya Al
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Local Computer File / Folder Picker */}
        <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6 lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-4">
            <HardDrive className="h-4 w-4 text-amber-400" />
            <div>
              <h2 className="font-display text-base font-semibold text-slate-100">
                Bilgisayardan Yerel Şarkı Seç (MP3 / WAV)
              </h2>
              <p className="text-xs text-slate-400">
                İnternet/YouTube olmadan kendi arşivinizdeki ses dosyalarını yayınlayın.
              </p>
            </div>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingFiles(true);
            }}
            onDragLeave={() => setIsDraggingFiles(false)}
            onDrop={handleDropFiles}
            className={`mt-4 flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
              isDraggingFiles
                ? 'border-amber-400 bg-amber-500/10'
                : 'border-slate-700 bg-[#0B0F17]'
            }`}
          >
            <Upload className="h-8 w-8 text-amber-400" />
            <p className="mt-2.5 text-sm font-medium text-slate-200">
              MP3, WAV, M4A, OGG dosyalarını buraya sürükleyin
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Seçilen parçalar{' '}
              <strong className="text-slate-300">{selectedPlaylist?.name || 'Aktif Liste'}</strong>{' '}
              içine eklenir. Dosya adında &ldquo;Sanatçı - Şarkı.mp3&rdquo; varsa anonsa otomatik yansır.
            </p>

            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac,.aac"
                className="hidden"
                onChange={async (e) => {
                  if (e.target.files?.length && selectedPlaylist) {
                    await onImportLocalFiles(e.target.files, selectedPlaylist.id);
                    e.target.value = '';
                  }
                }}
              />
              <input
                ref={folderInputRef}
                type="file"
                // @ts-expect-error webkitdirectory is supported in Chromium/Firefox/Safari
                webkitdirectory=""
                multiple
                className="hidden"
                onChange={async (e) => {
                  if (e.target.files?.length && selectedPlaylist) {
                    await onImportLocalFiles(e.target.files, selectedPlaylist.id);
                    e.target.value = '';
                  }
                }}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer"
              >
                <Music className="h-3.5 w-3.5" />
                Dosya Seç
              </button>
              <button
                type="button"
                onClick={() => folderInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 hover:border-slate-500 cursor-pointer"
              >
                <FolderOpen className="h-3.5 w-3.5 text-amber-400" />
                Klasör Seç
              </button>
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-slate-800/80 bg-[#0B0F17] p-3 text-xs leading-relaxed text-slate-400">
            <strong className="text-slate-200">İpucu:</strong> Yerel MP3 dosyaları ile YouTube şarkılarını aynı listede karıştırabilirsiniz. Tarayıcı güvenliği nedeniyle sayfa tamamen yenilendiğinde yerel dosya bağlantılarının yeniden seçilmesi gerekir.
          </div>
        </section>
      </div>

      {/* Playlist Library (Left) & Active Playlist Tracks Editor (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Saved Playlists Sidebar */}
        <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6 lg:col-span-4">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-4">
            <ListMusic className="h-4 w-4 text-amber-400" />
            <h2 className="font-display text-base font-semibold text-slate-100">
              Çalma Listeleri ({playlists.length})
            </h2>
          </div>

          <form onSubmit={handleCreateList} className="mt-4 space-y-2">
            <input
              type="text"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              placeholder="Yeni liste adı (örn. Akşam Türküleri)"
              className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
            <div className="flex gap-2">
              <select
                value={newPlaylistGenre}
                onChange={(e) => setNewPlaylistGenre(e.target.value as PlaylistGenre)}
                className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-2.5 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
              >
                {GENRE_OPTIONS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={!newPlaylistName.trim()}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-white disabled:opacity-40 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Oluştur
              </button>
            </div>
          </form>

          <div className="mt-4 space-y-2">
            {playlists.map((pl) => {
              const isEditing = selectedPlaylist?.id === pl.id;
              const isActiveAuto = settings.activePlaylistId === pl.id;
              const genreMeta = GENRE_OPTIONS.find((g) => g.id === pl.genre);
              return (
                <div
                  key={pl.id}
                  onClick={() => setEditingPlaylistId(pl.id)}
                  className={`cursor-pointer rounded-lg border p-3 transition-colors ${
                    isEditing
                      ? 'border-amber-500/70 bg-[#0B0F17]'
                      : 'border-slate-800 bg-[#0B0F17]/60 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-semibold text-slate-100">
                          {pl.name}
                        </span>
                        {isActiveAuto && (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        )}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        {genreMeta?.shortLabel || pl.genre} ·{' '}
                        <span className="font-mono tabular-nums">{pl.tracks.length}</span> parça
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        title="Bu listeyi yayına ver"
                        onClick={(e) => {
                          e.stopPropagation();
                          onStartAutoPlaylist(pl.id);
                        }}
                        className="rounded border border-amber-500/40 bg-amber-500/10 p-1 text-amber-400 hover:bg-amber-500/20 cursor-pointer"
                      >
                        <Play className="h-3 w-3" />
                      </button>
                      {!isActiveAuto && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSetActivePlaylist(pl.id);
                          }}
                          className="rounded border border-slate-700 px-2 py-1 text-[11px] font-medium text-amber-400 hover:border-amber-500/60 cursor-pointer"
                        >
                          Aktif Et
                        </button>
                      )}
                      {!pl.isSystem && (
                        <button
                          type="button"
                          aria-label="Listeyi sil"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeletePlaylist(pl.id);
                          }}
                          className="rounded p-1 text-slate-500 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Selected Playlist Editor */}
        <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6 lg:col-span-8">
          {selectedPlaylist ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-semibold text-slate-100">
                      {selectedPlaylist.name}
                    </h2>
                    {settings.activePlaylistId === selectedPlaylist.id && (
                      <span className="text-xs font-medium text-emerald-400">
                        · Aktif Oto-Yayın Listesi
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {selectedTrackCount > 0 ? (
                      settings.playlistShuffle ? (
                        <>
                          {selectedTrackCount} parça · Karışık mod · İstek varsa önce istek çalar, sonra bu listeden devam eder
                        </>
                      ) : (
                        <>
                          {selectedTrackCount} parça · Sıradaki: Parça {selectedCursor + 1} / {selectedTrackCount} · İstek bitince kaldığı yerden devam eder
                        </>
                      )
                    ) : (
                      selectedPlaylist.description || '0 parça kayıtlı'
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={selectedTrackCount === 0}
                    onClick={() => onStartAutoPlaylist(selectedPlaylist.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    {selectedCursor > 0 && !settings.playlistShuffle
                      ? `Kaldığı Yerden (${selectedCursor + 1}. Parça)`
                      : 'Bu Listeyi Çal'}
                  </button>
                  {selectedTrackCount > 0 && selectedCursor > 0 && !settings.playlistShuffle && (
                    <>
                      <button
                        type="button"
                        onClick={() => onStartAutoPlaylist(selectedPlaylist.id, 0)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-500/50 hover:text-amber-300 cursor-pointer"
                      >
                        Baştan Çal
                      </button>
                      <button
                        type="button"
                        onClick={() => onResetPlaylistCursor(selectedPlaylist.id)}
                        title="Liste sırasını 1. parçaya sıfırla"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-300 hover:border-slate-500 cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Sıfırla
                      </button>
                    </>
                  )}
                  {settings.activePlaylistId !== selectedPlaylist.id && (
                    <button
                      type="button"
                      onClick={() => onSetActivePlaylist(selectedPlaylist.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-500/10 px-3.5 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Oto-Yayın Listesi Yap
                    </button>
                  )}
                  {selectedPlaylist.tracks.length > 0 && (
                    <>
                      <button
                        type="button"
                        onClick={() => onShufflePlaylistNow(selectedPlaylist.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-200 hover:border-amber-500/50 hover:text-amber-300 cursor-pointer"
                        title="Liste sırasını rastgele karıştır ve tekrarları temizle"
                      >
                        <Shuffle className="h-3.5 w-3.5" />
                        Karıştır
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeduplicatePlaylist(selectedPlaylist.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-200 hover:border-emerald-500/50 hover:text-emerald-300 cursor-pointer"
                        title="Aynı şarkı tekrarlarını listeden sil"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Tekrarları Temizle
                      </button>
                      <button
                        type="button"
                        onClick={() => onClearPlaylistTracks(selectedPlaylist.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-300 hover:border-red-500/50 hover:text-red-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Parçaları Temizle
                      </button>
                    </>
                  )}
                </div>
              </div>

              {selectedPlaylist.tracks.length === 0 ? (
                <div className="mt-5 rounded-lg border border-dashed border-slate-800 py-12 text-center">
                  <p className="text-sm text-slate-300">Bu listede henüz parça yok.</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Yukarıdan YouTube araması yapın, AI ile liste üretin veya bilgisayarınızdan MP3 seçin.
                  </p>
                </div>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-800 text-xs font-medium text-slate-400">
                        <th className="py-2 pr-3 w-10">#</th>
                        <th className="py-2 pr-3">Şarkı</th>
                        <th className="py-2 pr-3">Kaynak</th>
                        <th className="py-2 pr-3 text-right">Süre</th>
                        <th className="py-2 text-right">İşlem</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {selectedPlaylist.tracks.map((entry, idx) => {
                        const isExpiredLocal =
                          entry.sourceType === 'local' && !entry.localUrl;
                        const isCurrentlyPlaying = Boolean(
                          currentTrack &&
                            ((entry.videoId && currentTrack.videoId === entry.videoId) ||
                              (entry.localUrl && currentTrack.localUrl === entry.localUrl) ||
                              currentTrack.baslik.toLowerCase() === entry.baslik.toLowerCase())
                        );
                        const isNextCursor =
                          !settings.playlistShuffle &&
                          selectedTrackCount > 0 &&
                          idx === selectedCursor;
                        return (
                          <tr
                            key={entry.uid}
                            className={`transition-colors ${
                              isCurrentlyPlaying
                                ? 'bg-amber-500/10'
                                : isNextCursor
                                ? 'bg-emerald-500/5'
                                : 'hover:bg-slate-800/30'
                            }`}
                          >
                            <td className="py-2.5 pr-3 font-mono tabular-nums text-xs text-slate-500">
                              {idx + 1}
                            </td>
                            <td className="py-2.5 pr-3 max-w-[300px]">
                              <div className="flex items-center gap-2">
                                <span className="truncate font-medium text-slate-100">
                                  {entry.sarkiAdi}
                                </span>
                                {isCurrentlyPlaying && (
                                  <span className="shrink-0 text-[11px] font-semibold text-amber-400">
                                    · Çalıyor
                                  </span>
                                )}
                                {!isCurrentlyPlaying && isNextCursor && (
                                  <span className="shrink-0 text-[11px] font-medium text-emerald-400">
                                    · Sıradaki
                                  </span>
                                )}
                              </div>
                              <div className="truncate text-xs text-slate-400">
                                {entry.sanatci}
                              </div>
                              {isExpiredLocal && (
                                <div className="text-[11px] text-amber-400">
                                  Yerel dosya bağlantısı yenilenmeli (Dosya Seç)
                                </div>
                              )}
                            </td>
                            <td className="py-2.5 pr-3 text-xs whitespace-nowrap">
                              {entry.sourceType === 'local' ? (
                                <span className="text-emerald-400">Yerel MP3</span>
                              ) : entry.videoId ? (
                                <span className="text-slate-300">YouTube</span>
                              ) : (
                                <span className="text-slate-500">Oto Arama</span>
                              )}
                            </td>
                            <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-xs text-slate-400">
                              {entry.sure || '—'}
                            </td>
                            <td className="py-2.5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={isExpiredLocal}
                                  onClick={() =>
                                    onPlayPlaylistEntryNow(entry, selectedPlaylist.name, idx)
                                  }
                                  title="Şimdi Çal"
                                  className="rounded p-1.5 text-amber-400 hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                                >
                                  <Play className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={isExpiredLocal}
                                  onClick={() =>
                                    onQueuePlaylistEntry(entry, selectedPlaylist.name)
                                  }
                                  className="rounded px-2 py-1 text-xs text-slate-300 hover:bg-slate-800 hover:text-amber-300 disabled:opacity-30 cursor-pointer"
                                >
                                  Sıraya
                                </button>
                                <button
                                  type="button"
                                  disabled={idx <= 0}
                                  onClick={() =>
                                    onMoveTrackInPlaylist(selectedPlaylist.id, idx, -1)
                                  }
                                  aria-label="Yukarı taşı"
                                  className="rounded p-1 text-slate-400 hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx >= selectedPlaylist.tracks.length - 1}
                                  onClick={() =>
                                    onMoveTrackInPlaylist(selectedPlaylist.id, idx, 1)
                                  }
                                  aria-label="Aşağı taşı"
                                  className="rounded p-1 text-slate-400 hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onRemoveTrackFromPlaylist(selectedPlaylist.id, entry.uid)
                                  }
                                  aria-label="Listeden kaldır"
                                  className="rounded p-1 text-slate-500 hover:text-red-400 cursor-pointer"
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
            </>
          ) : null}
        </section>
      </div>
    </div>
  );
}
