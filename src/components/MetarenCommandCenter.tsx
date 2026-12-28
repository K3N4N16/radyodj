import { useMemo, useState } from 'react';
import {
  Ban,
  Bot,
  Code2,
  Coffee,
  Copy,
  EyeOff,
  FileCode2,
  Gamepad2,
  Link2,
  Lock,
  MessageSquare,
  Search,
  Send,
  Shield,
  Sparkles,
  Table2,
  Trash2,
  Trophy,
  Unlock,
  UserCheck,
  UserX,
} from 'lucide-react';
import type {
  MetarenModuleConfig,
  MetarenPresenceMode,
  MetarenStatusSnapshot,
} from '../types/radio';
import { apiFetch } from '../utils/authSession';

interface MetarenCommandCenterProps {
  siteId?: string;
  status: MetarenStatusSnapshot;
  selectedNick: string;
  onSelectNick: (nick: string) => void;
  onStatusChange?: (status: MetarenStatusSnapshot) => void;
  onNotice?: (notice: { ok: boolean; text: string }) => void;
  wordGameEnabled?: boolean;
  stationName?: string;
  onToggleWordGameEnabled?: (next: boolean) => void;
  onQuickEntertainment?: (action: 'word_builder' | 'horoscope' | 'fortune' | 'dice' | 'quote') => void;
}

type CommandCenterTab = 'modules' | 'tables' | 'private' | 'intel';

const TREAT_ITEMS: Array<{ index: number; label: string }> = [
  { index: 0, label: 'Çay İkramı' },
  { index: 1, label: 'Türk Kahvesi' },
  { index: 2, label: 'Soğuk İçecek' },
  { index: 3, label: 'Kırmızı Gül' },
  { index: 4, label: 'Kalp' },
  { index: 5, label: 'Nazar Boncuğu' },
  { index: 6, label: 'Alkış' },
  { index: 7, label: 'Müzik Notası' },
];

export function MetarenCommandCenter({
  siteId,
  status,
  selectedNick,
  onSelectNick,
  onStatusChange,
  onNotice,
  wordGameEnabled = true,
  stationName = 'Radyo',
  onToggleWordGameEnabled,
  onQuickEntertainment,
}: MetarenCommandCenterProps) {
  const effectiveSiteId = siteId || status.siteId;
  const [activeTab, setActiveTab] = useState<CommandCenterTab>('modules');
  const [busyKey, setBusyKey] = useState<string | null>(null);

  // Presence draft
  const [presenceMode, setPresenceMode] = useState<MetarenPresenceMode>(
    status.modules.botPresenceMode || 'online'
  );
  const [presenceNote, setPresenceNote] = useState(status.modules.botPresenceNote || '');

  // Treat controls
  const [treatScope, setTreatScope] = useState<'lobby' | 'user' | 'table'>('lobby');
  const [treatItemIndex, setTreatItemIndex] = useState(0);
  const [treatTableNo, setTreatTableNo] = useState('');

  // Tables filter & quick message
  const [tableSearch, setTableSearch] = useState('');
  const [tableMsgDrafts, setTableMsgDrafts] = useState<Record<string, string>>({});
  const [allTablesDraft, setAllTablesDraft] = useState('');
  const [confirmDisbandNo, setConfirmDisbandNo] = useState<string | null>(null);

  // Private messages
  const [pmFilter, setPmFilter] = useState('');
  const [pmTo, setPmTo] = useState('');
  const [pmDraft, setPmDraft] = useState('');
  const [privWelcomeDraft, setPrivWelcomeDraft] = useState(
    status.modules.privateWelcomeTemplate ||
      'Merhaba {kullanici}! {radyo} yayınına hoş geldin. Şarkı isteği için !çal şarkı adı yazabilirsin.'
  );
  const [copiedPhp, setCopiedPhp] = useState(false);
  const [copiedAyarPhp, setCopiedAyarPhp] = useState(false);

  // Lobby media share (ses kaydı / video / bağlantı)
  const [mediaKind, setMediaKind] = useState<'audio' | 'video' | 'link'>('audio');
  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaScope, setMediaScope] = useState<'lobby' | 'all_tables' | 'private'>('lobby');

  // Admin & Intel
  const [reasonDraft, setReasonDraft] = useState('');
  const [muteMinutes, setMuteMinutes] = useState(10);

  const effectiveTargetNick = (pmTo || selectedNick).trim();

  const toggleModule = async (patch: Partial<MetarenModuleConfig>, label: string) => {
    setBusyKey(`mod:${label}`);
    try {
      const res = await apiFetch('/api/metaren/modules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...(effectiveSiteId ? { siteId: effectiveSiteId } : {}), ...patch }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onNotice?.({ ok: false, text: data?.error || `${label} güncellenemedi.` });
        return;
      }
      if (data.status) onStatusChange?.(data.status as MetarenStatusSnapshot);
    } finally {
      setBusyKey(null);
    }
  };

  const applyPresence = async () => {
    setBusyKey('presence');
    try {
      const res = await apiFetch('/api/metaren/presence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(effectiveSiteId ? { siteId: effectiveSiteId } : {}),
          mode: presenceMode,
          note: presenceNote.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onNotice?.({ ok: false, text: data?.error || 'Bot durumu ayarlanamadı.' });
        return;
      }
      if (data.status) onStatusChange?.(data.status as MetarenStatusSnapshot);
      onNotice?.({
        ok: true,
        text: data.sent
          ? 'Bot çevrimiçi durumu sunucuya gönderildi.'
          : 'Bot durumu kaydedildi (bağlanınca otomatik uygulanacak).',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const runAdminAction = async (
    payload: Record<string, unknown>,
    successMsg?: string,
    key = 'action'
  ) => {
    setBusyKey(key);
    try {
      const res = await apiFetch('/api/metaren/admin-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(effectiveSiteId ? { siteId: effectiveSiteId } : {}),
          ...payload,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onNotice?.({ ok: false, text: data?.error || 'Komut gönderilemedi.' });
        return false;
      }
      if (data.status) onStatusChange?.(data.status as MetarenStatusSnapshot);
      if (successMsg) onNotice?.({ ok: true, text: successMsg });
      return true;
    } finally {
      setBusyKey(null);
    }
  };

  const sendDirectMessage = async (
    target: 'lobby' | 'private' | 'table' | 'all_tables',
    opts: { to?: string; tableNo?: string; message: string }
  ) => {
    const msg = opts.message.trim();
    if (!msg) return false;
    setBusyKey(`send:${target}:${opts.tableNo || opts.to || ''}`);
    try {
      const res = await apiFetch('/api/metaren/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(effectiveSiteId ? { siteId: effectiveSiteId } : {}),
          target,
          to: opts.to,
          tableNo: opts.tableNo,
          message: msg,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onNotice?.({ ok: false, text: data?.error || 'Mesaj gönderilemedi.' });
        return false;
      }
      if (data.status) onStatusChange?.(data.status as MetarenStatusSnapshot);
      if (target === 'all_tables') {
        onNotice?.({
          ok: true,
          text: `${data.sentTablesCount || 0} açık masaya MMESAJ duyurusu gönderildi.`,
        });
      }
      return true;
    } finally {
      setBusyKey(null);
    }
  };

  const triggerAiPmReply = async (to: string, message: string) => {
    setBusyKey(`pm-ai:${to}`);
    try {
      const res = await apiFetch('/api/metaren/pm-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(effectiveSiteId ? { siteId: effectiveSiteId } : {}),
          to,
          message,
          force: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.status) onStatusChange?.(data.status as MetarenStatusSnapshot);
      onNotice?.({
        ok: Boolean(data.ok),
        text: data.ok
          ? `${to} kullanıcısına AI özel yanıtı gönderildi.`
          : `AI yanıtı gönderilemedi (${data.reason || 'bağlantı veya modül kapalı'}).`,
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleCopyOyunPhpSnippet = async () => {
    const origin =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://SUNUCU_ADRESINIZ';
    const snippet = [
      '<?php',
      '// oyun.php / ortak ayar dosyası için güvenli canlı radyo durumu okuyucu (şifre/hash içermez)',
      `$radyoApi = '${origin}/api/public/state';`,
      '$ch = curl_init($radyoApi);',
      'curl_setopt_array($ch, [',
      '  CURLOPT_RETURNTRANSFER => true,',
      '  CURLOPT_TIMEOUT => 3,',
      '  CURLOPT_SSL_VERIFYPEER => true,',
      ']);',
      '$raw = curl_exec($ch);',
      'curl_close($ch);',
      '$radyoDurum = $raw ? json_decode($raw, true) : null;',
      '$radyoYayinUrl = $radyoDurum[\'streamUrl\'] ?? \'' + (status.radioUrl || '') + '\';',
      '$calanSarki = $radyoDurum[\'currentTrack\'][\'baslik\'] ?? \'\';',
      '$dinleyiciSayisi = (int)($radyoDurum[\'listenerCount\'] ?? 0);',
      '$istasyonAdi = $radyoDurum[\'stationName\'] ?? \'Radyo\';',
      '// Örn. oyun arayüzünde gösterim:',
      '// echo htmlspecialchars($istasyonAdi . ($calanSarki ? " - " . $calanSarki : ""), ENT_QUOTES, "UTF-8");',
      '?>',
    ].join('\n');
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedPhp(true);
      onNotice?.({ ok: true, text: 'oyun.php ortak ayar köprü kodu panoya kopyalandı.' });
      window.setTimeout(() => setCopiedPhp(false), 2000);
    } catch {
      onNotice?.({ ok: false, text: 'Panoya kopyalama izni verilemedi.' });
    }
  };

  const handleCopyAyarPhpSnippet = async () => {
    const origin =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://SUNUCU_ADRESINIZ';
    const safeStream = String(status.radioUrl || '').replace(/'/g, '');
    const safeStation = String(stationName || 'Radyo').replace(/'/g, '');
    const safeBot = String(status.botNick || '').replace(/'/g, '');
    const snippet = [
      '<?php',
      '// ayar.php ortak yapılandırma (yalnızca herkese açık alanlar — şifre/hash içermez)',
      '$radyoOrtakAyar = [',
      `  'durum_api' => '${origin}/api/public/state',`,
      `  'yayin_url' => '${safeStream}',`,
      `  'istasyon_adi' => '${safeStation}',`,
      `  'bot_nick' => '${safeBot}',`,
      `  'kelime_oyunu_aktif' => ${wordGameEnabled ? 'true' : 'false'},`,
      `  'ozel_istek_aktif' => ${status.modules.privateSongRequestEnabled ? 'true' : 'false'},`,
      `  'masa_dinleme_aktif' => ${status.modules.tableChatListenEnabled ? 'true' : 'false'},`,
      '];',
      '// Kullanım: include_once __DIR__ . "/ayar.php";',
      '?>',
    ].join('\n');
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedAyarPhp(true);
      onNotice?.({ ok: true, text: 'ayar.php ortak yapılandırma kodu panoya kopyalandı.' });
      window.setTimeout(() => setCopiedAyarPhp(false), 2000);
    } catch {
      onNotice?.({ ok: false, text: 'Panoya kopyalama izni verilemedi.' });
    }
  };

  const handleShareMediaToLobby = async () => {
    const trimmedUrl = mediaUrl.trim();
    if (!/^https?:\/\/[^\s]+$/i.test(trimmedUrl)) {
      onNotice?.({ ok: false, text: 'Lütfen geçerli bir https:// veya http:// bağlantısı girin.' });
      return;
    }
    const label =
      mediaTitle.trim() ||
      (mediaKind === 'audio' ? 'Ses Kaydı' : mediaKind === 'video' ? 'Video Paylaşımı' : 'Medya');
    const prefix = mediaKind === 'audio' ? 'Ses Kaydı' : mediaKind === 'video' ? 'Video' : 'Medya';
    const message = `[${prefix}] ${label}: ${trimmedUrl}`;
    if (mediaScope === 'private') {
      if (!effectiveTargetNick) {
        onNotice?.({ ok: false, text: 'Özel paylaşım için hedef kullanıcı nicki girin.' });
        return;
      }
      const ok = await sendDirectMessage('private', { to: effectiveTargetNick, message });
      if (ok) {
        setMediaTitle('');
        setMediaUrl('');
        onNotice?.({ ok: true, text: `${effectiveTargetNick} kullanıcısına medya bağlantısı gönderildi.` });
      }
      return;
    }
    const ok = await sendDirectMessage(mediaScope, { message });
    if (ok) {
      setMediaTitle('');
      setMediaUrl('');
      if (mediaScope === 'lobby') {
        onNotice?.({ ok: true, text: 'Medya bağlantısı lobi sohbetine paylaşıldı.' });
      }
    }
  };

  const filteredTables = useMemo(() => {
    const q = tableSearch.trim().toLocaleLowerCase('tr-TR');
    if (!q) return status.tables;
    return status.tables.filter((t) => {
      if (t.displayNo.toLocaleLowerCase('tr-TR').includes(q)) return true;
      if (t.no.toLocaleLowerCase('tr-TR').includes(q)) return true;
      return t.seats.some((s) => s.nick.toLocaleLowerCase('tr-TR').includes(q));
    });
  }, [status.tables, tableSearch]);

  const filteredPrivateMessages = useMemo(() => {
    const q = pmFilter.trim().toLocaleLowerCase('tr-TR');
    if (!q) return status.privateMessages;
    return status.privateMessages.filter(
      (m) =>
        m.peerNick.toLocaleLowerCase('tr-TR').includes(q) ||
        m.text.toLocaleLowerCase('tr-TR').includes(q)
    );
  }, [status.privateMessages, pmFilter]);

  return (
    <div className="space-y-4 border-t border-slate-800/80 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-sm font-semibold text-slate-100">
            Kale Komuta Merkezi (Mtr697 Tam Hakimiyet)
          </h3>
          <p className="text-xs text-slate-400">
            Modülleri tek tıkla açıp kapatın · Açık Masalar:{' '}
            <span className="font-mono tabular-nums text-slate-200">{status.tables.length}</span> ·
            Özel Mesajlar:{' '}
            <span className="font-mono tabular-nums text-slate-200">
              {status.privateMessages.length}
            </span>{' '}
            · Lobi Sohbeti:{' '}
            <span className={status.lobbyChatLocked ? 'text-red-300' : 'text-emerald-300'}>
              {status.lobbyChatLocked ? 'Kilitli' : 'Açık'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#0B0F17] p-1">
          {(
            [
              ['modules', 'Modül Anahtarları'],
              ['tables', `Masalar (${status.tables.length})`],
              ['private', `Özel Mesaj (${status.privateMessages.length})`],
              ['intel', 'Yetkili Kalesi & İstihbarat'],
            ] as Array<[CommandCenterTab, string]>
          ).map(([tabKey, label]) => (
            <button
              key={tabKey}
              type="button"
              onClick={() => setActiveTab(tabKey)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tabKey
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: MODÜL ANAHTARLARI */}
      {activeTab === 'modules' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
            {(
              [
                {
                  field: 'privateSongRequestEnabled',
                  title: 'Özelden Şarkı İsteği (!çal)',
                  desc: 'OMESAJ üzerinden gelen !çal / armağan komutlarını stüdyo kuyruğuna alır.',
                  value: status.modules.privateSongRequestEnabled,
                },
                {
                  field: 'privateAiReplyEnabled',
                  title: 'Özel Mesaj AI Oto-Yanıtı',
                  desc: 'Komut dışı özel mesajlara DJ yapay zekası ile özelden nazikçe yanıt verir.',
                  value: status.modules.privateAiReplyEnabled,
                },
                {
                  field: 'tableChatListenEnabled',
                  title: 'Masa Sohbeti Komut Dinleme',
                  desc: 'MMESAJ ile masalardan yazılan !çal isteklerini stüdyoya aktarır.',
                  value: status.modules.tableChatListenEnabled,
                },
                {
                  field: 'tournamentAnnounceEnabled',
                  title: 'Turnuva Eşleşme Duyurusu',
                  desc: 'SUNUCU/TURNUVA olaylarını lobi sohbetine otomatik duyurur.',
                  value: status.modules.tournamentAnnounceEnabled,
                },
                {
                  field: 'autoFloodGuardEnabled',
                  title: 'Kale Anti-Flood Kalkanı',
                  desc: `${status.modules.floodWindowSec} sn içinde ${status.modules.floodMaxMessages}+ ardışık mesajı uyarır / susturur.`,
                  value: status.modules.autoFloodGuardEnabled,
                },
                {
                  field: 'autoPrivateRequestAckEnabled',
                  title: 'Özel İstek Onay Mesajı (OMESAJ)',
                  desc: 'Özelden !çal isteği gelince kullanıcıya anında onay mesajı döner.',
                  value: status.modules.autoPrivateRequestAckEnabled !== false,
                },
                {
                  field: 'autoPrivateWelcomeEnabled',
                  title: 'Özelden Karşılama (OMESAJ)',
                  desc: 'Odaya giren kullanıcılara lobiyi kirletmeden özelden hoş geldin yazar.',
                  value: Boolean(status.modules.autoPrivateWelcomeEnabled),
                },
                {
                  field: 'autoPresenceSyncEnabled',
                  title: 'Canlı Şarkı → Bot Durumu (DURUM)',
                  desc: 'Çalan parçayı otomatik olarak botun Mtr697 çevrimiçi durum notuna işler.',
                  value: Boolean(status.modules.autoPresenceSyncEnabled),
                },
              ] as Array<{
                field: keyof MetarenModuleConfig;
                title: string;
                desc: string;
                value: boolean;
              }>
            ).map((mod) => (
              <button
                key={mod.field}
                type="button"
                disabled={busyKey === `mod:${mod.title}`}
                onClick={() => void toggleModule({ [mod.field]: !mod.value }, mod.title)}
                className={`flex flex-col justify-between rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                  mod.value
                    ? 'border-emerald-500/40 bg-[#0B0F17]'
                    : 'border-slate-800 bg-[#0B0F17]/70 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-100">{mod.title}</span>
                  <span
                    className={`font-mono text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                      mod.value ? 'text-emerald-400' : 'text-slate-500'
                    }`}
                  >
                    {mod.value ? 'Açık' : 'Kapalı'}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">{mod.desc}</p>
              </button>
            ))}

            {/* Flood Guard Settings Box */}
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-100">Anti-Flood Eşik Ayarı</span>
                <Shield className="h-3.5 w-3.5 text-amber-400" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <label className="space-y-1">
                  <span className="block text-[10px] text-slate-400">Max Mesaj</span>
                  <input
                    type="number"
                    min={3}
                    max={20}
                    value={status.modules.floodMaxMessages}
                    onChange={(e) =>
                      void toggleModule(
                        { floodMaxMessages: Number(e.target.value) || 6 },
                        'Flood eşiği'
                      )
                    }
                    className="w-full rounded border border-slate-800 bg-[#131A26] px-2 py-1 font-mono text-xs tabular-nums text-slate-100"
                  />
                </label>
                <label className="space-y-1">
                  <span className="block text-[10px] text-slate-400">Süre (sn)</span>
                  <input
                    type="number"
                    min={3}
                    max={60}
                    value={status.modules.floodWindowSec}
                    onChange={(e) =>
                      void toggleModule(
                        { floodWindowSec: Number(e.target.value) || 10 },
                        'Flood süresi'
                      )
                    }
                    className="w-full rounded border border-slate-800 bg-[#131A26] px-2 py-1 font-mono text-xs tabular-nums text-slate-100"
                  />
                </label>
                <label className="space-y-1">
                  <span className="block text-[10px] text-slate-400">Sustur (dk)</span>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={status.modules.autoMuteMinutes}
                    onChange={(e) =>
                      void toggleModule(
                        { autoMuteMinutes: Number(e.target.value) || 5 },
                        'Sustur süresi'
                      )
                    }
                    className="w-full rounded border border-slate-800 bg-[#131A26] px-2 py-1 font-mono text-xs tabular-nums text-slate-100"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Bot Presence + Quick Lobby Controls + Treats */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-200">
                  Bot Çevrimiçi Durumu (USER / DURUM)
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  {status.modules.botPresenceMode === 'busy'
                    ? 'Meşgul'
                    : status.modules.botPresenceMode === 'away'
                    ? 'Uzakta'
                    : 'Çevrimiçi'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    ['online', 'Çevrimiçi'],
                    ['busy', 'Meşgul (Yayında)'],
                    ['away', 'Uzakta'],
                  ] as Array<[MetarenPresenceMode, string]>
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPresenceMode(m)}
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                      presenceMode === m
                        ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                        : 'border-slate-800 bg-[#131A26] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={presenceNote}
                  onChange={(e) => setPresenceNote(e.target.value)}
                  placeholder="Durum notu (örn. Canlı DJ Yayınında)"
                  className="flex-1 rounded-lg border border-slate-800 bg-[#131A26] px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={busyKey === 'presence'}
                  onClick={() => void applyPresence()}
                  className="rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                >
                  Durumu Uygula
                </button>
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-200">
                  Hızlı İkram Gönder (ISMARLA)
                </span>
                <Coffee className="h-3.5 w-3.5 text-amber-400" />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={treatScope}
                  onChange={(e) => setTreatScope(e.target.value as 'lobby' | 'user' | 'table')}
                  className="rounded-lg border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-200"
                >
                  <option value="lobby">Tüm Lobiye</option>
                  <option value="user">Kişiye</option>
                  <option value="table">Masaya</option>
                </select>
                <select
                  value={treatItemIndex}
                  onChange={(e) => setTreatItemIndex(Number(e.target.value))}
                  className="rounded-lg border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-200"
                >
                  {TREAT_ITEMS.map((t) => (
                    <option key={t.index} value={t.index}>
                      {t.label}
                    </option>
                  ))}
                </select>
                {treatScope === 'user' && (
                  <input
                    type="text"
                    value={selectedNick}
                    onChange={(e) => onSelectNick(e.target.value)}
                    placeholder="Hedef Nick"
                    className="w-32 rounded-lg border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100"
                  />
                )}
                {treatScope === 'table' && (
                  <input
                    type="text"
                    value={treatTableNo}
                    onChange={(e) => setTreatTableNo(e.target.value)}
                    placeholder="Masa No"
                    className="w-24 rounded-lg border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100"
                  />
                )}
                <button
                  type="button"
                  disabled={!status.connected || busyKey === 'treat'}
                  onClick={() =>
                    void runAdminAction(
                      {
                        action: 'treat',
                        scope: treatScope,
                        itemIndex: treatItemIndex,
                        nick: selectedNick.trim(),
                        tableNo: treatTableNo.trim(),
                      },
                      'İkram paketi sunucuya gönderildi.',
                      'treat'
                    )
                  }
                  className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/25 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                >
                  İkram Et
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={!status.connected || busyKey === 'lock'}
                  onClick={() =>
                    void runAdminAction(
                      { action: 'toggle_lobby_chat' },
                      'Lobi sohbet kilidi komutu gönderildi.',
                      'lock'
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#131A26] px-3 py-1.5 text-xs text-slate-200 hover:border-amber-500/50 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                >
                  {status.lobbyChatLocked ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                  {status.lobbyChatLocked ? 'Lobi Sohbetini Aç' : 'Lobi Sohbetini Kilitle'}
                </button>
                <button
                  type="button"
                  disabled={!status.connected || busyKey === 'clear'}
                  onClick={() =>
                    void runAdminAction(
                      { action: 'clear_lobby_chat' },
                      'Lobi sohbet temizleme komutu gönderildi.',
                      'clear'
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#131A26] px-3 py-1.5 text-xs text-slate-200 hover:border-amber-500/50 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Lobiyi Temizle
                </button>
              </div>
            </div>
          </div>

          {/* Private Welcome Template + oyun.php / Shared Config Helper */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-200">
                  Özel Karşılama Şablonu (USER / OMESAJ)
                </span>
                <span className="font-mono text-[10px] text-slate-500">
                  {'{kullanici} · {radyo} · {rutbe}'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={privWelcomeDraft}
                  onChange={(e) => setPrivWelcomeDraft(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-800 bg-[#131A26] px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={busyKey === 'mod:Özel Karşılama Şablonu'}
                  onClick={() =>
                    void toggleModule(
                      { privateWelcomeTemplate: privWelcomeDraft.trim() },
                      'Özel Karşılama Şablonu'
                    )
                  }
                  className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700 whitespace-nowrap cursor-pointer"
                >
                  Kaydet
                </button>
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                  <Code2 className="h-3.5 w-3.5 text-amber-400" />
                  oyun.php &amp; ayar.php Ortak Köprüsü
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleCopyOyunPhpSnippet()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 hover:bg-amber-400 whitespace-nowrap cursor-pointer"
                  >
                    <Copy className="h-3 w-3" />
                    {copiedPhp ? 'Kopyalandı' : 'oyun.php'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopyAyarPhpSnippet()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#131A26] px-2.5 py-1 text-[11px] font-medium text-slate-100 hover:border-amber-500/50 whitespace-nowrap cursor-pointer"
                  >
                    <FileCode2 className="h-3 w-3 text-amber-400" />
                    {copiedAyarPhp ? 'Kopyalandı' : 'ayar.php'}
                  </button>
                </div>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-400">
                Oda Radyo URL:{' '}
                <span className="font-mono text-slate-200">
                  {status.radioUrl || 'Sunucu bağlantısında otomatik okunur'}
                </span>
                {status.roomTopic ? (
                  <>
                    {' '}
                    · Konu: <span className="text-slate-300">{status.roomTopic}</span>
                  </>
                ) : null}
              </p>
            </div>
          </div>

          {/* Lobby Media Share + Quick Entertainment Launcher */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                  <Link2 className="h-3.5 w-3.5 text-amber-400" />
                  Lobiye Ses Kaydı / Video Paylaş
                </span>
                <select
                  value={mediaKind}
                  onChange={(e) => setMediaKind(e.target.value as 'audio' | 'video' | 'link')}
                  className="rounded border border-slate-800 bg-[#131A26] px-2 py-1 text-[11px] text-slate-200"
                >
                  <option value="audio">Ses Kaydı</option>
                  <option value="video">Video</option>
                  <option value="link">Bağlantı</option>
                </select>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={mediaTitle}
                  onChange={(e) => setMediaTitle(e.target.value)}
                  placeholder="Başlık (örn. Akşam Özel Anons)"
                  className="rounded-lg border border-slate-800 bg-[#131A26] px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                />
                <input
                  type="url"
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  placeholder="https://... (ses, video veya sayfa)"
                  className="rounded-lg border border-slate-800 bg-[#131A26] px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={mediaScope}
                  onChange={(e) =>
                    setMediaScope(e.target.value as 'lobby' | 'all_tables' | 'private')
                  }
                  className="rounded-lg border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-200"
                >
                  <option value="lobby">Lobi (LMESAJ)</option>
                  <option value="all_tables">Tüm Masalar (MMESAJ)</option>
                  <option value="private">Özel ({effectiveTargetNick || 'Nick'})</option>
                </select>
                <button
                  type="button"
                  disabled={!status.connected || !mediaUrl.trim() || busyKey?.startsWith('send:')}
                  onClick={() => void handleShareMediaToLobby()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  Paylaş
                </button>
              </div>
            </div>

            {(onToggleWordGameEnabled || onQuickEntertainment) && (
              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                    <Gamepad2 className="h-3.5 w-3.5 text-amber-400" />
                    Hızlı Lobi Eğlence &amp; Oyun Kontrolü
                  </span>
                  {onToggleWordGameEnabled && (
                    <button
                      type="button"
                      onClick={() => onToggleWordGameEnabled(!wordGameEnabled)}
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                        wordGameEnabled
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                          : 'border-slate-700 bg-[#131A26] text-slate-400'
                      }`}
                    >
                      Kelime Oyunu: {wordGameEnabled ? 'Açık' : 'Kapalı'}
                    </button>
                  )}
                </div>
                {onQuickEntertainment && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onQuickEntertainment('word_builder')}
                      className="rounded-lg border border-slate-700 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-200 hover:border-amber-500/50 cursor-pointer"
                    >
                      Kelime Üretme
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickEntertainment('horoscope')}
                      className="rounded-lg border border-slate-700 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-200 hover:border-amber-500/50 cursor-pointer"
                    >
                      Burç Yorumu
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickEntertainment('fortune')}
                      className="rounded-lg border border-slate-700 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-200 hover:border-amber-500/50 cursor-pointer"
                    >
                      Kahve Falı
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickEntertainment('dice')}
                      className="rounded-lg border border-slate-700 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-200 hover:border-amber-500/50 cursor-pointer"
                    >
                      Zar At
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickEntertainment('quote')}
                      className="rounded-lg border border-slate-700 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-200 hover:border-amber-500/50 cursor-pointer"
                    >
                      Günün Sözü
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CANLI MASALAR */}
      {activeTab === 'tables' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                placeholder="Masa no veya oyuncu nicki ara..."
                className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] py-1.5 pl-8 pr-3 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </div>
            <span className="font-mono text-xs tabular-nums text-slate-400">
              Gösterilen: {filteredTables.length} / {status.tables.length} masa
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-800 bg-[#0B0F17] p-2.5">
            <input
              type="text"
              value={allTablesDraft}
              onChange={(e) => setAllTablesDraft(e.target.value)}
              placeholder="Tüm açık masalara tek seferde duyuru gönder (MMESAJ)..."
              className="flex-1 min-w-[220px] rounded-lg border border-slate-800 bg-[#131A26] px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
            />
            <button
              type="button"
              disabled={!status.connected || status.tables.length === 0 || !allTablesDraft.trim() || busyKey === 'send:all_tables:'}
              onClick={async () => {
                const ok = await sendDirectMessage('all_tables', { message: allTablesDraft });
                if (ok) setAllTablesDraft('');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              Tüm Masalara Duyur
            </button>
          </div>

          {filteredTables.length === 0 ? (
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-6 text-center text-xs text-slate-400">
              {status.connected
                ? 'Filtreye uygun açık masa bulunamadı veya odada henüz masa açılmadı.'
                : 'Okey masalarını canlı izlemek ve müdahale etmek için önce yukarıdan sunucuya bağlanın.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {filteredTables.map((t) => {
                const draft = tableMsgDrafts[t.no] || '';
                const confirmingDisband = confirmDisbandNo === t.no;
                return (
                  <div
                    key={t.no}
                    className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs">
                        <Table2 className="h-3.5 w-3.5 text-amber-400" />
                        <span className="font-mono font-semibold text-slate-100 tabular-nums">
                          Masa #{t.displayNo}
                        </span>
                        <span className="text-slate-500">·</span>
                        <span className="font-mono tabular-nums text-slate-300">
                          {t.isDuel ? `Düello ${t.duelPoints}` : `${t.points} Puan`}
                        </span>
                        {t.isPaired && (
                          <>
                            <span className="text-slate-500">·</span>
                            <span className="text-sky-300">Eşli</span>
                          </>
                        )}
                      </div>
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          t.status === 'playing' ? 'text-emerald-400' : 'text-amber-300'
                        }`}
                      >
                        {t.status === 'playing' ? 'Oynanıyor' : 'Bekliyor'} · İzleyici:{' '}
                        {t.spectatorCount}
                      </span>
                    </div>

                    {/* Seats */}
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                      {t.seats.map((seat, idx) => (
                        <button
                          key={idx}
                          type="button"
                          disabled={seat.seatType !== 'player' || !seat.nick}
                          onClick={() => {
                            if (seat.seatType === 'player' && seat.nick) {
                              onSelectNick(seat.nick);
                              setPmTo(seat.nick);
                            }
                          }}
                          className={`truncate rounded border px-2 py-1 text-left text-[11px] ${
                            seat.seatType === 'player'
                              ? 'border-slate-700 bg-[#131A26] text-slate-200 hover:border-amber-500/60 cursor-pointer'
                              : seat.seatType === 'robot'
                              ? 'border-sky-500/30 bg-sky-500/10 text-sky-300'
                              : 'border-slate-800/60 bg-slate-900/40 text-slate-600'
                          }`}
                          title={
                            seat.seatType === 'player'
                              ? `${seat.nick} — Hedef seçmek için tıklayın`
                              : undefined
                          }
                        >
                          {seat.seatType === 'empty'
                            ? `Koltuk ${idx + 1}: Boş`
                            : seat.seatType === 'robot'
                            ? `Bot: ${seat.nick}`
                            : seat.nick}
                        </button>
                      ))}
                    </div>

                    {/* Inline Table Message */}
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={draft}
                        onChange={(e) =>
                          setTableMsgDrafts((prev) => ({ ...prev, [t.no]: e.target.value }))
                        }
                        placeholder={`Masa #${t.displayNo} sohbetine yaz (MMESAJ)...`}
                        className="flex-1 rounded border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={!status.connected || !draft.trim()}
                        onClick={async () => {
                          const ok = await sendDirectMessage('table', {
                            tableNo: t.no,
                            message: draft,
                          });
                          if (ok) {
                            setTableMsgDrafts((prev) => ({ ...prev, [t.no]: '' }));
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded bg-amber-500 px-2.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                      >
                        <Send className="h-3 w-3" />
                        Yaz
                      </button>
                    </div>

                    {/* Table Action Buttons */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!status.connected}
                        onClick={() =>
                          void runAdminAction({
                            action: 'table_toggle_chat',
                            tableNo: t.no,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded border border-slate-700 bg-[#131A26] px-2 py-1 text-[11px] text-slate-300 hover:border-amber-500/50 disabled:opacity-40 cursor-pointer"
                      >
                        <Lock className="h-3 w-3" />
                        Sohbet Kilit
                      </button>
                      <button
                        type="button"
                        disabled={!status.connected}
                        onClick={() =>
                          void runAdminAction({
                            action: 'table_toggle_spectators',
                            tableNo: t.no,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded border border-slate-700 bg-[#131A26] px-2 py-1 text-[11px] text-slate-300 hover:border-amber-500/50 disabled:opacity-40 cursor-pointer"
                      >
                        <EyeOff className="h-3 w-3" />
                        İzleyici Kilit
                      </button>
                      <button
                        type="button"
                        disabled={!status.connected}
                        onClick={() =>
                          void runAdminAction({
                            action: 'table_clear',
                            tableNo: t.no,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded border border-slate-700 bg-[#131A26] px-2 py-1 text-[11px] text-slate-300 hover:border-amber-500/50 disabled:opacity-40 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        Temizle
                      </button>
                      <button
                        type="button"
                        disabled={!status.connected}
                        onClick={() =>
                          void runAdminAction({
                            action: 'table_add_bot',
                            tableNo: t.no,
                            seat: 'sag',
                          })
                        }
                        className="inline-flex items-center gap-1 rounded border border-sky-500/30 bg-sky-500/10 px-2 py-1 text-[11px] text-sky-300 hover:bg-sky-500/20 disabled:opacity-40 cursor-pointer"
                      >
                        <Bot className="h-3 w-3" />
                        Bot Ekle
                      </button>
                      <button
                        type="button"
                        disabled={!status.connected}
                        onClick={() =>
                          void runAdminAction({
                            action: 'table_remove_bot',
                            tableNo: t.no,
                            seat: 'sag',
                          })
                        }
                        className="inline-flex items-center gap-1 rounded border border-slate-700 bg-[#131A26] px-2 py-1 text-[11px] text-slate-300 hover:border-slate-500 disabled:opacity-40 cursor-pointer"
                      >
                        Bot Çıkar
                      </button>
                      <button
                        type="button"
                        disabled={!status.connected}
                        onClick={() => {
                          if (!confirmDisbandNo) {
                            setConfirmDisbandNo(t.no);
                            return;
                          }
                          setConfirmDisbandNo(null);
                          void runAdminAction(
                            { action: 'table_disband', tableNo: t.no },
                            `Masa #${t.displayNo} dağıtıldı.`
                          );
                        }}
                        className={`ml-auto inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] disabled:opacity-40 cursor-pointer ${
                          confirmDisbandNo
                            ? 'border-red-500 bg-red-500 text-white font-semibold'
                            : 'border-red-500/40 bg-red-500/10 text-red-300 hover:bg-red-500/20'
                        }`}
                      >
                        {confirmDisbandNo ? 'Onayla: Dağıt' : 'Masayı Dağıt'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ÖZEL MESAJ MERKEZİ */}
      {activeTab === 'private' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
            <input
              type="text"
              value={pmTo || selectedNick}
              onChange={(e) => {
                setPmTo(e.target.value);
                onSelectNick(e.target.value);
              }}
              placeholder="Hedef Nick"
              className="sm:col-span-3 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
            />
            <input
              type="text"
              value={pmDraft}
              onChange={(e) => setPmDraft(e.target.value)}
              placeholder="Özel mesaj (OMESAJ) yazın..."
              className="sm:col-span-7 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
            />
            <button
              type="button"
              disabled={!status.connected || !effectiveTargetNick || !pmDraft.trim()}
              onClick={async () => {
                const ok = await sendDirectMessage('private', {
                  to: effectiveTargetNick,
                  message: pmDraft,
                });
                if (ok) setPmDraft('');
              }}
              className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <Send className="h-3.5 w-3.5" />
              Özel Gönder
            </button>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="relative flex-1 max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-2 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={pmFilter}
                onChange={(e) => setPmFilter(e.target.value)}
                placeholder="Konuşma veya nick filtrele..."
                className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] py-1.5 pl-8 pr-3 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </div>
            <span className="text-[11px] text-slate-400">
              AI Oto-Yanıt: {status.modules.privateAiReplyEnabled ? 'Açık' : 'Kapalı'} · !çal İstek:{' '}
              {status.modules.privateSongRequestEnabled ? 'Açık' : 'Kapalı'}
            </span>
          </div>

          <div className="max-h-64 space-y-1.5 overflow-y-auto rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
            {filteredPrivateMessages.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500">
                Henüz özel mesaj (OMESAJ) alınmadı veya gönderilmedi.
              </div>
            ) : (
              filteredPrivateMessages.map((pm) => (
                <div
                  key={pm.id}
                  onClick={() => {
                    setPmTo(pm.peerNick);
                    onSelectNick(pm.peerNick);
                  }}
                  className="flex items-start justify-between gap-3 rounded border border-slate-800/60 bg-[#131A26]/60 px-3 py-2 text-xs hover:border-amber-500/40 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-3 w-3 shrink-0 text-amber-400" />
                      <span
                        className={
                          pm.direction === 'out'
                            ? 'font-semibold text-emerald-300'
                            : 'font-semibold text-sky-300'
                        }
                      >
                        {pm.direction === 'out' ? `Ben -> ${pm.peerNick}` : pm.peerNick}
                      </span>
                      {pm.direction === 'in' && status.connected && (
                        <button
                          type="button"
                          disabled={busyKey === `pm-ai:${pm.peerNick}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            void triggerAiPmReply(pm.peerNick, pm.text);
                          }}
                          className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-300 hover:bg-amber-500/20 disabled:opacity-40 cursor-pointer"
                        >
                          <Sparkles className="h-2.5 w-2.5" />
                          AI Yanıtla
                        </button>
                      )}
                      <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                        {pm.time}
                      </span>
                    </div>
                    <p className="mt-0.5 break-words text-slate-200">{pm.text}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: YETKİLİ KALESİ & İSTİHBARAT */}
      {activeTab === 'intel' && (
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 space-y-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <input
                type="text"
                value={selectedNick}
                onChange={(e) => onSelectNick(e.target.value)}
                placeholder="Hedef Kullanıcı Nicki (aşağıdaki listeden de seçebilirsiniz)"
                className="sm:col-span-4 rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
              />
              <input
                type="text"
                value={reasonDraft}
                onChange={(e) => setReasonDraft(e.target.value)}
                placeholder="Sebep / Not (isteğe bağlı)"
                className="sm:col-span-6 rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
              />
              <label className="sm:col-span-2 flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-300">
                <span>Dk:</span>
                <input
                  type="number"
                  min={0}
                  max={1440}
                  value={muteMinutes}
                  onChange={(e) => setMuteMinutes(Number(e.target.value) || 0)}
                  className="w-full bg-transparent font-mono text-xs tabular-nums text-slate-100 focus:outline-none"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={!status.connected || !selectedNick.trim()}
                onClick={() =>
                  void runAdminAction({
                    action: 'mute',
                    nick: selectedNick.trim(),
                    reason: reasonDraft.trim(),
                    minutes: muteMinutes,
                  })
                }
                className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/15 px-2.5 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/25 disabled:opacity-40 cursor-pointer"
              >
                <Ban className="h-3.5 w-3.5" />
                Sustur
              </button>
              <button
                type="button"
                disabled={!status.connected || !selectedNick.trim()}
                onClick={() =>
                  void runAdminAction({ action: 'unmute', nick: selectedNick.trim() })
                }
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-200 hover:border-emerald-500/50 disabled:opacity-40 cursor-pointer"
              >
                <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
                Sustur Aç
              </button>
              <button
                type="button"
                disabled={!status.connected || !selectedNick.trim()}
                onClick={() =>
                  void runAdminAction({
                    action: 'kill',
                    nick: selectedNick.trim(),
                    reason: reasonDraft.trim(),
                  })
                }
                className="inline-flex items-center gap-1 rounded-md border border-red-500/40 bg-red-500/15 px-2.5 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/25 disabled:opacity-40 cursor-pointer"
              >
                <UserX className="h-3.5 w-3.5" />
                Kill At
              </button>
              <button
                type="button"
                disabled={!status.connected || !selectedNick.trim()}
                onClick={() =>
                  void runAdminAction({
                    action: 'prem_add',
                    nick: selectedNick.trim(),
                    reason: reasonDraft.trim(),
                  })
                }
                className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-[#131A26] px-2.5 py-1.5 text-xs text-amber-300 hover:bg-amber-500/10 disabled:opacity-40 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Gold Ver
              </button>
              <button
                type="button"
                disabled={!status.connected || !selectedNick.trim()}
                onClick={() =>
                  void runAdminAction({ action: 'prem_remove', nick: selectedNick.trim() })
                }
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-300 hover:border-red-500/50 disabled:opacity-40 cursor-pointer"
              >
                Gold Sil
              </button>

              <span className="mx-1 text-slate-700">|</span>

              {(
                [
                  ['inspect_ip', 'IP Göster'],
                  ['inspect_same_ip', 'Aynı IP Ara'],
                  ['inspect_browser', 'Tarayıcı / Cihaz'],
                  ['inspect_login_time', 'Giriş Süresi'],
                  ['inspect_idle_time', 'Boşta Süresi'],
                  ['inspect_table', 'Masa Durumu'],
                ] as const
              ).map(([act, lbl]) => (
                <button
                  key={act}
                  type="button"
                  disabled={!status.connected || !selectedNick.trim()}
                  onClick={() =>
                    void runAdminAction({ action: act, nick: selectedNick.trim() })
                  }
                  className="rounded-md border border-slate-700 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-200 hover:border-sky-500/50 disabled:opacity-40 cursor-pointer"
                >
                  {lbl}
                </button>
              ))}

              <button
                type="button"
                disabled={!status.connected}
                onClick={() => void runAdminAction({ action: 'clone_scan' })}
                className="rounded-md border border-sky-500/40 bg-sky-500/10 px-2.5 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/20 disabled:opacity-40 cursor-pointer"
              >
                Oda Klon Tara
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Intel Results */}
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-200">
                <span>İstihbarat &amp; Yetkili Kayıtları</span>
                <span className="font-mono text-[10px] tabular-nums text-slate-500">
                  {status.intelLogs.length} kayıt
                </span>
              </div>
              <div className="max-h-52 space-y-1.5 overflow-y-auto text-xs">
                {status.intelLogs.length === 0 ? (
                  <div className="py-4 text-slate-500">
                    IP, Tarayıcı, Aynı IP veya Moderasyon sorgularının sonuçları burada listelenir.
                  </div>
                ) : (
                  status.intelLogs.map((rec) => (
                    <div
                      key={rec.id}
                      className="rounded border border-slate-800/70 bg-[#131A26]/60 px-2.5 py-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-amber-300">{rec.title}</span>
                        <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                          {rec.time}
                        </span>
                      </div>
                      <p className="mt-0.5 break-words text-[11px] text-slate-300">{rec.detail}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Tournament Feed */}
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-200">
                <span className="inline-flex items-center gap-1.5">
                  <Trophy className="h-3.5 w-3.5 text-amber-400" />
                  Turnuva Akışı (SUNUCU / TURNUVA)
                </span>
                <span className="font-mono text-[10px] tabular-nums text-slate-500">
                  {status.tournamentEvents.length} olay
                </span>
              </div>
              <div className="max-h-52 space-y-1.5 overflow-y-auto text-xs">
                {status.tournamentEvents.length === 0 ? (
                  <div className="py-4 text-slate-500">
                    Odada aktif bir turnuva başladığında eşleşmeler ve duyurular burada akar.
                  </div>
                ) : (
                  status.tournamentEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded border border-slate-800/70 bg-[#131A26]/60 px-2.5 py-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-emerald-300">{ev.title}</span>
                        <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                          {ev.time}
                        </span>
                      </div>
                      <p className="mt-0.5 break-words text-[11px] text-slate-300">{ev.detail}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
