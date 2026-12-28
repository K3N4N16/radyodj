import { FormEvent, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Ban,
  Download,
  Flame,
  Gift,
  Heart,
  MessageSquare,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Users,
  Volume2,
  Wand2,
} from 'lucide-react';
import { DEDICATION_PRESETS, SAMPLE_REQUESTS } from '../constants/defaults';
import {
  DedicationInfo,
  ListenerMessage,
  RequestFilterConfig,
  RequestHistoryRecord,
  TrackItem,
} from '../types/radio';
import { computeTopRequestedSongs } from '../utils/broadcastProgram';

interface QueueViewProps {
  currentTrack: TrackItem | null;
  queue: TrackItem[];
  history: TrackItem[];
  listenerMessages: ListenerMessage[];
  isSearching: boolean;
  isAutoDjLoading: boolean;
  isGemLoading?: boolean;
  onMoveTrack: (index: number, direction: -1 | 1) => void;
  onPlayTrackNow: (uid: string) => void;
  onRemoveTrack: (uid: string) => void;
  onClearQueue: () => void;
  onQuickAddRequest: (user: string, query: string, dedication?: DedicationInfo) => void;
  onSendListenerMessage: (from: string, to: string, message: string, readOnAir: boolean) => void;
  onSpeakListenerMessage: (msg: ListenerMessage) => void;
  onLikeListenerMessage: (id: string) => void;
  onDeleteListenerMessage: (id: string) => void;
  onTriggerAutoDj: () => void;
  onDownloadReport: () => void;
  onGreetVipListener?: (listenerName: string, requestCount: number) => void;
  requestFilter?: RequestFilterConfig;
  requestCooldownMinutes?: number;
  requestHistory?: RequestHistoryRecord[];
  onUpdateRequestFilter?: (patch: Partial<RequestFilterConfig>) => void;
  onUpdateRequestCooldownMinutes?: (minutes: number) => void;
  onClearRequestHistory?: () => void;
}

export function QueueView({
  currentTrack,
  queue,
  history,
  listenerMessages,
  isSearching,
  isAutoDjLoading,
  isGemLoading = false,
  onMoveTrack,
  onPlayTrackNow,
  onRemoveTrack,
  onClearQueue,
  onQuickAddRequest,
  onSendListenerMessage,
  onSpeakListenerMessage,
  onLikeListenerMessage,
  onDeleteListenerMessage,
  onTriggerAutoDj,
  onDownloadReport,
  onGreetVipListener,
  requestFilter,
  requestCooldownMinutes = 0.5,
  requestHistory = [],
  onUpdateRequestFilter,
  onUpdateRequestCooldownMinutes,
  onClearRequestHistory,
}: QueueViewProps) {
  const [composerMode, setComposerMode] = useState<'dedication' | 'request' | 'message'>('dedication');
  const [filter, setFilter] = useState('');
  const [blacklistInput, setBlacklistInput] = useState('');

  // Normal request state
  const [reqUser, setReqUser] = useState('');
  const [reqQuery, setReqQuery] = useState('');

  // Dedication state
  const [dedFrom, setDedFrom] = useState('');
  const [dedTo, setDedTo] = useState('');
  const [dedSong, setDedSong] = useState('');
  const [dedNote, setDedNote] = useState('');

  // Listener message state
  const [msgFrom, setMsgFrom] = useState('');
  const [msgTo, setMsgTo] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [msgReadOnAir, setMsgReadOnAir] = useState(true);

  const normalizedFilter = filter.trim().toLowerCase();
  const filteredQueue = queue.filter(
    (item) =>
      !normalizedFilter ||
      item.baslik.toLowerCase().includes(normalizedFilter) ||
      item.kullanici.toLowerCase().includes(normalizedFilter) ||
      item.sanatci.toLowerCase().includes(normalizedFilter) ||
      item.armagan?.alici.toLowerCase().includes(normalizedFilter) ||
      item.armagan?.mesaj.toLowerCase().includes(normalizedFilter)
  );

  // Compute VIP listener engagement across history, queue, and listener messages
  const vipMap = new Map<
    string,
    { name: string; requests: number; dedications: number; messages: number }
  >();
  const bumpVip = (rawName: string | undefined, kind: 'request' | 'dedication' | 'message') => {
    const clean = (rawName || '').trim();
    if (
      !clean ||
      clean === 'Otomatik DJ' ||
      clean === 'Misafir' ||
      clean === 'Gem AI' ||
      clean.startsWith('Oto-Playlist')
    ) {
      return;
    }
    const key = clean.toLowerCase();
    const existing = vipMap.get(key) || {
      name: clean,
      requests: 0,
      dedications: 0,
      messages: 0,
    };
    if (kind === 'request') existing.requests += 1;
    else if (kind === 'dedication') existing.dedications += 1;
    else existing.messages += 1;
    vipMap.set(key, existing);
  };

  for (const item of [...(currentTrack ? [currentTrack] : []), ...queue, ...history]) {
    if (!item.isAutoDj && !item.isPlaylistTrack) {
      bumpVip(item.kullanici, 'request');
    }
    if (item.armagan?.gonderen) {
      bumpVip(item.armagan.gonderen, 'dedication');
    }
  }
  for (const m of listenerMessages) {
    bumpVip(m.from, 'message');
  }

  const vipListeners = Array.from(vipMap.values())
    .sort(
      (a, b) =>
        b.requests * 2 +
        b.dedications * 2 +
        b.messages -
        (a.requests * 2 + a.dedications * 2 + a.messages)
    )
    .slice(0, 6);

  const handleDedicationSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!dedSong.trim() || !dedTo.trim()) return;
    const sender = dedFrom.trim() || 'Misafir';
    const recipient = dedTo.trim();
    const note = dedNote.trim() || 'Sana özel keyifli dinlemeler!';
    onQuickAddRequest(sender, dedSong.trim(), {
      gonderen: sender,
      alici: recipient,
      mesaj: note,
    });
    setDedSong('');
    setDedNote('');
  };

  const handleRequestSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!reqQuery.trim()) return;
    onQuickAddRequest(reqUser.trim() || 'Misafir', reqQuery.trim());
    setReqQuery('');
  };

  const handleMessageSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!msgBody.trim()) return;
    onSendListenerMessage(
      msgFrom.trim() || 'Misafir',
      msgTo.trim() || 'Tüm Dinleyiciler',
      msgBody.trim(),
      msgReadOnAir
    );
    setMsgBody('');
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-6 py-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-50">
            Sıra, Şarkı Armağan ve Dinleyici Mesajları
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Sevdiklerinize özel notla şarkı armağan edin, arkadaşlarınıza canlı radyo mesajı gönderin ve yayın sırasını yönetin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onTriggerAutoDj}
            disabled={isAutoDjLoading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#131A26] px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/60 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Wand2 className="h-3.5 w-3.5 text-amber-400" />
            {isAutoDjLoading ? 'Otomatik DJ Seçiyor...' : 'Otomatik DJ ile Parça Ekle'}
          </button>
          {queue.length > 0 && (
            <button
              type="button"
              onClick={onClearQueue}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#131A26] px-4 py-2 text-xs font-medium text-red-300 transition-colors hover:border-red-500/60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Kuyruğu Temizle
            </button>
          )}
        </div>
      </div>

      {/* Interactive Composer: Dedication / Normal Request / Friend Message */}
      <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B0F17] p-1">
            <button
              type="button"
              onClick={() => setComposerMode('dedication')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                composerMode === 'dedication'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Gift className="h-3.5 w-3.5" />
              Şarkı Armağan Et
            </button>
            <button
              type="button"
              onClick={() => setComposerMode('message')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                composerMode === 'message'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Arkadaşa Mesaj
            </button>
            <button
              type="button"
              onClick={() => setComposerMode('request')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                composerMode === 'request'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Plus className="h-3.5 w-3.5" />
              Normal İstek
            </button>
          </div>

          <span className="font-mono text-xs text-slate-500">
            {composerMode === 'dedication'
              ? 'Sohbet komutu: armağan Kişi | Şarkı | Mesaj'
              : composerMode === 'message'
              ? 'Sohbet komutu: mesaj Kişi | Mesajınız'
              : 'Sohbet komutu: çal Sanatçı - Şarkı Adı'}
          </span>
        </div>

        {composerMode === 'dedication' && (
          <form onSubmit={handleDedicationSubmit} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={dedFrom}
                onChange={(e) => setDedFrom(e.target.value)}
                placeholder="Gönderen (örn. Ali)"
                className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
              <input
                type="text"
                value={dedTo}
                onChange={(e) => setDedTo(e.target.value)}
                placeholder="Armağan Edilen Kişi (örn. Ayşe)"
                className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
              <input
                type="text"
                value={dedSong}
                onChange={(e) => setDedSong(e.target.value)}
                placeholder="Sanatçı - Şarkı Adı"
                className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={dedNote}
                onChange={(e) => setDedNote(e.target.value)}
                placeholder="Şarkıdan önce DJ'in sesli okuyacağı özel mesajınız..."
                className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isSearching || !dedSong.trim() || !dedTo.trim()}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Gift className="h-4 w-4" />
                {isSearching ? 'Aranıyor...' : 'Armağanı Sıraya Al'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400">Hazır Notlar:</span>
              {DEDICATION_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setDedNote(preset.text)}
                  className="rounded-md border border-slate-800 bg-[#0B0F17] px-2.5 py-1 text-xs text-slate-300 hover:border-amber-500/50 hover:text-amber-300 cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </form>
        )}

        {composerMode === 'message' && (
          <form onSubmit={handleMessageSubmit} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={msgFrom}
                onChange={(e) => setMsgFrom(e.target.value)}
                placeholder="Kimden (örn. Murat)"
                className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
              <input
                type="text"
                value={msgTo}
                onChange={(e) => setMsgTo(e.target.value)}
                placeholder="Kime (boş bırakılırsa: Tüm Dinleyiciler)"
                className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="text"
                value={msgBody}
                onChange={(e) => setMsgBody(e.target.value)}
                placeholder="Arkadaşınıza veya dinleyicilere mesajınızı yazın..."
                className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
              <label className="flex items-center gap-2 text-xs text-slate-300 whitespace-nowrap cursor-pointer">
                <input
                  type="checkbox"
                  checked={msgReadOnAir}
                  onChange={(e) => setMsgReadOnAir(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-700 bg-slate-900 accent-amber-500"
                />
                Yayında Sesli Oku
              </label>
              <button
                type="submit"
                disabled={!msgBody.trim()}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquare className="h-4 w-4" />
                Mesajı Gönder
              </button>
            </div>
          </form>
        )}

        {composerMode === 'request' && (
          <div className="mt-4 space-y-4">
            <form onSubmit={handleRequestSubmit} className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={reqUser}
                onChange={(e) => setReqUser(e.target.value)}
                placeholder="İsteyen Kullanıcı"
                className="w-full sm:w-48 rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
              <input
                type="text"
                value={reqQuery}
                onChange={(e) => setReqQuery(e.target.value)}
                placeholder="Sanatçı - Şarkı Adı yazın..."
                className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isSearching || !reqQuery.trim()}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                {isSearching ? 'Aranıyor...' : 'İsteği Sıraya Al'}
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400">Hızlı Test İstekleri:</span>
              {SAMPLE_REQUESTS.map((req) => (
                <button
                  key={req.label}
                  type="button"
                  disabled={isSearching}
                  onClick={() => onQuickAddRequest(req.user, req.label)}
                  className="rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-1.5 text-xs text-slate-300 transition-colors hover:border-amber-500/50 hover:text-amber-300 disabled:opacity-40 cursor-pointer"
                >
                  {req.user} · {req.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Listener Messages Board */}
      <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-base font-semibold text-slate-100">
              Dinleyici Mesaj Panosu
            </h2>
            <span className="font-mono tabular-nums text-xs text-slate-400">
              {listenerMessages.length} mesaj
            </span>
          </div>
        </div>

        {listenerMessages.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Henüz dinleyici mesajı yok. Yukarıdan veya sohbetten &ldquo;mesaj Kişi | Not&rdquo; göndererek başlatabilirsiniz.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-800/70">
            {listenerMessages.map((m) => (
              <div
                key={m.id}
                className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <strong className="font-semibold text-slate-100">{m.from}</strong>
                    <span aria-hidden="true">→</span>
                    <strong className="font-semibold text-amber-400">{m.to}</strong>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{m.timestamp}</span>
                    {m.readOnAir && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-400">Yayında Okundu</span>
                      </>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-200">{m.message}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLikeListenerMessage(m.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-[#0B0F17] px-2.5 py-1 text-xs text-slate-300 hover:border-amber-500/50 hover:text-amber-300 cursor-pointer"
                  >
                    <Heart className="h-3.5 w-3.5 text-amber-400" />
                    <span className="font-mono tabular-nums">{m.likes}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSpeakListenerMessage(m)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-[#0B0F17] px-2.5 py-1 text-xs text-slate-200 hover:border-amber-500/50 hover:text-amber-300 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Yayında Oku
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteListenerMessage(m.id)}
                    aria-label="Mesajı sil"
                    className="rounded-md p-1.5 text-slate-500 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* VIP Listener Stats & 1-Click Gem Greeting */}
      <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            <Users className="h-4 w-4 text-amber-400" />
            <h2 className="font-display text-base font-semibold text-slate-100">
              VIP Dinleyiciler ve Katılım İstatistikleri
            </h2>
          </div>
          <span className="text-xs text-slate-400">
            En aktif dinleyicilere tek tıkla canlı Gem AI teşekkürü gönderin
          </span>
        </div>

        {vipListeners.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500">
            İstek, armağan veya mesaj gönderen dinleyiciler burada otomatik sıralanacaktır.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {vipListeners.map((vip, idx) => {
              const totalActions = vip.requests + vip.dedications + vip.messages;
              return (
                <div
                  key={vip.name}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono tabular-nums text-xs font-semibold text-amber-400">
                        #{idx + 1}
                      </span>
                      <span className="truncate text-sm font-semibold text-slate-100">
                        {vip.name}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-mono tabular-nums text-slate-400">
                      <span>{vip.requests} istek</span>
                      <span>·</span>
                      <span>{vip.dedications} armağan</span>
                      <span>·</span>
                      <span>{vip.messages} mesaj</span>
                    </div>
                  </div>
                  {onGreetVipListener && (
                    <button
                      type="button"
                      disabled={isGemLoading}
                      onClick={() => onGreetVipListener(vip.name, totalActions)}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-xs font-medium text-amber-300 transition-colors hover:bg-amber-500/20 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Gem Selam
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Queue Grid */}
      <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-base font-semibold text-slate-100">
              Bekleyen İstekler ve Armağanlar
            </h2>
            <span className="font-mono tabular-nums text-xs text-slate-400">
              {queue.length} parça
            </span>
            {currentTrack && (
              <>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="text-xs text-emerald-400 truncate max-w-md">
                  Şu an çalıyor: {currentTrack.baslik}
                </span>
              </>
            )}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Sırada veya armağanda ara..."
              className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        {filteredQueue.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-400">
            {queue.length === 0
              ? 'Bekleyen şarkı isteği bulunmuyor.'
              : 'Arama kriterine uyan istek bulunamadı.'}
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs font-medium text-slate-400">
                  <th className="py-2 pr-3 w-12">Sıra</th>
                  <th className="py-2 pr-3">Parça &amp; Armağan</th>
                  <th className="py-2 pr-3">İsteyen</th>
                  <th className="py-2 pr-3">Eklendi</th>
                  <th className="py-2 pr-3 text-right">Süre</th>
                  <th className="py-2 text-right">Kontrol</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredQueue.map((item) => {
                  const realIdx = queue.findIndex((q) => q.uid === item.uid);
                  return (
                    <tr key={item.uid} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-2.5 pr-3 font-mono tabular-nums text-xs text-slate-400">
                        {realIdx + 1}
                      </td>
                      <td className="py-2.5 pr-3">
                        <div className="font-medium text-slate-100">{item.baslik}</div>
                        <div className="text-xs text-slate-400">
                          {item.sanatci} · {item.sarkiAdi}
                        </div>
                        {item.armagan && (
                          <div className="mt-1 text-xs text-amber-400">
                            Armağan: {item.armagan.gonderen} → {item.armagan.alici} · &ldquo;{item.armagan.mesaj}&rdquo;
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 pr-3 text-xs text-slate-300">{item.kullanici}</td>
                      <td className="py-2.5 pr-3 font-mono tabular-nums text-xs text-slate-400">
                        {item.addedAt}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-xs text-slate-300">
                        {item.sure}
                      </td>
                      <td className="py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onMoveTrack(realIdx, -1)}
                            disabled={realIdx <= 0}
                            aria-label="Yukarı taşı"
                            className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onMoveTrack(realIdx, 1)}
                            disabled={realIdx >= queue.length - 1}
                            aria-label="Aşağı taşı"
                            className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onPlayTrackNow(item.uid)}
                            aria-label="Şimdi çal"
                            className="rounded p-1.5 text-amber-400 hover:bg-slate-800 cursor-pointer"
                          >
                            <Play className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveTrack(item.uid)}
                            aria-label="Sıradan çıkar"
                            className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-red-400 cursor-pointer"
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
      </section>

      {/* Recently Played History */}
      <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-base font-semibold text-slate-100">
              Yayın Geçmişi
            </h2>
            <span className="font-mono tabular-nums text-xs text-slate-400">
              {history.length} çalınan
            </span>
          </div>

          <button
            type="button"
            onClick={onDownloadReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0F17] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/60 hover:text-amber-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-amber-400" />
            Yayın Raporu İndir (.txt)
          </button>
        </div>

        {history.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Henüz tamamlanan şarkı yok.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs font-medium text-slate-400">
                  <th className="py-2 pr-3">Saat</th>
                  <th className="py-2 pr-3">Şarkı</th>
                  <th className="py-2 pr-3">İsteyen</th>
                  <th className="py-2 pr-3 text-right">Beğeni</th>
                  <th className="py-2 pr-3 text-right">Süre</th>
                  <th className="py-2 text-right">Tekrar İste</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {history.map((item) => (
                  <tr key={`${item.uid}-${item.addedAt}`} className="hover:bg-slate-800/30">
                    <td className="py-2.5 pr-3 font-mono tabular-nums text-xs text-slate-400">
                      {item.addedAt}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-200">
                      <div>{item.baslik}</div>
                      {item.armagan && (
                        <div className="text-xs text-amber-400">
                          Armağan: {item.armagan.gonderen} → {item.armagan.alici}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-slate-400">{item.kullanici}</td>
                    <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-xs text-slate-400">
                      {item.likes || 0}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-xs text-slate-400">
                      {item.sure}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onQuickAddRequest(item.kullanici, item.sorgu, item.armagan)}
                        className="text-xs font-medium text-amber-400 hover:text-amber-300 cursor-pointer"
                      >
                        Tekrar Sırala
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Request History, Top Requested Songs & Blacklist Filters */}
      {requestFilter && onUpdateRequestFilter && (
        <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-2.5">
              <Ban className="h-5 w-5 text-amber-400" />
              <div>
                <h2 className="font-display text-base font-semibold text-slate-100">
                  İstek Geçmişi, En Çok İstenenler &amp; Kara Liste Filtreleri
                </h2>
                <p className="text-xs text-slate-400">
                  Tekrar istek süre sınırını, saatlik kişi limitini ve engellenecek şarkı/kelimeleri yönetin.
                </p>
              </div>
            </div>

            {requestHistory.length > 0 && onClearRequestHistory && (
              <button
                type="button"
                onClick={onClearRequestHistory}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-1.5 text-xs text-slate-300 hover:border-red-500/50 hover:text-red-300 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Geçmişi Temizle
              </button>
            )}
          </div>

          {/* Filter Rules */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <label className="block space-y-1.5">
              <span className="block text-xs font-medium text-slate-400">
                Kullanıcı Tekrar İstek Süresi (dk)
              </span>
              <input
                type="number"
                min={0}
                max={60}
                step={0.5}
                value={requestCooldownMinutes}
                onChange={(e) =>
                  onUpdateRequestCooldownMinutes?.(Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="block text-xs font-medium text-slate-400">
                Aynı Şarkı Tekrar Engeli (dk)
              </span>
              <input
                type="number"
                min={0}
                max={360}
                value={requestFilter.songRepeatCooldownMinutes}
                onChange={(e) =>
                  onUpdateRequestFilter({
                    songRepeatCooldownMinutes: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="block text-xs font-medium text-slate-400">
                Kişi Başı Saatlik Limit (0 = sınırsız)
              </span>
              <input
                type="number"
                min={0}
                max={50}
                value={requestFilter.maxRequestsPerUserPerHour}
                onChange={(e) =>
                  onUpdateRequestFilter({
                    maxRequestsPerUserPerHour: Math.max(0, Math.round(Number(e.target.value) || 0)),
                  })
                }
                className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </label>
          </div>

          {/* Blacklist manager */}
          <div className="space-y-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={blacklistInput}
                onChange={(e) => setBlacklistInput(e.target.value)}
                placeholder="Kara listeye şarkı, sanatçı veya kelime ekle (örn. küfür, istemediğiniz parça)..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const term = blacklistInput.trim();
                    if (term && !requestFilter.blacklistTerms.includes(term)) {
                      onUpdateRequestFilter({
                        blacklistTerms: [...requestFilter.blacklistTerms, term],
                      });
                      setBlacklistInput('');
                    }
                  }
                }}
                className="flex-1 rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const term = blacklistInput.trim();
                  if (term && !requestFilter.blacklistTerms.includes(term)) {
                    onUpdateRequestFilter({
                      blacklistTerms: [...requestFilter.blacklistTerms, term],
                    });
                    setBlacklistInput('');
                  }
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-100 hover:bg-slate-700 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Kara Listeye Ekle
              </button>
            </div>

            {requestFilter.blacklistTerms.length === 0 ? (
              <p className="text-[11px] text-slate-500">
                Kara listede henüz engelli şarkı veya kelime bulunmuyor.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {requestFilter.blacklistTerms.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() =>
                      onUpdateRequestFilter({
                        blacklistTerms: requestFilter.blacklistTerms.filter((t) => t !== term),
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-md border border-red-500/40 bg-red-500/10 px-2.5 py-1 text-xs text-red-200 hover:bg-red-500/20 cursor-pointer"
                    title="Kaldırmak için tıklayın"
                  >
                    {term}
                    <span aria-hidden="true" className="text-red-400">×</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Most Requested Ranking */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <Flame className="h-4 w-4 text-amber-400" />
                En Çok İstenen Şarkılar
              </div>
              {computeTopRequestedSongs(requestHistory, 6).length === 0 ? (
                <p className="rounded-lg border border-slate-800 bg-[#0B0F17] py-6 text-center text-xs text-slate-500">
                  İstek geldikçe en çok istenen parçalar burada sıralanır.
                </p>
              ) : (
                <div className="divide-y divide-slate-800/70 rounded-lg border border-slate-800 bg-[#0B0F17]">
                  {computeTopRequestedSongs(requestHistory, 6).map((song, idx) => (
                    <div
                      key={song.key}
                      className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0 truncate">
                        <span className="font-mono tabular-nums text-amber-400 mr-2">
                          #{idx + 1}
                        </span>
                        <span className="text-slate-100">{song.title}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono tabular-nums text-slate-400">
                          {song.count}x
                        </span>
                        <button
                          type="button"
                          onClick={() => onQuickAddRequest(song.lastRequester, song.query)}
                          className="text-amber-400 hover:text-amber-300 cursor-pointer"
                        >
                          Sırala
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Request Log */}
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-200">
                Son İstek Kayıtları ({requestHistory.length})
              </div>
              {requestHistory.length === 0 ? (
                <p className="rounded-lg border border-slate-800 bg-[#0B0F17] py-6 text-center text-xs text-slate-500">
                  Henüz kabul edilen veya engellenen istek kaydı yok.
                </p>
              ) : (
                <div className="max-h-56 divide-y divide-slate-800/70 overflow-y-auto rounded-lg border border-slate-800 bg-[#0B0F17]">
                  {requestHistory.slice(0, 15).map((rec) => (
                    <div
                      key={rec.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0 truncate">
                        <span className="font-mono tabular-nums text-[11px] text-slate-500 mr-1.5">
                          {rec.timestamp}
                        </span>
                        <span className="font-medium text-slate-200">{rec.requester}:</span>{' '}
                        <span className="text-slate-300">{rec.title || rec.query}</span>
                        {rec.reason && (
                          <span className="ml-1.5 text-[11px] text-red-400">({rec.reason})</span>
                        )}
                      </div>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          rec.status === 'accepted'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-red-500/15 text-red-300'
                        }`}
                      >
                        {rec.status === 'accepted' ? 'Alındı' : 'Engelli'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
